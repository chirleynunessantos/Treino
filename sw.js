/* Guarda os arquivos do app no iPhone para funcionar sem internet.
   Ao publicar uma nova versão, aumente o número em VERSAO. */
const PREFIXO = 'metas2027-', VERSAO = PREFIXO + 'v1';
const ARQUIVOS = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
const FONTES = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
// Apaga só as versões antigas deste app: outros apps no mesmo endereço ficam intactos.
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIXO) && k !== VERSAO).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const origem = new URL(e.request.url).origin;
  const guarda = r => { if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(VERSAO).then(c => c.put(e.request, copia))); } return r; };
  if (FONTES.includes(origem)) { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(guarda))); return; }
  if (origem !== location.origin) return;
  // Internet primeiro, para pegar atualizações; sem internet, usa a cópia guardada.
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(guarda)
    .catch(() => caches.open(VERSAO).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? c.match('index.html') : Response.error())))));
});
