/* Musica di sottofondo in stile 8-bit.
   Suona i brani di window.MUSICA (data/musica.js), nel formato di compositore.html:
   - menu:    menu, modalità infinita, collezione (in ripetizione);
   - partita: durante la partita (in ripetizione; se manca, si sente quello del menu);
   - felice / triste: schermo finale, con voto alto o basso (una volta sola, dopo il jingle;
     se manca, silenzio). Quale dei due lo decide game.js con Musica.esito(felice), prima di mostrare lo schermo.
   Passando da uno schermo all'altro col brano uguale la musica continua; con un brano diverso cambia.
   Il motore (strumenti, effetti, lo-fi) è copiato dal compositore: se cambi il suono
   in uno dei due file, cambialo anche nell'altro, così la musica nel gioco suona come nel compositore.
      game.js chiama Musica.attiva(on) col tasto audio e Musica.schermo(id) a ogni cambio di schermo. */
(() => {
  'use strict';

  const VOLUME = 0.3;              // volume generale della musica: sotto gli effetti sonori
  const BRANO_DI = { 'schermo-gioco': 'partita' }; // gli altri schermi: 'menu'; lo schermo finale: esito
  const RIPETI = { menu: true, partita: true, felice: false, triste: false };
  const ATTESA_FINE = 1.3;         // secondi: il brano finale parte dopo il jingle di vittoria / fine partita
  const PRE_LOFI = 1.2;

  // stessi indici del compositore: non cambiarne l'ordine
  const STRUMENTI = [
    { onda: 'triangle', vol: 1.3 },
    { duty: 0.5, vol: 0.5 },
    { duty: 0.25, vol: 0.55 },
    { duty: 0.125, vol: 0.6 },
    { onda: 'sawtooth', vol: 0.5 },
    { armoniche: [0, 1, 0.6, 0.4, 0.3, 0, 0.15, 0, 0.1], vol: 0.7 },
    { rumore: true, vol: 0.45 },
    { batteria: 'cassa', vol: 1.6 },
    { batteria: 'rullante', vol: 0.8 },
    { batteria: 'charleston', vol: 0.5 },
  ];

  const limita = (x, a, b) => Math.max(a, Math.min(b, x));
  const midiHz = (n) => 440 * 2 ** ((n - 69) / 12);

  function leggi(d) {
    if (!d || !Array.isArray(d.pattern)) return null;
    const pattern = d.pattern.map((p) => [0, 1, 2, 3].map((k) => (Array.isArray(p[k]) ? p[k] : []).map((a) => ({
      s: a[0] | 0, n: a[1] | 0, l: Math.max(1, a[2] | 0),
      i: limita(a[3] | 0, 0, STRUMENTI.length - 1), v: limita(a[4] | 0, 1, 7), e: a[5] | 0,
    }))));
    const ordine = (d.ordine || []).filter((p) => pattern[p]);
    if (!ordine.length) return null;
    return { bpm: limita(+d.bpm || 120, 40, 300), passi: +d.passi || 32, pattern, ordine };
  }

  // vecchio formato (una canzone sola): vale come brano del menu
  const M = window.MUSICA || {};
  const brani = Array.isArray(M.pattern) ? { menu: leggi(M) }
    : { menu: leggi(M.menu), partita: leggi(M.partita), felice: leggi(M.felice), triste: leggi(M.triste) };
  if (!brani.partita) brani.partita = brani.menu;

  // ---------------- Motore ----------------
  let ctx = null, r = null;

  function ondaImpulso(duty) {
    const N = 64, re = new Float32Array(N), im = new Float32Array(N);
    for (let n = 1; n < N; n++) {
      re[n] = Math.sin(2 * Math.PI * n * duty) / (n * Math.PI);
      im[n] = (1 - Math.cos(2 * Math.PI * n * duty)) / (n * Math.PI);
    }
    return ctx.createPeriodicWave(re, im);
  }

  function risorse() {
    const ris = { onde: {} };
    const len = ctx.sampleRate, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let lfsr = 1, val = 1;
    for (let k = 0; k < len; k++) {
      if (k % 4 === 0) {
        const bit = (lfsr ^ (lfsr >> 1)) & 1;
        lfsr = (lfsr >> 1) | (bit << 14);
        val = lfsr & 1 ? 1 : -1;
      }
      d[k] = val;
    }
    ris.rumore = buf;
    STRUMENTI.forEach((s, i) => {
      if (s.duty) ris.onde[i] = ondaImpulso(s.duty);
      else if (s.armoniche) ris.onde[i] = ctx.createPeriodicWave(new Float32Array(s.armoniche.length), new Float32Array(s.armoniche));
    });
    const curva = new Float32Array(8192);
    for (let k = 0; k < 8192; k++) curva[k] = Math.round((k / 8191 * 2 - 1) * 48) / 48;
    ris.ingresso = ctx.createGain();
    ris.ingresso.gain.value = PRE_LOFI;
    const lofi = ctx.createWaveShaper();
    lofi.curve = curva;
    const uscita = ctx.createGain();
    uscita.gain.value = VOLUME / PRE_LOFI;
    ris.ingresso.connect(lofi).connect(uscita).connect(ctx.destination);
    return ris;
  }

  function batteria(st, nota, t, vol, g) {
    const k = 2 ** ((nota.n - 60) / 12);
    const rumore = (rate, durata, filtro) => {
      const src = ctx.createBufferSource();
      src.buffer = r.rumore; src.loop = true; src.playbackRate.value = rate;
      let nodo = src;
      if (filtro) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = filtro; src.connect(f); nodo = f; }
      nodo.connect(g);
      src.start(t, Math.random() * 0.5); src.stop(t + durata + 0.02);
    };
    let durata;
    if (st.batteria === 'cassa') {
      durata = 0.22;
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(170 * Math.sqrt(k), t);
      o.frequency.exponentialRampToValueAtTime(38, t + 0.16);
      o.connect(g); o.start(t); o.stop(t + durata + 0.02);
    } else if (st.batteria === 'rullante') {
      durata = 0.16;
      rumore(0.7 * k, durata);
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(200 * Math.sqrt(k), t);
      o.frequency.exponentialRampToValueAtTime(110, t + 0.08);
      og.gain.setValueAtTime(1, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      o.connect(og).connect(g); o.start(t); o.stop(t + 0.1);
    } else {
      durata = nota.l >= 2 ? 0.22 : 0.05;
      rumore(1.2 * k, durata, 6500);
    }
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + durata);
  }

  function suonaNota(uscita, nota, t, dur, prima) {
    const st = STRUMENTI[nota.i];
    const vol = (nota.v / 7) * 0.22 * st.vol;
    const g = ctx.createGain();
    g.connect(uscita);
    if (st.batteria) return batteria(st, nota, t, vol, g);

    const fine = t + dur;
    let src, param, k;
    if (st.rumore) {
      src = ctx.createBufferSource();
      src.buffer = r.rumore; src.loop = true;
      param = src.playbackRate; k = 1 / midiHz(72);
    } else {
      src = ctx.createOscillator();
      if (r.onde[nota.i]) src.setPeriodicWave(r.onde[nota.i]); else src.type = st.onda;
      param = src.frequency; k = 1;
    }
    const P = (n) => midiHz(n) * k;
    const f = P(nota.n);
    param.setValueAtTime(f, t);
    switch (nota.e) {
      case 1:
        if (prima != null && prima !== nota.n) {
          param.setValueAtTime(P(prima), t);
          param.linearRampToValueAtTime(f, t + Math.min(dur, 0.2));
        }
        break;
      case 2: {
        const lfo = ctx.createOscillator(), lg = ctx.createGain();
        lfo.frequency.value = 6; lg.gain.value = f * 0.03;
        lfo.connect(lg).connect(param);
        lfo.start(t); lfo.stop(fine + 0.05);
        break;
      }
      case 3: param.exponentialRampToValueAtTime(f / 8, fine); break;
      case 4: param.exponentialRampToValueAtTime(f * 2, fine); break;
      case 7: case 8: case 9: {
        const iv = nota.e === 7 ? [0, 4, 7] : nota.e === 8 ? [0, 3, 7] : [0, 12];
        for (let x = t, j = 0; x < fine; x += 0.05, j++) param.setValueAtTime(P(nota.n + iv[j % iv.length]), x);
        break;
      }
    }
    const A = 0.004, R = 0.015, picco = Math.max(t + A, fine - R);
    g.gain.setValueAtTime(0, t);
    if (nota.e === 6) g.gain.linearRampToValueAtTime(vol, picco);
    else g.gain.linearRampToValueAtTime(vol, t + A);
    if (nota.e === 5) g.gain.linearRampToValueAtTime(0, fine);
    else { g.gain.setValueAtTime(vol, picco); g.gain.linearRampToValueAtTime(0, fine); }
    src.connect(g);
    src.start(t);
    src.stop(fine + 0.03);
  }

  // ---------------- Riproduzione ----------------
  let rip = null, timer = null;
  let attivo = false, sbloccato = false;
  let schermo = 'schermo-titolo', esito = 'felice';

  function avvia(nome) {
    const canzone = brani[nome];
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      r = r || risorse();
    } catch (e) { return; /* audio non disponibile */ }
    const finale = !RIPETI[nome];
    const inizio = ctx.currentTime + (finale ? ATTESA_FINE : 0.1);
    const sessione = ctx.createGain();
    sessione.gain.setValueAtTime(0, ctx.currentTime);
    if (finale) sessione.gain.setValueAtTime(1, inizio);
    else sessione.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.6); // entra piano
    sessione.connect(r.ingresso);
    rip = { nome, canzone, ripeti: !finale, pos: 0, passo: 0, tempo: inizio, ultima: [null, null, null, null], sessione, finito: false };
    timer = setInterval(pianifica, 50);
    pianifica();
  }

  function ferma() {
    if (!rip) return;
    clearInterval(timer);
    const g = rip.sessione;
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
    setTimeout(() => g.disconnect(), 600);
    rip = null;
  }

  function pianifica() {
    const R = rip;
    if (!R || R.finito) return;
    const c = R.canzone, dp = 60 / c.bpm / 4; // 4 passi per battito
    // se il timer è rimasto indietro (scheda in secondo piano), si riparte da adesso senza recuperare le note perse
    if (R.tempo < ctx.currentTime) R.tempo = ctx.currentTime + 0.02;
    while (R.tempo < ctx.currentTime + 0.2) {
      const pat = c.pattern[c.ordine[R.pos]];
      pat.forEach((ch, k) => {
        for (const n of ch) {
          if (n.s !== R.passo) continue;
          const l = Math.min(n.l, c.passi - n.s);
          suonaNota(R.sessione, n, R.tempo, l * dp - 0.003, R.ultima[k]);
          R.ultima[k] = n.n;
        }
      });
      R.tempo += dp;
      if (++R.passo >= c.passi) {
        R.passo = 0;
        if (++R.pos >= c.ordine.length) {
          if (!R.ripeti) { R.finito = true; clearInterval(timer); return; } // resta in rip: non riparte finché non si cambia schermo
          R.pos = 0;
        }
      }
    }
  }

  function aggiorna() {
    const nome = schermo === 'schermo-fine' ? esito : BRANO_DI[schermo] || 'menu';
    const voluto = attivo && sbloccato && brani[nome] ? nome : null;
    // stesso brano (es. dal menu alla collezione): continua senza ripartire
    if (rip && voluto && rip.canzone === brani[voluto]) return;
    ferma();
    if (voluto) avvia(voluto);
  }

  // i browser fanno partire l'audio solo dopo un gesto del giocatore
  const gesto = () => {
    if (!sbloccato) { sbloccato = true; aggiorna(); }
    else if (ctx && ctx.state === 'suspended' && !document.hidden) ctx.resume();
  };
  // su telefono l'inizio del tocco (pointerdown, touchstart) non conta come gesto per l'audio:
  // valgono la fine del tocco e il click
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((tipo) => document.addEventListener(tipo, gesto, true));

  // in secondo piano la musica si mette in pausa
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (rip) ctx.resume();
  });

  // se il browser permette l'audio senza gesto (es. Chrome su un sito dove hai già giocato, Firefox con
  // l'autoplay permesso, app installata), la musica parte subito al caricamento; altrimenti il contesto
  // nasce sospeso e si aspetta il primo gesto qui sopra. Safari e iPhone chiedono sempre il gesto.
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const prova = () => { if (ctx.state === 'running' && !sbloccato) { sbloccato = true; aggiorna(); } };
    ctx.addEventListener('statechange', prova);
    prova();
  } catch (e) { ctx = null; /* audio non disponibile: si riprova al primo gesto */ }

  window.Musica = {
    attiva(on) { attivo = on; aggiorna(); },
    schermo(id) { schermo = id; aggiorna(); },
    // da chiamare prima di mostrare lo schermo finale: true = voto alto (brano felice), false = basso (triste)
    esito(felice) { esito = felice ? 'felice' : 'triste'; },
  };
})();
