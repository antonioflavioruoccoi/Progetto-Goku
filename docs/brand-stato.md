# Marchio BisQuiz · stato del lavoro

Regole e decisioni: [identita-bisquiz.md](identita-bisquiz.md). Backup prima del lavoro: tag `backup-2026-12-11-brand`. **Non ancora pubblicato** (si pubblica quando la cornice funziona in tutte le 11 manche).

## Tappe fatte (11 dicembre 2026)
1. `brand.css` (token, `@font-face`, componenti) caricato per primo nelle 4 pagine e in `.claude/deploy-files.txt`; Lilita One in `assets/fonts/`. Commit `f4b4ea5`.
2. Ponte: `--cg-*`, `--atlas-*`, variabili di standings/finale/bonus/sigla, `--pixel`, font (Bricolage, Fraunces, Caveat, Space Mono → token). Dashboard in crema senza colori grezzi.
3. Cornice in alto (logo, nome manche, contatore) e stacco di manche (`goStacco`). Commit `5ff5e0a`.
4. Premi comuni `bqReward` usati da Popolazione e Cronologia. Commit `494ff2f`.
5. `brand-prova.html`, questo file, `identita-bisquiz.md`, mappa in `AGENTS.md`.
- Cartelle doppie vuote di Finder in `assets/` cancellate (con l'ok dell'utente).

## Cambio di colori (11 dic, sera)
Fondi crema, scritte cioccolato, prugna solo per i dettagli: cambiato solo lo strato semantico di `brand.css`. Controllo contrasto automatico sullo schermo grande (manche 4-11, scritte visibili sotto 3:1):
- **Cartolina**: HUD (`ct-title`, `ct-round`, `ct-phase`) quasi invisibile (1,0-1,8:1) → prima cosa da sistemare.
- **Identikit**: numeri dei punti (1,9:1).
- Moooseca!, Flashback, Punti di vista, Sushi, Per un pelo, Prato: niente sotto 3:1 (scene scure proprie: Moooseca! e Per un pelo hanno ancora un pannello scuro di scena, da decidere nella loro tappa).
- Manche 1-3 da ricontrollare in una stanza nuova.

## Prossima tappa: manche una alla volta
Ordine: **Il Museo → Prato fiorito → All you can quiz (Sushi)** → Per un pelo, Identikit, Flashback, Punti di vista, Cartolina, Moooseca!, 50 Sfumature, poi app.css (parti di cultura), bonus, classifica, finale.
In ogni manche:
- colori dell'interfaccia (pulsanti, testo, timer, punteggi, classifica, timbri) → token `--bq-*` o `--cg-*`; la scena tiene i suoi colori ma un solo accento proprio in `--scene-accent`;
- timer della manche con lo stile `.bq-timer`; pulsanti con lo stile `.bq-btn`;
- premio della manche → `bqReward` (oggi hanno premi propri: `puzzle.js`, `prato.js`, `sushi.js`, `identikit.js`, `flashback.js`, `punti.js`, `cartolina.js`, `shades.js`): togli il vecchio timbro/vibrazione/coriandoli per non averne due;
- togli il nome della manche ripetuto dentro la scena (es. Museo: "SALA 1 · Il Museo 1/5" sotto la cornice).

Da sistemare a parte:
- La cornice è **nascosta sul telefono** in Per un pelo (`app.css`: `.vault-quiz.player .scoreboard`) e Cartolina (`cartolina.css`: `.cartolina-quiz.player .scoreboard`): trovare spazio senza scroll.
- Popolazione sul telefono 375×812 scorre di 13 px (c'era già prima).
- Font di scena ancora propri: Pelo Chalk/Pelo Serif (`pelo.css`), Caveat (`cartolina.css`, `album.css`), Georgia (giornale di `flashback.css`): decidere se restano come "font di scena".
- Alla fine: subagent `integration-enforcer`, `adversarial-coach` (diff grande), `design-critic` (una passata), skill `interface-review`, poi pubblicazione.

Colori grezzi rimasti per file (11 dic): app 205, museo 192, pelo 143, finale 136, cronologia 101, prato 90, flashback 88, punti 79, sushi 74, standings 67, album 63, music 61, cartolina 48, shades 45, identikit 41, bonus 33, sigla 31, avatar 29, atlante 6, dashboard 0.

Controllo automatico:
```bash
node -e 'const fs=require("fs");for(const f of fs.readdirSync(".").filter(f=>f.endsWith(".css")&&!["solo.css","style.css","brand.css"].includes(f)))console.log(f,(fs.readFileSync(f,"utf8").match(/#[0-9a-f]{3,8}\b|rgba?\(/gi)||[]).length)'
```

## Vedere il sito in locale
- Worker di prova: in `.claude/launch.json` la voce `goku-locale` (porta 8820) punta a `wrangler.jsonc` nella cartella scratchpad della sessione; se la cartella non c'è più, ricreala come spiegato nella memoria del progetto (symlink dai file di `deploy-files.txt`, DO `GOKU`/`Goku` SQLite, `.dev.vars` con un `ADMIN_PASSWORD` di prova). Dopo aver aggiunto file al sito rilancia lo script `build.sh` dei symlink.
- Host su `http://localhost:8820/admin/?room=<id>`, giocatore su `http://127.0.0.1:8820/play/?room=<id>` (origini diverse = giocatori diversi). Stanza e salti di manche via `/api/rpc` (`login`, `create {quiz:"culture"}`, `join`, `command` `start`/`skip_sigla`/`next`/`skip_round`).
- Pagina di prova del marchio (non va online): `python3 -m http.server 8000` dalla cartella del progetto, poi **http://localhost:8000/brand-prova.html**.
