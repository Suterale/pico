/* Service worker di Pico: rende il gioco installabile e giocabile offline.
   Strategia "prima la rete": se c'è connessione si scarica sempre la versione nuova
   (così le modifiche si vedono subito) e se ne tiene una copia; offline si usa la copia.
   Funziona solo da http(s), non aprendo index.html da file://.
   Con una rete molto lenta, dopo ATTESA_RETE ms si usa la copia (se c'è) e la versione
   nuova si salva lo stesso per la volta dopo.
   Se cambi la lista PRECARICA, aumenta VERSIONE. */
const VERSIONE = 'pico-v13';
const ATTESA_RETE = 4000;

const PRECARICA = [
  './',
  'index.html',
  'info.html',
  'info-en.html',
  '404.html',
  'compositore.html',
  'style.css',
  'pagine.css',
  'game.js',
  'combo.js',
  'collezione.js',
  'musica.js',
  'data/musica.js',
  'data/lingua.js',
  'data/oggetti.js',
  'data/frasi.js',
  'data/en/nomi.js',
  'data/en/note.js',
  'data/en/frasi.js',
  'data/extra/animali.js',
  'data/extra/spazio.js',
  'data/extra/geografia.js',
  'data/extra/quotidiano.js',
  'data/extra/veicoli-sport.js',
  'data/extra/tempo-natura.js',
  'data/extra/volumi-velocita-aree.js',
  'data/extra/temperatura-prezzo-popolazione.js',
  'data/extra/altre-carte.js',
  'data/extra/date.js',
  'data/unioni.js',
  'data/rarita.js',
  'data/temi.js',
  'fonts/fonts.css',
  'fonts/press-start-2p-latin.woff2',
  'fonts/press-start-2p-latin-ext.woff2',
  'fonts/vt323-latin.woff2',
  'fonts/vt323-latin-ext.woff2',
  'fonts/saira-stencil-one-latin.woff2',
  'fonts/saira-stencil-one-latin-ext.woff2',
  'icone/favicon.svg',
  'icone/favicon-32.png',
  'icone/apple-touch-icon.png',
  'icone/icona-192.png',
  'icone/icona-512.png',
  'icone/icona-maskable-512.png',
  'manifest.webmanifest',
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSIONE);
    // Un file mancante non deve bloccare l'installazione: si caricano uno per uno.
    await Promise.all(PRECARICA.map((url) => cache.add(new Request(url, { cache: 'no-cache' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const nomi = await caches.keys();
    await Promise.all(nomi.filter((n) => n.startsWith('pico-') && n !== VERSIONE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  // la copia per la cache si fa subito (prima che il browser legga la risposta) e si salva
  // in sottofondo: waitUntil tiene vivo il service worker finché il salvataggio non finisce
  let salvataggio = Promise.resolve();
  // cache: 'no-cache' chiede sempre al server se il file è cambiato (risponde 304 se no):
  // senza, la cache HTTP del browser (10 minuti su GitHub Pages) mostrerebbe la versione vecchia
  const rete = fetch(req, { cache: 'no-cache' }).then((risposta) => {
    if (risposta.ok) {
      const copia = risposta.clone();
      salvataggio = caches.open(VERSIONE).then((cache) => cache.put(req, copia));
    }
    return risposta;
  });
  e.waitUntil(rete.then(() => salvataggio).catch(() => {}));

  e.respondWith((async () => {
    const cache = await caches.open(VERSIONE);
    const copiaDi = async () => (await cache.match(req, { ignoreSearch: true })) ||
      (req.mode === 'navigate' ? cache.match('index.html') : undefined);
    let timer;
    const lenta = new Promise((ok) => { timer = setTimeout(ok, ATTESA_RETE); });
    try {
      const vince = await Promise.race([rete, lenta.then(() => null)]);
      if (vince) return vince;
      // rete lenta: la copia, se c'è; altrimenti si continua ad aspettare la rete
      return (await copiaDi()) || (await rete);
    } catch {
      return (await copiaDi()) || Response.error();
    } finally {
      clearTimeout(timer);
    }
  })());
});
