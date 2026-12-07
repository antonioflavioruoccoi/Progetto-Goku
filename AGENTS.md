# Progetto Goku · Dr. Goku

Quiz multiplayer online con licenza. Repo `antonioflavioruoccoi/Progetto-Goku`, sito: Worker Cloudflare `dr-goku` (https://dr-goku.antonioflavioruocco-i.workers.dev). Regole di gioco in `server/worker-index.js` (si pubblicano con l'opzione `server`): non sostituirlo mai con un altro server.

## Come lavorare
- Spiega in italiano semplice: l'utente non sa programmare.
- Stile: catchy (animazioni, immagini, giochi), **mobile first** (touch, verticale, vibrazione), tono da quizzer professionista.
- Codice: minimo indispensabile, nello stile esistente; dichiara le ipotesi; verifica prima di dire "fatto". Segnala il codice morto altrui, non cancellarlo.
- File enormi (`app.js`, `app.css`, `server/worker-index.js`): cerca prima, apri solo le righe giuste. `app.js` si genera da `src/` (11 file leggibili, in ordine di numero): modifica `src/`, poi `node build.mjs` rigenera `app.js` (da pubblicare come prima; `src/` e `build.mjs` NON vanno online). Nomi di variabili ancora corti (`e`, `t`, `Ro`…): rinominali man mano che tocchi una parte.
- Browser: `read_page`/`javascript_tool`; al massimo uno screenshot finale (telefono in verticale).
- Un compito per sessione; finito e pubblicato, suggerisci una sessione nuova. Subagent `haiku` o sonnet solo se fanno risparmiare token.
- Prima di toccare una parte, leggi il suo file in `docs/`.
- usa sempre /advisor per coordinare modelli minori per lo sviluppo
- /grill me per domande, suggerisci sempre migliorie, sii creativo. 
- evita: scroll mobile  desktop,scritte sovrapposte, effetto AI slop 
- Aggiungi animazioni e sistema di rewarding
- usa skill che ti servono, aggiungi tutte le skill che non hai cercandole tramite /find skill

## Skill da usare (in `.claude/skills/` o globali; usale quando servono, senza chiedere)
- **UI/UX (ogni modifica di grafica, layout, animazioni)**: prima `unslop` (via l'effetto “fatto dall'AI”), poi `impeccable`, `better-interface` / `interface-review`, `better-typography`, `better-colors`, `better-layout`, `better-motion`, `better-accessibility`; animazioni: `animate`, `improve-animations`, `emil-design-eng`, `animation-performance`; mobile: `mobile-native`. Fine lavoro: `interface-review` + un solo screenshot.
- **Codice**: dopo aver scritto codice, `deslop` (toglie i “segni” dell'AI); per cambi grandi o dopo una sessione lunga, `thermo-nuclear-code-quality-review`; per lint JS `migrate-oxlint-config` (solo se si decide di introdurre oxlint).
- **Struttura**: `improve-codebase-architecture` quando un file diventa ingestibile o prima di un refactor.
- **Domande all'utente**: `grill-me` / `grilling` per piani e idee vaghe.
- **Verifica**: `create-verification-skill` per creare un controllo ripetibile di una parte (es. una manche); `verification-before-completion` prima di dire “fatto”.
- **Animazioni (obbligatorio, sempre)**: ogni volta che si fanno animazioni, usare le skill `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-performance` (e `gsap-react` / `gsap-frameworks` se serve) di GreenSock; per i video/animazioni HTML in HyperFrames usare `hyperframes` e `motion-doctrine` (gateway da leggere prima). Non scrivere animazioni senza averle lette.

## Mappa (dettagli in docs/)
- Quiz originale Pixelcard (giocatore singolo): `index.html`, `solo.css`, `game.js` → [docs/pixelcard.md](docs/pixelcard.md)
- Multiplayer, dashboard, mascotte, immagini: `play/ host/ admin/ invite/` (4 HTML identici), `app.js`, `app.css`, `dashboard.*`, `mascot.js` → [docs/multiplayer.md](docs/multiplayer.md)
- Cultura generale, 11 manche: Popolazione, Cronologia, Il Museo, Prato fiorito, Per un pelo, Identikit, All you can quiz, Flashback, Punti di vista, Cartolina, Moooseca!
  - [Il Museo](docs/manche-puzzle.md) · [Identikit](docs/manche-identikit.md) · [All you can quiz](docs/manche-all-you-can-quiz.md) · [Flashback](docs/manche-flashback.md) · [Punti di vista](docs/manche-punti-di-vista.md) · [Cartolina](docs/manche-cartolina.md) · [Moooseca!](docs/manche-moooseca.md)
  - [Round bonus Imprevisto](docs/bonus-imprevisto.md) (dopo le manche 3, 6, 9)
  - [Stile “Atlante di Biscotto”](docs/identita-atlante.md) per Popolazione, Cronologia: `atlante.css`, `atlante.js` · [Prato fiorito](docs/manche-prato-fiorito.md): `prato.css`, `prato.js`
- Test: `node --test server/` (punteggi e coerenza dei dati copiati nel server).

## Backup e pubblicazione
- Si lavora e si pubblica **solo da `main`** (`chore/god-mode-setup` è solo archivio). Le sessioni cloud lavorano su un loro branch e aprono una PR verso `main`: mai un deploy dal loro branch (il workflow lo rifiuta).
- Prima di una modifica grande: `git tag backup-AAAA-MM-GG-<cosa>` e `git push origin --tags` (niente più archivi .tar; le cartelle `backup-*` vecchie si cancellano alla scadenza di 72 ore).
- Dopo ogni modifica al sito senza errori, pubblica subito **senza chiedere**, salvo indicazione contraria.
- Pubblicazione: `python3 .claude/deploy.py` (`rollback` per tornare indietro); carica solo i file di [.claude/deploy-files.txt](.claude/deploy-files.txt): se aggiungi un file al sito, aggiungilo lì.
- Dal cloud o senza token: workflow "Pubblica online" ([.github/workflows/deploy.yml](.github/workflows/deploy.yml)) avviato su `main`, che prima lancia i test; `server: true` solo se è cambiato `server/worker-index.js`. Controlla l'esito prima di dire "online".
