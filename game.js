'use strict';

(function () {
  window.Lingua.applica();   // traduce grandezze, carte e testi fissi prima di usarli
  const { t } = window.Lingua;
  const GRANDEZZE = window.GRANDEZZE;
  const OGGETTI = window.OGGETTI;

  // ---------------- Configurazione ----------------
  const VITE = 3;
  const SECONDI_PER_CARTA = 15;
  const TOLLERANZA = 1.02;       // valori quasi uguali: vanno bene entrambe le posizioni
  const CARTE_SFIDA = 12;        // carte della sfida del giorno, compresa quella di partenza
  const CARTE_RELAX = 10;        // carte da appendere nella modalità relax (più quella di partenza)
  const INIZIO_CALENDARIO = Date.UTC(2026, 0, 1); // giorno 0 del calendario delle sfide del giorno
  const DISTANZA_MINIMA = 1.05;  // nello stesso mazzo, due carte differiscono almeno del 5%
  const PUNTI_BASE = 100;
  // Rarità delle carte (data/rarita.js): 0 comune, 1 non comune, 2 rara, 3 epica, 4 leggendaria
  const BONUS_RARITA = [1, 1.2, 1.5, 2, 3]; // moltiplica i punti di una carta giusta (solo modalità infinita)
  const PENALITA_SBAGLIATA = 3;             // livello della pesca = carte giuste − 3 × carte sbagliate
  // modalità infinita: probabilità (in %) di pescare ogni rarità, dal livello indicato in su
  const PESCA_RARITA = [
    [0, [80, 20, 0, 0, 0]],
    [5, [55, 30, 15, 0, 0]],
    [10, [35, 30, 22, 13, 0]],
    [20, [25, 28, 25, 15, 7]],
    [30, [20, 25, 25, 18, 12]],
  ];
  const SPRITE_LATO = 32;
  // chiavi di localStorage: tutte iniziano con pico- (le vecchie infila-… le migra data/lingua.js)
  const CHIAVE_RECORD = 'pico-record-';
  const CHIAVE_AUDIO = 'pico-audio';   // effetti sonori
  const CHIAVE_MUSICA = 'pico-musica'; // musica di sottofondo
  const CHIAVE_PARTITE = 'pico-partite';
  const CHIAVE_GIORNALIERA = 'pico-giornaliera'; // sfida del giorno: data, tema, punti, esiti
  // record della modalità infinita, uno per grandezza: pico-record-infinita-<g>
  const RECORD_INFINITA = 'infinita-';

  // voto finale in base al punteggio (bonus vite compreso)
  const GRADI = [
    { min: 0,     nome: 'F', colore: '#7d6e91' },
    { min: 500,   nome: 'E', colore: '#4f7cac' },
    { min: 1500,  nome: 'D', colore: '#3b9688' },
    { min: 3000,  nome: 'C', colore: '#4fa64a' },
    { min: 6000,  nome: 'B', colore: '#e09a2d' },
    { min: 10000, nome: 'A', colore: '#e0567a' },
    { min: 16000, nome: 'S', colore: '#d4a017' },
  ];
  // musica dello schermo finale (musica.js): brano felice da questo voto in su, triste sotto;
  // nel relax (senza voto) felice se almeno metà delle carte è al posto giusto
  const VOTO_FELICE = 'C';

  // localStorage può mancare o lanciare errori (archiviazione bloccata, modalità privata):
  // in quel caso il gioco funziona lo stesso, solo senza ricordare niente
  const memoria = {
    leggi(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    scrivi(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* niente */ } },
  };

  const fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------- Numeri e unità ----------------
  const LOCALE = t('locale');
  const fmtIt = (x, maxDec = 2) => x.toLocaleString(LOCALE, { maximumFractionDigits: maxDec });
  const sig = (x, cifre = 3) => Number(x.toPrecision(cifre));

  function fmtNum(n) {
    if (!isFinite(n)) return '?';
    if (n >= 1e15) {
      const e = Math.floor(Math.log10(n));
      return `${fmtIt(sig(n / 10 ** e, 2))}×10<sup>${e}</sup>`;
    }
    const scala = [[1e12, t('bilioni')], [1e9, t('miliardi')], [1e6, t('milioni')]];
    for (const [soglia, parola] of scala) {
      if (n >= soglia) return `${fmtIt(sig(n / soglia))} ${parola}`;
    }
    if (n >= 1000) return fmtIt(sig(n), 0);
    if (n >= 1) return fmtIt(sig(n));
    return fmtIt(sig(n, 2), 20);
  }

  function fmtMisura(g, v) {
    const ANNO = 86400 * 365.25;
    switch (g) {
      case 'lunghezza':
        if (v < 0.01) return fmtNum(v * 1000) + ' mm';
        if (v < 1) return fmtNum(v * 100) + ' cm';
        if (v < 1000) return fmtNum(v) + ' m';
        return fmtNum(v / 1000) + ' km';
      case 'massa':
        if (v < 1e-3) return fmtNum(v * 1e6) + ' mg';
        if (v < 1) return fmtNum(v * 1000) + ' g';
        if (v < 1000) return fmtNum(v) + ' kg';
        return fmtNum(v / 1000) + ' t';
      case 'tempo':
        if (v < 60) return fmtNum(v) + ' s';
        if (v < 3600) return fmtNum(v / 60) + ' min';
        if (v < 86400 * 2) { const n = fmtNum(v / 3600); return n === '1' ? t('unOra') : n + ' ' + t('ore'); }
        if (v < ANNO) return fmtNum(v / 86400) + ' ' + t('giorni');
        { const n = fmtNum(v / ANNO); return n === '1' ? t('unAnno') : n + ' ' + t('anni'); }
      case 'volume':
        if (v < 1e-3) return fmtNum(v * 1e6) + ' mL';
        if (v < 1) return fmtNum(v * 1000) + ' L';
        if (v < 1e9) return fmtNum(v) + ' m³';
        return fmtNum(v / 1e9) + ' km³';
      case 'area':
        if (v < 1) return fmtNum(v * 1e4) + ' cm²';
        if (v < 1e6) return fmtNum(v) + ' m²';
        return fmtNum(v / 1e6) + ' km²';
      case 'velocita':
        if (v < 1e-5) return fmtNum(v * 100 * ANNO) + ' ' + t('cmAnno');
        if (v >= 1e5) return fmtNum(v / 1000) + ' km/s';
        return fmtNum(v * 3.6) + ' km/h';
      case 'temperatura': {
        // salvata in kelvin; in °C nell'intervallo di tutti i giorni
        if (v < 100 || v >= 1e4) return fmtNum(v) + ' K';
        const c = v - 273.15;
        return fmtIt(Math.abs(c) < 10 ? Math.round(c * 10) / 10 : Math.round(c)) + ' °C';
      }
      case 'prezzo':
        return fmtNum(v) + ' €';
      case 'popolazione':
        return fmtNum(v);
      case 'data':
        return fmtData(v);
    }
    return String(v);
  }

  // ---------------- Date ----------------
  // La grandezza "data" (GRANDEZZE.data.lineare) vale l'anno, negativo avanti Cristo (-44 = 44 a.C.,
  // non c'è l'anno 0); le frazioni sono mesi e giorni. Si confronta per differenza e non per rapporto.
  const ANNI_FA_PRIMA_DI = -10000; // da qui indietro la preistoria si scrive "N anni fa"
  const ANNI_FA_DA = 2000;         // gli "anni fa" si contano dal 2000 (come UNITA.FA in data/oggetti.js)
  const annoDi = (v) => Math.floor(v);
  function fmtData(v) {
    if (v < ANNI_FA_PRIMA_DI) { const n = ANNI_FA_DA - v; return t('anniFa', fmtNum(sig(n, n >= 1e9 ? 3 : 2))); }
    const a = annoDi(v);
    if (a < 0) return `${-a} ${t('aC')}`;
    if (a < 1000) return `${a} ${t('dC')}`;
    return String(a); // niente separatore delle migliaia: "1969", non "1.969"
  }
  const lineare = (g) => !!GRANDEZZE[g].lineare;

  // a può stare prima di b nella fila: i valori quasi uguali (o lo stesso anno) vanno bene in tutti e due i versi
  const nonDopo = (g, a, b) => (lineare(g) ? annoDi(a) <= annoDi(b) : a <= b * TOLLERANZA);
  // due carte abbastanza diverse per stare nello stesso mazzo
  const distinte = (g, a, b) => (lineare(g)
    ? Math.abs(a - b) >= 1
    : Math.max(a, b) / Math.min(a, b) >= DISTANZA_MINIMA);
  // quanto era stretto lo spazio tra due carte: 2 = per un pelo, 1 = preciso, 0 = largo
  function strettezza(g, a, b) {
    if (lineare(g)) { const d = b - a; return d < 10 ? 2 : d < 50 ? 1 : 0; }
    const spazio = Math.log10(b / a);
    return spazio < 0.3 ? 2 : spazio < 1 ? 1 : 0;
  }

  // l'unità non va mai a capo da sola (es. "km/" + "h")
  const htmlMisura = (g, v) => fmtMisura(g, v).replace(/ (\S+)$/, ' <span class="unita">$1</span>');

  // Una misura lunga ("230 mln di anni fa") non deve uscire dalla foto: se è più larga dello spazio
  // si rimpicciolisce; se diventerebbe più piccola di MISURA_MIN volte la sua grandezza, va a capo
  // (classe a-capo) e poi si rimpicciolisce ancora se serve. Va chiamata con l'elemento già nella pagina
  // e visibile (prima non ha misure): per questo si rimanda al fotogramma dopo.
  const MISURA_MIN = 0.75;
  function adattaMisura(timbro) {
    requestAnimationFrame(() => {
      const box = timbro.parentElement;
      if (!timbro.isConnected || !box) return;
      timbro.style.fontSize = '';
      timbro.classList.remove('a-capo');
      const largo = box.clientWidth;
      if (!largo || box.scrollWidth <= largo + 1) return;
      const base = parseFloat(getComputedStyle(timbro).fontSize);
      let k = largo / box.scrollWidth;
      if (k < MISURA_MIN) {
        timbro.classList.add('a-capo');
        if (box.scrollWidth <= largo + 1) return;
        k = largo / box.scrollWidth;
      }
      timbro.style.fontSize = `${Math.floor(base * k * 0.98)}px`;
    });
  }
  // come adattaMisura, ma per tante misure insieme (le carte dell'album): prima tutte le scritture,
  // poi tutte le letture, così il browser rifà l'impaginazione poche volte invece di una per carta
  function adattaMisure(timbri) {
    requestAnimationFrame(() => {
      const voci = timbri.filter((tm) => tm.isConnected && tm.parentElement);
      for (const tm of voci) { tm.style.fontSize = ''; tm.classList.remove('a-capo'); }
      const troppo = voci.map((tm) => [tm, tm.parentElement.clientWidth, tm.parentElement.scrollWidth])
        .filter(([, largo, pieno]) => largo && pieno > largo + 1);
      if (!troppo.length) return;
      const base = parseFloat(getComputedStyle(troppo[0][0]).fontSize);
      const acapo = troppo.filter(([, largo, pieno]) => largo / pieno < MISURA_MIN);
      for (const [tm] of acapo) tm.classList.add('a-capo');
      const pieni = acapo.map(([tm]) => tm.parentElement.scrollWidth);
      acapo.forEach((v, i) => { v[2] = pieni[i]; });
      for (const [tm, largo, pieno] of troppo) {
        if (pieno > largo + 1) tm.style.fontSize = `${Math.floor(base * (largo / pieno) * 0.98)}px`;
      }
    });
  }
  // le misure si prendono col font vero: quando arriva (VT323), si rifanno quelle già disegnate
  const riadattaMisure = () => document.querySelectorAll('.timbro-valore:not(.nascosto)').forEach(adattaMisura);
  if (document.fonts) document.fonts.ready.then(riadattaMisure);
  // sotto i 760px le foto sono più piccole: a ogni cambio di misura della finestra si rifà il conto
  let timerMisure = null;
  window.addEventListener('resize', () => { clearTimeout(timerMisure); timerMisure = setTimeout(riadattaMisure, 150); });

  // rnd: generatore di numeri casuali (Math.random, o uno con seme per la sfida del giorno)
  const mescola = (a, rnd = Math.random) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // rotazione "a mano" stabile per ogni oggetto
  function rotazione(id) {
    let h = 0;
    for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0;
    return ((Math.abs(h) % 50) / 10 - 2.5).toFixed(1) + 'deg';
  }


  // ---------------- Sprite pixel art dalle emoji ----------------
  const PALETTE = [
    '#000000', '#1d2b53', '#7e2553', '#008751', '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8',
    '#ff004d', '#ffa300', '#ffec27', '#00e436', '#29adff', '#83769c', '#ff77a8', '#ffccaa',
    '#291814', '#111d35', '#422136', '#125359', '#742f29', '#49333b', '#a28879', '#f3ef7d',
    '#be1250', '#ff6c24', '#a8e72e', '#00b543', '#065ab5', '#754665', '#ff6e59', '#ff9d81',
  ].map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);

  const cacheColori = new Map();
  function coloreVicino(r, g, b) {
    const chiave = (r << 16) | (g << 8) | b;
    const noto = cacheColori.get(chiave);
    if (noto) return noto;
    let migliore = PALETTE[0], dMin = Infinity;
    for (const c of PALETTE) {
      const rm = (r + c[0]) / 2;
      const dr = r - c[0], dg = g - c[1], db = b - c[2];
      const d = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
      if (d < dMin) { dMin = d; migliore = c; }
    }
    if (cacheColori.size < 1e5) cacheColori.set(chiave, migliore);
    return migliore;
  }

  const cacheSprite = new Map();
  // tele di lavoro, create una volta sola e riusate per ogni emoji
  const GRANDE = 192;
  let teleLavoro = null;
  function tele() {
    if (teleLavoro) return teleLavoro;
    const big = document.createElement('canvas');
    big.width = big.height = GRANDE;
    const small = document.createElement('canvas');
    small.width = small.height = SPRITE_LATO;
    const bctx = big.getContext('2d', { willReadFrequently: true });
    bctx.font = `112px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    const sctx = small.getContext('2d', { willReadFrequently: true });
    teleLavoro = { big, bctx, sctx };
    return teleLavoro;
  }

  // Restituisce un canvas (SPRITE_LATO + 2, con contorno scuro)
  function spriteCanvas(emoji) {
    if (cacheSprite.has(emoji)) return cacheSprite.get(emoji);
    // l'emoji si disegna su una tela con ampio margine, così nessun lato viene tagliato
    const { big, bctx, sctx } = tele();
    bctx.clearRect(0, 0, GRANDE, GRANDE);
    bctx.fillText(emoji, GRANDE / 2, GRANDE / 2);

    // riquadro dei pixel visibili, da adattare (centrato) al lato dello sprite
    const alfa = bctx.getImageData(0, 0, GRANDE, GRANDE).data;
    let x0 = GRANDE, y0 = GRANDE, x1 = -1, y1 = -1;
    for (let y = 0; y < GRANDE; y++) {
      for (let x = 0; x < GRANDE; x++) {
        if (alfa[(y * GRANDE + x) * 4 + 3] > 20) {
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) { x0 = y0 = 0; x1 = y1 = GRANDE - 1; }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, lato = Math.max(bw, bh);

    const L = SPRITE_LATO;
    sctx.clearRect(0, 0, L, L);
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    const k = L / lato;
    sctx.drawImage(big, x0, y0, bw, bh,
      Math.round((L - bw * k) / 2), Math.round((L - bh * k) / 2), Math.round(bw * k), Math.round(bh * k));
    const src = sctx.getImageData(0, 0, L, L).data;

    const W = L + 2;
    const out = new ImageData(W, W);
    const pieno = new Uint8Array(W * W);
    for (let y = 0; y < L; y++) {
      for (let x = 0; x < L; x++) {
        const i = (y * L + x) * 4;
        if (src[i + 3] < 110) continue;
        const c = coloreVicino(src[i], src[i + 1], src[i + 2]);
        const j = (y + 1) * W + (x + 1);
        pieno[j] = 1;
        out.data[j * 4] = c[0]; out.data[j * 4 + 1] = c[1]; out.data[j * 4 + 2] = c[2]; out.data[j * 4 + 3] = 255;
      }
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const j = y * W + x;
        if (pieno[j]) continue;
        if ((x > 0 && pieno[j - 1]) || (x < W - 1 && pieno[j + 1]) ||
            (y > 0 && pieno[j - W]) || (y < W - 1 && pieno[j + W])) {
          out.data[j * 4] = 20; out.data[j * 4 + 1] = 12; out.data[j * 4 + 2] = 10; out.data[j * 4 + 3] = 255;
        }
      }
    }
    const cv = document.createElement('canvas');
    cv.width = cv.height = W;
    cv.getContext('2d').putImageData(out, 0, 0);
    cacheSprite.set(emoji, cv);
    return cv;
  }

  function disegnaSprite(canvas, emoji) {
    const src = spriteCanvas(emoji);
    canvas.width = src.width;
    canvas.height = src.height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(src, 0, 0);
  }

  // ---------------- Scena notturna (sfondo) ----------------
  const Scena = (() => {
    const cv = document.getElementById('scena');
    const ctx = cv.getContext('2d');
    const SCALA = 3;
    const CIELO = ['#0c0817', '#100a1e', '#150e28', '#1b1233', '#22173f', '#2c1c4a', '#3a2252', '#4b2958', '#5e305b'];
    let W = 0, H = 0, suolo = 0;
    let fondale = null;
    let stelle = [], nuvole = [], passanti = [];
    let ultimo = 0, prossimo = 0;
    const PIEDI = 9;  // i passanti camminano su un sentiero davanti al prato

    const rnd = (a, b) => a + Math.random() * (b - a);

    // il fondale si ridisegna a ogni resize (anche quando sul telefono compare o sparisce
    // la barra degli indirizzi): con un seme fisso colline e finestre restano le stesse
    const SEME = (Math.random() * 2 ** 32) >>> 0;
    let casoFisso = Math.random;
    function semina(seme) {
      let a = seme;
      casoFisso = () => {   // mulberry32
        a = (a + 0x6d2b79f5) | 0;
        let x = Math.imul(a ^ (a >>> 15), 1 | a);
        x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
        return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
      };
    }
    const rndFisso = (a, b) => a + casoFisso() * (b - a);

    function profilo(n, base, ampiezza, scale) {
      const fasi = scale.map(() => rndFisso(0, Math.PI * 2));
      return Array.from({ length: n }, (_, x) =>
        Math.round(base - scale.reduce((s, k, i) => s + Math.sin(x / k + fasi[i]) * ampiezza / (i + 1), 0)));
    }

    function preparaFondale() {
      semina(SEME);
      fondale = fondale || document.createElement('canvas');
      fondale.width = W;
      fondale.height = H;
      const f = fondale.getContext('2d');

      // cielo a bande con bordo retinato
      const banda = Math.ceil(suolo / CIELO.length);
      CIELO.forEach((c, i) => { f.fillStyle = c; f.fillRect(0, i * banda, W, banda); });
      for (let i = 1; i < CIELO.length; i++) {
        f.fillStyle = CIELO[i - 1];
        const y0 = i * banda;
        for (let y = y0; y < y0 + 2; y++) for (let x = (y % 2); x < W; x += 2) f.fillRect(x, y, 1, 1);
      }

      // luna con alone
      const lx = Math.round(W * 0.82), ly = Math.round(suolo * 0.22), r = 9;
      f.fillStyle = 'rgba(255, 209, 102, .07)';
      for (let k = 1; k <= 3; k++) {
        const rr = r + k * 4;
        for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) {
          const d = x * x + y * y;
          if (d <= rr * rr && d > (rr - 4) * (rr - 4)) f.fillRect(lx + x, ly + y, 1, 1);
        }
      }
      f.fillStyle = '#f3ead7';
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) f.fillRect(lx + x, ly + y, 1, 1);
      f.fillStyle = '#d9cdb2';
      [[-3, -2, 2], [3, 2, 3], [-1, 5, 1]].forEach(([dx, dy, s]) => f.fillRect(lx + dx, ly + dy, s, s));

      // colline lontane (con finestre accese) e vicine
      const lontane = profilo(W, suolo - 22, 10, [37, 17, 7]);
      const vicine = profilo(W, suolo - 8, 7, [23, 11, 5]);
      f.fillStyle = '#1a1233';
      lontane.forEach((h, x) => f.fillRect(x, h, 1, suolo - h));
      f.fillStyle = '#ffb547';
      for (let i = 0; i < W / 40; i++) {
        const x = Math.floor(rndFisso(0, W));
        f.fillRect(x, lontane[x] + 3 + Math.floor(rndFisso(0, 6)), 1, 1);
      }
      f.fillStyle = '#120c24';
      vicine.forEach((h, x) => f.fillRect(x, h, 1, suolo - h));

      // prato con fili d'erba e un sentiero
      f.fillStyle = '#1a1233';
      f.fillRect(0, suolo, W, H - suolo);
      f.fillStyle = '#54478a';
      f.fillRect(0, suolo, W, 1);
      f.fillStyle = '#2c2050';
      for (let x = 0; x < W; x += 3) if (casoFisso() < 0.5) f.fillRect(x, suolo - 1, 1, 1);
      f.fillStyle = '#140e26';
      f.fillRect(0, suolo + 4, W, H - suolo - 4);
      f.fillStyle = '#1d1538';
      f.fillRect(0, suolo + PIEDI - 1, W, 2);
    }

    function nuovaNuvola(x) {
      const w = Math.floor(rnd(18, 40));
      return { x, y: Math.floor(rnd(6, suolo * 0.45)), w, vel: rnd(0.6, 1.6), alta: Math.random() < 0.5 };
    }

    // stelle e nuvole hanno posizioni in frazioni dello schermo: a un resize si spostano
    // in proporzione invece di rinascere a caso; se ne servono di più se ne aggiungono
    let tutteStelle = [];
    function ridimensiona() {
      const w = Math.ceil(window.innerWidth / SCALA);
      const h = Math.ceil(window.innerHeight / SCALA);
      if (w === W && h === H && fondale) return;
      W = w; H = h;
      cv.width = W;
      cv.height = H;
      suolo = Math.floor(H * 0.86);
      const nStelle = Math.floor((W * suolo) / 260);
      while (tutteStelle.length < nStelle) {
        tutteStelle.push({ fx: Math.random(), fy: Math.random() * 0.75, fase: rnd(0, 6.28), vel: rnd(0.6, 2.2), grande: Math.random() < 0.08 });
      }
      stelle = tutteStelle.slice(0, nStelle).map((st) => ({ ...st, x: Math.floor(st.fx * W), y: Math.floor(st.fy * suolo) }));
      const nNuvole = Math.max(3, Math.floor(W / 110));
      nuvole = nuvole.slice(0, nNuvole).map((n) => ({ ...n, y: Math.min(n.y, Math.floor(suolo * 0.45)) }));
      while (nuvole.length < nNuvole) nuvole.push(nuovaNuvola(rnd(-40, W)));
      passanti = passanti.filter((p) => p.x < W);
      preparaFondale();
      disegna(performance.now());
    }

    // Ogni passante ha un modo di muoversi: velocità (px/s sul canvas ridotto) e frequenza
    const STILI = {
      passo:    { peso: 3, vel: [5, 11] },   // camminata con saltellino di 1px
      saltello: { peso: 3, vel: [9, 15] },   // salti ad arco, si schiaccia quando atterra
      rotola:   { peso: 2, vel: [10, 16] },  // gira su se stesso a scatti di 90°
      fluttua:  { peso: 2, vel: [3, 6] },    // vola basso ondeggiando
      sosta:    { peso: 2, vel: [6, 10] },   // cammina, si ferma, due saltelli, riparte
    };
    const SACCO_STILI = Object.entries(STILI).flatMap(([nome, st]) => Array(st.peso).fill(nome));

    function aggiungiPassante() {
      const o = OGGETTI[Math.floor(Math.random() * OGGETTI.length)];
      const img = spriteCanvas(o.emoji);
      const dir = Math.random() < 0.5 ? 1 : -1;
      const stile = SACCO_STILI[Math.floor(Math.random() * SACCO_STILI.length)];
      passanti.push({
        img, dir, stile,
        x: dir > 0 ? -img.width : W,
        vel: rnd(...STILI[stile].vel),
        fase: Math.random() * 10,
        t: 0,                   // tempo di vita, in secondi
        alto: 0,                // px sollevato da terra
        angolo: 0,              // rotazione (solo "rotola")
        schiaccia: false,       // appena atterrato
        balzo: rnd(5, 10),      // altezza del salto ("saltello")
        ritmo: rnd(0.6, 0.85),  // durata di un salto ("saltello")
        pausa: rnd(1.5, 3),     // prossima sosta ("sosta")
      });
    }

    // muove un passante di dt secondi secondo il suo stile
    function muoviPassante(p, dt) {
      p.t += dt;
      p.schiaccia = false;
      switch (p.stile) {
        case 'saltello': {
          const u = (p.t % p.ritmo) / p.ritmo;   // 0..1 dentro un salto
          const ARIA = 0.75;                     // l'ultimo quarto è a terra
          if (u < ARIA) {
            const v = u / ARIA;
            p.alto = Math.round(4 * p.balzo * v * (1 - v));
            p.x += p.dir * p.vel * dt / ARIA;
          } else {
            p.alto = 0;
            p.schiaccia = u < ARIA + 0.12;
          }
          break;
        }
        case 'rotola':
          p.x += p.dir * p.vel * dt;
          p.angolo = Math.floor((p.t * p.vel) / (p.img.width * 0.4)) % 4 * (Math.PI / 2) * p.dir;
          p.alto = 0;
          break;
        case 'fluttua':
          p.x += p.dir * p.vel * dt;
          p.alto = Math.round(7 + 3 * Math.sin(p.t * 2.2 + p.fase));
          break;
        case 'sosta': {
          const SOSTA = 1.1;
          if (p.t < p.pausa) {
            p.x += p.dir * p.vel * dt;
            p.alto = Math.floor(p.t * 6 + p.fase) % 2;
          } else if (p.t < p.pausa + SOSTA) {
            const u = ((p.t - p.pausa) / SOSTA) * 2 % 1;   // due saltelli sul posto
            p.alto = Math.round(4 * 4 * u * (1 - u));
            p.schiaccia = u > 0.9;
          } else {
            p.t = 0;
            p.pausa = rnd(1.5, 3);
            p.alto = 0;
          }
          break;
        }
        default: // passo
          p.x += p.dir * p.vel * dt;
          p.alto = Math.floor(p.t * 6 + p.fase) % 2;
      }
    }

    function disegna(t) {
      if (!fondale) return;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(fondale, 0, 0);
      const s = t / 1000;

      for (const st of stelle) {
        const b = Math.sin(s * st.vel + st.fase);
        if (b < -0.2) continue;
        ctx.fillStyle = b > 0.6 ? '#f3ead7' : '#9a8fb8';
        ctx.fillRect(st.x, st.y, 1, 1);
        if (st.grande && b > 0.5) {
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(st.x - 1, st.y, 3, 1);
          ctx.fillRect(st.x, st.y - 1, 1, 3);
        }
      }

      ctx.fillStyle = 'rgba(84, 71, 138, .35)';
      for (const n of nuvole) {
        const x = Math.round(n.x);
        ctx.fillRect(x, n.y + 3, n.w, 4);
        ctx.fillRect(x + 4, n.y + 1, n.w - 10, 3);
        ctx.fillRect(x + Math.floor(n.w * 0.3), n.y - 1, Math.floor(n.w * 0.35), 3);
        if (n.alta) ctx.fillRect(x + Math.floor(n.w * 0.55), n.y - 2, Math.floor(n.w * 0.2), 2);
      }

      for (const p of passanti) {
        const w = p.img.width, h = p.img.height;
        const x = Math.round(p.x);
        const terra = suolo + PIEDI + 2;   // dove poggiano i piedi

        // ombra: si restringe e sbiadisce quando il passante è in aria
        const ombra = Math.max(2, w - 8 - p.alto * 2);
        ctx.fillStyle = `rgba(10, 6, 20, ${Math.max(0.2, 0.6 - p.alto * 0.04)})`;
        ctx.fillRect(Math.round(x + (w - ombra) / 2), suolo + PIEDI + 1, ombra, 1);

        // schiacciato all'atterraggio: più largo e più basso, sempre appoggiato a terra
        const sx = p.schiaccia ? 1.2 : 1;
        const sy = p.schiaccia ? 0.78 : 1;
        ctx.save();
        ctx.translate(x + w / 2, Math.round(terra - p.alto - (h * sy) / 2));
        if (p.dir < 0) ctx.scale(-1, 1);
        if (p.angolo) ctx.rotate(p.angolo);
        ctx.scale(sx, sy);
        ctx.drawImage(p.img, -w / 2, -h / 2);
        ctx.restore();
      }
    }

    function aggiorna(dt) {
      for (const n of nuvole) {
        n.x += n.vel * dt;
        if (n.x > W + 4) Object.assign(n, nuovaNuvola(-n.w - 4));
      }
      for (const p of passanti) muoviPassante(p, dt);

      passanti = passanti.filter((p) => p.x > -p.img.width - 2 && p.x < W + 2);
    }

    function ciclo(t) {
      if (!document.hidden && t - ultimo > 1000 / 15) {
        const dt = ultimo ? Math.min(0.2, (t - ultimo) / 1000) : 0;
        ultimo = t;
        if (t > prossimo && passanti.length < 5) {
          aggiungiPassante();
          prossimo = t + rnd(1800, 4200);
        }

        aggiorna(dt);
        disegna(t);
      }
      requestAnimationFrame(ciclo);
    }

    function avvia() {
      ridimensiona();
      // più eventi resize nello stesso fotogramma valgono uno solo
      let inCoda = false;
      window.addEventListener('resize', () => {
        if (inCoda) return;
        inCoda = true;
        requestAnimationFrame(() => { inCoda = false; ridimensiona(); });
      });
      for (let i = 0; i < 3; i++) {
        aggiungiPassante();
        passanti[passanti.length - 1].x = rnd(W * 0.1, W * 0.9);
      }
      disegna(performance.now());
      if (!fermo) requestAnimationFrame(ciclo);
    }

    return { avvia };
  })();

  // ---------------- Audio 8-bit ----------------
  let audioCtx = null;
  let audioAttivo = memoria.leggi(CHIAVE_AUDIO) !== 'off';
  // chi aveva spento tutto il suono prima che esistesse il tasto della musica la trova spenta
  let musicaAttiva = (memoria.leggi(CHIAVE_MUSICA) || memoria.leggi(CHIAVE_AUDIO)) !== 'off';

  // iPhone: senza questo, col tasto laterale su "silenzioso" il browser tace del tutto.
  // 'playback' è il tipo dei giochi e dei lettori musicali (Safari 17+; altrove non c'è e non serve)
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* niente */ }

  // i telefoni accendono l'audio solo durante un gesto vero (fine del tocco, click, tasto):
  // al primo si crea il contesto e si suona un campione muto, così poi i suoni partono anche dal timer
  function sbloccaAudio() {
    if (!audioAttivo) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const muto = audioCtx.createBufferSource();
      muto.buffer = audioCtx.createBuffer(1, 1, 22050);
      muto.connect(audioCtx.destination);
      muto.start(0);
    } catch (e) { /* audio non disponibile */ }
  }
  ['pointerup', 'touchend', 'click', 'keydown'].forEach((tipo) => document.addEventListener(tipo, () => {
    if (audioAttivo && (!audioCtx || audioCtx.state !== 'running')) sbloccaAudio();
  }, true));

  function bip(freq, inizio = 0, durata = 0.08, tipo = 'square', vol = 0.05) {
    if (!audioAttivo) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const t = audioCtx.currentTime + inizio;
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = tipo;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
      o.connect(g).connect(audioCtx.destination);
      o.start(t);
      o.stop(t + durata + 0.02);
    } catch (e) { /* audio non disponibile */ }
  }

  const SUONI = {
    sposta: () => bip(880, 0, 0.03, 'square', 0.03),
    pesca: () => { bip(392, 0, 0.05, 'triangle', 0.08); bip(523, 0.05, 0.06, 'triangle', 0.08); },
    giusto: (serie) => {
      const base = 523 * 2 ** (Math.min(serie, 12) / 12); // sale di tono con la serie
      [1, 1.25, 1.5].forEach((m, i) => bip(base * m, i * 0.06));
    },
    sbagliato: () => [330, 262, 196].forEach((f, i) => bip(f, i * 0.1, 0.14, 'triangle', 0.09)),
    tic: () => bip(1500, 0, 0.02, 'square', 0.025),
    start: () => [523, 659, 784, 1047].forEach((f, i) => bip(f, i * 0.07)),
    vittoria: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => bip(f, i * 0.1, 0.12)),
    gameover: () => [392, 370, 349, 330, 262].forEach((f, i) => bip(f, i * 0.16, 0.18, 'triangle', 0.09)),
    // rarità svelata (dopo il suono di "giusto"): più è rara, più è lungo il jingle
    rarita: (r) => {
      const note = [[], [1568, 2093], [1319, 1568, 2093, 2637],
        [784, 988, 1175, 1568, 1976, 2349], [523, 659, 784, 1047, 784, 1047, 1319, 1568, 2093]][r];
      note.forEach((f, i) => bip(f, 0.22 + i * (r === 4 ? 0.09 : 0.06), r === 4 ? 0.12 : 0.07, r >= 3 ? 'triangle' : 'square', 0.05));
    },
  };

  // effetti delle serie (combo.js): gli servono i suoni
  if (window.Combo) window.Combo.collega({ bip });

  // ---------------- DOM ----------------
  const $ = (id) => document.getElementById(id);
  const el = {
    vite: $('hud-vite'), punti: $('hud-punti'), combo: $('hud-combo'),
    audio: $('btn-audio'), audioTitolo: $('btn-audio-titolo'),
    musica: $('btn-musica'), musicaTitolo: $('btn-musica-titolo'),
    categorie: $('scelta-categoria'), chipRecord: $('chip-record'),
    giornalieraInfo: $('giornaliera-info'), infinitaInfo: $('infinita-info'),
    nomeSfida: $('nome-sfida'), verso: $('verso'),
    pescata: $('carta-pescata'), palco: document.querySelector('#schermo-gioco .palco'), messaggio: $('messaggio'), timerBarra: $('timer-barra'),
    mazzo: $('mazzo'), molt: $('moltiplicatore'),
    estremoMeno: $('estremo-meno'), estremoPiu: $('estremo-piu'), fila: $('fila'), schermoGioco: $('schermo-gioco'),
    fineTitolo: $('fine-titolo'), fineData: $('fine-data'), fineTimbro: $('fine-timbro'),
    fineSfida: $('fine-sfida'), fineGiuste: $('fine-giuste'), fineSerie: $('fine-serie'),
    fineBonus: $('fine-bonus'), fineTotale: $('fine-totale'), fineRecord: $('fine-record'),
    fineFila: $('fine-fila'), fineMeno: $('fine-meno'), finePiu: $('fine-piu'),
    fineScala: $('fine-scala'), fineCondiviso: $('fine-condiviso'),
  };

  function mostraSchermo(id) {
    document.querySelectorAll('.schermo').forEach((s) => s.classList.toggle('attivo', s.id === id));
    window.scrollTo(0, 0);
    if (window.Musica) window.Musica.schermo(id); // musica di sottofondo (musica.js)
  }

  const leggiRecord = (g) => Number(memoria.leggi(CHIAVE_RECORD + RECORD_INFINITA + g) || 0);
  const partiteGiocate = () => Number(memoria.leggi(CHIAVE_PARTITE) || 0);

  // ---------------- Stato ----------------
  const stato = {
    partita: 0,     // id della partita in corso: i timer di partite vecchie si ignorano
    scelta: null,
    modo: 'infinita', // 'infinita', 'giornaliera' o 'relax' (senza timer, vite e punti)
    sfida: null,     // sfida del giorno in corso: { data, tema, g, mazzo }
    g: null,
    totaleCarte: 0,
    mazzo: [],
    fila: [],
    corrente: null,
    vite: VITE,
    punti: 0,
    serie: 0,
    serieMax: 0,
    giuste: 0,
    esiti: [],
    slotAttivo: 0,
    inAttesa: false,
    timer: null,
    scadenza: 0,
  };

  const moltiplicatore = () => Math.min(5, 1 + Math.floor(stato.serie / 3));

  function aggiornaHud() {
    el.vite.innerHTML = '♥'.repeat(stato.vite) + `<span class="persa">${'♥'.repeat(VITE - stato.vite)}</span>`;
    el.punti.textContent = stato.punti;
    el.combo.textContent = stato.serie;
    const m = moltiplicatore();
    el.molt.textContent = m > 1 ? t('serieX', m) : '';
  }

  function aggiornaAudioBtn() {
    el.audio.classList.toggle('spento', !audioAttivo);
    el.audioTitolo.textContent = audioAttivo ? t('suonoOn') : t('suonoOff');
    el.audio.setAttribute('aria-pressed', String(audioAttivo));
    el.musica.classList.toggle('spento', !musicaAttiva);
    el.musicaTitolo.textContent = musicaAttiva ? t('musicaOn') : t('musicaOff');
    el.musica.setAttribute('aria-pressed', String(musicaAttiva));
  }

  function cambiaAudio() {
    audioAttivo = !audioAttivo;
    memoria.scrivi(CHIAVE_AUDIO, audioAttivo ? 'on' : 'off');
    aggiornaAudioBtn();
    SUONI.sposta();
  }

  function cambiaMusica() {
    musicaAttiva = !musicaAttiva;
    memoria.scrivi(CHIAVE_MUSICA, musicaAttiva ? 'on' : 'off');
    aggiornaAudioBtn();
    if (window.Musica) window.Musica.attiva(musicaAttiva);
  }

  // ---------------- Etichette (carte) ----------------
  // una carta per ogni valore della grandezza g: un oggetto può averne più d'uno
  // (Giove: un giro intorno al Sole e un giro su se stesso), distinti dalla nota
  // i = posizione del valore in valoriDi (identifica la carta nella collezione), r = rarità
  function carteDi(oggetto, g) {
    return window.valoriDi(oggetto, g).map(({ v, nota }, i) => ({ o: oggetto, v, nota, i, r: raritaDi(oggetto.id, g, i) }));
  }
  // rarità del valore i della grandezza g di un oggetto (data/rarita.js; se manca, comune)
  function raritaDi(id, g, i = 0) {
    const r = window.RARITA && window.RARITA[g] && window.RARITA[g][id];
    return (Array.isArray(r) ? r[i] : i === 0 ? r : 0) || 0;
  }
  // classe rarita-N sulla foto, più gli elementi decorativi (angoli e scintille delle epiche e
  // leggendarie, gemma col simbolo); l'aspetto è nella sezione "Rarità" in fondo a style.css
  const SIMBOLI_RARITA = ['●', '◆', '★', '✸', '✦'];
  function decoraRarita(div, r, gemma = true) {
    for (let k = 0; k < 5; k++) div.classList.toggle(`rarita-${k}`, k === r);
    div.querySelectorAll(':scope > .deco-rarita').forEach((x) => x.remove());
    const aggiungi = (classe, testo) => {
      const e = document.createElement('i');
      e.className = 'deco-rarita ' + classe;
      e.setAttribute('aria-hidden', 'true');
      if (testo) e.textContent = testo;
      div.append(e);
    };
    if (gemma && r > 0) aggiungi('gemma', SIMBOLI_RARITA[r]);
    if (r >= 3) for (let k = 1; k <= 4; k++) aggiungi(`angolo a${k}`);
    if (r >= 3) for (let k = 1; k <= (r === 4 ? 6 : 2); k++) aggiungi(`scintilla s${k}`);
  }
  const contaCarte = (oggetti, g) => oggetti.reduce((n, o) => n + window.valoriDi(o, g).length, 0);
  // nome della carta nei testi ("va tra … e …"): se l'oggetto ha più valori per questa grandezza,
  // aggiunge la nota, così due carte "Giove" nella stessa fila si distinguono
  function nomeCarta(c, g = stato.g) {
    return c.nota && window.valoriDi(c.o, g).length > 1 ? `${c.o.nome} (${c.nota})` : c.o.nome;
  }

  function riempiEtichetta(div, c, g, nascosta) {
    div.innerHTML = '';
    div.style.setProperty('--rot', div.classList.contains('grande') ? '-2deg' : rotazione(c.o.id));
    const cv = document.createElement('canvas');
    cv.className = 'sprite';
    disegnaSprite(cv, c.o.emoji);
    const nome = document.createElement('div');
    nome.className = 'nome';
    nome.textContent = c.o.nome;
    div.append(cv, nome);
    // la nota di chiarimento serve solo sulla carta pescata, dove bisogna decidere;
    // sulle foto già appese resta consultabile passandoci sopra col mouse
    const grande = div.classList.contains('grande');
    if (c.nota && !grande) div.title = c.nota;
    else div.removeAttribute('title');
    if (c.nota && grande) {
      const nota = document.createElement('div');
      nota.className = 'nota';
      nota.textContent = c.nota;
      div.append(nota);
    }
    const val = document.createElement('div');
    val.className = 'valore';
    const timbro = document.createElement('span');
    timbro.className = 'timbro-valore' + (nascosta ? ' nascosto' : '');
    timbro.innerHTML = nascosta ? '???' : htmlMisura(g, c.v);
    val.append(timbro);
    div.append(val);
    // in partita la rarità si vede solo per le carte già nella collezione o svelate in questa partita
    decoraRarita(div, rivelata(c, g) ? c.r : 0);
    if (!nascosta) adattaMisura(timbro);
    return timbro;
  }

  function elementoEtichetta(c, g) {
    const div = document.createElement('div');
    div.className = 'etichetta';
    riempiEtichetta(div, c, g, false);
    return div;
  }

  // ---------------- Fila ----------------
  function disegnaFila(evidenzia) {
    const giaScorsa = el.fila.scrollLeft;   // ridisegnando, la fila resta dov'era
    el.fila.innerHTML = '';
    for (let i = 0; i <= stato.fila.length; i++) {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'slot';
      slot.dataset.indice = i;
      slot.setAttribute('aria-label', descriviSlot(i));
      slot.addEventListener('click', () => piazza(i));
      slot.addEventListener('mouseenter', () => { stato.slotAttivo = i; evidenziaSlot(); });
      slot.addEventListener('focus', () => { stato.slotAttivo = i; evidenziaSlot(); });
      // carta fantasma: si vede nello spazio scelto (.slot.attivo), che si allarga per farle posto
      const fantasma = document.createElement('span');
      fantasma.className = 'fantasma';
      fantasma.setAttribute('aria-hidden', 'true');
      fantasma.innerHTML = '<span class="fantasma-foto"></span>';
      slot.append(fantasma);
      el.fila.append(slot);
      if (i < stato.fila.length) {
        const c = stato.fila[i];
        const div = elementoEtichetta(c, stato.g);
        if (evidenzia && evidenzia.carta === c) {
          div.classList.add('nuova', evidenzia.ok ? 'giusta' : 'sbagliata');
          const t = document.createElement('span');
          t.className = 'timbro ' + (evidenzia.ok ? 'ok' : 'ko');
          t.textContent = evidenzia.testo;
          div.append(t);
        }
        el.fila.append(div);
      }
    }
    el.fila.scrollLeft = giaScorsa;
    aggiornaOmbre();
    evidenziaSlot();
  }

  // lo spazio del filo più vicino, in orizzontale, alla x data (coordinate dello schermo)
  function slotVicinoA(x) {
    let migliore = stato.slotAttivo, dMin = Infinity;
    el.fila.querySelectorAll('.slot').forEach((s, i) => {
      const q = s.getBoundingClientRect();
      const d = Math.abs(q.left + q.width / 2 - x);
      if (d < dMin) { dMin = d; migliore = i; }
    });
    return migliore;
  }

  // lo spazio del filo più vicino al centro della parte visibile
  function slotAlCentro() {
    const r = el.fila.getBoundingClientRect();
    return slotVicinoA(r.left + r.width / 2);
  }

  // ---------------- Scorrimento della fila ----------------
  // Le foto stanno su una sola riga: col mouse vicino a un bordo la fila scorre da quella
  // parte, più veloce quanto più il mouse è vicino al bordo (anche oltre, fino al lato dello schermo).
  // Col dito e col trackpad scorre da sola (overflow-x in style.css).
  const BORDO_FRAZIONE = 0.18;            // parte della larghezza della fila sensibile, per lato
  const BORDO_MIN = 60, BORDO_MAX = 190;  // px
  const BORDO_FASCIA = 40;                // px sopra e sotto la fila in cui vale ancora
  const SCORRI_VEL = 1100;                // px/s col mouse proprio sul bordo
  const scorri = { vel: 0, pos: 0, ultimo: 0, inCorso: false };

  function aggiornaOmbre() {
    const f = el.fila;
    const max = f.scrollWidth - f.clientWidth;
    f.classList.toggle('oltre-sx', f.scrollLeft > 2);
    f.classList.toggle('oltre-dx', f.scrollLeft < max - 2);
  }

  function passoScorrimento(t) {
    const f = el.fila;
    const max = f.scrollWidth - f.clientWidth;
    if (!scorri.vel || max <= 0 || !el.schermoGioco.classList.contains('attivo')) {
      scorri.inCorso = false;
      return;
    }
    const dt = scorri.ultimo ? Math.min(0.05, (t - scorri.ultimo) / 1000) : 0;
    scorri.ultimo = t;
    // posizione tenuta a virgola mobile: scrollLeft arrotonda e i passi piccoli si perderebbero
    if (Math.abs(f.scrollLeft - scorri.pos) > 2) scorri.pos = f.scrollLeft;
    scorri.pos = Math.max(0, Math.min(max, scorri.pos + scorri.vel * dt));
    f.scrollLeft = scorri.pos;
    if (trascina.attiva) aggiornaBersaglio();   // la fila scorre sotto il dito
    // arrivati in fondo ci si ferma: ripartirà al prossimo movimento del mouse
    if ((scorri.vel > 0 && scorri.pos >= max) || (scorri.vel < 0 && scorri.pos <= 0)) {
      scorri.inCorso = false;
      return;
    }
    requestAnimationFrame(passoScorrimento);
  }

  // velocità di scorrimento per un puntatore in (x, y): 0 se non è vicino a un bordo della fila
  function velocitaBordo(x, y, fascia) {
    const f = el.fila;
    if (!el.schermoGioco.classList.contains('attivo') || f.scrollWidth <= f.clientWidth) return 0;
    const r = f.getBoundingClientRect();
    if (y < r.top - fascia || y > r.bottom + fascia) return 0;
    const zona = Math.max(BORDO_MIN, Math.min(BORDO_MAX, r.width * BORDO_FRAZIONE));
    let forza = 0;
    if (x > r.right - zona) forza = Math.min(1, (x - (r.right - zona)) / zona);
    else if (x < r.left + zona) forza = -Math.min(1, (r.left + zona - x) / zona);
    return Math.sign(forza) * forza * forza * SCORRI_VEL;  // parte piano, poi accelera
  }

  function avviaScorrimento() {
    if (!scorri.vel || scorri.inCorso) return;
    scorri.inCorso = true;
    scorri.ultimo = 0;
    scorri.pos = el.fila.scrollLeft;
    requestAnimationFrame(passoScorrimento);
  }

  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    scorri.vel = velocitaBordo(e.clientX, e.clientY, BORDO_FASCIA);
    avviaScorrimento();
  });
  // il mouse esce dalla finestra: ci si ferma
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) scorri.vel = 0; });

  // ---------------- Trascinamento (touch) ----------------
  // Col dito la foto pescata si trascina sul filo: lo spazio sotto il dito si accende e,
  // vicino ai bordi, la fila scorre da sola. Lasciata sul filo, si appende lì; lasciata
  // altrove, torna al suo posto. Un tocco senza movimento non fa niente (si può ancora
  // toccare lo spazio tra due foto). Col mouse non si trascina.
  const TRASCINA_SOGLIA = 8;    // px di movimento prima che un tocco diventi trascinamento
  const TRASCINA_FASCIA = 90;   // px sopra e sotto la fila in cui la foto si può lasciare
  const TRASCINA_SOPRA = 50;    // px di cui la foto sta sopra il dito, per vederla
  const trascina = { id: null, attiva: false, sopra: false, x0: 0, y0: 0, cx: 0, cy: 0, x: 0, y: 0 };

  function aggiornaBersaglio() {
    const r = el.fila.getBoundingClientRect();
    trascina.sopra = trascina.y > r.top - TRASCINA_FASCIA && trascina.y < r.bottom + TRASCINA_FASCIA;
    el.fila.classList.toggle('bersaglio', trascina.sopra);
    if (!trascina.sopra) return;
    const i = slotVicinoA(trascina.x);
    if (i !== stato.slotAttivo) {
      stato.slotAttivo = i;
      evidenziaSlot();
      SUONI.sposta();
    }
  }

  function fineTrascina(lascia) {
    if (trascina.id === null) return;
    const id = trascina.id, era = trascina.attiva;
    trascina.id = null;
    trascina.attiva = false;
    try { el.pescata.releasePointerCapture(id); } catch (e) { /* già rilasciato */ }
    scorri.vel = 0;
    el.fila.classList.remove('bersaglio');
    el.palco.classList.remove('in-trascina');
    el.pescata.classList.remove('trascinata');
    if (era && lascia && trascina.sopra && stato.inAttesa) {
      // appesa: la foto grande sparisce subito, il valore si legge sulla foto nel filo
      el.pescata.classList.add('lasciata');
      el.pescata.style.translate = '';
      piazza(stato.slotAttivo);
    } else {
      el.pescata.style.translate = '';   // torna al suo posto (transizione in style.css)
    }
  }

  el.pescata.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !stato.inAttesa || trascina.id !== null) return;
    trascina.id = e.pointerId;
    trascina.attiva = false;
    trascina.x0 = e.clientX;
    trascina.y0 = e.clientY;
    try { el.pescata.setPointerCapture(e.pointerId); } catch (err) { /* niente */ }
  });

  el.pescata.addEventListener('pointermove', (e) => {
    if (e.pointerId !== trascina.id) return;
    if (!stato.inAttesa) { fineTrascina(false); return; }   // tempo scaduto durante il trascinamento
    trascina.x = e.clientX;
    trascina.y = e.clientY;
    if (!trascina.attiva) {
      if (Math.hypot(trascina.x - trascina.x0, trascina.y - trascina.y0) < TRASCINA_SOGLIA) return;
      trascina.attiva = true;
      const r = el.pescata.getBoundingClientRect();
      trascina.cx = r.left + r.width / 2;
      trascina.cy = r.top + r.height / 2;
      el.pescata.classList.add('trascinata');
      el.palco.classList.add('in-trascina');
    }
    el.pescata.style.translate = `${trascina.x - trascina.cx}px ${trascina.y - trascina.cy - TRASCINA_SOPRA}px`;
    aggiornaBersaglio();
    scorri.vel = trascina.sopra ? velocitaBordo(trascina.x, trascina.y, TRASCINA_FASCIA) : 0;
    avviaScorrimento();
  });

  el.pescata.addEventListener('pointerup', (e) => { if (e.pointerId === trascina.id) fineTrascina(true); });
  el.pescata.addEventListener('pointercancel', (e) => { if (e.pointerId === trascina.id) fineTrascina(false); });
  el.pescata.addEventListener('lostpointercapture', (e) => { if (e.pointerId === trascina.id) fineTrascina(true); });

  function descriviSlot(i) {
    const f = stato.fila;
    if (i === 0) return t('slotPrima', nomeCarta(f[0]));
    if (i === f.length) return t('slotDopo', nomeCarta(f[f.length - 1]));
    return t('slotTra', nomeCarta(f[i - 1]), nomeCarta(f[i]));
  }

  function evidenziaSlot() {
    el.fila.querySelectorAll('.slot').forEach((s) => {
      s.classList.toggle('attivo', Number(s.dataset.indice) === stato.slotAttivo);
    });
  }

  // ---------------- Timer ----------------
  function avviaTimer() {
    fermaTimer();
    stato.scadenza = performance.now() + SECONDI_PER_CARTA * 1000;
    let ultimoSecondo = SECONDI_PER_CARTA;
    stato.timer = setInterval(() => {
      const resto = Math.max(0, stato.scadenza - performance.now());
      const frazione = resto / (SECONDI_PER_CARTA * 1000);
      el.timerBarra.style.width = `${Math.ceil(frazione * 40) / 40 * 100}%`;
      el.timerBarra.classList.toggle('medio', frazione < 0.5 && frazione >= 0.25);
      el.timerBarra.classList.toggle('basso', frazione < 0.25);
      const sec = Math.ceil(resto / 1000);
      if (sec < ultimoSecondo && sec <= 5 && sec > 0) SUONI.tic();
      ultimoSecondo = sec;
      if (resto <= 0) piazza(null);
    }, 50);
  }

  function fermaTimer() {
    if (stato.timer) clearInterval(stato.timer);
    stato.timer = null;
  }

  const secondiRimasti = () => Math.max(0, (stato.scadenza - performance.now()) / 1000);

  // esegue fn dopo ms, solo se la partita è ancora la stessa
  function dopo(ms, fn) {
    const id = stato.partita;
    setTimeout(() => { if (stato.partita === id) fn(); }, ms);
  }

  // ---------------- Flusso di gioco ----------------
  // pesca a caso fino a "quante" carte della grandezza g, scartando quelle troppo
  // vicine (meno di DISTANZA_MINIMA volte, o meno di un anno per le date) a una carta già scelta
  function scegliCarte(g, quante, oggetti = OGGETTI, rnd = Math.random) {
    const scelte = [];
    for (const c of mescola(oggetti.flatMap((o) => carteDi(o, g)), rnd)) {
      if (scelte.length >= quante) break;
      if (scelte.every((s) => distinte(g, s.v, c.v))) scelte.push(c);
    }
    return scelte;
  }

  // ---------------- Sfida del giorno ----------------
  // Ogni giorno un tema (data/temi.js) e una grandezza, con le stesse carte per tutti:
  // tutto si ricava dalla data con un generatore a seme, senza server.

  // generatore pseudocasuale con seme (hash del testo + mulberry32)
  function casualeConSeme(testo) {
    let h = 1779033703 ^ testo.length;
    for (let i = 0; i < testo.length; i++) {
      h = Math.imul(h ^ testo.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    let a = h >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  // data locale del giocatore, 'AAAA-MM-GG' (come Wordle: la sfida cambia a mezzanotte di casa sua)
  function oggi() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function numeroGiorno(data) {
    const [a, m, g] = data.split('-').map(Number);
    return Math.round((Date.UTC(a, m - 1, g) - INIZIO_CALENDARIO) / 864e5);
  }
  function dataBreve(data) {
    const [a, m, g] = data.split('-').map(Number);
    return new Date(a, m - 1, g).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long' });
  }

  // Coppie tema + grandezza con almeno CARTE_SFIDA carte, in un ordine che si rimescola a ogni giro
  // del calendario: in un giro nessuna coppia si ripete. Cambiare data/temi.js cambia i giorni seguenti.
  const cacheSfida = {};
  function sfidaDelGiorno(data) {
    if (cacheSfida[data] !== undefined) return cacheSfida[data];
    const perId = new Map(OGGETTI.map((o) => [o.id, o]));
    const coppie = [];
    for (const tema of window.TEMI || []) {
      for (const g of Object.keys(GRANDEZZE)) {
        const oggetti = tema.carte.map((id) => perId.get(id)).filter((o) => o && o.misure[g] != null);
        if (contaCarte(oggetti, g) >= CARTE_SFIDA) coppie.push({ tema, g, oggetti });
      }
    }
    let sfida = null;
    if (coppie.length) {
      const n = numeroGiorno(data);
      const giro = Math.floor(n / coppie.length);
      const ordine = mescola(coppie.slice(), casualeConSeme(`giro-${giro}`));
      // se le carte di una coppia sono troppo vicine tra loro per farne CARTE_SFIDA, si passa alla seguente
      for (let k = 0; k < ordine.length && !sfida; k++) {
        const c = ordine[(((n + k) % ordine.length) + ordine.length) % ordine.length];
        const mazzo = scegliCarte(c.g, CARTE_SFIDA, c.oggetti, casualeConSeme(`${data}|${c.tema.id}|${c.g}`));
        if (mazzo.length === CARTE_SFIDA) sfida = { data, tema: c.tema, g: c.g, mazzo };
      }
    }
    cacheSfida[data] = sfida;
    return sfida;
  }

  // la sfida di oggi già giocata (anche a metà: un solo tentativo al giorno), oppure null
  function giornalieraFatta() {
    try {
      const r = JSON.parse(memoria.leggi(CHIAVE_GIORNALIERA) || 'null');
      return r && r.data === oggi() ? r : null;
    } catch (e) { return null; }
  }
  function salvaGiornaliera(finita) {
    if (stato.modo !== 'giornaliera' || !stato.sfida) return;
    memoria.scrivi(CHIAVE_GIORNALIERA, JSON.stringify({
      data: stato.sfida.data, tema: stato.sfida.tema.id, g: stato.g,
      punti: stato.punti, esiti: stato.esiti, finita,
    }));
  }

  // nome della sfida in corso: "Infinita · Peso", "Relax · Peso" o "Animali · Peso"
  function nomeSfida() {
    const nome = GRANDEZZE[stato.g].nome;
    if (stato.modo === 'giornaliera') return `${stato.sfida.tema.nome} · ${nome}`;
    return `${t(stato.modo === 'relax' ? 'modoRelax' : 'modoInfinita')} · ${nome}`;
  }

  // scelta: una grandezza (album) o 'casuale' per la modalità infinita (tutte le carte della grandezza,
  // si va avanti finché ci sono vite), 'giornaliera' per la sfida del giorno (un tentativo)
  // oppure 'relax' (CARTE_RELAX carte di una grandezza a caso, senza timer, vite né punti)
  function nuovaPartita(scelta) {
    if (scelta === 'giornaliera' && (giornalieraFatta() || !sfidaDelGiorno(oggi()))) return;
    stato.partita++;
    memoria.scrivi(CHIAVE_PARTITE, String(partiteGiocate() + 1));
    stato.scelta = scelta;
    stato.modo = scelta === 'giornaliera' || scelta === 'relax' ? scelta : 'infinita';
    stato.sfida = null;
    const chiavi = Object.keys(GRANDEZZE);
    let mazzo;
    if (stato.modo === 'giornaliera') {
      stato.sfida = sfidaDelGiorno(oggi());
      stato.g = stato.sfida.g;
      mazzo = stato.sfida.mazzo.map((c) => ({ ...c })); // copie: piazza() scrive l'esito sulle carte
    } else if (stato.modo === 'relax') {
      stato.g = chiavi[Math.floor(Math.random() * chiavi.length)];
      mazzo = scegliCarte(stato.g, CARTE_RELAX + 1);
    } else {
      stato.g = scelta === 'casuale' ? chiavi[Math.floor(Math.random() * chiavi.length)] : scelta;
      mazzo = scegliCarte(stato.g, Infinity);
    }
    const info = GRANDEZZE[stato.g];

    stato.totaleCarte = mazzo.length;
    stato.mazzo = mazzo;
    stato.vite = VITE;
    stato.punti = 0;
    stato.serie = 0;
    stato.serieMax = 0;
    stato.giuste = 0;
    stato.esiti = [];
    stato.fila = [pesca()];
    salvaGiornaliera(false); // da qui il tentativo di oggi è usato, anche se si esce a metà

    // in relax spariscono vite, serie, punti e barra del tempo (style.css, "Modalità relax")
    el.schermoGioco.classList.toggle('relax', stato.modo === 'relax');
    document.documentElement.style.setProperty('--accento', info.colore);
    el.nomeSfida.textContent = nomeSfida().toUpperCase();
    el.verso.textContent = info.verso;
    el.estremoMeno.textContent = `← ${info.meno}`;
    el.estremoPiu.textContent = `${info.piu} →`;

    if (window.Combo) window.Combo.ferma();
    SUONI.start();
    mostraSchermo('schermo-gioco');
    aggiornaHud();
    prossimaCarta();
  }

  // la prossima carta del mazzo. Nella modalità infinita la rarità si sceglie prima, con
  // probabilità che salgono col livello (PESCA_RARITA), poi si prende una carta di quella rarità;
  // nelle altre modalità il mazzo è già mescolato e si prende l'ultima
  function pesca() {
    const mazzo = stato.mazzo;
    if (stato.modo !== 'infinita') return mazzo.pop();
    const sbagliate = stato.esiti.length - stato.giuste;
    const livello = Math.max(0, stato.giuste - PENALITA_SBAGLIATA * sbagliate);
    const pesi = PESCA_RARITA.filter(([da]) => livello >= da).pop()[1];
    const presenti = [0, 0, 0, 0, 0];
    for (const c of mazzo) presenti[c.r] = 1;
    // le rarità finite nel mazzo non si possono pescare: il loro peso va alle altre
    let quote = pesi.map((p, r) => p * presenti[r]);
    if (!quote.some((p) => p > 0)) quote = presenti; // es. livello basso e restano solo carte rare
    let x = Math.random() * quote.reduce((a, b) => a + b, 0);
    let r = quote.findIndex((p) => (x -= p) < 0);
    if (r < 0) r = quote.findLastIndex((p) => p > 0); // arrotondamenti
    const i = mazzo.findLastIndex((c) => c.r === r);
    return mazzo.splice(i, 1)[0];
  }

  function prossimaCarta() {
    if (!stato.mazzo.length) { fine(true); return; }
    stato.corrente = pesca();

    fineTrascina(false);
    el.pescata.classList.remove('via', 'entra', 'lasciata', 'svela');
    riempiEtichetta(el.pescata, stato.corrente, stato.g, true);
    void el.pescata.offsetWidth;
    el.pescata.classList.add('entra');

    el.messaggio.className = 'messaggio';
    el.messaggio.textContent = t('doveLaMetti');
    el.mazzo.textContent = stato.modo === 'infinita' ? t('mazzoInfinito') : t('carteNelMazzo', stato.mazzo.length);

    stato.slotAttivo = Math.floor(stato.fila.length / 2 + 0.5);
    el.fila.classList.remove('bloccata');
    disegnaFila();
    // con la fila più larga dello schermo, la scelta iniziale è lo spazio al centro della parte visibile
    if (el.fila.scrollWidth > el.fila.clientWidth) { stato.slotAttivo = slotAlCentro(); evidenziaSlot(); }
    stato.inAttesa = true;
    SUONI.pesca();
    if (stato.modo !== 'relax') avviaTimer(); // in relax c'è tutto il tempo che serve
  }

  // indice = posizione scelta (0..fila.length), null = tempo scaduto
  function piazza(indice) {
    if (!stato.inAttesa) return;
    stato.inAttesa = false;
    const tempoRimasto = secondiRimasti();
    const relax = stato.modo === 'relax';
    fermaTimer();

    const c = stato.corrente;
    const f = stato.fila;
    const v = c.v;
    const giusto = indice !== null &&
      (indice === 0 || nonDopo(stato.g, f[indice - 1].v, v)) &&
      (indice === f.length || nonDopo(stato.g, v, f[indice].v));

    let pos = indice;
    if (!giusto) {
      pos = f.findIndex((x) => x.v > v);
      if (pos === -1) pos = f.length;
    }
    const prima = f[pos - 1];
    const poi = f[pos];
    f.splice(pos, 0, c);
    c.esito = giusto ? 'giusta' : 'sbagliata';
    stato.esiti.push(giusto);

    // rivela il valore sulla carta pescata
    const timbro = el.pescata.querySelector('.timbro-valore');
    timbro.classList.remove('nascosto');
    timbro.innerHTML = htmlMisura(stato.g, v);
    adattaMisura(timbro);
    timbro.style.color = giusto ? 'var(--verde-inchiostro)' : 'var(--accent)';

    const info = GRANDEZZE[stato.g];
    const dove = !prima ? t('piuMenoFinora', info)
      : !poi ? t('piuPiuFinora', info)
      : t('vaTra', nomeCarta(prima), nomeCarta(poi));

    let testoPopup = '';
    let testoTimbro;
    if (giusto) {
      stato.serie++;
      stato.serieMax = Math.max(stato.serieMax, stato.serie);
      stato.giuste++;
      let bonus = 0;
      testoTimbro = t('timbroGiusto');
      if (prima && poi) {
        const stretto = strettezza(stato.g, prima.v, poi.v);
        if (stretto === 2) { bonus = 200; testoTimbro = t('timbroPelo'); }
        else if (stretto === 1) { bonus = 100; testoTimbro = t('timbroPreciso'); }
      }
      if (!relax) {
        const m = moltiplicatore();
        // le carte rare valgono di più, ma solo nella modalità infinita (la sfida del giorno resta com'era)
        const rara = stato.modo === 'infinita' ? BONUS_RARITA[c.r] : 1;
        const guadagno = Math.round((PUNTI_BASE + bonus + tempoRimasto * 10) * m * rara);
        stato.punti += guadagno;
        testoPopup = `+${guadagno}${m > 1 ? ` ×${m}` : ''}${rara > 1 ? ` ${SIMBOLI_RARITA[c.r]}×${rara.toLocaleString(window.Lingua.corrente)}` : ''}`;
      }
      el.messaggio.className = 'messaggio giusto';
      el.messaggio.textContent = `${t('giusto')} ${dove}`;
      // carta nuova piazzata giusta (non in relax): alla fine del ramo se ne svela la rarità
      const daSvelare = !relax && !rivelata(c);
      // indovinata: la carta entra nella collezione (window.Collezione è in collezione.js), tranne in relax
      if (!relax && window.Collezione && window.Collezione.SBLOCCO_ATTIVO && window.Collezione.sblocca(c.o.id, stato.g, c.i)) {
        const n = document.createElement('span');
        n.className = 'nuova-in-collezione';
        n.textContent = t('nuovaInCollezione');
        el.messaggio.append(' ', n);
      }
      SUONI.giusto(stato.serie);
      if (daSvelare) svelaRarita(c);
      el.punti.classList.remove('pop');
      void el.punti.offsetWidth;
      el.punti.classList.add('pop');
    } else {
      if (!relax) stato.vite--;
      if (window.Combo && !relax) window.Combo.rotta(stato.serie);
      stato.serie = 0;
      testoTimbro = indice === null ? t('timbroTempo') : t('timbroSbagliato');
      el.messaggio.className = 'messaggio sbagliato';
      el.messaggio.textContent = `${indice === null ? t('tempoScaduto') : t('sbagliato')} ${dove}`;
      SUONI.sbagliato();
    }

    aggiornaHud();
    salvaGiornaliera(false);
    el.fila.classList.add('bloccata');
    disegnaFila({ carta: c, ok: giusto, testo: testoTimbro });
    const nuova = el.fila.querySelector('.etichetta.nuova');
    if (nuova) {
      nuova.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: fermo ? 'auto' : 'smooth' });
      if (testoPopup) mostraPopup(nuova, testoPopup);
    }
    // effetti delle serie (combo.js): particelle, scritte e scosse che crescono con la serie; niente in relax
    if (giusto && !relax && window.Combo) window.Combo.giusto(stato.serie, nuova);

    // le carte rare restano un po' di più sul palco, per l'animazione che le svela
    const attesa = giusto && c.rivelata ? RITARDO_RARITA[c.r] : 0;
    dopo(giusto ? 650 + attesa : 1500, () => el.pescata.classList.add('via'));
    dopo(giusto ? 1000 + attesa : 2300, () => {
      if (stato.vite <= 0) fine(false);
      else prossimaCarta();
    });
  }

  // Carta piazzata giusta (e sbloccata): ne svela la rarità. La foto pescata prende la cornice
  // con un'animazione che cresce con la rarità (style.css, "Rarità svelata"), il fumetto la annuncia
  // dalla rara in su, e per epiche e leggendarie un lampo colorato (con i raggi) copre lo schermo.
  const RITARDO_RARITA = [0, 0, 250, 600, 1100]; // ms in più prima della carta successiva
  // la rarità di una carta si conosce se è già nella collezione (o se è stata svelata in questa partita)
  function rivelata(c, g = stato.g) {
    return !!(c.rivelata || (window.Collezione && window.Collezione.conosciuta(c.o.id, g, c.i)));
  }
  function svelaRarita(c) {
    c.rivelata = true;
    decoraRarita(el.pescata, c.r);
    if (!c.r) return;
    el.pescata.classList.remove('svela');
    void el.pescata.offsetWidth; // fa ripartire l'animazione
    el.pescata.classList.add('svela');
    SUONI.rarita(c.r);
    if (c.r >= 2) {
      const annuncio = document.createElement('span');
      annuncio.className = `annuncio-raro rarita-${c.r}`;
      annuncio.textContent = t('cartaRara', SIMBOLI_RARITA[c.r], t(`rarita${c.r}`));
      el.messaggio.prepend(annuncio, ' ');
    }
    if (c.r >= 3) {
      const r = el.pescata.getBoundingClientRect();
      const lampo = document.createElement('div');
      lampo.className = `lampo-rarita rarita-${c.r}`;
      lampo.style.setProperty('--x', `${r.left + r.width / 2}px`);
      lampo.style.setProperty('--y', `${r.top + r.height / 2}px`);
      if (c.r === 4) lampo.append(document.createElement('i')); // i raggi
      document.body.append(lampo);
      setTimeout(() => lampo.remove(), 1600);
    }
  }

  function mostraPopup(vicinoA, testo) {
    const r = vicinoA.getBoundingClientRect();
    const p = document.createElement('div');
    p.className = 'popup';
    p.textContent = testo;
    p.style.left = `${r.left + r.width / 2}px`;
    p.style.top = `${r.top - 8}px`;
    document.body.append(p);
    setTimeout(() => p.remove(), 1100);
  }

  // ---------------- Scala logaritmica (schermo finale) ----------------
  // Unità "naturali" in cui cercare tacche tonde (1, 10, 100… in quell'unità).
  const FATTORI_SCALA = {
    tempo: [1, 60, 3600, 86400, 86400 * 365.25],
    velocita: [1 / 3.6, 1000, 0.01 / (86400 * 365.25)],
  };
  const ASSE_Y = 34;         // px riservati alle etichette sotto l'asse
  const ETICHETTA_PX_CAR = 9; // larghezza stimata di un carattere delle etichette (VT323 17px)
  const ETICHETTA_SPAZIO = 16; // px liberi minimi tra due etichette

  // "1 g", "10 km", "0,01 mm", "1 mln km/h", "1×10<sup>20</sup> t"
  // separatore delle migliaia e dei decimali dipendono dalla lingua (1.000 / 0,01 oppure 1,000 / 0.01)
  const SEP_MIGLIAIA = fmtIt(1000).replace(/\d/g, '');
  const SEP_DECIMALE = fmtIt(0.5).replace(/\d/g, '');
  function etichettaTonda(testo) {
    const n = testo.split(' ')[0];
    const n0 = (SEP_MIGLIAIA ? n.split(SEP_MIGLIAIA).join('') : n).replace(SEP_DECIMALE, '.');
    return /^10*$/.test(n0) || /^0\.0*1$/.test(n0) || /^1×10</.test(n);
  }

  const testoSemplice = (html) => html.replace(/<sup>/g, '^').replace(/<[^>]+>/g, '');
  const escapeHtml = (s) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  // tacche per le date: la scala va per "anni fa", quindi si provano prima 1, 5, 2 × 10ⁿ anni fa
  // arrotondati a un anno tondo, poi, dove resta spazio, i multipli di 1000, 500, 100…;
  // ognuna ad almeno TACCA_DATA_PX dalle altre
  const TACCA_DATA_PX = 70;
  function taccheDate(da, a, rif, pos, x) {
    const candidati = [];
    for (const f of [1, 5, 2]) {
      for (let m = 0; m <= 10; m++) {
        const passo = 10 ** m;
        candidati.push(Math.round((rif - f * passo) / passo) * passo);
      }
    }
    for (const passo of [1000, 500, 100, 50, 10, 5]) {
      if ((a - da) / passo > 60) continue;
      for (let anno = Math.ceil(da / passo) * passo; anno <= a; anno += passo) candidati.push(anno);
    }
    const scelte = [];
    for (const anno of candidati) {
      if (anno === 0 || anno < da || anno > a) continue; // l'anno 0 non esiste
      const px = x(pos(anno));
      if (scelte.every((c) => Math.abs(c.px - px) >= TACCA_DATA_PX)) scelte.push({ px, lab: fmtData(anno) });
    }
    return scelte;
  }

  function disegnaScala(animata) {
    const box = el.fineScala;
    const f = stato.fila;
    const g = stato.g;
    const info = GRANDEZZE[g];
    box.innerHTML = '';
    box.classList.toggle('ferma', !animata);
    if (f.length < 2) return;

    const testa = document.createElement('div');
    testa.className = 'scala-testa';
    testa.innerHTML = `<span>${t('scalaTitolo')}</span><span class="scala-legenda">` +
      `<i class="giusta"></i>${t('scalaGiusta')} <i class="sbagliata"></i>${t('scalaSbagliata')} <i></i>${t('scalaPartenza')}</span>`;

    const area = document.createElement('div');
    area.className = 'scala-area';

    const min = f[0], max = f[f.length - 1];
    const lin = lineare(g);
    // salto più grande tra due carte vicine: rapporto, o anni di differenza per le date
    const distanza = (a, b) => (lin ? b - a : b / a);
    let salto = null;
    for (let i = 1; i < f.length; i++) {
      const r = distanza(f[i - 1].v, f[i].v);
      if (!salto || r > salto.r) salto = { r, a: f[i - 1], b: f[i] };
    }
    const nomeMin = escapeHtml(nomeCarta(min)), nomeMax = escapeHtml(nomeCarta(max));
    const sintesi = document.createElement('p');
    sintesi.className = 'scala-sintesi';
    sintesi.innerHTML = lin
      ? t('scalaAnni', nomeMin, fmtNum(Math.round(max.v - min.v)), nomeMax) +
        (salto && salto.r >= 1 && f.length > 2
          ? t('scalaSaltoAnni', escapeHtml(nomeCarta(salto.a)), escapeHtml(nomeCarta(salto.b)), fmtNum(Math.round(salto.r)))
          : '')
      : t('scalaVolte', nomeMax, fmtNum(max.v / min.v), info, nomeMin) +
        (salto && salto.r > 1.05 && f.length > 2
          ? t('scalaSalto', escapeHtml(nomeCarta(salto.a)), escapeHtml(nomeCarta(salto.b)), fmtNum(salto.r))
          : '');

    box.append(testa, area, sintesi);
    const larg = area.clientWidth;
    scalaLarg = box.clientWidth;
    // sprite a 34px, la loro misura vera: rimpiccioliti perderebbero righe del contorno
    const PIN_PASSO = 36;                   // px tra una corsia e l'altra
    const PIN_DISTANZA = larg < 500 ? 24 : 30; // px minimi tra due sprite sulla stessa corsia
    const MAX_CORSIE = larg < 500 ? 6 : 8;  // oltre, gli sprite si sovrappongono un po'

    // posizione sulla scala: logaritmo del valore; per le date logaritmo degli anni fa,
    // così gli ultimi secoli non finiscono schiacciati in un angolo accanto alla preistoria
    const rif = Math.max(new Date().getFullYear() + 1, max.v + 1);
    const pos = lin ? (val) => -Math.log10(rif - val) : (val) => Math.log10(val);
    const logs = f.map((c) => pos(c.v));
    let a = logs[0], b = logs[logs.length - 1];
    if (b - a < 1) { const m = (a + b) / 2; a = m - 0.5; b = m + 0.5; }
    const pad = (b - a) * 0.03;
    a -= pad; b += pad;
    const x = (l) => ((l - a) / (b - a)) * larg;

    // tacche: valori tondi nelle unità del gioco
    const tacche = lin ? taccheDate(rif - 10 ** -a, rif - 10 ** -b, rif, pos, x) : []; // da/a: i bordi della scala
    if (!lin) for (const fat of FATTORI_SCALA[g] || [1]) {
      for (let k = Math.floor(a) - 3; k <= Math.ceil(b) + 3; k++) {
        const val = fat * 10 ** k;
        const l = Math.log10(val);
        if (l < a || l > b) continue;
        let lab = fmtMisura(g, val);
        if (lab === `24 ${t('ore')}`) lab = t('unGiorno');
        if (etichettaTonda(lab)) tacche.push({ px: x(l), lab });
      }
    }
    tacche.sort((p, q) => p.px - q.px);
    const asse = document.createElement('div');
    asse.className = 'scala-asse';
    asse.style.bottom = `${ASSE_Y}px`;
    area.append(asse);
    // ogni etichetta ricorda il suo bordo destro stimato, così le lunghe non si toccano
    let ultimaTacca = -Infinity, bordoEtichetta = -Infinity;
    for (const t of tacche) {
      if (t.px - ultimaTacca < 5) continue;
      ultimaTacca = t.px;
      const mezza = (testoSemplice(t.lab).length * ETICHETTA_PX_CAR) / 2;
      const conEtichetta = t.px - mezza >= bordoEtichetta + ETICHETTA_SPAZIO;
      const tacca = document.createElement('div');
      tacca.className = 'scala-tacca' + (conEtichetta ? '' : ' minore');
      tacca.style.left = `${t.px}px`;
      tacca.style.bottom = `${ASSE_Y}px`;
      area.append(tacca);
      if (conEtichetta) {
        bordoEtichetta = t.px + mezza;
        const lab = document.createElement('div');
        lab.className = 'scala-etichetta' + (t.px < 40 ? ' sx' : t.px > larg - 40 ? ' dx' : '');
        lab.style.left = `${t.px}px`;
        lab.innerHTML = t.lab;
        area.append(lab);
      }
    }

    // carte: sprite su corsie sovrapposte per non coprirsi; quando le corsie sono finite
    // si usa quella con più spazio libero, anche se lo sprite copre in parte il vicino
    const corsie = [];
    f.forEach((c, i) => {
      const px = x(logs[i]);
      let corsia = corsie.findIndex((u) => px - u >= PIN_DISTANZA);
      if (corsia === -1 && corsie.length < MAX_CORSIE) { corsia = corsie.length; corsie.push(px); }
      else {
        if (corsia === -1) corsia = corsie.indexOf(Math.min(...corsie));
        corsie[corsia] = px;
      }
      const esito = c.esito || 'iniziale';

      const punto = document.createElement('div');
      punto.className = `scala-punto ${esito}`;
      punto.style.left = `${px}px`;
      punto.style.bottom = `${ASSE_Y - 3}px`;

      const pin = document.createElement('div');
      pin.className = `scala-pin ${esito}`;
      pin.tabIndex = 0;
      pin.style.left = `${px}px`;
      pin.style.bottom = `${ASSE_Y + 8 + corsia * PIN_PASSO}px`;
      pin.style.setProperty('--stelo', `${8 + corsia * PIN_PASSO}px`);
      pin.style.animationDelay = `${Math.min(i * 40, 1200)}ms`;
      const testo = `${c.o.nome} · ${testoSemplice(fmtMisura(g, c.v))}`;
      pin.dataset.info = testo;
      pin.setAttribute('aria-label', testo);
      const cv = document.createElement('canvas');
      cv.className = 'sprite';
      disegnaSprite(cv, c.o.emoji);
      pin.append(cv);
      area.append(punto, pin);
    });
    area.style.height = `${ASSE_Y + 8 + corsie.length * PIN_PASSO + 4}px`;
  }

  function grado(punti = stato.punti) {
    let g = GRADI[0];
    for (const x of GRADI) if (punti >= x.min) g = x;
    return g;
  }

  function fine(vinto) {
    fermaTimer();
    if (window.Combo) window.Combo.ferma();
    stato.inAttesa = false;
    const relax = stato.modo === 'relax';
    const bonus = vinto && !relax ? 500 * stato.vite : 0;
    stato.punti += bonus;
    // record: uno per grandezza nella modalità infinita, nessuno per la sfida del giorno e per il relax
    const giornaliera = stato.modo === 'giornaliera';
    const record = giornaliera || relax ? 0 : leggiRecord(stato.g);
    const nuovo = !giornaliera && !relax && stato.punti > record;
    if (nuovo) memoria.scrivi(CHIAVE_RECORD + RECORD_INFINITA + stato.g, String(stato.punti));
    salvaGiornaliera(true);
    const info = GRANDEZZE[stato.g];

    el.fineTitolo.textContent = vinto ? t('filaCompleta') : t('viteFinite');
    el.fineData.textContent = `${new Date().toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' }).toUpperCase()} · N° ${partiteGiocate()}`;
    const gr = grado();
    el.fineTimbro.style.setProperty('--c', gr.colore);
    el.fineTimbro.classList.toggle('voto-s', gr.nome === 'S');
    el.fineTimbro.innerHTML = `<small>${t('voto')}</small><strong>${gr.nome}</strong>`;
    // relax: niente voto né punti, solo quante carte sono andate al posto giusto
    $('schermo-fine').classList.toggle('relax', relax);
    if (relax) {
      el.fineTimbro.style.setProperty('--c', 'var(--menta)');
      el.fineTimbro.innerHTML = `<small>${t('relaxGiuste')}</small><strong>${stato.giuste}</strong>`;
    }
    el.fineSfida.textContent = nomeSfida();
    el.fineGiuste.textContent = stato.giuste;
    el.fineSerie.textContent = stato.serieMax;
    el.fineBonus.textContent = bonus ? `+${bonus}` : '—';
    el.fineTotale.textContent = stato.punti;
    el.fineRecord.textContent = relax ? t('relaxFine', stato.giuste, stato.esiti.length)
      : giornaliera ? t('giornalieraFine') : nuovo ? t('nuovoRecord') : t('tuoRecord', record);
    $('btn-rigioca').style.display = giornaliera ? 'none' : ''; // la sfida del giorno si gioca una volta

    document.documentElement.style.setProperty('--accento', info.colore);
    el.fineMeno.textContent = `← ${info.meno}`;
    el.finePiu.textContent = `${info.piu} →`;
    el.fineFila.innerHTML = '';
    stato.fila.forEach((c) => el.fineFila.append(elementoEtichetta(c, stato.g)));

    el.fineCondiviso.textContent = '';
    if (window.Musica) {
      const felice = relax ? stato.giuste * 2 >= stato.esiti.length
        : GRADI.indexOf(gr) >= GRADI.findIndex((x) => x.nome === VOTO_FELICE);
      window.Musica.esito(felice);
    }
    mostraSchermo('schermo-fine');
    disegnaScala(true);
    if (vinto) SUONI.vittoria(); else SUONI.gameover();
    preparaMenu();
  }

  // ---------------- Condivisione ----------------
  // testo breve con una riga di quadratini (🟩 giusta, 🟥 sbagliata, nell'ordine di gioco) e il link
  // Dove raccogliere i pareri. Il modulo (Tally, Google Forms…) resta nascosto finché qui non c'è un indirizzo;
  // lo stesso indirizzo va anche in info.html e info-en.html (sezione feedback).
  const URL_MODULO = '';
  if (URL_MODULO) { const a = $('link-modulo'); a.href = URL_MODULO; a.hidden = false; }

  const quadratini = (esiti) => esiti.map((g) => (g ? '🟩' : '🟥')).join('');

  // testo da condividere per la sfida del giorno, anche dal menu dopo averla giocata (r: come in giornalieraFatta)
  function testoGiornaliera(r) {
    const tema = (window.TEMI || []).find((x) => x.id === r.tema);
    return t('testoGiornaliera', dataBreve(r.data), tema ? tema.nome : '', GRANDEZZE[r.g].nome,
      grado(r.punti).nome, r.punti, quadratini(r.esiti), t('invitoCondivisione'));
  }

  // testo da condividere alla fine di una partita
  function testoRisultato() {
    if (stato.modo === 'relax') return t('testoRelax', GRANDEZZE[stato.g].nome, stato.giuste, stato.esiti.length, quadratini(stato.esiti), t('invitoCondivisione'));
    if (stato.modo === 'giornaliera') return testoGiornaliera(giornalieraFatta() || { ...stato, data: stato.sfida.data, tema: stato.sfida.tema.id });
    return t('testoCondivisione', nomeSfida(), grado().nome, stato.punti, quadratini(stato.esiti), t('invitoCondivisione'));
  }

  // Condivide testo + link: foglio di condivisione su telefono, altrimenti copia negli appunti.
  // avviso(ok) si chiama solo quando si copia (col foglio di condivisione il telefono fa da sé).
  function condividi(testo, avviso) {
    const http = /^https?:$/.test(location.protocol);
    const url = http ? location.origin + location.pathname.replace(/index\.html$/, '') : '';
    const copia = () => {
      const completo = url ? `${testo} ${url}` : testo;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(completo).then(() => avviso(true), () => avviso(false));
      } else avviso(false);
    };
    if (navigator.share) {
      navigator.share(url ? { text: testo, url } : { text: testo }).catch((e) => { if (e && e.name !== 'AbortError') copia(); });
    } else copia();
  }

  // conferma breve scritta su un bottone, poi torna il testo di prima
  // (setTimeout e non dopo(): deve scattare anche se nel frattempo parte una partita)
  function confermaSu(nodo, ok) {
    if (!ok || nodo.dataset.conferma) return;
    const prima = nodo.innerHTML;
    nodo.dataset.conferma = '1';
    nodo.textContent = t('copiatoChip');
    setTimeout(() => { nodo.innerHTML = prima; delete nodo.dataset.conferma; }, 1800);
  }

  function esci() {
    stato.partita++;
    if (window.Combo) window.Combo.ferma();
    fermaTimer();
    stato.inAttesa = false;
    preparaMenu();
    mostraSchermo('schermo-titolo');
  }

  // ---------------- Menu ----------------
  function preparaMenu() {
    el.categorie.innerHTML = '';
    Object.entries(GRANDEZZE).forEach(([g, info], i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'biglietto';
      b.style.setProperty('--c', info.colore);
      const n = contaCarte(OGGETTI, g);
      const rec = leggiRecord(g);
      b.innerHTML =
        `<span class="corpo"><canvas class="sprite"></canvas><span class="testo">${info.nome.toUpperCase()}` +
        `<small>${t('nCarte', n)}${rec ? ` · ★ ${rec}` : ''}</small></span></span>` +
        `<span class="matrice">N° 0${i + 1}</span>`;
      disegnaSprite(b.querySelector('canvas'), info.icona);
      b.addEventListener('click', () => nuovaPartita(g));
      el.categorie.append(b);
    });

    // bottoni delle due modalità
    const fatta = giornalieraFatta();
    const sfida = sfidaDelGiorno(oggi());
    $('btn-giornaliera').disabled = !sfida;
    el.giornalieraInfo.textContent = fatta ? t('giornalieraFatta', fatta.punti)
      : sfida ? `${sfida.tema.emoji} ${sfida.tema.nome} · ${GRANDEZZE[sfida.g].nome}` : '';
    let migliore = null;
    for (const [g, info] of Object.entries(GRANDEZZE)) {
      const r = leggiRecord(g);
      if (r && (!migliore || r > migliore.r)) migliore = { r, nome: info.nome };
    }
    el.chipRecord.textContent = migliore ? t('chipRecord', migliore.r, migliore.nome) : t('nessunRecord');
    el.infinitaInfo.textContent = migliore ? t('recordInfinita', migliore.r) : t('infinitaSotto');
  }

  // ---------------- Eventi ----------------
  document.addEventListener('keydown', (e) => {
    if (!stato.inAttesa) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const max = stato.fila.length;
      stato.slotAttivo = Math.max(0, Math.min(max, stato.slotAttivo + (e.key === 'ArrowLeft' ? -1 : 1)));
      evidenziaSlot();
      const s = el.fila.querySelector('.slot.attivo');
      if (s) { s.focus({ preventScroll: true }); s.scrollIntoView({ block: 'nearest', inline: 'center', behavior: fermo ? 'auto' : 'smooth' }); }
      SUONI.sposta();
    } else if (e.key === 'Enter' || e.key === ' ') {
      // INVIO su un altro bottone (menu, musica…) deve premere quel bottone, non appendere la foto
      const su = e.target.closest && e.target.closest('button, a, input, select');
      if (su && !su.classList.contains('slot') && su.offsetParent !== null) return;
      e.preventDefault();
      piazza(stato.slotAttivo);
    }
  });

  // la scala si ridisegna una volta per fotogramma, e solo se è cambiata la larghezza
  let scalaInCoda = false, scalaLarg = 0;
  el.fila.addEventListener('scroll', aggiornaOmbre, { passive: true });
  window.addEventListener('resize', aggiornaOmbre);
  window.addEventListener('resize', () => {
    if (scalaInCoda || !$('schermo-fine').classList.contains('attivo')) return;
    scalaInCoda = true;
    requestAnimationFrame(() => {
      scalaInCoda = false;
      if (el.fineScala.clientWidth !== scalaLarg) disegnaScala(false);
    });
  });

  // le foto oscillano quando ci passa sopra il mouse, e finiscono l'oscillazione anche se il mouse esce
  document.addEventListener('mouseover', (e) => {
    const foto = e.target.closest('.fila .etichetta');
    if (!foto || foto.contains(e.relatedTarget) || foto.classList.contains('dondola')) return;
    foto.classList.add('dondola');
  });
  document.addEventListener('animationend', (e) => {
    // anche se a girare era un'altra animazione della foto (es. appena appesa), si libera la classe
    if (e.target.classList.contains('dondola')) e.target.classList.remove('dondola');
  });

  // sfida del giorno: se è già stata giocata oggi, il bottone condivide il risultato
  $('btn-giornaliera').addEventListener('click', () => {
    const r = giornalieraFatta();
    if (r) condividi(testoGiornaliera(r), (ok) => confermaSu(el.giornalieraInfo, ok));
    else nuovaPartita('giornaliera');
  });
  $('btn-infinita').addEventListener('click', () => mostraSchermo('schermo-infinita'));
  $('btn-infinita-esci').addEventListener('click', () => mostraSchermo('schermo-titolo'));
  $('btn-sorpresa').addEventListener('click', () => nuovaPartita('casuale'));
  $('btn-relax').addEventListener('click', () => nuovaPartita('relax'));
  $('btn-rigioca').addEventListener('click', () => nuovaPartita(stato.scelta));
  $('btn-menu').addEventListener('click', esci);
  $('btn-condividi').addEventListener('click', () => condividi(testoRisultato(), (ok) => {
    el.fineCondiviso.textContent = ok ? t('condiviso') : t('nonCondiviso');
  }));
  const btnCondividiTitolo = $('btn-condividi-titolo');
  btnCondividiTitolo.addEventListener('click', () => condividi(t('testoMenu'), (ok) => confermaSu(btnCondividiTitolo, ok)));
  $('btn-esci').addEventListener('click', esci);
  el.audio.addEventListener('click', cambiaAudio);
  el.audioTitolo.addEventListener('click', cambiaAudio);
  el.musica.addEventListener('click', cambiaMusica);
  el.musicaTitolo.addEventListener('click', cambiaMusica);
  $('btn-lingua').addEventListener('click', () => window.Lingua.cambia(window.Lingua.altra()));

  document.querySelectorAll('canvas.sprite[data-emoji]').forEach((c) => disegnaSprite(c, c.dataset.emoji));
  aggiornaAudioBtn();
  if (window.Musica) window.Musica.attiva(musicaAttiva);
  aggiornaHud();
  preparaMenu();
  Scena.avvia();

  window.__infila = { stato, piazza, nuovaPartita, disegnaFila, fine, esci, fmtMisura };

  // strumenti condivisi con gli altri moduli (es. collezione.js)
  window.InFila = { GRANDEZZE, OGGETTI, fmtMisura, htmlMisura, adattaMisura, adattaMisure, disegnaSprite, mostraSchermo, rotazione, SUONI, raritaDi, decoraRarita, SIMBOLI_RARITA };
})();
