'use strict';

/* Pannello per provare gli effetti delle serie (combo.js) senza dover indovinare le carte.
   Si apre con index.html?prova-combo (lo carica combo.js solo con quel parametro): non è
   pubblicato col sito e i giocatori non lo vedono. Usa window.__infila di game.js. */
(function () {
  const g = () => window.__infila;
  let auto = null;

  // posizione giusta della carta in mano: la stessa che piazza() usa per correggere un errore
  function posGiusta() {
    const s = g().stato;
    const pos = s.fila.findIndex((x) => x.v > s.corrente.v);
    return pos === -1 ? s.fila.length : pos;
  }

  function giusta() {
    const s = g().stato;
    if (s.inAttesa && s.corrente) g().piazza(posGiusta());
  }

  function sbagliata() {
    if (g().stato.inAttesa) g().piazza(null); // come un tempo scaduto: conta come errore
  }

  function serie(n) {
    const s = g().stato;
    s.serie = n;
    s.serieMax = Math.max(s.serieMax, n);
    document.getElementById('hud-combo').textContent = n;
  }

  function cambiaAuto(btn) {
    if (auto) { clearInterval(auto); auto = null; btn.textContent = '▶ auto'; return; }
    auto = setInterval(() => {
      const s = g().stato;
      s.vite = Math.max(s.vite, 1);
      if (document.getElementById('schermo-gioco').classList.contains('attivo')) giusta();
    }, 150);
    btn.textContent = '■ stop';
  }

  const pannello = document.createElement('div');
  pannello.id = 'prova-combo';
  pannello.innerHTML = `
    <b>PROVA COMBO</b>
    <button data-f="nuova">nuova partita</button>
    <button data-f="giusta">✓ giusta</button>
    <button data-f="sbagliata">✗ sbagliata</button>
    <button data-f="auto">▶ auto</button>
    <span>serie a:</span>
    ${[2, 4, 9, 14, 19, 24, 29, 39, 49, 74].map((n) => `<button data-serie="${n}">${n}</button>`).join('')}
    <button data-f="vite">♥ piene</button>
    <small>"serie a N": la prossima giusta fa N+1</small>`;
  pannello.style.cssText = `position:fixed;left:8px;bottom:8px;z-index:100;display:flex;flex-wrap:wrap;gap:4px;
    align-items:center;max-width:300px;padding:8px;background:rgba(20,14,38,.92);color:#fff6e6;
    font:16px var(--f-pixel, monospace);box-shadow:0 0 0 3px #2a1b3d`;
  pannello.querySelectorAll('button').forEach((b) => {
    b.style.cssText = 'font:inherit;padding:1px 6px;cursor:pointer;background:#ffd36e;color:#2a1b3d;border:0';
  });
  pannello.querySelector('small').style.cssText = 'flex-basis:100%;opacity:.7';
  pannello.querySelector('b').style.cssText = 'flex-basis:100%;font-family:var(--f-label);font-size:10px';
  // i click sul pannello non devono arrivare al gioco (scorrimento, tasti)
  pannello.addEventListener('pointerdown', (e) => e.stopPropagation());
  pannello.addEventListener('click', (e) => {
    e.stopPropagation();
    const b = e.target.closest('button');
    if (!b || !g()) return;
    if (b.dataset.serie) serie(Number(b.dataset.serie));
    else if (b.dataset.f === 'nuova') g().nuovaPartita('casuale');
    else if (b.dataset.f === 'giusta') giusta();
    else if (b.dataset.f === 'sbagliata') sbagliata();
    else if (b.dataset.f === 'auto') cambiaAuto(b);
    else if (b.dataset.f === 'vite') { g().stato.vite = 3; }
    b.blur();
  });
  document.body.append(pannello);

  // scorciatoie: G giusta, S sbagliata, A auto
  document.addEventListener('keydown', (e) => {
    if (!g() || e.target.closest('input, textarea')) return;
    const k = e.key.toLowerCase();
    if (k === 'g') giusta();
    else if (k === 's') sbagliata();
    else if (k === 'a') cambiaAuto(pannello.querySelector('[data-f="auto"]'));
  });
})();
