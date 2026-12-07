import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';

interface SwExtendableEvent extends Event {
  waitUntil(f: Promise<unknown>): void;
}

interface SwPushMessageData {
  json(): unknown;
  text(): string;
}

interface SwPushEvent extends SwExtendableEvent {
  data: SwPushMessageData | null;
}

interface SwNotificationEvent extends SwExtendableEvent {
  notification: Notification & { data?: { url?: string; type?: string } };
}

interface SwWindowClient {
  focus(): Promise<SwWindowClient>;
  postMessage(message: unknown): void;
}

interface SwGlobalScope {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
  skipWaiting(): Promise<void>;
  clients: {
    claim(): Promise<void>;
    matchAll(options?: { type?: string; includeUncontrolled?: boolean }): Promise<SwWindowClient[]>;
    openWindow(url: string): Promise<SwWindowClient | null>;
  };
  registration: ServiceWorkerRegistration;
  addEventListener(type: 'install', listener: (event: SwExtendableEvent) => void): void;
  addEventListener(type: 'activate', listener: (event: SwExtendableEvent) => void): void;
  addEventListener(type: 'push', listener: (event: SwPushEvent) => void): void;
  addEventListener(type: 'notificationclick', listener: (event: SwNotificationEvent) => void): void;
}

declare const self: SwGlobalScope;

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST || []);

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

interface PushPayload {
  title?: string;
  body?: string;
  tag?: string;
  url?: string;
  type?: string;
}

self.addEventListener('push', (event) => {
  let payload: PushPayload = {
    title: '1학년 5반 정보 · 학생 알림',
    body: '새로운 학생 접속 또는 활동이 감지되었습니다.',
    tag: 'teacher-alert',
    url: '/?openTeacher=1',
  };

  if (event.data) {
    try {
      const parsed = event.data.json() as PushPayload;
      payload = {
        title: parsed.title || payload.title,
        body: parsed.body || payload.body,
        tag: parsed.tag || payload.tag,
        url: parsed.url || payload.url,
        type: parsed.type,
      };
    } catch {
      const text = event.data.text();
      if (text) {
        payload.body = text;
      }
    }
  }

  const uniqueTag = payload.tag || `teacher-${payload.type || 'alert'}-${Date.now()}`;
  const notifOptions: NotificationOptions & { renotify?: boolean } = {
    body: payload.body || '',
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: uniqueTag,
    renotify: true,
    data: {
      url: payload.url || '/?openTeacher=1',
      type: payload.type || 'alert',
    },
  };

  event.waitUntil(
    self.registration.showNotification(payload.title || '1학년 5반 정보 알림', notifOptions)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/?openTeacher=1';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (typeof client.focus === 'function') {
          client.focus();
          client.postMessage({
            type: 'OPEN_TEACHER_DASHBOARD',
            url: targetUrl,
          });
          return;
        }
      }
      if (typeof self.clients.openWindow === 'function') {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
