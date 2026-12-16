// Dataset del gioco.
// Ogni oggetto ha una o più misure, sempre in unità SI:
//   lunghezza: metri · massa: kg · tempo: secondi
//   volume: m³ · area: m² · velocita: m/s
//   temperatura: kelvin · prezzo: euro · popolazione: numero di individui
//   data: anno (negativo avanti Cristo: -44 = 44 a.C.; non c'è l'anno 0)
// "note" (facoltativo) spiega cosa misura esattamente quel valore.
// I valori sono tipici/arrotondati: per il gioco conta l'ordine di grandezza.
(function () {
  const MINUTO = 60;
  const ORA = 3600;
  const GIORNO = 86400;
  const ANNO = 365.25 * GIORNO;
  const MESE = ANNO / 12;

  window.GRANDEZZE = {
    lunghezza: { nome: 'Lunghezza', colore: '#7ec8e3', icona: '📏', meno: 'CORTO', piu: 'LUNGO', verso: 'dal più corto al più lungo' },
    massa:     { nome: 'Peso',      colore: '#ff9a9a', icona: '⚖️', meno: 'LEGGERO', piu: 'PESANTE', verso: 'dal più leggero al più pesante' },
    tempo:     { nome: 'Tempo',     colore: '#ffd36e', icona: '⏳', meno: 'BREVE', piu: 'LUNGO', verso: 'dal più breve al più lungo' },
    volume:    { nome: 'Volume',    colore: '#86e3b5', icona: '🧪', meno: 'PICCOLO', piu: 'GRANDE', verso: 'dal più piccolo al più grande' },
    area:      { nome: 'Superficie',colore: '#c3b1ff', icona: '📐', meno: 'PICCOLO', piu: 'GRANDE', verso: 'dal più piccolo al più grande' },
    velocita:  { nome: 'Velocità',  colore: '#ffb787', icona: '💨', meno: 'LENTO', piu: 'VELOCE', verso: 'dal più lento al più veloce' },
    temperatura: { nome: 'Temperatura', colore: '#ff7b54', icona: '🌡️', meno: 'FREDDO', piu: 'CALDO', verso: 'dal più freddo al più caldo' },
    prezzo:    { nome: 'Prezzo',    colore: '#9be564', icona: '💶', meno: 'ECONOMICO', piu: 'CARO', verso: 'dal più economico al più caro' },
    popolazione: { nome: 'Popolazione', colore: '#f49cbb', icona: '👥', meno: 'POCHI', piu: 'TANTI', verso: 'da chi è in pochi a chi è in tanti' },
    // lineare: si confronta per differenza (anni), non per rapporto; vedi la sezione "Date" di game.js
    data:      { nome: 'Data',      colore: '#d9c3a5', icona: '📅', meno: 'ANTICO', piu: 'RECENTE', verso: 'dal più antico al più recente', lineare: true },
  };

  window.OGGETTI = [
    // --- Piccole cose ---
    { id: 'formica', nome: 'Formica', emoji: '🐜', misure: { lunghezza: 0.005, massa: 3e-6 } },
    { id: 'riso', nome: 'Chicco di riso', emoji: '🍚', misure: { lunghezza: 0.006, massa: 2.5e-5 } },
    { id: 'ape', nome: 'Ape', emoji: '🐝', misure: { massa: 1e-4, tempo: 6 * 7 * GIORNO }, note: { tempo: 'vita di un\'operaia in estate' } },
    { id: 'farfalla', nome: 'Farfalla', emoji: '🦋', misure: { tempo: 14 * GIORNO }, note: { tempo: 'vita da adulta' } },
    { id: 'graffetta', nome: 'Graffetta', emoji: '📎', misure: { lunghezza: 0.033, massa: 0.001 } },
    { id: 'moneta', nome: 'Moneta da 1 €', emoji: '🪙', misure: { lunghezza: 0.02325, massa: 0.0075 }, note: { lunghezza: 'diametro' } },
    { id: 'matita', nome: 'Matita', emoji: '✏️', misure: { lunghezza: 0.19, massa: 0.007 } },
    { id: 'francobollo', nome: 'Francobollo', emoji: '✉️', misure: { area: 7.5e-4 }, note: { area: 'formato normale' } },
    { id: 'carta-credito', nome: 'Carta di credito', emoji: '💳', misure: { lunghezza: 0.0856, area: 0.004621 } },
    { id: 'a4', nome: 'Foglio A4', emoji: '📄', misure: { area: 0.06237, massa: 0.005 }, note: { area: 'una facciata', massa: 'carta da stampante' } },
    { id: 'smartphone', nome: 'Smartphone', emoji: '📱', misure: { lunghezza: 0.15, massa: 0.19 } },
    { id: 'goccia', nome: 'Goccia d\'acqua', emoji: '💧', misure: { volume: 5e-8 }, note: { volume: 'dal rubinetto' } },
    { id: 'cucchiaino', nome: 'Cucchiaino', emoji: '🥄', misure: { volume: 5e-6 } },
    { id: 'espresso', nome: 'Tazzina di espresso', emoji: '☕', misure: { volume: 3e-5 } },
    { id: 'lattina', nome: 'Lattina', emoji: '🥫', misure: { volume: 3.3e-4 } },
    { id: 'bottiglia', nome: 'Bottiglia d\'acqua', emoji: '🧴', misure: { volume: 0.0015 }, note: { volume: 'bottiglia grande' } },
    { id: 'virus', nome: 'Coronavirus', emoji: '🦠', misure: { lunghezza: 1e-7 }, note: { lunghezza: 'diametro' } },
    { id: 'batterio', nome: 'Batterio (E. coli)', emoji: '🧫', misure: { lunghezza: 2e-6, tempo: 20 * MINUTO }, note: { tempo: 'tempo per dividersi in due, in condizioni ideali' } },
    { id: 'sabbia', nome: 'Granello di sabbia', emoji: '🏖️', misure: { lunghezza: 5e-4, massa: 1.7e-7 }, note: { lunghezza: 'granello medio' } },
    { id: 'zanzara', nome: 'Zanzara', emoji: '🦟', misure: { massa: 2.5e-6, velocita: 0.5 }, note: { velocita: 'in volo' } },
    { id: 'dado', nome: 'Dado da gioco', emoji: '🎲', misure: { lunghezza: 0.016, volume: 4.1e-6 }, note: { lunghezza: 'lato' } },
    { id: 'chiave', nome: 'Chiave di casa', emoji: '🔑', misure: { lunghezza: 0.06 } },
    { id: 'penna', nome: 'Penna a sfera', emoji: '🖊️', misure: { lunghezza: 0.145, massa: 0.006 } },
    { id: 'banconota', nome: 'Banconota da 10 €', emoji: '💶', misure: { area: 0.008509 }, note: { area: 'una facciata' } },
    { id: 'libro', nome: 'Libro', emoji: '📕', misure: { lunghezza: 0.24, massa: 0.5 }, note: { lunghezza: 'altezza', massa: 'romanzo di 400 pagine' } },
    { id: 'bicchiere', nome: 'Bicchiere', emoji: '🥛', misure: { volume: 2e-4 } },
    { id: 'vino', nome: 'Bottiglia di vino', emoji: '🍷', misure: { volume: 7.5e-4 } },
    { id: 'zaino', nome: 'Zaino da scuola', emoji: '🎒', misure: { volume: 0.025 } },
    { id: 'tv', nome: 'Televisore da 55"', emoji: '📺', misure: { area: 0.83 }, note: { area: 'schermo' } },

    // --- Cibo ---
    { id: 'banana', nome: 'Banana', emoji: '🍌', misure: { lunghezza: 0.18, massa: 0.12 } },
    { id: 'mela', nome: 'Mela', emoji: '🍎', misure: { massa: 0.18 } },
    { id: 'uovo', nome: 'Uovo', emoji: '🥚', misure: { massa: 0.06, volume: 5.5e-5, tempo: 9 * MINUTO }, note: { tempo: 'cottura di un uovo sodo' } },
    { id: 'anguria', nome: 'Anguria', emoji: '🍉', misure: { massa: 5 } },
    { id: 'pizza', nome: 'Pizza', emoji: '🍕', misure: { area: 0.0855 }, note: { area: 'intera, in pizzeria' } },
    { id: 'pasta', nome: 'Pasta', emoji: '🍝', misure: { tempo: 10 * MINUTO }, note: { tempo: 'tempo di cottura' } },
    { id: 'ciliegia', nome: 'Ciliegia', emoji: '🍒', misure: { massa: 0.008 } },
    { id: 'fragola', nome: 'Fragola', emoji: '🍓', misure: { massa: 0.012 } },
    { id: 'carota', nome: 'Carota', emoji: '🥕', misure: { massa: 0.07 } },
    { id: 'baguette', nome: 'Baguette', emoji: '🥖', misure: { lunghezza: 0.65, massa: 0.25 } },
    { id: 'ananas', nome: 'Ananas', emoji: '🍍', misure: { massa: 2 } },
    { id: 'parmigiano', nome: 'Forma di Parmigiano', emoji: '🧀', misure: { massa: 40, tempo: 30 * MESE }, note: { tempo: 'stagionatura lunga' } },
    { id: 'zucca', nome: 'Zucca da record', emoji: '🎃', misure: { massa: 1247 }, note: { massa: 'record mondiale del 2023' } },

    // --- Persone e corpo ---
    { id: 'persona', nome: 'Persona', emoji: '🧍', misure: { lunghezza: 1.7, massa: 70, volume: 0.066, area: 1.8, velocita: 1.4, tempo: 83 * ANNO },
      note: { lunghezza: 'altezza', volume: 'volume del corpo', area: 'superficie della pelle', velocita: 'camminando', tempo: 'aspettativa di vita in Italia' } },
    { id: 'polmoni', nome: 'Polmoni', emoji: '🫁', misure: { volume: 0.006, area: 70 }, note: { volume: 'capacità totale, adulto', area: 'superficie degli alveoli' } },
    { id: 'capelli', nome: 'Capello', emoji: '💇', misure: { lunghezza: 7e-5, velocita: 0.01 / MESE }, note: { lunghezza: 'spessore', velocita: 'crescita' } },
    { id: 'unghie', nome: 'Unghie', emoji: '💅', misure: { velocita: 0.0035 / MESE }, note: { velocita: 'crescita' } },
    { id: 'ciglia', nome: 'Battito di ciglia', emoji: '👁️', misure: { tempo: 0.3 } },
    { id: 'cuore', nome: 'Battito del cuore', emoji: '❤️', misure: { tempo: 60 / 72 }, note: { tempo: 'un battito, a riposo' } },
    { id: 'gestazione', nome: 'Gravidanza', emoji: '🤰', misure: { tempo: 280 * GIORNO } },
    { id: 'bolt', nome: 'Usain Bolt', emoji: '⚡', misure: { velocita: 12.4, tempo: 9.58 }, note: { velocita: 'velocità di punta', tempo: 'record dei 100 m (2009)' } },
    { id: 'maratona', nome: 'Maratona', emoji: '🏃', misure: { lunghezza: 42195, tempo: 2 * ORA + 35 }, note: { tempo: 'record mondiale maschile (2023)' } },
    { id: 'neonato', nome: 'Neonato', emoji: '👶', misure: { lunghezza: 0.5, massa: 3.3 } },
    { id: 'cervello', nome: 'Cervello', emoji: '🧠', misure: { massa: 1.4, volume: 1.2e-3 }, note: { massa: 'adulto' } },
    { id: 'sangue', nome: 'Sangue', emoji: '🩸', misure: { volume: 0.005 }, note: { volume: 'tutto quello di un adulto' } },
    { id: 'dna', nome: 'DNA di una cellula', emoji: '🧬', misure: { lunghezza: 2 }, note: { lunghezza: 'srotolato e messo in fila' } },
    { id: 'sbadiglio', nome: 'Sbadiglio', emoji: '🥱', misure: { tempo: 6 } },
    { id: 'doccia', nome: 'Doccia', emoji: '🚿', misure: { tempo: 8 * MINUTO, volume: 0.08 }, note: { volume: 'acqua usata' } },
    { id: 'sonno', nome: 'Notte di sonno', emoji: '😴', misure: { tempo: 8 * ORA }, note: { tempo: 'adulto' } },
    { id: 'laurea', nome: 'Laurea triennale', emoji: '🎓', misure: { tempo: 3 * ANNO } },

    // --- Animali ---
    { id: 'lumaca', nome: 'Lumaca', emoji: '🐌', misure: { velocita: 0.01, massa: 0.01 } },
    { id: 'tartaruga', nome: 'Tartaruga gigante', emoji: '🐢', misure: { velocita: 0.08, massa: 250, tempo: 100 * ANNO }, note: { tempo: 'durata della vita' } },
    { id: 'gatto', nome: 'Gatto', emoji: '🐈', misure: { lunghezza: 0.46, massa: 4.5, tempo: 15 * ANNO }, note: { lunghezza: 'senza coda', tempo: 'durata della vita' } },
    { id: 'falco', nome: 'Falco pellegrino', emoji: '🦅', misure: { velocita: 108, massa: 0.9 }, note: { velocita: 'in picchiata' } },
    { id: 'ghepardo', nome: 'Ghepardo', emoji: '🐆', misure: { velocita: 30, massa: 50 } },
    { id: 'cavallo', nome: 'Cavallo', emoji: '🐎', misure: { velocita: 12.5, massa: 500 }, note: { velocita: 'al galoppo' } },
    { id: 'mucca', nome: 'Mucca', emoji: '🐄', misure: { massa: 700 } },
    { id: 'giraffa', nome: 'Giraffa', emoji: '🦒', misure: { lunghezza: 5.5, massa: 1200, velocita: 16 }, note: { lunghezza: 'altezza' } },
    { id: 'elefante', nome: 'Elefante africano', emoji: '🐘', misure: { lunghezza: 3.3, massa: 6000, tempo: 22 * MESE }, note: { lunghezza: 'altezza alla spalla', tempo: 'gravidanza' } },
    { id: 'trex', nome: 'Tirannosauro', emoji: '🦖', misure: { lunghezza: 12.3, massa: 8000 } },
    { id: 'balena', nome: 'Balena blu', emoji: '🐋', misure: { lunghezza: 25, massa: 140000 } },
    { id: 'mosca', nome: 'Mosca', emoji: '🪰', misure: { tempo: 21 * GIORNO }, note: { tempo: 'durata della vita' } },
    { id: 'topo', nome: 'Topo', emoji: '🐁', misure: { lunghezza: 0.08, massa: 0.02, tempo: 2 * ANNO }, note: { lunghezza: 'senza coda', tempo: 'durata della vita' } },
    { id: 'passero', nome: 'Passero', emoji: '🐦', misure: { massa: 0.03 } },
    { id: 'bradipo', nome: 'Bradipo', emoji: '🦥', misure: { velocita: 0.067 }, note: { velocita: 'bradipo tridattilo' } },
    { id: 'koala', nome: 'Koala', emoji: '🐨', misure: { tempo: 20 * ORA }, note: { tempo: 'sonno in un giorno' } },
    { id: 'pinguino', nome: 'Pinguino imperatore', emoji: '🐧', misure: { lunghezza: 1.15, velocita: 2.5 }, note: { lunghezza: 'altezza', velocita: 'nuotando' } },
    { id: 'lepre', nome: 'Lepre', emoji: '🐇', misure: { velocita: 19.4 }, note: { velocita: 'di corsa' } },
    { id: 'cane', nome: 'Labrador', emoji: '🐕', misure: { massa: 30, tempo: 12 * ANNO }, note: { tempo: 'durata della vita' } },
    { id: 'leone', nome: 'Leone', emoji: '🦁', misure: { velocita: 22 }, note: { velocita: 'scatto' } },
    { id: 'gorilla', nome: 'Gorilla', emoji: '🦍', misure: { massa: 160 }, note: { massa: 'maschio adulto' } },
    { id: 'delfino', nome: 'Delfino', emoji: '🐬', misure: { lunghezza: 3 }, note: { lunghezza: 'tursiope adulto' } },
    { id: 'orso-polare', nome: 'Orso polare', emoji: '🐻‍❄️', misure: { massa: 450 }, note: { massa: 'maschio adulto' } },
    { id: 'squalo', nome: 'Squalo bianco', emoji: '🦈', misure: { massa: 1100 } },
    { id: 'ippopotamo', nome: 'Ippopotamo', emoji: '🦛', misure: { massa: 1500 } },
    { id: 'coccodrillo', nome: 'Coccodrillo marino', emoji: '🐊', misure: { lunghezza: 5 } },
    { id: 'pitone', nome: 'Pitone reticolato', emoji: '🐍', misure: { lunghezza: 7 }, note: { lunghezza: 'esemplare grande' } },
    { id: 'argentinosauro', nome: 'Argentinosauro', emoji: '🦕', misure: { lunghezza: 35, massa: 70000 }, note: { massa: 'stima' } },
    { id: 'mammut', nome: 'Mammut', emoji: '🦣', misure: { tempo: 4000 * ANNO }, note: { tempo: 'tempo trascorso dalla scomparsa degli ultimi' } },

    // --- Oggetti e veicoli ---
    { id: 'mattone', nome: 'Mattone', emoji: '🧱', misure: { lunghezza: 0.25, massa: 2.5 } },
    { id: 'pallone', nome: 'Pallone da calcio', emoji: '⚽', misure: { lunghezza: 0.22, massa: 0.43, volume: 0.0056 }, note: { lunghezza: 'diametro' } },
    { id: 'secchio', nome: 'Secchio', emoji: '🪣', misure: { volume: 0.01 } },
    { id: 'vasca', nome: 'Vasca da bagno', emoji: '🛁', misure: { volume: 0.15 } },
    { id: 'letto', nome: 'Letto matrimoniale', emoji: '🛏️', misure: { area: 3.04 }, note: { area: 'il materasso' } },
    { id: 'pianoforte', nome: 'Pianoforte a coda', emoji: '🎹', misure: { lunghezza: 2.74, massa: 480 }, note: { lunghezza: 'da concerto', massa: 'da concerto' } },
    { id: 'bicicletta', nome: 'Bicicletta', emoji: '🚲', misure: { lunghezza: 1.75, massa: 12, velocita: 20 / 3.6 }, note: { velocita: 'pedalata tranquilla' } },
    { id: 'auto', nome: 'Automobile', emoji: '🚗', misure: { lunghezza: 4.5, massa: 1400, velocita: 130 / 3.6 }, note: { velocita: 'in autostrada' } },
    { id: 'autobus', nome: 'Autobus', emoji: '🚌', misure: { lunghezza: 12, massa: 12000 }, note: { massa: 'vuoto' } },
    { id: 'container', nome: 'Container', emoji: '📦', misure: { lunghezza: 6.06, massa: 2300, volume: 33.2 }, note: { lunghezza: 'container standard piccolo', massa: 'vuoto', volume: 'da 20 piedi' } },
    { id: 'mongolfiera', nome: 'Mongolfiera', emoji: '🎈', misure: { volume: 2800 } },
    { id: 'frecciarossa', nome: 'Frecciarossa', emoji: '🚄', misure: { lunghezza: 202, velocita: 300 / 3.6 }, note: { velocita: 'in servizio' } },
    { id: 'boeing', nome: 'Boeing 747', emoji: '✈️', misure: { lunghezza: 70.7, massa: 183500, velocita: 900 / 3.6 }, note: { massa: 'vuoto', velocita: 'in crociera' } },
    { id: 'volo-ny', nome: 'Volo Roma–New York', emoji: '🛫', misure: { tempo: 9 * ORA } },
    { id: 'titanic', nome: 'Titanic', emoji: '🚢', misure: { lunghezza: 269, massa: 5.231e7 }, note: { massa: 'dislocamento' } },
    { id: 'iss', nome: 'Stazione Spaziale', emoji: '🛰️', misure: { lunghezza: 109, massa: 420000, velocita: 7660, tempo: 92.7 * MINUTO }, note: { tempo: 'un giro intorno alla Terra' } },
    { id: 'skateboard', nome: 'Skateboard', emoji: '🛹', misure: { lunghezza: 0.8 } },
    { id: 'barile', nome: 'Barile di petrolio', emoji: '🛢️', misure: { volume: 0.159 } },
    { id: 'stanza', nome: 'Camera da letto', emoji: '🚪', misure: { volume: 43, area: 16 }, note: { volume: 'camera media', area: 'pavimento' } },
    { id: 'parcheggio', nome: 'Posto auto', emoji: '🅿️', misure: { area: 12.5 }, note: { area: 'per un\'auto' } },
    { id: 'moto', nome: 'Moto', emoji: '🏍️', misure: { massa: 200 } },
    { id: 'f1', nome: 'Formula 1', emoji: '🏎️', misure: { massa: 800, velocita: 350 / 3.6 }, note: { massa: 'con il pilota', velocita: 'velocità di punta' } },
    { id: 'camion', nome: 'Camion', emoji: '🚚', misure: { massa: 44000 }, note: { massa: 'a pieno carico, massimo in Italia' } },
    { id: 'elicottero', nome: 'Elicottero', emoji: '🚁', misure: { velocita: 250 / 3.6 }, note: { velocita: 'in crociera' } },
    { id: 'paracadutista', nome: 'Paracadutista', emoji: '🪂', misure: { velocita: 55 }, note: { velocita: 'in caduta libera, prima di aprire' } },
    { id: 'nave-crociera', nome: 'Nave da crociera', emoji: '🛳️', misure: { lunghezza: 365 }, note: { lunghezza: 'la più grande del mondo' } },
    { id: 'voyager', nome: 'Sonda Voyager 1', emoji: '📡', misure: { velocita: 17000, lunghezza: 2.5e13 }, note: { lunghezza: 'distanza dalla Terra nel 2026' } },

    // --- Sport e tempo libero ---
    { id: 'campo-calcio', nome: 'Campo da calcio', emoji: '🥅', misure: { lunghezza: 105, area: 7140 } },
    { id: 'partita', nome: 'Partita di calcio', emoji: '⏱️', misure: { tempo: 90 * MINUTO }, note: { tempo: 'senza recupero' } },
    { id: 'tennis', nome: 'Campo da tennis', emoji: '🎾', misure: { lunghezza: 23.77, area: 260.87 } },
    { id: 'piscina', nome: 'Piscina olimpica', emoji: '🏊', misure: { lunghezza: 50, area: 1250, volume: 2500 } },
    { id: 'canzone', nome: 'Canzone pop', emoji: '🎵', misure: { tempo: 3.5 * MINUTO } },
    { id: 'film', nome: 'Film', emoji: '🎬', misure: { tempo: 2 * ORA } },
    { id: 'pingpong', nome: 'Pallina da ping pong', emoji: '🏓', misure: { lunghezza: 0.04, massa: 0.0027 }, note: { lunghezza: 'diametro' } },
    { id: 'golf', nome: 'Pallina da golf', emoji: '⛳', misure: { massa: 0.0459, velocita: 75 }, note: { velocita: 'dopo il colpo di un professionista' } },
    { id: 'baseball', nome: 'Palla da baseball', emoji: '⚾', misure: { massa: 0.145, velocita: 45 }, note: { velocita: 'lancio veloce' } },
    { id: 'bowling', nome: 'Palla da bowling', emoji: '🎳', misure: { massa: 7.26 }, note: { massa: 'la più pesante ammessa' } },
    { id: 'boxe', nome: 'Round di boxe', emoji: '🥊', misure: { tempo: 3 * MINUTO } },
    { id: 'pallavolo', nome: 'Rete da pallavolo', emoji: '🏐', misure: { lunghezza: 2.43, area: 162 }, note: { lunghezza: 'altezza, maschile', area: 'campo' } },
    { id: 'basket', nome: 'Campo da basket', emoji: '🏀', misure: { lunghezza: 28, area: 420 } },
    { id: 'olimpiadi', nome: 'Olimpiadi', emoji: '🏅', misure: { tempo: 4 * ANNO }, note: { tempo: 'tra un\'edizione e la successiva' } },

    // --- Edifici e luoghi ---
    { id: 'appartamento', nome: 'Appartamento', emoji: '🏠', misure: { area: 80 }, note: { area: 'medio' } },
    { id: 'statua-liberta', nome: 'Statua della Libertà', emoji: '🗽', misure: { lunghezza: 93, massa: 225000 }, note: { lunghezza: 'altezza con piedistallo' } },
    { id: 'colosseo', nome: 'Colosseo', emoji: '🏟️', misure: { lunghezza: 189, area: 24000, tempo: 1946 * ANNO }, note: { lunghezza: 'asse maggiore', tempo: 'età' } },
    { id: 'eiffel', nome: 'Torre Eiffel', emoji: '🗼', misure: { lunghezza: 330, massa: 1.01e7 }, note: { lunghezza: 'altezza' } },
    { id: 'piramide', nome: 'Piramide di Cheope', emoji: '🔺', misure: { lunghezza: 138.5, volume: 2.6e6, massa: 5.9e9, tempo: 4500 * ANNO }, note: { lunghezza: 'altezza', tempo: 'età' } },
    { id: 'burj', nome: 'Burj Khalifa', emoji: '🏙️', misure: { lunghezza: 828 }, note: { lunghezza: 'altezza' } },
    { id: 'everest', nome: 'Monte Everest', emoji: '🏔️', misure: { lunghezza: 8849 }, note: { lunghezza: 'altitudine' } },
    { id: 'vaticano', nome: 'Città del Vaticano', emoji: '⛪', misure: { area: 4.4e5 } },
    { id: 'monaco', nome: 'Principato di Monaco', emoji: '🎰', misure: { area: 2.02e6 } },
    { id: 'central-park', nome: 'Central Park', emoji: '🌳', misure: { lunghezza: 4000, area: 3.41e6 } },
    { id: 'roma', nome: 'Comune di Roma', emoji: '🏛️', misure: { area: 1.287e9 } },
    { id: 'garda', nome: 'Lago di Garda', emoji: '🏞️', misure: { lunghezza: 51900, area: 3.7e8, volume: 4.9e10 } },
    { id: 'sicilia', nome: 'Sicilia', emoji: '🍋', misure: { area: 2.583e10 } },
    { id: 'italia', nome: 'Italia', emoji: '🗺️', misure: { area: 3.02e11 } },
    { id: 'russia', nome: 'Russia', emoji: '🐻', misure: { area: 1.71e13 } },
    { id: 'oceani', nome: 'Oceani', emoji: '🌊', misure: { volume: 1.335e18, area: 3.61e14 }, note: { volume: 'tutta l\'acqua', area: 'superficie totale' } },
    { id: 'empire', nome: 'Empire State Building', emoji: '🏢', misure: { lunghezza: 443 }, note: { lunghezza: 'altezza con l\'antenna' } },
    { id: 'golden-gate', nome: 'Golden Gate', emoji: '🌉', misure: { lunghezza: 2737 } },
    { id: 'monte-bianco', nome: 'Monte Bianco', emoji: '⛰️', misure: { lunghezza: 4806 }, note: { lunghezza: 'altitudine' } },
    { id: 'marianne', nome: 'Fossa delle Marianne', emoji: '🤿', misure: { lunghezza: 10935 }, note: { lunghezza: 'profondità' } },
    { id: 'po', nome: 'Fiume Po', emoji: '🚣', misure: { lunghezza: 652000 } },
    { id: 'nilo', nome: 'Fiume Nilo', emoji: '🛶', misure: { lunghezza: 6.65e6 } },
    { id: 'muraglia', nome: 'Grande Muraglia', emoji: '🏯', misure: { lunghezza: 2.12e7 }, note: { lunghezza: 'tutti i tratti' } },
    { id: 'san-marino', nome: 'San Marino', emoji: '🏰', misure: { area: 6.1e7 } },
    { id: 'sardegna', nome: 'Sardegna', emoji: '🐑', misure: { area: 2.41e10 } },
    { id: 'baikal', nome: 'Lago Bajkal', emoji: '🦭', misure: { volume: 2.36e13 } },
    { id: 'mediterraneo', nome: 'Mar Mediterraneo', emoji: '🐠', misure: { area: 2.5e12, volume: 3.75e15 } },
    { id: 'groenlandia', nome: 'Groenlandia', emoji: '🧊', misure: { area: 2.166e12 } },
    { id: 'amazzonia', nome: 'Foresta amazzonica', emoji: '🦜', misure: { area: 5.5e12 } },
    { id: 'australia', nome: 'Australia', emoji: '🦘', misure: { area: 7.69e12 } },
    { id: 'sahara', nome: 'Deserto del Sahara', emoji: '🏜️', misure: { area: 9.2e12 } },
    { id: 'antartide', nome: 'Antartide', emoji: '❄️', misure: { area: 1.42e13 } },

    // --- Spazio e natura ---
    { id: 'terra', nome: 'Terra', emoji: '🌍', misure: { lunghezza: 12742000, massa: 5.972e24, volume: 1.083e21, area: 5.1e14, velocita: 29780, tempo: 4.54e9 * ANNO },
      note: { lunghezza: 'diametro', area: 'superficie', velocita: 'attorno al Sole', tempo: 'età' } },
    { id: 'luna', nome: 'Luna', emoji: '🌕', misure: { lunghezza: 3474800, massa: 7.342e22, volume: 2.19e19, area: 3.79e13, velocita: 1022, tempo: 27.32 * GIORNO },
      note: { lunghezza: 'diametro', area: 'superficie', velocita: 'attorno alla Terra', tempo: 'un giro intorno alla Terra' } },
    { id: 'sole', nome: 'Sole', emoji: '☀️', misure: { lunghezza: 1.3927e9, massa: 1.989e30, volume: 1.41e27, area: 6.09e18, velocita: 230000 },
      note: { lunghezza: 'diametro', area: 'superficie', velocita: 'attorno al centro della Via Lattea' } },
    { id: 'terra-luna', nome: 'Distanza Terra–Luna', emoji: '🚀', misure: { lunghezza: 3.844e8 } },
    { id: 'luce', nome: 'Luce', emoji: '💡', misure: { velocita: 299792458, tempo: 499 }, note: { tempo: 'viaggio dal Sole alla Terra' } },
    { id: 'suono', nome: 'Suono', emoji: '🔊', misure: { velocita: 343 }, note: { velocita: 'nell\'aria' } },
    { id: 'deriva', nome: 'Deriva dei continenti', emoji: '🌋', misure: { velocita: 0.025 / ANNO }, note: { velocita: 'Atlantico' } },
    { id: 'universo', nome: 'Universo', emoji: '🌌', misure: { tempo: 13.8e9 * ANNO }, note: { tempo: 'età' } },
    { id: 'dinosauri', nome: 'Estinzione dei dinosauri', emoji: '☄️', misure: { tempo: 66e6 * ANNO }, note: { tempo: 'tempo trascorso da allora' } },
    { id: 'bambu', nome: 'Bambù', emoji: '🎋', misure: { velocita: 0.9 / 86400 }, note: { velocita: 'crescita, le specie più rapide' } },
    { id: 'neve', nome: 'Fiocco di neve', emoji: '🌨️', misure: { velocita: 1 }, note: { velocita: 'mentre cade' } },
    { id: 'pioggia', nome: 'Goccia di pioggia', emoji: '🌧️', misure: { velocita: 9 }, note: { velocita: 'goccia grande che cade' } },
    { id: 'tornado', nome: 'Tornado', emoji: '🌪️', misure: { velocita: 143 }, note: { velocita: 'il vento più forte misurato (1999)' } },
    { id: 'nuvola', nome: 'Nuvola', emoji: '☁️', misure: { volume: 1e9, massa: 5e5 }, note: { volume: 'un cumulo', massa: 'acqua contenuta in un cumulo' } },
    { id: 'sequoia', nome: 'Sequoia più alta', emoji: '🌲', misure: { lunghezza: 116 }, note: { lunghezza: 'altezza' } },
    { id: 'carbonio14', nome: 'Carbonio-14', emoji: '☢️', misure: { tempo: 5730 * ANNO }, note: { tempo: 'emivita: metà degli atomi decade' } },
    { id: 'marte', nome: 'Marte', emoji: '🔴', misure: { lunghezza: 6779000, massa: 6.42e23, area: 1.44e14 },
      note: { lunghezza: 'diametro', area: 'superficie' } },
    { id: 'giove', nome: 'Giove', emoji: '🟠', misure: { lunghezza: 1.3982e8, massa: 1.898e27, velocita: 13070 }, note: { lunghezza: 'diametro', velocita: 'attorno al Sole' } },
    { id: 'saturno', nome: 'Saturno', emoji: '🪐', misure: { lunghezza: 1.1646e8, tempo: 29.46 * ANNO }, note: { lunghezza: 'diametro', tempo: 'un giro intorno al Sole' } },
    { id: 'halley', nome: 'Cometa di Halley', emoji: '🌠', misure: { tempo: 76 * ANNO }, note: { tempo: 'ogni quanto ritorna' } },
    { id: 'anno-luce', nome: 'Anno luce', emoji: '✨', misure: { lunghezza: 9.461e15 } },
    { id: 'proxima', nome: 'Proxima Centauri', emoji: '⭐', misure: { lunghezza: 4.0e16 }, note: { lunghezza: 'distanza, la stella più vicina dopo il Sole' } },
    { id: 'via-lattea', nome: 'Via Lattea', emoji: '🌀', misure: { lunghezza: 9.5e20, tempo: 2.3e8 * ANNO }, note: { lunghezza: 'diametro', tempo: 'un giro del Sole intorno al centro' } },

    // --- Calendario e storia ---
    { id: 'giorno', nome: 'Un giorno', emoji: '🌅', misure: { tempo: GIORNO } },
    { id: 'anno', nome: 'Un anno', emoji: '📅', misure: { tempo: ANNO } },
    { id: 'impero', nome: 'Impero romano d\'Occidente', emoji: '⚔️', misure: { tempo: 503 * ANNO }, note: { tempo: 'da Augusto alla caduta di Roma' } },
    { id: 'ora', nome: 'Un\'ora', emoji: '🕐', misure: { tempo: ORA } },
    { id: 'settimana', nome: 'Una settimana', emoji: '🗓️', misure: { tempo: 7 * GIORNO } },
    { id: 'apollo11', nome: 'Missione Apollo 11', emoji: '🌙', misure: { tempo: 195.3 * ORA }, note: { tempo: 'dal lancio al rientro (1969)' } },
    { id: 'colombo', nome: 'Primo viaggio di Colombo', emoji: '🧭', misure: { tempo: 70 * GIORNO }, note: { tempo: 'da Palos all\'arrivo in America (1492)' } },
    { id: 'seconda-guerra', nome: 'Seconda guerra mondiale', emoji: '🪖', misure: { tempo: 6 * ANNO }, note: { tempo: 'dall\'invasione della Polonia alla resa del Giappone' } },
    { id: 'presidente', nome: 'Mandato del Presidente della Repubblica', emoji: '🗳️', misure: { tempo: 7 * ANNO } },
    { id: 'cent-anni', nome: 'Guerra dei cent\'anni', emoji: '🛡️', misure: { tempo: 116 * ANNO }, note: { tempo: 'quanto è durata davvero' } },
    { id: 'sapiens', nome: 'Homo sapiens', emoji: '🦴', misure: { tempo: 300000 * ANNO }, note: { tempo: 'da quanto esiste la nostra specie' } },
  ];

  // --- Caricamento dei file in data/extra/ ---
  // Formato compatto: [id, nome, emoji, misure, note]
  // con chiavi brevi: L lunghezza · M massa · T tempo · V volume · A area · S velocità
  //                   K temperatura (kelvin) · P prezzo (€) · N popolazione · D data (anno)
  const CHIAVI = { L: 'lunghezza', M: 'massa', T: 'tempo', V: 'volume', A: 'area', S: 'velocita', K: 'temperatura', P: 'prezzo', N: 'popolazione', D: 'data' };
  const espandi = (o) => {
    const r = {};
    for (const k in o) r[CHIAVI[k] || k] = o[k];
    return r;
  };
  const perId = new Map(window.OGGETTI.map((o) => [o.id, o]));

  // C(gradi): da °C a kelvin (la temperatura si salva in kelvin, così è sempre positiva)
  // AC(anno): anno avanti Cristo (AC(44) = -44); FA(anni): preistoria, anni prima del 2000
  window.UNITA = { MINUTO, ORA, GIORNO, ANNO, MESE, KMH: 1 / 3.6, KM: 1e3, KM2: 1e6, KM3: 1e9, C: (gradi) => gradi + 273.15,
    AC: (anno) => -anno, FA: (anni) => 2000 - anni };

  // noteBase: note predefinite del file (es. { T: 'durata della vita' }), usate se la carta non ne ha
  window.aggiungiOggetti = function (lista, noteBase = {}) {
    for (const [id, nome, emoji, misure, note = {}] of lista) {
      if (perId.has(id)) { console.error('Oggetto duplicato:', id); continue; }
      const m = espandi(misure);
      const n = espandi({ ...noteBase, ...note });
      for (const g of Object.keys(n)) if (m[g] == null) delete n[g];
      const o = Object.keys(n).length ? { id, nome, emoji, misure: m, note: n } : { id, nome, emoji, misure: m };
      window.OGGETTI.push(o);
      perId.set(id, o);
    }
  };

  // aggiunge misure a oggetti già presenti: [id, misure, note]
  window.arricchisci = function (lista) {
    for (const [id, misure, note = {}] of lista) {
      const o = perId.get(id);
      if (!o) { console.error('Oggetto da arricchire non trovato:', id); continue; }
      Object.assign(o.misure, espandi(misure));
      if (Object.keys(note).length) o.note = { ...(o.note || {}), ...espandi(note) };
    }
  };

  // Più misure per la stessa grandezza (es. Giove: un giro intorno al Sole e un giro su se stesso).
  // Come arricchisci, ma non sovrascrive: se la carta ha già quella grandezza, il valore va in
  // o.altre[g] = [{ v, nota }]. o.misure[g] resta la misura principale (ordinamento della collezione);
  // in partita ogni valore è una carta a sé (game.js, carteDi), distinta dalla nota.
  window.aggiungiMisure = function (lista) {
    for (const [id, misure, note = {}] of lista) {
      const o = perId.get(id);
      if (!o) { console.error('Oggetto a cui aggiungere misure non trovato:', id); continue; }
      const m = espandi(misure), n = espandi(note);
      for (const g in m) {
        if (o.misure[g] == null) {
          o.misure[g] = m[g];
          if (n[g]) o.note = { ...(o.note || {}), [g]: n[g] };
        } else {
          o.altre = o.altre || {};
          (o.altre[g] = o.altre[g] || []).push({ v: m[g], nota: n[g] || '' });
        }
      }
    }
  };

  // tutti i valori di una carta per la grandezza g: [{ v, nota }], prima quello principale
  window.valoriDi = function (o, g) {
    if (o.misure[g] == null) return [];
    const principale = { v: o.misure[g], nota: (o.note && o.note[g]) || '' };
    return [principale, ...((o.altre && o.altre[g]) || [])];
  };
})();
