// Oggetti di tutti i giorni, cibo, corpo umano.
// Chiavi: L lunghezza · M massa · T tempo · V volume · A area · S velocità
(function () {
  const { MINUTO, ORA, GIORNO, ANNO, KM } = window.UNITA;

  window.arricchisci([
    ['pizza', { M: 0.35 }, { M: 'margherita' }],
    ['neve', { M: 3e-6 }, {}],
    ['appartamento', { V: 216 }, { V: '80 m² alti 2,7 m' }],
    ['frecciarossa', { M: 500000 }, {}],
  ]);

  // --- Microscopico ---
  window.aggiungiOggetti([
    ['protone', 'Protone', '⚛️', { L: 1.7e-15 }, { L: 'diametro' }],
    ['atomo', 'Atomo di idrogeno', '⚛️', { L: 1.06e-10 }, { L: 'diametro' }],
    ['molecola-acqua', 'Molecola d\'acqua', '💧', { L: 2.8e-10 }],
    ['dna-spessore', 'Filamento di DNA', '🧬', { L: 2e-9 }, { L: 'spessore' }],
    ['luce-verde', 'Onda di luce verde', '🟩', { L: 5.3e-7 }, { L: 'lunghezza d\'onda' }],
    ['globulo-rosso', 'Globulo rosso', '🩸', { L: 7.5e-6, T: 120 * GIORNO }, { L: 'diametro', T: 'durata della vita' }],
    ['cellula', 'Cellula umana', '🔬', { L: 1e-5 }, { L: 'tipica' }],
    ['polline', 'Granello di polline', '🌼', { L: 2.5e-5 }],
    ['pixel', 'Pixel di uno smartphone', '📱', { L: 5.5e-5 }, { L: 'lato' }],
    ['foglio-spessore', 'Spessore di un foglio', '📄', { L: 1e-4 }],
    ['sale', 'Granello di sale', '🧂', { L: 3e-4 }],
    ['wifi', 'Onda del Wi-Fi', '📶', { L: 0.125 }, { L: 'lunghezza d\'onda a 2,4 GHz' }],
    ['onda-fm', 'Onda radio FM', '📻', { L: 3 }, { L: 'lunghezza d\'onda a 100 MHz' }],
  ]);

  // --- Casa, scuola, ufficio ---
  window.aggiungiOggetti([
    ['caffe-chicco', 'Chicco di caffè', '☕', { L: 0.01, M: 1.4e-4 }],
    ['grano', 'Chicco di grano', '🌾', { M: 4e-5 }],
    ['moneta-cent', 'Moneta da 1 centesimo', '🪙', { L: 0.01625, M: 0.0023 }, { L: 'diametro' }],
    ['moneta-2', 'Moneta da 2 €', '🪙', { L: 0.02575, M: 0.0085 }, { L: 'diametro' }],
    ['batteria', 'Pila stilo AA', '🔋', { L: 0.05, M: 0.023, V: 8.3e-6 }],
    ['mouse', 'Mouse', '🖱️', { L: 0.11, M: 0.1 }],
    ['tastiera', 'Tastiera', '⌨️', { L: 0.45, M: 0.8 }],
    ['laptop', 'Laptop', '💻', { L: 0.33, M: 1.5 }],
    ['cuffie', 'Cuffie', '🎧', { M: 0.25 }],
    ['occhiali', 'Occhiali', '👓', { M: 0.025 }],
    ['scarpa', 'Scarpa', '👟', { L: 0.28, M: 0.3 }, { L: 'numero 43' }],
    ['jeans', 'Jeans', '👖', { M: 0.6 }],
    ['maglietta', 'Maglietta', '👕', { M: 0.15 }],
    ['forbici', 'Forbici', '✂️', { L: 0.2 }],
    ['martello', 'Martello', '🔨', { L: 0.3, M: 0.5 }],
    ['ombrello', 'Ombrello', '☂️', { L: 0.9 }],
    ['righello', 'Righello', '📏', { L: 0.3 }],
    ['sedia', 'Sedia', '🪑', { L: 0.9, M: 5 }, { L: 'altezza' }],
    ['divano', 'Divano', '🛋️', { L: 2.2, M: 60 }],
    ['porta', 'Porta di casa', '🚪', { L: 2.1, A: 1.7, M: 30 }, { L: 'altezza' }],
    ['chitarra', 'Chitarra', '🎸', { L: 1.02, M: 2.2 }],
    ['violino', 'Violino', '🎻', { L: 0.6, M: 0.45 }],
    ['palloncino', 'Palloncino', '🎈', { V: 0.014 }, { V: 'gonfio, 30 cm' }],
    ['carta-gioco', 'Carta da gioco', '🃏', { A: 0.0055 }],
    ['post-it', 'Post-it', '🗒️', { A: 0.0058 }],
    ['cd', 'CD', '💿', { L: 0.12, A: 0.0113 }, { L: 'diametro' }],
    ['faccia-euro', 'Faccia di una moneta da 1 €', '🪙', { A: 4.25e-4 }],
    ['unghia-area', 'Unghia del pollice', '💅', { A: 1e-4 }],
    ['mattonella', 'Mattonella', '🔲', { A: 0.09 }, { A: '30 × 30 cm' }],
    ['scacchiera', 'Scacchiera', '♟️', { A: 0.25 }, { A: 'da torneo, 50 × 50 cm' }],
    ['pannello-solare', 'Pannello solare', '🔆', { A: 1.7 }],
    ['cartellone', 'Cartellone pubblicitario', '🪧', { A: 18 }, { A: '6 × 3 m' }],
    ['monolocale', 'Monolocale', '🏠', { A: 30 }],
    ['ettaro', 'Un ettaro', '🌾', { A: 10000 }],
  ]);

  // --- Contenitori e volumi ---
  window.aggiungiOggetti([
    ['cucchiaio', 'Cucchiaio', '🥄', { V: 1.5e-5 }],
    ['tazza-te', 'Tazza di tè', '🍵', { V: 2.5e-4 }],
    ['birra', 'Birra media', '🍺', { V: 5e-4 }],
    ['cartone-latte', 'Cartone di latte', '🧃', { V: 1e-3 }],
    ['pentola', 'Pentola', '🍲', { V: 0.008 }],
    ['serbatoio', 'Serbatoio di un\'auto', '⛽', { V: 0.05 }],
    ['acquario', 'Acquario', '🐠', { V: 0.1 }, { V: 'da 100 litri' }],
    ['acqua-giorno', 'Acqua usata in casa in un giorno', '🚰', { V: 0.22 }, { V: 'per persona, in Italia' }],
    ['autobotte', 'Autobotte', '🚛', { V: 30 }],
    ['container-40', 'Container da 40 piedi', '📦', { V: 67.7 }],
    ['hindenburg', 'Dirigibile Hindenburg', '🎈', { L: 245, V: 2e5 }],
    ['petroliera', 'Petroliera gigante', '🛢️', { V: 3.2e5, L: 330 }, { V: 'carico: 2 milioni di barili' }],
    ['empire-volume', 'Empire State Building (volume)', '🏢', { V: 1.04e6 }],
    ['vab', 'Hangar dei razzi NASA', '🚀', { V: 3.66e6 }, { V: 'Vehicle Assembly Building' }],
    ['cilindrata-125', 'Motore di uno scooter 125', '🛵', { V: 1.25e-4 }, { V: 'cilindrata' }],
    ['cilindrata-panda', 'Motore di una Panda', '🚗', { V: 1.2e-3 }, { V: 'cilindrata' }],
    ['cilindrata-v12', 'Motore V12 di una Ferrari', '🏎️', { V: 6.5e-3 }, { V: 'cilindrata' }],
    ['sequoia-sherman', 'Sequoia General Sherman', '🌲', { V: 1487, M: 1.9e6 }, { V: 'tronco: l\'albero più grande', M: 'stima' }],
  ]);

  // --- Cibo ---
  window.aggiungiOggetti([
    ['mirtillo', 'Mirtillo', '🫐', { M: 5e-4 }],
    ['spicchio-aglio', 'Spicchio d\'aglio', '🧄', { M: 0.005 }],
    ['zolletta', 'Zolletta di zucchero', '🍬', { M: 0.004 }],
    ['castagna', 'Castagna', '🌰', { M: 0.01 }],
    ['cioccolata', 'Tavoletta di cioccolato', '🍫', { M: 0.1 }],
    ['pomodoro', 'Pomodoro', '🍅', { M: 0.1 }],
    ['kiwi', 'Kiwi', '🥝', { M: 0.075 }],
    ['arancia', 'Arancia', '🍊', { M: 0.15 }],
    ['patata', 'Patata', '🥔', { M: 0.2 }],
    ['pannocchia', 'Pannocchia', '🌽', { M: 0.25, L: 0.2 }],
    ['hamburger', 'Hamburger', '🍔', { M: 0.25 }],
    ['pasta-pacco', 'Pacco di pasta', '🍝', { M: 0.5 }],
    ['panettone', 'Panettone', '🎂', { M: 1 }],
    ['melone', 'Melone', '🍈', { M: 1.5 }],
    ['cocco', 'Noce di cocco', '🥥', { M: 1.4 }],
    ['uovo-struzzo', 'Uovo di struzzo', '🥚', { M: 1.4 }],
    ['prosciutto', 'Coscia di prosciutto', '🍖', { M: 9 }],
    ['spaghetto', 'Spaghetto', '🍝', { L: 0.25 }, { L: 'crudo' }],
  ]);

  // --- Corpo umano ---
  window.aggiungiOggetti([
    ['occhio', 'Occhio umano', '👁️', { L: 0.024, V: 6.5e-6 }, { L: 'diametro del bulbo' }],
    ['cuore-umano', 'Cuore umano', '🫀', { M: 0.3 }],
    ['fegato', 'Fegato', '🫀', { M: 1.5 }],
    ['scheletro', 'Scheletro', '💀', { M: 10 }, { M: 'adulto' }],
    ['stomaco', 'Stomaco pieno', '🍽️', { V: 1.5e-3 }],
    ['vescica', 'Vescica', '🚽', { V: 5e-4 }, { V: 'piena' }],
    ['gittata', 'Sangue spinto da un battito', '❤️', { V: 7e-5 }],
    ['sangue-giorno', 'Sangue pompato in un giorno', '🫀', { V: 7.2 }],
    ['aria-giorno', 'Aria respirata in un giorno', '🌬️', { V: 11 }],
    ['intestino', 'Intestino', '➰', { L: 7.5 }],
    ['vasi', 'Vasi sanguigni di un corpo', '🩸', { L: 100000 * KM }, { L: 'messi in fila, stima' }],
    ['wadlow', 'Uomo più alto della storia', '🧍', { L: 2.72 }, { L: 'Robert Wadlow' }],
    ['cuore-balena', 'Cuore di balena blu', '❤️', { M: 180 }],
    ['lingua-balena', 'Lingua di balena blu', '👅', { M: 2700 }],
    ['cervello-elefante', 'Cervello di elefante', '🧠', { M: 5 }],
  ]);
})();
