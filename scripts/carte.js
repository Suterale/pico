#!/usr/bin/env node
// Carica i dati del gioco come fa index.html (stessi file, stesso ordine) e stampa
// le carte in JSON: [{ id, nome, emoji, misure: { g: [{ v, nota }] } }].
// Uso: node scripts/carte.js > /percorso/carte.json  (lo usano gli script Python)
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const radice = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(radice, 'index.html'), 'utf8');
const file = [...html.matchAll(/<script src="(data\/[^"]+\.js)"><\/script>/g)]
  .map((m) => m[1])
  .filter((f) => !f.startsWith('data/en/') && !['data/lingua.js', 'data/musica.js', 'data/frasi.js'].includes(f));

const finestra = { console };
finestra.window = finestra;
vm.createContext(finestra);
for (const f of file) vm.runInContext(fs.readFileSync(path.join(radice, f), 'utf8'), finestra, { filename: f });

const { OGGETTI, valoriDi, GRANDEZZE } = finestra;
const carte = OGGETTI.map((o) => {
  const misure = {};
  for (const g of Object.keys(GRANDEZZE)) {
    const valori = valoriDi ? valoriDi(o, g) : (o.misure[g] != null ? [{ v: o.misure[g], nota: o.note && o.note[g] }] : []);
    if (valori.length) misure[g] = valori.map(({ v, nota }) => ({ v, nota: nota || null }));
  }
  return { id: o.id, nome: o.nome, emoji: o.emoji, misure };
});
process.stdout.write(JSON.stringify(carte));
