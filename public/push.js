// Loaded by the service worker. Shows a reminder, and opens its screen when he taps it.
// Newer iPhones show the same message themselves (declarative web push) without this.
self.addEventListener('push', (event) => {
  const n = event.data?.json()?.notification;
  if (!n) return;
  event.waitUntil(
    self.registration.showNotification(n.title, {
      body: n.body,
      icon: 'icons/icon-192.png',
      data: { url: n.navigate },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url ?? self.registration.scope;
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(async ([open]) => {
      if (!open) return self.clients.openWindow(url);
      await open.focus();
      return open.navigate(url);
    }),
  );
});
