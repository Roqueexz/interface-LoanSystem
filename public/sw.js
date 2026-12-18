const offlineCache = 'loansystem-offline-v1';
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(offlineCache).then((cache) => cache.add('/offline.html')));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('loansystem-offline-') && name !== offlineCache)
          await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener('fetch', (event) => {
  if (
    event.request.mode === 'navigate' &&
    new URL(event.request.url).origin === self.location.origin
  ) {
    event.respondWith(fetch(event.request).catch(() => caches.match('/offline.html')));
  }
});
self.addEventListener('push', (event) => {
  let dados = {};
  try {
    dados = event.data?.json() || {};
  } catch {
    /* mensagem sem conteúdo */
  }
  event.waitUntil(
    self.registration.showNotification(dados.title || 'LoanSystem', {
      body: dados.body || 'Confira seus recebimentos.',
      icon: '/icon-192.png',
      tag: 'recebimentos',
    }),
  );
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const agenda = new URL('/calendario', self.location.origin).href;
      const janelas = await self.clients.matchAll({ type: 'window' });
      for (const janela of janelas) {
        if (new URL(janela.url).origin === self.location.origin) {
          const cliente = await janela.navigate(agenda);
          if (cliente) return cliente.focus();
        }
      }
      return self.clients.openWindow(agenda);
    })(),
  );
});
