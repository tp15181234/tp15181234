import { auth, detectDeviceLabel } from '../firebase';

export type TeacherNotificationPermission = NotificationPermission | 'unsupported';

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function getNotificationSupport(): {
  supported: boolean;
  permission: TeacherNotificationPermission;
  pushSupported: boolean;
} {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { supported: false, permission: 'unsupported', pushSupported: false };
  }
  const pushSupported = 'serviceWorker' in navigator && 'PushManager' in window;
  return {
    supported: true,
    permission: Notification.permission,
    pushSupported,
  };
}

export async function getTeacherIdToken(): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    return await user.getIdToken();
  } catch {
    return null;
  }
}

export async function subscribeTeacherWebPush(): Promise<{
  ok: boolean;
  permission: TeacherNotificationPermission;
  pushActive: boolean;
  message: string;
}> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      ok: false,
      permission: 'unsupported',
      pushActive: false,
      message: '이 브라우저에서는 알림 기능을 지원하지 않습니다. 아이패드에서는 Safari 공유 → 홈 화면에 추가로 앱을 설치한 뒤 실행해 주세요.',
    };
  }

  let permission: NotificationPermission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }

  if (permission !== 'granted') {
    return {
      ok: false,
      permission,
      pushActive: false,
      message:
        permission === 'denied'
          ? '알림이 차단되어 있습니다. 아이패드 설정 → 알림 → "1-5 정보"에서 알림 허용을 켜 주세요.'
          : '알림 권한이 허용되지 않았습니다.',
    };
  }

  const pushActive = await syncTeacherPushSubscription();
  return {
    ok: true,
    permission,
    pushActive,
    message: pushActive
      ? '아이패드 알림과 백그라운드 푸시 수신이 켜졌습니다!'
      : '브라우저 알림이 켜졌습니다! (홈 화면 앱으로 설치하면 백그라운드 푸시도 지원됩니다.)',
  };
}

export async function syncTeacherPushSubscription(): Promise<boolean> {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    Notification.permission !== 'granted' ||
    !('serviceWorker' in navigator) ||
    !('PushManager' in window)
  ) {
    return false;
  }

  const idToken = await getTeacherIdToken();
  if (!idToken) return false;

  try {
    const keyRes = await fetch('/api/push/vapid-public-key');
    if (!keyRes.ok) return false;
    const keyJson = (await keyRes.json()) as { publicKey?: string };
    const publicKey = keyJson.publicKey;
    if (!publicKey) return false;

    const reg = await navigator.serviceWorker.ready;
    let subscription = await reg.pushManager.getSubscription();
    const expectedKey = urlBase64ToUint8Array(publicKey);

    if (subscription) {
      // Check if existing subscription matches current server VAPID key
      const existingAppKey = subscription.options?.applicationServerKey;
      if (existingAppKey) {
        const existingBytes = new Uint8Array(existingAppKey);
        const sameKey =
          existingBytes.length === expectedKey.length &&
          existingBytes.every((b, idx) => b === expectedKey[idx]);
        if (!sameKey) {
          await subscription.unsubscribe().catch(() => {});
          subscription = null;
        }
      }
    }

    if (!subscription) {
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: expectedKey.buffer as ArrayBuffer,
      });
    }

    const subRes = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        subscription: subscription.toJSON(),
        deviceLabel: detectDeviceLabel(),
      }),
    });

    return subRes.ok;
  } catch (err) {
    console.warn('Push subscription sync note:', err);
    return false;
  }
}

export async function sendTestPushNotification(): Promise<{
  ok: boolean;
  sent: number;
  message: string;
}> {
  const idToken = await getTeacherIdToken();
  if (!idToken) {
    return { ok: false, sent: 0, message: '선생님 Google 계정 로그인이 필요합니다.' };
  }

  try {
    // Also ensure current device is synced before sending test
    await syncTeacherPushSubscription();
    const res = await fetch('/api/push/test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
    });
    const data = (await res.json()) as { success?: boolean; sent?: number; error?: string };
    if (!res.ok || !data.success) {
      return { ok: false, sent: 0, message: data.error || '테스트 알림 발송에 실패했습니다.' };
    }
    if ((data.sent || 0) === 0) {
      // Fallback local service worker notification when PushManager isn't active (e.g., preview iframe)
      await showLocalTeacherNotification({
        title: '🔔 1학년 5반 정보 · 알림 테스트',
        body: '현재 기기 알림 표시가 정상적으로 작동하고 있습니다!',
        tag: `local-test-${Date.now()}`,
      });
      return {
        ok: true,
        sent: 1,
        message: '현재 기기에 테스트 알림을 보냈습니다! (백그라운드 푸시는 홈 화면 앱 설치 시 활성화됩니다.)',
      };
    }
    return {
      ok: true,
      sent: data.sent || 0,
      message: `등록된 선생님 기기 ${data.sent}대에 테스트 푸시 알림을 보냈습니다!`,
    };
  } catch {
    return { ok: false, sent: 0, message: '네트워크 오류로 테스트 알림을 보내지 못했습니다.' };
  }
}

export async function showLocalTeacherNotification(payload: {
  title: string;
  body: string;
  tag: string;
  url?: string;
}): Promise<void> {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(payload.title, {
          body: payload.body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: payload.tag,
          data: { url: payload.url || '/?openTeacher=1' },
        });
        return;
      }
    }
    new Notification(payload.title, {
      body: payload.body,
      icon: '/pwa-192x192.png',
      tag: payload.tag,
    });
  } catch (err) {
    console.warn('Local notification display note:', err);
  }
}

export function notifyTeacherPush(payload: {
  type: 'entry' | 'submission' | 'cheatsheet';
  eventId?: string;
  grade: string;
  classNum: string;
  studentNumber: string;
  studentName: string;
  score?: number;
  requestType?: 'download' | 'preview';
}): void {
  if (typeof fetch === 'undefined') return;
  fetch('/api/push/notify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch(() => {
    // Non-blocking best-effort background notification
  });
}
