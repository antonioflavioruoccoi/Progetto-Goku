# Manche 6 Identikit

Ha preso il posto di "Album dei ricordi" (che resta nel tag `backup-2026-12-04-prima-di-identikit`). Bozza grafica approvata: https://claude.ai/artifact/EtJXvEsWNuVd1w8z2Q3poB

## File
- Client: [identikit.js](../identikit.js) + [identikit.css](../identikit.css), agganciati in `app.js` (`window.goIdentikit`, `window.goIdentikitTick`, `#identikit-stage`, classe `identikit-quiz`). La sezione HTML nelle 4 pagine è vuota: la costruisce identikit.js.
- Dati: [identikit/indizi.json](../identikit/indizi.json) (`{ "Nome": { "risposte": [...], "indizi": [5], "intro": "...", "battuta": "..." } }`, il primo nome di `risposte` è quello completo). Ritratti in `identikit/vip/vip-<nome>.png` e sagome `vip-<nome>-ombra.png` (da `identikit/foglio-vip.webp` con `identikit/strumenti/`).
- Dopo una modifica: `python3 server/build-identikit.py` (controlla 5 indizi, risposte, intro, battuta e le due immagini; copia le immagini in `assets/identikit/` con nomi in codice; scrive `IDENTIKIT_VIPS` nel server tra `// identikit-data:start/end`; aggiorna `.claude/deploy-files.txt`). Lo lancia anche `deploy.py`. Un VIP nuovo va aggiunto anche a `META` nello script (sesso e se è italiano).
- Font pixel: `assets/fonts/pixelify-sans.woff2` e `press-start-2p.woff2` (Google Fonts, licenza OFL), serviti dal sito.
- Test: `server/identikit-score.test.mjs` (`node --test server/`).

## Regole (server/worker-index.js)
- 6 sospettati: 1 straniera, 1 straniero, 2 italiane, 2 italiani, in ordine casuale (`drawIdentikit`).
- Intro 8 s (cartello "Sospettato n. N", luci che si accendono, sagoma che entra, conto alla rovescia 3-2-1), poi un indizio ogni 11 s fino a 5 (55 s). Punti = indizi visibili alla risposta giusta: 250, 200, 150, 100, 50; il primo che lo prende +50.
- 3 vite per sospettato, niente punti negativi. "Quasi!" (a un paio di lettere da una risposta giusta, `identikitNear`) non toglie vite, al massimo 2 volte; poi conta come errore. Il nome si riconosce con `albumMatch` (refusi, solo cognome, nome d'arte).
- Fine anticipata quando tutti i giocatori collegati hanno indovinato o sono senza vite. Rivelazione di 12 s, poi il sospettato dopo da solo; l'ultimo resta 12 s in più per l'album di figurine con i badge (Occhio di falco, Fiuto da segugio, Ultimo respiro: solo titolo).
- Tutto dall'orologio del server: schermo e telefoni rivelano insieme, un ricaricamento riprende dal punto giusto (le animazioni d'entrata e di rivelazione partono solo se si è davvero all'inizio).

## Decisioni UX
- **Schermo (host)**: le misure del testo stanno sui figli di `.ik-screen` (il `cqw` sul tabellone stesso si misurava sulla finestra e il testo usciva dai riquadri su schermi larghi). Biscotto scrive i fumetti lettera per lettera e saluta mentre parla, come nelle altre manche. Tavola 16:9 come la bozza, misurata in `--u` (1/1280 della larghezza), così resta uguale su ogni proiettore. Chi guarda deve capire in 2 secondi: quanto vale adesso (in alto a destra), quanto manca al prossimo indizio (barra), quanti l'hanno già preso. Gli indizi bloccati mostrano "??? · vale N pt": si vede il prezzo dell'attesa.
- La fila dei prossimi sospettati usa sagome generiche, non quelle vere: niente vantaggi a chi studia le forme in anticipo.
- **Telefono**: una colonna sola, pollice in basso: cuori in alto, indizio attuale (per chi vede male lo schermo), sagoma, messaggio, campo di risposta (16 px, niente zoom su iPhone, invio da tastiera). Il pulsante "Invia" resta sempre visibile sopra la tastiera.
- Stati del telefono: in gioco · sbagliato (cuore che si spezza, vibrazione corta, scossa) · "Quasi!" (avviso giallo, nessun cuore perso) · preso (vibrazione lunga, volto a colori, "+punti", "Nascondi la sua identità agli altri fino alla fine del round") · fuori (sagoma grigia, "Fuori per questo sospettato") · rivelato. A fine manche il telefono mostra i badge vinti.
- Errori di rete: lo stesso testo rinviato riusa lo stesso id di richiesta, quindi una rete lenta non fa perdere vite.
- Le intro di Biscotto non danno indizi e non citano numeri (l'ordine è casuale).
- Suoni 8 bit solo sullo schermo (tic negli ultimi 3 s di ogni indizio, clang quando il sospettato si ferma, fanfara alla rivelazione), col cursore Volume del progetto: a 0 è muto. Con `prefers-reduced-motion` tutte le animazioni si fermano ma ogni informazione resta.
