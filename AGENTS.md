# Progetto Goku · Dr. Goku

Quiz multiplayer online con licenza. Repo `antonioflavioruoccoi/Progetto-Goku`, sito: Worker Cloudflare `dr-goku` (https://dr-goku.antonioflavioruocco-i.workers.dev). Regole di gioco in `server/worker-index.js` (si pubblicano con l'opzione `server`): non sostituirlo mai con un altro server.

## Come lavorare
- Spiega in italiano semplice: l'utente non sa programmare.
- Stile: catchy (animazioni, immagini, giochi), **mobile first** (touch, verticale, vibrazione), tono da quizzer professionista.
- Codice: minimo indispensabile, nello stile esistente; dichiara le ipotesi; verifica prima di dire "fatto". Segnala il codice morto altrui
- File enormi (`app.js`, `app.css`, `server/worker-index.js`): cerca prima, apri solo le righe giuste. `app.js` si genera da `src/` (11 file leggibili, in ordine di numero): modifica `src/`, poi `node build.mjs` rigenera `app.js` (da pubblicare come prima; `src/` e `build.mjs` NON vanno online). Nomi di variabili ancora corti (`e`, `t`, `Ro`…): rinominali man mano che tocchi una parte.
- Graphify (mappa del codice in `graphify-out/`, file esclusi in `.graphifyignore`): usalo **solo quando ha senso**, cioè per domande che attraversano più parti (es. "come arriva un punteggio dal server alla dashboard", "cosa si rompe se cambio X") o prima di un lavoro su più file. Prima `graphify update .` (gratis, niente LLM), poi `graphify query "..." --budget 1500`, `graphify path "A" "B"` o `graphify affected "X"`. Per cercare una funzione o un file noto basta la ricerca normale. Mai `/graphify` completo, `--watch` o `--mcp` senza che l'utente lo chieda (costano molti token).
- Browser: `read_page`/`javascript_tool`; al massimo uno screenshot finale (telefono in verticale).
- Un compito per sessione; finito e pubblicato, suggerisci una sessione nuova. Subagent `haiku` o sonnet solo se fanno risparmiare token.
- Prima di toccare una parte, leggi il suo file in `docs/`.
- /grill me per domande, suggerisci sempre migliorie, sii creativo. 
- evita: scroll mobile  desktop,scritte sovrapposte, effetto AI slop 
- Aggiungi animazioni e sistema di rewarding

## Skill da usare (in `.claude/skills/` o globali; usale quando servono, senza chiedere)
- **UI/UX (ogni modifica di grafica, layout, animazioni)**: prima `unslop` (via l'effetto “fatto dall'AI”), poi `impeccable`, `better-interface` / `interface-review`, `better-typography`, `better-colors`, `better-layout`, `better-motion`, `better-accessibility`; animazioni: `animate`, `improve-animations`, `emil-design-eng`, `animation-performance`; mobile: `mobile-native`. Fine lavoro: `interface-review` + un solo screenshot.
- **Codice**: dopo aver scritto codice, `deslop`; per cambi grandi o dopo una sessione lunga, `thermo-nuclear-code-quality-review`.
- **Verifica**: `create-verification-skill` per creare un controllo ripetibile di una parte (es. una manche); `verification-before-completion` prima di dire “fatto”.
- **Sigla / video introduttivo** ([docs/sigla.md](docs/sigla.md)): `motion-art-direction` (ritmo e coerenza), `animation-principles` (12 principi, easing), `beat-sync-editing` (stacchi a tempo di musica), `logo-animation` (logo Bisquiz), `kinetic-typography` (3-2-1, "SI COMINCIA!"), `soundtrack` (musica WebAudio legata ai tagli). Sempre insieme alle skill GSAP.
- **Animazioni (obbligatorio, sempre)**: ogni volta che si fanno animazioni, usare le skill `gsap-core`, `gsap-timeline`, `gsap-plugins`, `gsap-performance` di GreenSock. Non scrivere animazioni senza averle lette. Skill per video (HyperFrames), React, scroll e lint sono in `.claude/skills-archivio/` (spostale in `skills/` solo se servono).

## Mappa (dettagli in docs/)
- Quiz originale Pixelcard (giocatore singolo): `index.html`, `solo.css`, `game.js` → [docs/pixelcard.md](docs/pixelcard.md)
- Multiplayer, dashboard, mascotte, immagini: `play/ host/ admin/ invite/` (4 HTML identici), `app.js`, `app.css`, `dashboard.*`, `mascot.js` → [docs/multiplayer.md](docs/multiplayer.md)
- Cultura generale, 11 manche: Popolazione, Cronologia, Il Museo, Prato fiorito, Per un pelo, Identikit, All you can quiz, Flashback, Punti di vista, Cartolina, Moooseca!
  - [Il Museo](docs/manche-puzzle.md) · [Identikit](docs/manche-identikit.md) · [All you can quiz](docs/manche-all-you-can-quiz.md) · [Flashback](docs/manche-flashback.md) · [Punti di vista](docs/manche-punti-di-vista.md) · [Cartolina](docs/manche-cartolina.md) · [Moooseca!](docs/manche-moooseca.md)
  - [Round bonus Imprevisto](docs/bonus-imprevisto.md) (dopo le manche 3, 6, 9)
  - [Tutorial animato](docs/tutorial.md) prima dell'intro di ogni manche: `tutorial.js`, `tutorial.css`, `tutorial/<id>.js`; prova locale `mockup/tutorial-prova.html?m=N`
  - **Marchio BisQuiz** ([docs/identita-bisquiz.md](docs/identita-bisquiz.md)): `brand.css` unica fonte di colori/font/forme/tempi (token `--bq-*`), cornice, stacco (`goStacco` in `sigla.js`), premi (`bqReward` in `round-kit.js`); prova locale `brand-prova.html`. Scena Atlante (Popolazione, Cronologia): `atlante.css`, `atlante.js` · [Prato fiorito](docs/manche-prato-fiorito.md): `prato.css`, `prato.js`
- Test: `node --test server/` (punteggi e coerenza dei dati copiati nel server).

## Backup e pubblicazione
- Si lavora e si pubblica **solo da `main`**. Le sessioni cloud lavorano su un loro branch e aprono una PR verso `main`: mai un deploy dal loro branch (il workflow lo rifiuta).
- Prima di una modifica grande: `git tag backup-AAAA-MM-GG-<cosa>` e `git push origin --tags` (niente più archivi .tar; le cartelle `backup-*` vecchie si cancellano alla scadenza di 72 ore).
- Dopo ogni modifica al sito senza errori, pubblica subito **senza chiedere**, salvo indicazione contraria.
- Pubblicazione: `python3 .claude/deploy.py` (`rollback` per tornare indietro); carica solo i file di [.claude/deploy-files.txt](.claude/deploy-files.txt): se aggiungi un file al sito, aggiungilo lì.
- Dal cloud o senza token: workflow "Pubblica online" ([.github/workflows/deploy.yml](.github/workflows/deploy.yml)) avviato su `main`, che prima lancia i test; `server: true` solo se è cambiato `server/worker-index.js`. Controlla l'esito prima di dire "online".
