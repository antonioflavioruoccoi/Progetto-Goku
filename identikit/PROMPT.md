# Prompt: la manche 6 "Album dei ricordi" diventa "Identikit"

Incolla tutto quello che segue in una sessione nuova, su `main`.

---

Trasforma la manche 6 di Cultura generale, "Album dei ricordi", in **Identikit**: un quiz in cui si indovinano 6 VIP "scomparsi", presentati da Biscotto. Prima di toccare qualcosa leggi `AGENTS.md`, `docs/manche-album.md` e `docs/multiplayer.md`. La bozza grafica approvata è questa: https://claude.ai/artifact/EtJXvEsWNuVd1w8z2Q3poB (leggila con `read_artifact`/`list_files`). Le tavole sono "Desktop · indizio in corso", "Desktop · rivelazione", "Il VIP in 4 stati" e "I 20 sospettati". Copiane stile, colori, font (Pixelify Sans + Press Start 2P) e animazioni.

## Squadra
- **Tu (Opus)** coordini e scrivi la logica di gioco nel server e nel client.
- **UX senior designer**: prima di scrivere il client, fai un passaggio da UX (flusso host e giocatore, mobile first, testi brevi, stati vuoti ed errori) e annota le decisioni in `docs/manche-identikit.md`.
- **Sprite artist / game artist**: le animazioni in pixel art (passi a scatti con `steps()`, niente sfumature morbide), con la stessa scala di pixel per tutti i VIP.
- **Sonnet (subagent)** scrive gli indizi e le battute di Biscotto. **Haiku (subagent)** fa solo le ricerche larghe nei file. Non chiedere a nessuno di controllare i fatti: li controlla l'utente.

## Prima di iniziare
- `git tag backup-2026-12-04-prima-di-identikit && git push origin --tags`.

## Dati (già pronti)
- `identikit/vip/vip-<slug>.png` sono i 20 ritratti a colori; `vip-<slug>-ombra.png` le sagome nere con un filo di luce in alto. Provengono da `identikit/foglio-vip.webp` (foglio dell'utente) tramite `identikit/strumenti/slice.py` e `finish.py`. Non ridisegnarli.
- I 20 VIP: Stefano De Martino, Gerry Scotti, Maria De Filippi, Carlo Conti, Laura Pausini, Annalisa, Fiorello, Bruno Barbieri, Renato Zero, Diletta Leotta, Raoul Bova, Luca Argentero, Will Smith, Leonardo DiCaprio, Anne Hathaway, Angelina Jolie, George Clooney, Elodie, Luciana Littizzetto, Checco Zalone.
- Fai scrivere a Sonnet `identikit/indizi.json` con questa forma: `{ "Nome": { "risposte": ["Nome", "cognome o nome d'arte", ...], "indizi": [5 indizi, dal più criptico al più facile], "intro": "frase di Biscotto quando il sospettato entra (non deve svelarlo)", "battuta": "frase di Biscotto alla rivelazione" } }`. Regole per gli indizi: niente testi di canzoni (solo titoli); l'indizio 1 lo indovina solo un esperto, il 5 quasi chiunque.
- Crea `server/build-identikit.py` partendo da `server/build-album.py`. Lo script controlla che ogni VIP abbia 5 indizi, risposte e due immagini, copia le immagini in `assets/identikit/` con nomi hash, scrive i dati nel server tra `// identikit-data:start` e `// identikit-data:end` e aggiorna `.claude/deploy-files.txt`. In `.claude/deploy.py` sostituisci il controllo dell'Album con questo.

## Regole (in `server/worker-index.js`, al posto dello stadio `album`)
- 6 sospettati a partita, pescati a caso tra i 20 e bilanciati tra uomini e donne e tra italiani e stranieri.
- Per ogni sospettato: intro di 3 s (Biscotto lo annuncia e la sagoma entra), poi l'indizio 1. Ogni 15 s arriva un indizio nuovo, fino a 5, quindi al massimo 75 s.
- Punti: valgono gli indizi visibili al momento della risposta giusta: 1 indizio = 250, 2 = 200, 3 = 150, 4 = 100, 5 = 50. Il **primo** che indovina quel VIP prende +50.
- **3 vite per sospettato**: una risposta sbagliata toglie una vita; a 0 vite sei fuori per quel VIP. Niente punti negativi.
- **"Quasi!"**: se la risposta è molto vicina a una giusta, ma non abbastanza per `albumMatch`, non toglie vite; al massimo 2 volte per sospettato. Riusa `albumMatch` (rinominalo se serve) con la lista `risposte`.
- **Fine anticipata**: si rivela subito quando ogni giocatore ha indovinato oppure è senza vite.
- Tempi dall'orologio del server (`server_now`), come nel Gran finale: schermo e telefoni rivelano insieme e un ricaricamento riprende dal punto giusto.
- **Badge a fine manche**: "Occhio di falco" (un VIP preso al 1° indizio), "Fiuto da segugio" (almeno 3 VIP presi), "Ultimo respiro" (un VIP preso con 1 sola vita). Solo titolo, senza punti extra.

## Schermo (desktop, host)
- Muro notturno in pixel art con il metro della foto segnaletica, nastro giallo e nero "IDENTIKIT", occhio di bue che oscilla con granelli di polvere.
- Il sospettato entra a scatti e si ferma sotto la luce, **tutto nero**, con il cartello "N. x". I prossimi aspettano in fila al buio.
- In basso: i 5 indizi (quelli nuovi evidenziati, quelli bloccati con "??? · vale N pt"), la barra dei 15 s, "x / y l'hanno già preso" e quanti punti vale adesso.
- Biscotto (`mascot.js`, `createSprite('biscotto')`) con il fumetto `intro`.
- Rivelazione: lampo bianco, il colore sale dal basso a scatti, timbro rosso "IDENTIFICATO", il nome in grande, la `battuta` di Biscotto, la classifica di chi l'ha preso con "PIÙ VELOCE", tutti e 5 gli indizi riassunti e "Prossimo sospettato tra 5 s".
- Fine manche: i 6 VIP a colori in fila come un album di figurine, con i badge.

## Telefono (giocatore, mobile first, verticale)
- La sagoma nera, 3 cuori e la barra di risposta (input da 16px, invio da tastiera).
- Risposta sbagliata: un cuore si spezza, vibrazione corta, scossa. "Quasi!": avviso giallo, nessun cuore perso.
- Risposta giusta: vibrazione lunga, il ritratto si colora, "+punti", e il messaggio **"Nascondi la sua identità agli altri fino alla fine del round"**.
- Senza vite: "Fuori per questo sospettato" e sagoma grigia, in attesa della rivelazione.

## Suoni e movimento
- Suoni a 8 bit con WebAudio, senza file: tic negli ultimi 3 s di ogni indizio, "clang" quando il sospettato si ferma, fanfara alla rivelazione. Usa il volume e il muto già presenti nel progetto (cercali).
- Con `prefers-reduced-motion` tutte le animazioni si fermano, ma ogni informazione resta visibile.

## File
- `album.js`/`album.css` diventano `identikit.js`/`identikit.css`, con gli stessi agganci in `app.js` (modifiche mirate: è un bundle compresso). Aggiorna le 4 pagine HTML identiche.
- Il vecchio Album (`album-dei-ricordi/`, `Album dei ricordi/`, `assets/album/`) resta nel tag di backup. Segnala all'utente cosa diventa inutilizzato, senza cancellarlo.
- Scrivi `docs/manche-identikit.md` e aggiorna la mappa in `AGENTS.md`.

## Verifica e pubblicazione
- Test reali in `server/identikit-score.test.mjs`: punti per indizio, +50 solo al primo, vite, "Quasi!" che non toglie vite, fine anticipata. `node --test server/` deve passare.
- Prova dal vivo con wrangler in locale (host su localhost, giocatore su 127.0.0.1): una manche intera, con almeno un giocatore che indovina e uno che finisce le vite. Al massimo uno screenshot finale del telefono in verticale.
- Pubblica con `python3 .claude/deploy.py` (il server è cambiato) e controlla che sia online.
- **A lavoro finito incolla in chat tutti i 100 indizi, le intro e le battute**, divisi per VIP, perché l'utente li controlli.
