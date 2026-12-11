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

## Manche fatte (11 dic, notte)
Tutte le 11 manche hanno token `--bq-*`, una sola `--scene-accent`, timer `.bq-timer`, pulsanti `.bq-btn`, premio `bqReward` e niente nome ripetuto sotto la cornice (un commit `feat: brand – <manche>` per ciascuna). La cornice si vede in tutte, anche sul telefono in Per un pelo e Cartolina, con il giro giusto (`qr` in `src/08`, manche 8-11 e Per un pelo). Controllo 375×812 e 1920×1080: niente scroll, niente scritte sotto 4,5:1.

Regola dell'utente (11 dic): **mai prugna né scuro come sfondo, sempre crema o giallino; scritte come il logo** (miele con contorno prugna). Già fatto: Il Museo (parete giallina), Moooseca! (pannello crema, giradischi scuro solo come oggetto), cartina di Cartolina (color carta, `cartolina/cartolina-map.js`), spiegazioni delle manche (schede con bordo prugna spesso, titolo miele), stacco (logo di nuovo miele: `.bq-stacco p` lo sovrascriveva).

## Rifiniture (12 dic)
Principio dell'utente: uniformare al marchio **solo dove il risultato è bello**; altrimenti colori di prima.
- **Classifica temporanea e finale/podio**: tornati i colori da casinò (rosso/oro/notte) di prima del marchio; del marchio restano caratteri e cornice. Commit `33cac9d`.
- **Cronologia**: pannello, capsule e righello crema, turchese `--scene-accent` solo come accento, anno su miele; pulsanti del marchio (override turchesi tolti). Popolazione invariata. `2b920d9`.
- **Imprevisto**: riquadri crema con bordo prugna (niente blu né trasparenze bianche), titoli come il logo, righe TV leggere.
- **Riquadro del palco** (lobby, domanda host, risultati finale): crema invece di blu notte (`app.css`).
- Cartolina: sul telefono in orizzontale la cornice in alto non c'è (si sovrapponeva alla mappa). Flashback: filtro pellicola `position: fixed` su tutto lo schermo, TV staccata dalla cornice. Il Museo: parete color biscotto. Moooseca!: solo miele e prugna (via il verde). Punti di vista: HUD con pallini dei round e legenda sagome (`hudMeta` in `punti.js`).
- Testi miele illeggibili delle introduzioni di manche (`Manche N di 11`, attesa) ora cioccolato.
- Sovrapposizioni riquadri/pulsanti: controllo automatico (script a coppie di riquadri) su Per un pelo e Identikit a 375×812, 1024×560, 1280×640, 1920×1080: nessuna trovata.

## Prossima tappa
- **Scene illustrate scure restano** (decisione dell'utente, 11 dic): tappetino verde di Per un pelo, pixel art di Identikit (notte) e Sushi (bancone), TV di Flashback. La regola "mai sfondi scuri" vale per pannelli e interfaccia, non per queste illustrazioni.
- 50 Sfumature (`shades`): non c'è più nell'ordine delle manche (`culture_order: 2`), resta solo per stanze vecchie: probabile codice morto, non toccata.
- app.css (parti di cultura), bonus Imprevisto, classifica, finale.
- Popolazione sul telefono 375×812 scorreva di 13 px (da ricontrollare).
- Font di scena ancora propri: Pelo Chalk/Pelo Serif, Caveat, Georgia: decidere se restano.
- Alla fine: subagent `integration-enforcer`, `adversarial-coach`, `design-critic`, skill `interface-review`, poi pubblicazione (niente è ancora online).

Colori grezzi rimasti per file (11 dic): app 205, museo 192, pelo 143, finale 136, cronologia 101, prato 90, flashback 88, punti 79, sushi 74, standings 67, album 63, music 61, cartolina 48, shades 45, identikit 41, bonus 33, sigla 31, avatar 29, atlante 6, dashboard 0.

Controllo automatico:
```bash
node -e 'const fs=require("fs");for(const f of fs.readdirSync(".").filter(f=>f.endsWith(".css")&&!["solo.css","style.css","brand.css"].includes(f)))console.log(f,(fs.readFileSync(f,"utf8").match(/#[0-9a-f]{3,8}\b|rgba?\(/gi)||[]).length)'
```

## Vedere il sito in locale
- Worker di prova: in `.claude/launch.json` la voce `goku-locale` (porta 8820) punta a `wrangler.jsonc` nella cartella scratchpad della sessione; se la cartella non c'è più, ricreala come spiegato nella memoria del progetto (symlink dai file di `deploy-files.txt`, DO `GOKU`/`Goku` SQLite, `.dev.vars` con un `ADMIN_PASSWORD` di prova). Dopo aver aggiunto file al sito rilancia lo script `build.sh` dei symlink.
- Host su `http://localhost:8820/admin/?room=<id>`, giocatore su `http://127.0.0.1:8820/play/?room=<id>` (origini diverse = giocatori diversi). Stanza e salti di manche via `/api/rpc` (`login`, `create {quiz:"culture"}`, `join`, `command` `start`/`skip_sigla`/`next`/`skip_round`).
- Pagina di prova del marchio (non va online): `python3 -m http.server 8000` dalla cartella del progetto, poi **http://localhost:8000/brand-prova.html**.
