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

async function getSwRegistrationSafe(timeoutMs = 2000): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    const existing = await navigator.serviceWorker.getRegistration();
    if (existing && existing.active) return existing;
    const ready = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
    ]);
    return ready || existing || null;
  } catch {
    return null;
  }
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

export async function getTeacherIdToken(forceRefresh = false): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    return await user.getIdToken(forceRefresh);
  } catch {
    return null;
  }
}

export interface PushSyncResult {
  ok: boolean;
  registered: boolean;
  totalDevices: number;
  error?: string;
}

export async function syncTeacherPushSubscription(): Promise<PushSyncResult> {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    Notification.permission !== 'granted'
  ) {
    return { ok: false, registered: false, totalDevices: 0, error: '알림 권한이 허용되지 않았습니다.' };
  }

  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    return {
      ok: false,
      registered: false,
      totalDevices: 0,
      error: '홈 화면에 앱을 추가(PWA 설치)해 실행해야 백그라운드 푸시가 지원됩니다.',
    };
  }

  let idToken = await getTeacherIdToken(false);
  if (!idToken) {
    return { ok: false, registered: false, totalDevices: 0, error: '선생님 Google 로그인 정보가 없습니다.' };
  }

  try {
    const keyRes = await fetch('/api/push/vapid-public-key');
    if (!keyRes.ok) {
      return { ok: false, registered: false, totalDevices: 0, error: '푸시 키를 불러오지 못했습니다.' };
    }
    const keyJson = (await keyRes.json()) as { publicKey?: string };
    const publicKey = keyJson.publicKey;
    if (!publicKey) {
      return { ok: false, registered: false, totalDevices: 0, error: '서버 푸시 키가 비어 있습니다.' };
    }

    const reg = await getSwRegistrationSafe(3000);
    if (!reg || !reg.pushManager) {
      return {
        ok: false,
        registered: false,
        totalDevices: 0,
        error: '서비스 워커가 아직 준비되지 않았습니다. 앱을 새로고침하거나 홈 화면 앱으로 실행해 주세요.',
      };
    }

    let subscription = await reg.pushManager.getSubscription();
    const expectedKey = urlBase64ToUint8Array(publicKey);

    if (subscription) {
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
        applicationServerKey: expectedKey.slice().buffer as ArrayBuffer,
      });
    }

    const sendSubscribe = async (token: string) =>
      fetch('/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subscription: subscription!.toJSON(),
          deviceLabel: detectDeviceLabel(),
        }),
      });

    let subRes = await sendSubscribe(idToken);
    if (subRes.status === 403) {
      const refreshed = await getTeacherIdToken(true);
      if (refreshed) {
        idToken = refreshed;
        subRes = await sendSubscribe(refreshed);
      }
    }

    if (!subRes.ok) {
      const errBody = (await subRes.json().catch(() => ({}))) as { error?: string };
      return {
        ok: false,
        registered: false,
        totalDevices: 0,
        error: errBody.error || '서버 푸시 등록에 실패했습니다.',
      };
    }

    const subJson = (await subRes.json().catch(() => ({}))) as { count?: number };
    return {
      ok: true,
      registered: true,
      totalDevices: subJson.count || 1,
    };
  } catch (err: any) {
    return {
      ok: false,
      registered: false,
      totalDevices: 0,
      error: err?.message || '푸시 구독 중 오류가 발생했습니다.',
    };
  }
}

export async function checkAndHealTeacherPush(): Promise<PushSyncResult> {
  if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
    return { ok: false, registered: false, totalDevices: 0 };
  }

  const idToken = await getTeacherIdToken(false);
  if (!idToken) return { ok: false, registered: false, totalDevices: 0 };

  try {
    const reg = await getSwRegistrationSafe(1500);
    const sub = reg?.pushManager ? await reg.pushManager.getSubscription() : null;
    const endpoint = sub?.endpoint || '';

    const res = await fetch(
      `/api/push/status?endpoint=${encodeURIComponent(endpoint)}`,
      {
        headers: { Authorization: `Bearer ${idToken}` },
      }
    );
    if (res.ok) {
      const data = (await res.json()) as { registered?: boolean; totalDevices?: number };
      if (data.registered) {
        return { ok: true, registered: true, totalDevices: data.totalDevices || 1 };
      }
    }
  } catch {
    // Fall through to full re-sync
  }

  return syncTeacherPushSubscription();
}

export async function subscribeTeacherWebPush(): Promise<{
  ok: boolean;
  permission: TeacherNotificationPermission;
  pushActive: boolean;
  totalDevices: number;
  message: string;
}> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      ok: false,
      permission: 'unsupported',
      pushActive: false,
      totalDevices: 0,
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
      totalDevices: 0,
      message:
        permission === 'denied'
          ? '알림이 차단되어 있습니다. 아이패드 설정 → 알림 → "1-5 정보"에서 알림 허용을 켜 주세요.'
          : '알림 권한이 허용되지 않았습니다.',
    };
  }

  const syncResult = await syncTeacherPushSubscription();
  return {
    ok: true,
    permission,
    pushActive: syncResult.registered,
    totalDevices: syncResult.totalDevices,
    message: syncResult.registered
      ? `아이패드 백그라운드 푸시 연동 완료! (현재 등록 기기 ${syncResult.totalDevices}대)`
      : `브라우저 알림은 켜졌지만 백그라운드 푸시 연결에 실패했습니다: ${syncResult.error || '홈 화면 앱에서 다시 눌러주세요.'}`,
  };
}

export async function sendTestPushNotification(): Promise<{
  ok: boolean;
  sent: number;
  message: string;
}> {
  const idToken = await getTeacherIdToken(false);
  if (!idToken) {
    return { ok: false, sent: 0, message: '선생님 Google 계정 로그인이 필요합니다.' };
  }

  try {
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
      await showLocalTeacherNotification({
        title: '🔔 1학년 5반 정보 · 알림 테스트',
        body: '현재 기기 알림 표시가 정상적으로 작동하고 있습니다!',
        tag: `local-test-${Date.now()}`,
      });
      return {
        ok: true,
        sent: 1,
        message: '현재 화면 알림으로 테스트했습니다. (백그라운드 푸시는 홈 화면 앱 설치 후 알림 재연동을 눌러주세요.)',
      };
    }
    return {
      ok: true,
      sent: data.sent || 0,
      message: `등록된 선생님 기기 ${data.sent}대에 즉시 푸시 알림을 보냈습니다!`,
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
    const reg = await getSwRegistrationSafe(1000);
    if (reg && typeof reg.showNotification === 'function') {
      const opts: NotificationOptions & { renotify?: boolean } = {
        body: payload.body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: payload.tag,
        renotify: true,
        data: { url: payload.url || '/?openTeacher=1' },
      };
      await reg.showNotification(payload.title, opts);
      return;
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

export function playTeacherAlertChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, now);
    osc1.frequency.setValueAtTime(1174.66, now + 0.11);
    gain1.gain.setValueAtTime(0.08, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.36);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 500);
  } catch {
    // Ignore autoplay restrictions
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
    keepalive: true,
    body: JSON.stringify(payload),
  }).catch(() => {
    // Non-blocking best-effort background notification
  });
}
