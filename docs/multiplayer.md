# Multiplayer, dashboard e immagini

- **Multiplayer**: `play/`, `host/`, `admin/` (stesso HTML), grafica in [app.css](../app.css), logica in [app.js](../app.js). Accesso Admin, inviti Host con licenza, stanze con PIN e QR, lobby, filtro nickname.

- **Dashboard** (Admin, Host, Gioca live, Invito): grafica in [dashboard.css](../dashboard.css) con i colori di Cultura generale, attiva solo fuori dalle stanze (`body.live-shell` senza `.host`/`.player`). [dashboard.js](../dashboard.js): menu attivo e mascotte (tieni premuto il logo: terremoto, cade Biscotto o Cervello, cammina muovendo gambe e braccia, se la tocchi saluta). Le mascotte sono pixel art disegnata in codice in [mascot.js](../mascot.js) (`createSprite`, pose fall/land/wake/walk/idle/wave). I link licenza puntano a `invite/#token=…`: la pagina `invite/index.html` è una copia di `admin/index.html` (le 4 pagine sono identiche, modificale tutte).

- **Quiz**: *Pokémon* (6 carte + 6 PokéIndizi + 12 PokéPrice) e *Cultura generale* (11 manche: Popolazione, Cronologia, Puzzle, Prato fiorito, Per un pelo, Album dei ricordi, 50 Sfumature, Flashback, Punti di vista, Cartolina dal passato, Moooseca!). Le regole di gioco sono nel server (`server/worker-index.js`): si pubblicano con l'opzione `server`.

- **Immagini**: `assets/` (flags, interface, pokeindizi, pokemon-cardmarket-100-500, pokeprice), `nome-cartella/` (Puzzle), `Album dei ricordi/` (Album), `50sfumature/` (50 Sfumature); quelle del quiz originale sono nella cartella principale.

## Verifica

Avvia `python3 -m http.server 8000` e apri http://localhost:8000 (non con doppio clic). Quiz originale: prova avvio, pausa, risposta o scadenza, **Continua**, **Rigioca**; se cambi carte, durata o punti, aggiorna le etichette in `index.html` e `game.js`. Multiplayer: in locale serve il Worker (`npx wrangler dev` con una configurazione di prova fuori dalla repo: DO `GOKU` classe `Goku` SQLite, assets nella cartella del sito, `ADMIN_PASSWORD` di prova); altrimenti si prova online. Controlla sempre in verticale su telefono.
