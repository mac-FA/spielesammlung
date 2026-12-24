/* Dieses Spiel gehört jetzt fest zur Spielesammlung, deren eigener Service Worker
   den Offline-Betrieb übernimmt. Früher installierte Fassungen melden sich hier ab. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('solitaire-')) await caches.delete(name);
  await self.registration.unregister();
})()));
