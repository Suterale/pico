'use strict';

// =====================================================================
// COLLEZIONE: tutte le carte del gioco, consultabili in un album.
//
// Il file ha due parti separate:
//  1. lo STATO DI SBLOCCO (quali carte il giocatore ha già ottenuto);
//  2. lo SCHERMO della collezione, che chiede solo "questa carta è sbloccata?".
//
// Una carta si sblocca quando il giocatore la piazza giusta (game.js, piazza(), chiama
// window.Collezione.sblocca(id), che restituisce true se la carta è nuova).
// Con SBLOCCO_ATTIVO = false tutte le carte tornano visibili.
// Le carte si identificano con l'id dell'oggetto (stabile), non con il numero N°
// (che dipende dall'ordine dei file di dati).
// =====================================================================
(function () {
  const { GRANDEZZE, OGGETTI, htmlMisura, adattaMisura, disegnaSprite, mostraSchermo, rotazione, SUONI } = window.InFila;
  const { t } = window.Lingua;
  const perId = new Map(OGGETTI.map((o) => [o.id, o]));

  // ---------------- 1. Stato di sblocco ----------------
  const SBLOCCO_ATTIVO = true;
  const CHIAVE_SBLOCCATE = 'pico-sbloccate';

  const sbloccate = new Set(leggiSbloccate());
  const ascoltatori = [];

  function leggiSbloccate() {
    try {
      const v = JSON.parse(localStorage.getItem(CHIAVE_SBLOCCATE) || '[]');
      if (!Array.isArray(v)) return [];
      // carte unite in un'altra (data/unioni.js): chi le aveva sbloccate ottiene la carta madre
      const unite = window.CARTE_UNITE || {};
      if (!v.some((id) => unite[id])) return v;
      const nuove = [...new Set(v.map((id) => unite[id] || id))];
      try { localStorage.setItem(CHIAVE_SBLOCCATE, JSON.stringify(nuove)); } catch { /* archiviazione bloccata */ }
      return nuove;
    } catch { return []; }
  }
  function salvaSbloccate() {
    try { localStorage.setItem(CHIAVE_SBLOCCATE, JSON.stringify([...sbloccate])); } catch { /* archiviazione bloccata */ }
  }

  const sbloccata = (id) => !SBLOCCO_ATTIVO || sbloccate.has(id);

  // aggiunge la carta alla collezione; true se prima non c'era
  function sblocca(id) {
    if (sbloccate.has(id) || !perId.has(id)) return false;
    sbloccate.add(id);
    salvaSbloccate();
    ascoltatori.forEach((fn) => fn(id));
    return true;
  }

  // fn(id) viene chiamata a ogni nuova carta sbloccata (es. per mostrare un avviso)
  const alSblocco = (fn) => ascoltatori.push(fn);

  function conteggio() {
    const totale = OGGETTI.length;
    return { sbloccate: SBLOCCO_ATTIVO ? OGGETTI.filter((o) => sbloccate.has(o.id)).length : totale, totale };
  }

  // ---------------- 2. Schermo della collezione ----------------
  const BLOCCO_CARTE = 60; // carte disegnate per volta (gli sprite costano)
  const numero = new Map(OGGETTI.map((o, i) => [o.id, String(i + 1).padStart(3, '0')]));
  const ordineGrandezze = Object.keys(GRANDEZZE);

  const $ = (id) => document.getElementById(id);
  const el = {
    bottoneMenu: $('btn-collezione'), conteggioMenu: $('collezione-conteggio-menu'),
    esci: $('btn-collezione-esci'), conteggio: $('collezione-conteggio'),
    cerca: $('collezione-cerca'), ordina: $('collezione-ordina'), filtri: $('collezione-filtri'),
    soloSbloccate: $('collezione-solo-sbloccate'),
    info: $('collezione-info'), griglia: $('collezione-griglia'), altre: $('collezione-altre'),
    scheda: $('scheda'), schedaCorpo: $('scheda-corpo'),
    schedaPrec: $('scheda-prec'), schedaSucc: $('scheda-succ'), schedaChiudi: $('scheda-chiudi'),
  };

  const vista = {
    g: null,          // grandezza filtrata (null = tutte)
    testo: '',
    soloSbloccate: false, // interruttore "solo sbloccate" (non si salva: vale finché la pagina è aperta)
    ordine: 'numero', // numero · nome · misura
    elenco: [],       // oggetti dopo filtri e ordinamento
    mostrate: 0,
    aperta: -1,       // indice in elenco della carta aperta nella scheda
  };

  const normalizza = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  // nomi già normalizzati per la ricerca (i nomi non cambiano dopo Lingua.applica())
  // un solo Intl.Collator: localeCompare con la lingua ne crea uno a ogni confronto
  const confronta = new Intl.Collator(window.Lingua.corrente).compare;
  const nomeCercabile = new Map(OGGETTI.map((o) => [o.id, normalizza(o.nome)]));

  function calcolaElenco() {
    const q = normalizza(vista.testo.trim());
    let elenco = OGGETTI.filter((o) =>
      (!vista.g || o.misure[vista.g] != null) &&
      (!vista.soloSbloccate || sbloccata(o.id)) &&
      // il nome di una carta bloccata resta segreto: la ricerca non la trova
      (!q || (sbloccata(o.id) && nomeCercabile.get(o.id).includes(q))));
    if (vista.ordine === 'nome') {
      elenco = elenco.slice().sort((a, b) => confronta(a.nome, b.nome));
    } else if (vista.ordine === 'misura' && vista.g) {
      elenco = elenco.slice().sort((a, b) => a.misure[vista.g] - b.misure[vista.g]);
    }
    vista.elenco = elenco;
  }

  // --- Filtri ---
  function disegnaFiltri() {
    el.filtri.innerHTML = '';
    const voci = [[null, { nome: t('tutte'), colore: 'var(--lilla)', icona: '📒' }], ...Object.entries(GRANDEZZE)];
    for (const [g, info] of voci) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'filtro' + (vista.g === g ? ' attivo' : '');
      b.style.setProperty('--c', info.colore);
      b.setAttribute('aria-pressed', String(vista.g === g));
      const cv = document.createElement('canvas');
      cv.className = 'sprite';
      disegnaSprite(cv, info.icona);
      b.append(cv, document.createTextNode(info.nome));
      b.addEventListener('click', () => {
        vista.g = g;
        if (!g && vista.ordine === 'misura') vista.ordine = 'numero';
        SUONI.sposta();
        aggiorna();
      });
      el.filtri.append(b);
    }
    // ordinare per misura ha senso solo dentro una grandezza
    const opzMisura = el.ordina.querySelector('option[value="misura"]');
    opzMisura.disabled = !vista.g;
    opzMisura.textContent = vista.g ? t('ordinaMisura', GRANDEZZE[vista.g].nome) : t('ordinaMisuraNo');
    el.ordina.value = vista.ordine;
  }

  // --- Carte ---
  function elementoCarta(o, indice) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'etichetta carta-collezione';
    b.style.setProperty('--rot', rotazione(o.id));
    b.style.setProperty('--c', vista.g ? GRANDEZZE[vista.g].colore : 'var(--lilla)');
    const aperta = sbloccata(o.id);
    b.classList.toggle('bloccata', !aperta);

    const cv = document.createElement('canvas');
    cv.className = 'sprite';
    disegnaSprite(cv, o.emoji);
    const num = document.createElement('div');
    num.className = 'numero-carta';
    num.textContent = `N° ${numero.get(o.id)}`;
    const nome = document.createElement('div');
    nome.className = 'nome';
    nome.textContent = aperta ? o.nome : '???';
    b.append(cv, num, nome);

    const piede = document.createElement('div');
    piede.className = 'valore';
    if (aperta && vista.g) {
      // filtrando per grandezza si vede subito la misura
      const t = document.createElement('span');
      t.className = 'timbro-valore';
      t.innerHTML = htmlMisura(vista.g, o.misure[vista.g]);
      piede.append(t);
      adattaMisura(t);
    } else {
      // altrimenti, un pallino per ogni grandezza che la carta possiede
      const pallini = document.createElement('span');
      pallini.className = 'pallini';
      for (const g of ordineGrandezze) {
        if (o.misure[g] == null) continue;
        const p = document.createElement('i');
        p.style.background = GRANDEZZE[g].colore;
        p.title = GRANDEZZE[g].nome;
        pallini.append(p);
      }
      piede.append(pallini);
    }
    b.append(piede);
    b.setAttribute('aria-label', aperta ? t('ariaCarta', o.nome, numero.get(o.id)) : t('ariaBloccata', numero.get(o.id)));
    b.addEventListener('click', () => apriScheda(indice));
    return b;
  }

  function mostraAltre() {
    const fine = Math.min(vista.elenco.length, vista.mostrate + BLOCCO_CARTE);
    const frammento = document.createDocumentFragment();
    for (let i = vista.mostrate; i < fine; i++) frammento.append(elementoCarta(vista.elenco[i], i));
    el.griglia.append(frammento);
    vista.mostrate = fine;
    el.altre.hidden = vista.mostrate >= vista.elenco.length;
  }

  function aggiorna() {
    calcolaElenco();
    disegnaFiltri();
    el.griglia.innerHTML = '';
    vista.mostrate = 0;
    const n = vista.elenco.length;
    el.info.textContent = n ? t('infoCarte', n, vista.g && GRANDEZZE[vista.g].nome)
      : vista.soloSbloccate && !vista.testo.trim() ? t('nessunaSbloccata') : t('nessunaCarta');
    el.soloSbloccate.classList.toggle('attivo', vista.soloSbloccate);
    el.soloSbloccate.setAttribute('aria-pressed', String(vista.soloSbloccate));
    mostraAltre();
    aggiornaConteggi();
  }

  function aggiornaConteggi() {
    const { sbloccate: s, totale } = conteggio();
    el.conteggio.textContent = `${s} / ${totale}`;
    el.conteggioMenu.textContent = t('conteggioMenu', s, totale);
  }

  // le carte successive si disegnano quando il bottone "mostra altre" entra nello schermo
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((voci) => {
      if (voci.some((v) => v.isIntersecting) && !el.altre.hidden) mostraAltre();
    }, { rootMargin: '400px' }).observe(el.altre);
  }

  // --- Scheda di dettaglio ---
  function apriScheda(indice) {
    vista.aperta = indice;
    const o = vista.elenco[indice];
    const aperta = sbloccata(o.id);
    el.schedaCorpo.innerHTML = '';
    el.schedaCorpo.scrollTop = 0;

    const cv = document.createElement('canvas');
    cv.className = 'sprite scheda-sprite' + (aperta ? '' : ' bloccata');
    disegnaSprite(cv, o.emoji);
    const testa = document.createElement('div');
    testa.className = 'scheda-testa';
    testa.innerHTML = `<span class="numero-carta">N° ${numero.get(o.id)}</span>`;
    const h = document.createElement('h2');
    h.id = 'scheda-titolo';
    h.textContent = aperta ? o.nome : '???';
    testa.append(h);
    el.schedaCorpo.append(cv, testa);

    if (!aperta) {
      const p = document.createElement('p');
      p.className = 'scheda-bloccata';
      p.textContent = t('cartaBloccata');
      el.schedaCorpo.append(p);
    } else {
      const frase = window.FRASI && window.FRASI[o.id];
      if (frase) {
        const p = document.createElement('p');
        p.className = 'scheda-frase';
        p.textContent = `“${frase}”`;
        el.schedaCorpo.append(p);
      }
      const lista = document.createElement('dl');
      lista.className = 'scheda-misure';
      for (const g of ordineGrandezze) {
        const valori = window.valoriDi(o, g);
        if (!valori.length) continue;
        const info = GRANDEZZE[g];
        const riga = document.createElement('div');
        riga.style.setProperty('--c', info.colore);
        const dt = document.createElement('dt');
        const icona = document.createElement('canvas');
        icona.className = 'sprite';
        disegnaSprite(icona, info.icona);
        dt.append(icona, document.createTextNode(info.nome));
        const dd = document.createElement('dd');
        // più valori della stessa grandezza (es. i due tempi di Giove): uno sotto l'altro, ognuno con la sua nota
        for (const { v, nota } of valori) {
          const timbro = document.createElement('span');
          timbro.className = 'timbro-valore';
          timbro.innerHTML = htmlMisura(g, v);
          dd.append(timbro);
          if (nota) {
            const s = document.createElement('small');
            s.textContent = nota;
            dd.append(s);
          }
        }
        riga.append(dt, dd);
        lista.append(riga);
      }
      el.schedaCorpo.append(lista);
    }

    el.schedaPrec.disabled = indice <= 0;
    el.schedaSucc.disabled = indice >= vista.elenco.length - 1;
    if (el.scheda.hidden) {
      el.scheda.hidden = false;
      el.schedaChiudi.focus();
    }
    SUONI.sposta();
  }

  function chiudiScheda() {
    if (el.scheda.hidden) return;
    el.scheda.hidden = true;
    // riporta il focus sulla carta da cui si era partiti, se è disegnata
    const carta = el.griglia.children[vista.aperta];
    if (carta) carta.focus();
    vista.aperta = -1;
  }

  function spostaScheda(passo) {
    const i = vista.aperta + passo;
    if (i < 0 || i >= vista.elenco.length) return;
    while (vista.mostrate <= i) mostraAltre(); // la carta deve esistere anche nella griglia
    apriScheda(i);
  }

  // ---------------- Navigazione ----------------
  function apri() {
    aggiorna();
    mostraSchermo('schermo-collezione');
  }

  el.bottoneMenu.addEventListener('click', apri);
  el.esci.addEventListener('click', () => { chiudiScheda(); mostraSchermo('schermo-titolo'); });
  el.altre.addEventListener('click', mostraAltre);
  el.cerca.addEventListener('input', () => { vista.testo = el.cerca.value; aggiorna(); });
  el.ordina.addEventListener('change', () => { vista.ordine = el.ordina.value; aggiorna(); });
  // senza sblocco tutte le carte sono visibili: l'interruttore non serve
  el.soloSbloccate.hidden = !SBLOCCO_ATTIVO;
  el.soloSbloccate.addEventListener('click', () => {
    vista.soloSbloccate = !vista.soloSbloccate;
    SUONI.sposta();
    aggiorna();
  });
  el.schedaChiudi.addEventListener('click', chiudiScheda);
  el.schedaPrec.addEventListener('click', () => spostaScheda(-1));
  el.schedaSucc.addEventListener('click', () => spostaScheda(1));
  el.scheda.addEventListener('click', (e) => { if (e.target === el.scheda) chiudiScheda(); });
  document.addEventListener('keydown', (e) => {
    if (el.scheda.hidden) return;
    if (e.key === 'Escape') chiudiScheda();
    else if (e.key === 'ArrowLeft') spostaScheda(-1);
    else if (e.key === 'ArrowRight') spostaScheda(1);
  });

  alSblocco(aggiornaConteggi);
  aggiornaConteggi();

  window.Collezione = { sblocca, sbloccata, conteggio, alSblocco, apri, SBLOCCO_ATTIVO };
})();
