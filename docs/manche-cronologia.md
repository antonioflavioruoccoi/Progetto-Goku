# Cronologia · “Il laboratorio del tempo di Biscotto” (manche 2)

Decisa il 2026-12-06 (grill-me con l'utente). Sostituisce, solo per la Cronologia, binario/biglietti/trenino dell'Atlante ([identita-bisquiz.md](identita-bisquiz.md)). Popolazione e Prato fiorito non si toccano.

## Regole
- Solo grafica, asset, animazioni e il gesto del telefono (trascinare invece di toccare). Il server non cambia: la risposta resta l'array dei 4 id in ordine (`tr()` in `src/03-cronologia.js`).
- Mobile first, verticale, **niente scroll** né scritte sovrapposte, su telefono (375×667 e 390×844) e schermo grande (1280×720, 1920×1080).
- Lo spazio per le informazioni viene prima delle decorazioni.
- Niente steampunk, estetica militare, cockpit, neon ovunque, sci-fi generico.
- `prefers-reduced-motion`: niente movimento ambientale né particelle; restano solo cambi di colore/opacità.

## Colori (stessi del trio Atlante)
| token | valore | uso |
|---|---|---|
| `--atlas-paper` | `#f4ead5` | fondo |
| `--atlas-sheet` | `#fffaf0` | capsule, pannelli |
| `--atlas-ink` | `#2b1d16` | testo, bordi, tacche |
| `--atlas-teal` | `#2f6f73` | **attivo**: slot agganciato, asse acceso, giusto |
| `--atlas-red` | `#c0392f` | timbri, errori |
| `--chrono-cobalt` | `#2f4fb5` | **accento raro** (< 5% della superficie): carta trascinata, impulso di energia lungo l'asse al reveal. Mai colore principale. |

Font già presenti: Fraunces (titoli), Space Mono (anni, numeri, etichette tecniche), Caveat (battute di Biscotto).

## Scena
- **Fondo dello stage**: carta avorio con griglia millimetrata sottile (inchiostro al 5–7%) e, ogni 5 quadretti, una riga un po' più marcata. Profondità a livelli: fondo carta, piano della macchina (pannello `--atlas-sheet` con ombra morbida a due livelli), capsule sopra.
- **Asse del tempo**: righello con tacche fini e 4 slot numerati. Telefono: verticale a sinistra delle carte, etichette `PRIMA` in alto e `DOPO` in basso (Space Mono, maiuscolo, piccolo). Schermo grande: orizzontale sotto le carte, `PRIMA` a sinistra e `DOPO` a destra.
- **Capsule** (`.chronology-card`): angoli 10px, fondo `--atlas-sheet`, bordo inchiostro 2px, ombra a due livelli; a sinistra (o in basso sull'host) un piccolo gancio che si aggancia allo slot. Il numero di posizione (`.chronology-position`) è il quadrante dello slot.
- **Biscotto scienziato pazzo**: sprite di `mascot.js` con **parrucca da scienziato pazzo** (capelli bianchi sparati) e **occhialini da laboratorio**, senza casco. Telefono: piccolo (≈44px) nella riga di `#chronology-actions`, a sinistra del tasto Invia; mai sopra le carte. Schermo grande: a sinistra dell'asse, più grande. Pose: idle, `wave` se giusto, `fall` se sbagliato.

## Stati e animazioni (brevi: 150–450 ms, ambiente lento e quasi invisibile)
- **Ambiente**: una linea di scansione chiarissima attraversa la griglia ogni ~8 s; 4–6 puntini di polvere che salgono lentamente (opacità ≤ .25). Solo sullo stage della Cronologia.
- **Trascinamento** (telefono): la capsula presa si solleva (scala 1.03, ombra più profonda, contorno cobalto); le altre scorrono per fare posto; al rilascio scatta nello slot (molla corta), lo slot diventa petrolio e il telefono vibra (10 ms).
- **Attesa** (inviato): l'asse pulsa piano in petrolio; capsule bloccate.
- **Reveal, "attivazione"**: un impulso cobalto percorre l'asse da `PRIMA` a `DOPO`; ogni slot si accende in petrolio in sequenza (`--reveal` × 260 ms); l'anno scorre come un contachilometri e viene timbrato; le capsule riordinate scivolano al loro posto (FLIP già in `src/03-cronologia.js`).
- **Premio**: capsula giusta con un breve lampo petrolio e 6 scintille minime; sbagliata con un piccolo scossone e l'anno in rosso. Timbro finale (in `atlante.js`): **“In orario!”** (tutte giuste) / **“Quasi!”** (in parte) / **“Fuori tempo”** (nessuna). Vibrazione e serie “N di fila” come oggi.

## Contratto tra i file (chi tocca cosa)
| file | proprietario | cosa |
|---|---|---|
| `cronologia.css` (nuovo) | sessione A | tutta la grafica e le animazioni CSS sotto `body.atlas #chronology-stage` (+ `.chrono-biscotto`). Togliere da `atlante.css` il blocco “Cronologia: binario, biglietti e stazioni” e il trenino; la parte comune (colori, bottoni, classifica) resta in `atlante.css`. |
| `mascot.js`, `atlante.js` | sessione B | opzione `createSprite(kind, { scientist: true })`; `atlante.js` mette Biscotto scienziato in `<div class="chrono-biscotto">` dentro `#chronology-actions` (telefono) o in `#chronology-board` (host) e usa i nuovi testi del timbro solo per la Cronologia. |
| `src/03-cronologia.js`, `src/09-…` (solo le righe della Cronologia), `assets/vendor/gsap.min.js`, `assets/vendor/Draggable.min.js`, script nei 4 HTML, `.claude/deploy-files.txt`, poi `node build.mjs` | sessione C | il trascinamento. |

### Hook che la sessione C espone (la sessione A li stila)
- Telefono: le 4 capsule sono sempre tutte nell'asse, in ordine; `J` = ordine attuale del DOM fin dall'inizio, così Invia è subito attivo. Posizioni 1–4 sempre visibili.
- `#chronology-items[data-sorting]` mentre si trascina; `.chronology-card[data-dragging]` sulla capsula presa; `.chronology-card.chrono-snap` per ~400 ms dopo l'aggancio.
- `Ricomincia` nascosto (non serve più). Istruzione: “Trascina: in alto il più antico”.
- Tastiera: capsula a fuoco + frecce su/giù la spostano; `#chronology-status` annuncia “<nome>: posizione N”.
- In attesa e al reveal il trascinamento è disattivato.
- Host: nessun trascinamento.
- GSAP 3 (core + Draggable) salvato in `assets/vendor/`, nessun CDN.

## Ci scommetto! e soluzione a passi (2026-12-09)
- Telefono: pulsante "Ci scommetto! x2" accanto a Invia; la scelta parte con la risposta (`bet: true`). Il server (`server/modules/chronology.js`) raddoppia i punti del round, una sola volta per giocatore in tutta la manche (`r.chronology_bets`; riprovare dà errore). Se sbagli, 0 punti e la scommessa è consumata. Schermo grande: fiche rosse con i nomi sotto la consegna, "nome x2" alla soluzione.
- Soluzione: una carta ogni 1,5 s dalla più vecchia (`reveal_at` e `reveal_step_ms` dal server, orologio `Dt` del client → telefono e grande schermo sincronizzati). `data-shown` in `src/03-cronologia.js`; balzo GSAP e tick in `cronologia.js`. Test: `server/branco.test.mjs`.
