# Multiplayer, dashboard e immagini

- **Multiplayer**: `play/`, `host/`, `admin/` (stesso HTML), grafica in [app.css](../app.css), logica in [app.js](../app.js). Accesso Admin, inviti Host con licenza, stanze con PIN e QR, lobby, filtro nickname.

- **Dashboard** (Admin, Host, Gioca live, Invito): grafica in [dashboard.css](../dashboard.css) con i colori di Cultura generale, attiva solo fuori dalle stanze (`body.live-shell` senza `.host`/`.player`). [dashboard.js](../dashboard.js): menu attivo e mascotte (tieni premuto il logo: terremoto, cade Biscotto o Cervello, cammina muovendo gambe e braccia, se la tocchi saluta). Le mascotte sono pixel art disegnata in codice in [mascot.js](../mascot.js) (`createSprite`, pose fall/land/wake/walk/idle/wave). I link licenza puntano a `invite/#token=…`: la pagina `invite/index.html` è una copia di `admin/index.html` (le 4 pagine sono identiche, modificale tutte).

- **Quiz**: *Pokémon* (6 carte + 6 PokéIndizi + 12 PokéPrice) e *Cultura generale* (11 manche: Popolazione, Cronologia, Puzzle, Prato fiorito, Per un pelo, Identikit, All you can quiz, Flashback, Punti di vista, Cartolina dal passato, Moooseca!). Le regole di gioco sono nel server (`server/worker-index.js`): si pubblicano con l'opzione `server`.

- **Gran finale** (solo Cultura generale): [finale.js](../finale.js) + [finale.css](../finale.css), agganciati in `app.js` al posto del vecchio podio (`window.goFinale`). La classifica tra le manche (`standings.*`) ha lo stesso stile: titolo al neon in cornice, fiches, tavolo verde. Stile casinò: insegna al neon (font Monoton, `assets/fonts/monoton.woff2`) sempre dentro una cornice dorata a lampadine, semi delle carte, tavolo verde, posizioni come fiches. Sul maxischermo una slot machine sopra il podio: per 3°, 2° e 1° i 3 rulli girano (GSAP, ripresi a metà giro dopo un ricaricamento) e si fermano uno dopo l'altro sull'avatar del vincitore; display al neon Big Win / Mega Win / Jackpot, monete d'oro per il 1°. Biscotto presenta la classifica dall'ultimo al primo (6°+ veloci, 5° e 4° "per un pelo", podio con rullo di tamburi), con un titolo personale per tutti calcolato da `manche_scores`. Timeline unica da `room.finished_at` + orologio del server (`server_now`): schermo e telefoni rivelano insieme, un ricaricamento riprende dal punto giusto, "Salta" dell'host manda `skip_show`. Telefono: slot personale che gira 2,6 s prima del tuo annuncio, vibra a ogni rullo (avatar, posizione, ★/seme) e mostra la vincita col tuo titolo, classifica con "???", poi "Dettaglio punti" e sondaggio (rpc `feedback`). Admin: pannello "Feedback" in dashboard (rpc `feedback_list`). Battute in `L` dentro finale.js.

- **Immagini**: `assets/` (flags, interface, pokeindizi, pokemon-cardmarket-100-500, pokeprice), `nome-cartella/` (Puzzle), `identikit/vip/` (Identikit, copiati in `assets/identikit/`), `assets/sushi/` (All you can quiz); quelle del quiz originale sono nella cartella principale.

## Verifica

Avvia `python3 -m http.server 8000` e apri http://localhost:8000 (non con doppio clic). Quiz originale: prova avvio, pausa, risposta o scadenza, **Continua**, **Rigioca**; se cambi carte, durata o punti, aggiorna le etichette in `index.html` e `game.js`. Multiplayer: in locale serve il Worker (`npx wrangler dev` con una configurazione di prova fuori dalla repo: DO `GOKU` classe `Goku` SQLite, assets nella cartella del sito, `ADMIN_PASSWORD` di prova); altrimenti si prova online. Controlla sempre in verticale su telefono.

## Avatar e classifica di fine manche
- `avatar.js` / `avatar.css`: nel modulo "Entra nella partita" si sceglie uno dei 10 biscotti (`assets/avatars/*.webp`) o un selfie (informativa + consenso, fotocamera frontale, JPEG 160×160). app.js manda `window.avatarChoice()` con il `join`.
- Il selfie è una riga larga sotto la griglia 5x2 dei biscotti (tasto "Scatta un selfie"), ripristinata da e3a7545.
- Server: il giocatore ha `avatar`; il selfie sta a parte (record `selfie`, rpc `avatars`) e `dropSelfies` lo cancella 15 minuti dopo la fine della partita (al massimo 12 ore).
- `standings.js` / `standings.css`: dopo ogni manche tranne l'ultima, fase `standings` decisa dal server (`advanceRound` → `beginStandings`): 15 giocatori per pagina, 10 s a pagina, Pausa e Shift+N dell'Host. Poi bonus (se c'è) e manche successiva.
- Gli avatar si vedono solo qui e nel podio (`finale.js`).

## Sigla
- Prima della manche 1 parte la sigla di Biscotto "Bisquiz": vedi [sigla.md](sigla.md).

## Colonna sonora (musica.js)
Solo sull'host, in tutte le manche a tempo tranne Moooseca! (`music`) e Per un pelo (`vault`, suono proprio). `window.gokuMusica()` (fine di `src/10-partita-fasi.js`) dà manche (`ki`), fase, tempo, risposte. Loop → accelerazioni a 15 s e 5 s → suono di risposta → drone/ambient sulla soluzione. Il giocatore sente solo la propria risposta, e solo in Cronologia.
