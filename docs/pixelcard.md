# Quiz originale Pixelcard

- **Quiz originale Pixelcard** (giocatore singolo): [index.html](../index.html), [style.css](../style.css), [game.js](../game.js). 6 carte Pokémon, 30 secondi, immagine che si de-pixela. Pokédex in `pokemon_pokedex_nazionale.txt`, caricato con `fetch` (serve un server HTTP). In `game.js`: `cards`, `loadGame`, `renderPixels`, `resolveName`, `finishRound`. Shift+N salta alla carta successiva.

Avvia `python3 -m http.server 8000` e apri http://localhost:8000 (non con doppio clic). Quiz originale: prova avvio, pausa, risposta o scadenza, **Continua**, **Rigioca**; se cambi carte, durata o punti, aggiorna le etichette in `index.html` e `game.js`. Multiplayer: in locale serve il Worker (`npx wrangler dev` con una configurazione di prova fuori dalla repo: DO `GOKU` classe `Goku` SQLite, assets nella cartella del sito, `ADMIN_PASSWORD` di prova); altrimenti si prova online. Controlla sempre in verticale su telefono.
