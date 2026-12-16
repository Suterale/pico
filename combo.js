'use strict';

/* Effetti delle serie (combo): più carte giuste di fila, più casino.
   game.js chiama window.Combo.giusto(serie, cartaEl) dopo ogni carta giusta, .rotta(serie) quando
   la serie si spezza e .ferma() a inizio/fine partita e uscendo; .collega({ bip }) gli passa i suoni.
   Le particelle stanno in un canvas a tutto schermo a bassa risoluzione (un pixel = PX pixel dello
   schermo, ingrandito con image-rendering: pixelated) con la palette PICO-8.
   Il livello (0–5) va in <html data-combo="…">: le regole "Effetti delle serie" di style.css
   accendono alone, contatore e cielo. Con prefers-reduced-motion restano solo scritte e suoni. */
(function () {
  const { t } = window.Lingua;
  const fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PX = 3;                 // lato di un pixel delle particelle, in pixel dello schermo
  const MAX_PARTICELLE = 1500;
  // il livello sale a queste serie (indice = livello)
  const SOGLIE = [0, 3, 5, 10, 15, 25];
  // traguardi con la scritta gigante; dopo l'ultimo, uno ogni PASSO_TRAGUARDI
  const TRAGUARDI = [5, 10, 15, 20, 25, 30, 40, 50];
  const PASSO_TRAGUARDI = 25;

  const P8 = {
    nero: '#000000', blu: '#1d2b53', viola: '#7e2553', verde: '#008751', marrone: '#ab5236',
    grigio: '#5f574f', chiaro: '#c2c3c7', bianco: '#fff1e8', rosso: '#ff004d', arancio: '#ffa300',
    giallo: '#ffec27', lime: '#00e436', azzurro: '#29adff', lavanda: '#83769c', rosa: '#ff77a8', pesca: '#ffccaa',
  };
  const ARCOBALENO = [P8.rosso, P8.arancio, P8.giallo, P8.lime, P8.azzurro, P8.lavanda, P8.rosa];
  const FUOCO = [P8.bianco, P8.giallo, P8.arancio, P8.rosso, P8.viola, P8.grigio]; // dal più caldo al fumo
  const ORO = [P8.bianco, P8.giallo, P8.arancio, P8.pesca];
  const COLORI_LIVELLO = [
    [P8.bianco, P8.chiaro],
    [P8.bianco, P8.giallo, P8.pesca],
    ORO,
    [P8.giallo, P8.arancio, P8.rosso, P8.bianco],
    ARCOBALENO,
    ARCOBALENO.concat(P8.bianco, P8.bianco),
  ];

  let bip = () => {};
  let livello = 0;
  let cv = null, ctx = null, W = 0, H = 0;
  let particelle = [];
  let anelli = [];
  let raf = 0, ultimo = 0, accFuoco = 0, accStelle = 0;
  let alone = null;
  let schermoGioco = null;
  // disegno a secchi: un fillStyle per colore invece che uno per particella (molto più veloce)
  const secchi = new Map();
  function rett(col, x, y, w, h) {
    let s = secchi.get(col);
    if (!s) secchi.set(col, (s = []));
    s.push(x, y, w, h);
  }
  function svuotaSecchi() {
    for (const [col, s] of secchi) {
      if (!s.length) continue;
      ctx.fillStyle = col;
      for (let i = 0; i < s.length; i += 4) ctx.fillRect(s[i], s[i + 1], s[i + 2], s[i + 3]);
      s.length = 0;
    }
  }

  const caso = (a, b) => a + Math.random() * (b - a);
  const scegli = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const livelloDi = (serie) => SOGLIE.reduce((l, s, i) => (serie >= s ? i : l), 0);
  const traguardo = (serie) => TRAGUARDI.includes(serie) ||
    (serie > TRAGUARDI[TRAGUARDI.length - 1] && serie % PASSO_TRAGUARDI === 0);
  const inGioco = () => (schermoGioco || (schermoGioco = document.getElementById('schermo-gioco'))).classList.contains('attivo');

  // ---------------- Canvas e ciclo ----------------
  function prepara() {
    if (cv) return;
    cv = document.createElement('canvas');
    cv.id = 'effetti-combo';
    cv.setAttribute('aria-hidden', 'true');
    alone = document.createElement('div');
    alone.id = 'alone-combo';
    alone.setAttribute('aria-hidden', 'true');
    alone.innerHTML = '<i></i><i></i><i></i>'; // tre strati di colore, si accendono con l'opacità (style.css)
    document.body.append(alone, cv);
    ctx = cv.getContext('2d');
    misura();
    scaldaBanner();
    window.addEventListener('resize', misura);
  }

  // il numero gigante dei traguardi usa un font che il resto del gioco non usa: senza questo
  // il browser lo caricherebbe e preparerebbe proprio al primo traguardo, e il gioco scatterebbe.
  // Si disegna una volta, quasi invisibile, alla prima carta giusta (quando non succede niente di grosso)
  function scaldaBanner() {
    const prova = () => {
      const d = document.createElement('div');
      d.className = 'banner-combo riscalda';
      d.setAttribute('aria-hidden', 'true');
      d.innerHTML = `<b>0123456789</b><span>${t('comboTraguardo', 5)}</span>`;
      document.body.append(d);
      requestAnimationFrame(() => requestAnimationFrame(() => d.remove()));
    };
    if (document.fonts && document.fonts.load) document.fonts.load('100px "Saira Stencil One"', '0123456789').then(prova, prova);
    else prova();
  }

  function misura() {
    W = Math.ceil(window.innerWidth / PX);
    H = Math.ceil(window.innerHeight / PX);
    cv.width = W;
    cv.height = H;
  }

  function avvia() {
    if (raf || fermo) return;
    ultimo = performance.now();
    raf = requestAnimationFrame(ciclo);
  }

  function ciclo(ora) {
    const dt = Math.min(0.05, (ora - ultimo) / 1000);
    ultimo = ora;
    ctx.clearRect(0, 0, W, H);
    if (livello >= 3 && inGioco()) emettiSempre(dt);

    // quelle nate durante l'aggiornamento (scoppi dei razzi, arrivi delle scintille) vanno nel nuovo elenco
    const correnti = particelle;
    particelle = [];
    for (const p of correnti) {
      if (aggiorna(p, dt)) { disegna(p); particelle.push(p); }
    }

    anelli = anelli.filter((a) => {
      a.vita -= dt;
      a.r += a.vr * dt;
      a.vr *= 0.94;
      if (a.vita <= 0) return false;
      if (a.vita > 0.12 || Math.floor(ora / 50) % 2) disegnaAnello(a);
      return true;
    });
    svuotaSecchi();

    if (particelle.length || anelli.length || (livello >= 3 && inGioco())) raf = requestAnimationFrame(ciclo);
    else { raf = 0; ctx.clearRect(0, 0, W, H); }
  }

  function aggiungi(p) {
    if (particelle.length >= MAX_PARTICELLE) return;
    p.durata = p.vita;
    particelle.push(p);
  }

  function aggiorna(p, dt) {
    p.vita -= dt;
    if (p.tipo === 'scintilla') {
      // vola lungo una curva verso il contatore della serie
      p.k = Math.min(1, p.k + dt * p.vel); // parte da sotto zero: le scintille partono una dopo l'altra
      const q = Math.max(0, p.k);
      const k = q * q * (3 - 2 * q);
      const u = 1 - k;
      p.px = p.x; p.py = p.y;
      p.x = u * u * p.da.x + 2 * u * k * p.c.x + k * k * p.a.x;
      p.y = u * u * p.da.y + 2 * u * k * p.c.y + k * k * p.a.y;
      if (p.k >= 1) {
        for (let i = 0; i < 4; i++) aggiungi(pixel(p.x, p.y, caso(-40, 40), caso(-40, 40), p.col, 0.3, { g: 0, attrito: 0.85 }));
        if (p.arrivo) p.arrivo();
        return false;
      }
      return true;
    }
    p.vx *= p.attrito;
    p.vy = p.vy * p.attrito + p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.tipo === 'fuoco') p.x += Math.sin(p.vita * 9 + p.fase) * 0.4;
    if (p.tipo === 'razzo' && (p.vy >= -20 || p.vita <= 0)) { scoppio(p.x, p.y, p.colori); return false; }
    if (p.tipo === 'razzo') aggiungi(pixel(p.x, p.y, caso(-6, 6), caso(5, 15), scegli(FUOCO), 0.35, { g: 20 }));
    if (p.tipo === 'cometa') aggiungi(pixel(p.x, p.y, 0, 0, p.vita % 0.1 < 0.05 ? P8.bianco : P8.azzurro, 0.4, { tipo: 'fuoco', colori: [P8.bianco, P8.azzurro, P8.lavanda, P8.blu], fase: 0 }));
    return p.vita > 0 && p.y < H + 20 && p.x > -20 && p.x < W + 20;
  }

  function disegna(p) {
    const fine = p.vita / p.durata;
    // a fine vita lampeggiano invece di sfumare (niente trasparenze, è pixel art)
    if (fine < 0.25 && Math.floor(p.vita * 30) % 2) return;
    let col = p.col;
    if (p.colori) col = p.colori[Math.min(p.colori.length - 1, Math.floor((1 - fine) * p.colori.length))];
    const x = Math.round(p.x), y = Math.round(p.y), l = p.lato;
    if (p.tipo === 'stella') {
      rett(col, x - l, y, 2 * l + 1, 1);
      rett(col, x, y - l, 1, 2 * l + 1);
    } else if (p.tipo === 'coriandolo') {
      // gira su se stesso: alterna largo e stretto
      const g = Math.abs(Math.sin(p.vita * 12 + p.fase));
      rett(col, x, y, Math.max(1, Math.round(l * 2 * g)), l);
    } else if (p.tipo === 'scintilla') {
      rett(col, x - 1, y - 1, 3, 3);
      rett(col, Math.round((x + p.px) / 2), Math.round((y + p.py) / 2), 2, 2);
      rett(P8.bianco, x, y, 1, 1);
    } else {
      rett(col, x, y, l, l);
    }
  }

  function disegnaAnello(a) {
    // un punto ogni ~1,5 pixel di circonferenza, al massimo 360: abbastanza per sembrare un cerchio
    const passi = Math.min(360, Math.max(12, Math.floor(a.r * 4)));
    for (let i = 0; i < passi; i++) {
      const ang = (i / passi) * Math.PI * 2;
      const c = Math.cos(ang), sn = Math.sin(ang) * 0.85;
      for (let s = 0; s < a.spessore; s++) {
        rett(a.col, Math.round(a.x + c * (a.r - s)), Math.round(a.y + sn * (a.r - s)), 1, 1);
      }
    }
  }

  // ---------------- Fabbrica di particelle ----------------
  function pixel(x, y, vx, vy, col, vita, extra = {}) {
    return Object.assign({ tipo: 'pixel', x, y, vx, vy, col, vita, g: 90, attrito: 0.97, lato: 1 }, extra);
  }

  function esplosione(x, y, n, colori, forza = 1) {
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const v = caso(20, 110) * forza;
      const stella = Math.random() < 0.15;
      aggiungi(pixel(x, y, Math.cos(ang) * v, Math.sin(ang) * v - 20 * forza, scegli(colori), caso(0.5, 1.2), {
        tipo: stella ? 'stella' : 'pixel',
        lato: stella ? (Math.random() < 0.3 ? 2 : 1) : (Math.random() < 0.25 ? 2 : 1),
        attrito: 0.94,
        g: 70,
      }));
    }
  }

  function scoppio(x, y, colori) {
    esplosione(x, y, 70, colori, 1.3);
    anelli.push({ x, y, r: 2, vr: 140, vita: 0.4, col: scegli(colori), spessore: 1 });
    bip(caso(80, 140), 0, 0.25, 'sawtooth', 0.04);
  }

  function anello(x, y, col, vr = 260, spessore = 2, vita = 0.55) {
    anelli.push({ x, y, r: 3, vr, vita, col, spessore });
  }

  function scintille(da, a, n, colori, arrivo) {
    for (let i = 0; i < n; i++) {
      aggiungi({
        tipo: 'scintilla', x: da.x, y: da.y, px: da.x, py: da.y, vita: 9, lato: 1,
        da: { x: da.x + caso(-8, 8), y: da.y + caso(-8, 8) },
        a,
        c: { x: (da.x + a.x) / 2 + caso(-60, 60), y: Math.min(da.y, a.y) - caso(10, 70) },
        k: -i * 0.035, vel: caso(1.5, 2.1), col: scegli(colori),
        arrivo: i === 0 ? arrivo : null,
      });
    }
  }

  function cannoni(n, colori) {
    for (const lato of [0, 1]) {
      for (let i = 0; i < n; i++) {
        const dir = lato ? -1 : 1;
        aggiungi(pixel(lato ? W + 2 : -2, H + 2, dir * caso(40, 170), -caso(140, 260), scegli(colori), caso(1.6, 2.6), {
          tipo: 'coriandolo', lato: Math.random() < 0.5 ? 1 : 2, g: 110, attrito: 0.975, fase: Math.random() * 6,
        }));
      }
    }
  }

  function fuochi(n) {
    for (let i = 0; i < n; i++) {
      const colori = Math.random() < 0.4 ? ARCOBALENO : [scegli(ARCOBALENO), P8.bianco, scegli(ARCOBALENO)];
      setTimeout(() => {
        if (!livello) return; // partita finita nel frattempo
        aggiungi(pixel(caso(W * 0.15, W * 0.85), H + 2, caso(-15, 15), -caso(170, 230), P8.bianco, 2, {
          tipo: 'razzo', g: 140, attrito: 1, colori,
        }));
        avvia();
      }, i * 180);
    }
  }

  // fuoco dal fondo (livello 3+), scintille arcobaleno (4+), stelle cadenti (5)
  function emettiSempre(dt) {
    const quanti = [0, 0, 0, 70, 130, 220][livello];
    accFuoco += quanti * dt;
    while (accFuoco >= 1) {
      accFuoco--;
      // più fuoco ai lati, per non coprire la fila al centro
      const lato = Math.random();
      const x = lato < 0.4 ? caso(0, W * 0.22) : lato < 0.8 ? caso(W * 0.78, W) : caso(0, W);
      const arcobaleno = livello >= 4 && Math.random() < 0.3;
      aggiungi(pixel(x, H + 1, caso(-4, 4), -caso(25, 70), P8.bianco, caso(0.6, 1.4), {
        tipo: 'fuoco', g: -20, attrito: 0.99, fase: Math.random() * 6,
        colori: arcobaleno ? [P8.bianco, scegli(ARCOBALENO), scegli(ARCOBALENO)] : FUOCO,
        lato: Math.random() < 0.3 ? 2 : 1,
      }));
    }
    if (livello >= 5) {
      accStelle += dt * 1.2;
      while (accStelle >= 1) {
        accStelle--;
        aggiungi(pixel(caso(W * 0.1, W * 1.1), -2, -caso(110, 170), caso(50, 90), P8.bianco, 1.6, { tipo: 'cometa', g: 0, attrito: 1 }));
      }
    }
  }

  // ---------------- Effetti DOM ----------------
  function riavvia(nodo, classe) {
    nodo.classList.remove(classe);
    void nodo.offsetWidth;
    nodo.classList.add(classe);
  }

  function scossa(forza, durata) {
    if (fermo) return;
    const s = document.getElementById('schermo-gioco');
    s.style.setProperty('--scossa', `${forza}px`);
    s.style.setProperty('--scossa-durata', `${durata}ms`);
    riavvia(s, 'scossa-combo');
  }

  function lampo(colore, durata = 350, tipo = '') {
    const d = document.createElement('div');
    d.className = `lampo-combo ${tipo}`;
    d.style.setProperty('--colore', colore);
    d.style.setProperty('--durata', `${durata}ms`);
    if (fermo) d.classList.add('fermo');
    document.body.append(d);
    setTimeout(() => d.remove(), durata + 50);
  }

  function scritta(classe, html, x, y, durata, extra = {}) {
    const d = document.createElement('div');
    d.className = classe + (fermo ? ' fermo' : '');
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = html;
    if (x != null) { d.style.left = `${x}px`; d.style.top = `${y}px`; }
    for (const [k, v] of Object.entries(extra)) d.style.setProperty(k, v);
    document.body.append(d);
    setTimeout(() => d.remove(), durata);
    return d;
  }

  function impostaLivello(n) {
    livello = n;
    if (n) document.documentElement.dataset.combo = n;
    else delete document.documentElement.dataset.combo;
    if (n >= 3) avvia();
  }

  // ---------------- Suoni ----------------
  function suonoColpo(serie) {
    // il tris "giusto" di game.js sale fino alla serie 12; qui si aggiunge il resto dell'orchestra
    if (serie >= 5) bip(65 * 2 ** ((serie % 12) / 12), 0, 0.22, 'triangle', 0.12);           // basso
    if (serie >= 10) [2, 2.5, 3, 4].forEach((m, i) => bip(523 * m, 0.18 + i * 0.035, 0.05, 'square', 0.025)); // brillantini
    if (serie >= 15) bip(1046 * 2 ** ((serie % 7) / 12), 0.02, 0.3, 'sawtooth', 0.02);       // urlo
  }

  function fanfara(serie) {
    const base = 262 * 2 ** ((Math.min(serie, 50) / 5 % 6) / 12);
    const scala = [1, 1.25, 1.5, 2, 2.5, 3, 4];
    scala.forEach((m, i) => bip(base * m, 0.08 + i * 0.05, 0.1, 'square', 0.05));
    // accordo tenuto
    [1, 1.25, 1.5, 2].forEach((m) => bip(base * 2 * m, 0.45, 0.7, 'square', 0.035));
    bip(base / 2, 0.45, 0.8, 'triangle', 0.14);
    // rullata
    for (let i = 0; i < 6; i++) bip(caso(60, 90), i * 0.04, 0.04, 'sawtooth', 0.05);
  }

  function suonoRotta(serie) {
    const n = Math.min(10, 4 + Math.floor(serie / 3));
    for (let i = 0; i < n; i++) bip(600 * 0.82 ** i, 0.25 + i * 0.07, 0.12, 'sawtooth', 0.035);
    bip(55, 0.25, 0.6, 'triangle', 0.15);
  }

  // ---------------- API per game.js ----------------
  function centroDi(nodo) {
    const r = nodo.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function giusto(serie, carta) {
    prepara();
    suonoColpo(serie);
    const hud = document.getElementById('hud-combo');
    const liv = livelloDi(serie);
    const colori = COLORI_LIVELLO[liv];
    if (serie < 2) return;

    // centro della foto appena appesa, tenuto dentro la parte visibile del filo
    let c = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    if (carta) {
      c = centroDi(carta);
      const f = carta.closest('.fila');
      if (f) {
        const rf = f.getBoundingClientRect();
        c.x = Math.max(rf.left + 40, Math.min(rf.right - 40, c.x));
      }
    }
    const cx = c.x / PX, cy = c.y / PX;
    const h = centroDi(hud);

    if (!fermo) {
      esplosione(cx, cy, Math.min(240, 14 + serie * 8), colori, 1 + Math.min(serie, 30) / 25);
      if (serie >= 4) anello(cx, cy, scegli(colori), 160 + serie * 6, 1, 0.45);
      scintille({ x: cx, y: cy }, { x: h.x / PX, y: h.y / PX }, Math.min(28, 3 + serie), colori, () => {
        riavvia(hud, 'colpo');
        esplosione(h.x / PX, h.y / PX, Math.min(40, 6 + serie * 2), colori, 0.6);
      });
      avvia();
    } else {
      riavvia(hud, 'colpo');
    }

    if (serie >= 3) {
      const scala = Math.min(2.6, 1 + serie / 18);
      scritta('volante-combo', t('comboDiFila', serie), c.x, c.y - 70, 1100,
        { '--scala': scala, '--giro': `${caso(-8, 8)}deg`, '--c': scegli(colori) });
    }
    if (serie >= 5) scossa(Math.min(14, 2 + serie * 0.4), Math.min(600, 200 + serie * 12));

    // il moltiplicatore di game.js sale ogni 3 carte, fino a ×5
    const molt = document.getElementById('moltiplicatore');
    if (molt && serie % 3 === 0 && serie <= 12) {
      riavvia(molt, 'sale-molt');
      [784, 988, 1175, 1568].forEach((f, i) => bip(f, 0.3 + i * 0.04, 0.06, 'square', 0.03));
    }

    if (traguardo(serie)) {
      const forte = serie >= 25;
      lampo(forte ? '#ffffff' : P8.giallo, forte ? 500 : 300);
      scritta('banner-combo', `<b>${serie}</b><span>${t('comboTraguardo', serie)}</span>`, null, null, 2000,
        { '--c1': scegli(colori), '--c2': scegli(colori) });
      fanfara(serie);
      // il resto nei fotogrammi seguenti: nel primo il browser deve già disegnare scritta e lampo
      requestAnimationFrame(() => {
        scossa(Math.min(22, 8 + serie * 0.3), 700);
        if (fermo) return;
        anello(cx, cy, P8.bianco, 420, 3, 0.7);
        avvia();
        requestAnimationFrame(() => {
          cannoni(Math.min(160, 30 + serie * 3), liv >= 4 ? ARCOBALENO : colori.concat(ARCOBALENO));
          setTimeout(() => anello(cx, cy, scegli(colori), 300, 2, 0.6), 90);
          setTimeout(() => anello(W / 2, H / 2, scegli(ARCOBALENO), 500, 2, 0.8), 180);
          if (forte) fuochi(Math.min(12, Math.floor(serie / 5)));
        });
      });
    }
    impostaLivello(liv);
  }

  function rotta(serie) {
    if (serie < 3) return;
    prepara();
    impostaLivello(0);
    const hud = document.getElementById('hud-combo');
    const h = centroDi(hud);
    riavvia(hud, 'rotto');
    if (!fermo) {
      // il contatore va in frantumi
      for (let i = 0; i < Math.min(120, 20 + serie * 5); i++) {
        aggiungi(pixel(h.x / PX + caso(-10, 10), h.y / PX + caso(-5, 5), caso(-60, 60), caso(-90, -10),
          scegli([P8.grigio, P8.chiaro, P8.lavanda, P8.rosso]), caso(0.8, 1.6), { g: 260, attrito: 0.99, lato: Math.random() < 0.4 ? 2 : 1 }));
      }
      avvia();
    }
    if (serie >= 5) {
      suonoRotta(serie);
      scossa(Math.min(16, 6 + serie * 0.3), 450);
      // velo grigio scuro che svanisce (un filtro grayscale su tutta la pagina rallentava troppo)
      lampo('#3a3346', 900, 'velo');
      scritta('persa-combo', `${t('comboPersa')}<b>${serie}</b>`, h.x, h.y + 40, 1600);
    }
  }

  function ferma() {
    impostaLivello(0);
    particelle = [];
    anelli = [];
    document.querySelectorAll('.banner-combo, .volante-combo, .persa-combo, .lampo-combo').forEach((n) => n.remove());
  }

  window.Combo = {
    collega(opz) { if (opz && opz.bip) bip = opz.bip; },
    giusto, rotta, ferma,
  };

  // pannello di prova (strumenti/prova-combo.js, non pubblicato): si apre con index.html?prova-combo
  if (new URLSearchParams(location.search).has('prova-combo')) {
    const s = document.createElement('script');
    s.src = 'strumenti/prova-combo.js';
    document.head.append(s);
  }
})();
