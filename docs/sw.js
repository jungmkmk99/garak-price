/* 오프라인에서도 열리게 하고, 새 버전이 나오면 다음에 열 때 바로 바뀌게 합니다.
 * 앱 화면(파일)은 캐시에 두고 새 버전이 있으면 바꿉니다. 시세 자료는 늘 인터넷에서 먼저 받고, 안 되면 마지막 자료를 씁니다.
 * 앱 파일을 고치면 VERSION 숫자를 올려 주세요. */
const VERSION = 'garak-v29';
// 새 버전을 받을 때 브라우저에 남은 옛 파일(최대 10분)을 쓰지 않도록 cache: 'reload'
const SHELL = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon.ico', 'icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const isData = url.pathname.includes('/data/');
  if (isData) {
    // 시세: 인터넷 먼저, 실패하면 마지막으로 받은 자료
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true })));
  } else {
    // 앱 화면: 캐시로 바로 열고, 뒤에서 새 파일로 바꿔 둠
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
      const net = fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
