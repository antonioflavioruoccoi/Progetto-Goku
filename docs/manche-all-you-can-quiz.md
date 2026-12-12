# Manche 7 · All you can quiz

Ristorante di sushi in pixel art. Biscotto è lo chef. Ha preso il posto di 50 Sfumature, che ora è il gioco in solitaria della home.

## Come si gioca
- Le regole le mostra il tutorial animato prima dell'intro della manche ([tutorial.md](tutorial.md), `tutorial/sushi.js`). Prima di ogni ondata: i 3 tavoli annunciati uno alla volta (1,8 s l'uno) e 3-2-1, sia sul maxischermo sia sul telefono.
- 3 ondate da 40 secondi. Ogni ondata ha 3 tavoli (concetti) e un nastro con 21 piatti: 12 parole giuste, 3 esche, 1 nigiri d'oro, 2 wasabi, 3 sushi semplici.
- Sul telefono si trascina il piatto sul tavolo giusto (oppure: tocca il piatto, poi tocca il tavolo).
- Giusto +25; dal 4° di fila +35. Sbagliato, esca o sushi semplice −15 (il totale non scende sotto zero).
- Nigiri d'oro: ×2 su quel tavolo per 10 s. Wasabi: 5 s di fiamme, non si serve niente.
- 12 giusti chiudono l'ondata per quel giocatore. A fine ondata il miglior chef (anche a pari merito) prende +75.
- Il nastro accelera: un piatto attraversa lo schermo in 6,7, 5,6 e 4,4 secondi.

## File
- Regole e punti: `server/worker-index.js` (cerca `SUSHI_`, `sushiServe`, `sushiSnapshot`). Test: `server/sushi-score.test.mjs`.
- Tavoli e parole: `sushi/tavoli.json` (24 tavoli da 5 parole + 1 esca; ogni partita ne pesca 9, quindi nessuna parola si ripete tra tavoli e le esche non sono parole di nessun tavolo). Se lo cambi, copia la lista in `SUSHI_TABLES` nel server: il test lo controlla.
- Gioco: `sushi.js` (maxischermo e telefono), `sushi.css`, disegni in `assets/sushi/`, icona `assets/interface/sushi.svg`.
- Il nastro si calcola dal tempo del server, così telefoni e maxischermo vedono gli stessi piatti insieme.

## Maxischermo
Sala 1280x720 scalata: insegna al neon, comande dei 3 tavoli (solo nome e piatti serviti, mai le parole), Biscotto che commenta (al massimo ogni 6 s), lavagna "In cucina" e "Migliori chef", bancone col nastro. A fine ondata: riepilogo con le parole giuste, le esche barrate e il miglior chef.

## Limiti noti
- Il server non controlla che il piatto sia davvero sul nastro in quel momento: si fida del telefono.
- Le stanze create prima della pubblicazione avevano ancora 50 Sfumature e si fermano alla manche 6.
- Il codice multiplayer di 50 Sfumature (`shades.js`, `shades.css`, parte `shades` del server) non è più usato dalla partita: va valutato se serve al gioco della home prima di toglierlo.
