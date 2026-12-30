// Ao publicar qualquer mudança, aumente a versão: é ela que avisa os aparelhos.
const VERSAO = 'grimorio-1';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/tipos.js', 'js/db.js', 'js/lua.js', 'js/texto.js', 'js/exemplos.js',
  'fonts/im-fell-dw-pica-latin-400-normal.woff2', 'fonts/im-fell-dw-pica-latin-400-italic.woff2',
  'fonts/alegreya-sans-latin-400-normal.woff2', 'fonts/alegreya-sans-latin-400-italic.woff2', 'fonts/alegreya-sans-latin-700-normal.woff2',
  'icons/icone-192.png', 'icons/icone-512.png', 'icons/mascara-512.png', 'icons/apple-180.png', 'icons/icone.svg'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('grimorio-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'atualizar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSAO).then(async c =>
    await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }) || fetch(e.request)));
});
