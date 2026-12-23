// DAZUM service worker: faz o app abrir mesmo sem internet.
// Ao publicar uma nova versão, aumente o número em VERSION.
const VERSION = 'dazum-v56';
const SHELL = [
  './',
  './index.html',
  './nuvem.js',
  './manifest.json',
  './icones/icon-192-v2.png',
  './icones/icon-512-v2.png',
  './icones/maskable-192-v2.png',
  './icones/maskable-512-v2.png',
  './icones/icon-180.png',
  './icones/favicon.svg',
  './icones/favicon-64.png',
  './icones/badge-96.png',
  './docs/termos.html',
  './docs/privacidade.html'
];
// Arquivos de fora que podem ficar guardados (biblioteca do Supabase e fontes).
const CDN = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('dazum-v') && k !== VERSION).map(k => caches.delete(k))))  // só os caches do app oficial (o ambiente TESTE tem os seus)
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const own = url.origin === self.location.origin;
  // O ambiente de teste (pasta /teste/) tem o seu próprio service worker: o app oficial não mexe nele.
  if (own && url.pathname.includes('/teste/')) return;
  // Dados do Supabase (e qualquer outro site) nunca passam pelo cache.
  if (!own && !CDN.includes(url.hostname)) return;

  // Páginas e scripts do app: tenta a internet primeiro (para pegar a versão nova) e usa o cache se estiver offline.
  if (req.mode === 'navigate' || (own && /\.(js|html|json)$/.test(url.pathname))) {
    e.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req.mode === 'navigate' ? './index.html' : req, copy)); }
          return res;
        })
        .catch(() => caches.match(req.mode === 'navigate' ? './index.html' : req, {ignoreSearch: req.mode === 'navigate'}))
    );
    return;
  }

  // Ícones, fontes e a biblioteca do Supabase: usa o cache e atualiza em segundo plano.
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});

// Notificações no celular
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = {title: 'DAZUM', body: e.data ? e.data.text() : ''}; }
  e.waitUntil(self.registration.showNotification(d.title || 'DAZUM', {
    body: d.body || '', icon: './icones/icon-192-v2.png', badge: './icones/badge-96.png', tag: d.tag || undefined, renotify: !!d.tag,
    data: {url: d.url || './'}
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(list => {
    for (const c of list) { if ('navigate' in c) { c.focus(); return c.navigate(url); } }
    return self.clients.openWindow(url);
  }));
});
