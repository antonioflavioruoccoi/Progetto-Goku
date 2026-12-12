# Prompt: correzioni alle 11 manche (controllo del 12/12/2026)

> Da incollare in una sessione nuova. Visto in locale: la domanda di ogni manche, telefono 375×812 e schermo 1280×720 (più la lobby del telefono).

Correggi BisQuiz seguendo l'elenco sotto. Non cambiare regole di gioco, punteggi, `server/`, colori e font di `brand.css`, né le scenografie. Prima di toccare una manche leggi il suo doc. Skill: `unslop` → `impeccable` → `better-layout` / `better-typography` / `better-colors` → `gsap-*` (se animi) → `deslop` → `interface-review`. Modifica `src/` e rigenera con `node build.mjs`; `node --test server/` deve passare. Commit a ogni blocco; pubblica a lavoro finito.

**Direzione:** un quiz TV da salotto, netto e caldo. Mondo: carta, biscotto, studio televisivo. Un solo momento ricco per schermata (la scenografia); tutto il resto è identico in ogni manche.

## 1. Comune a tutte (fallo per primo, in `brand.css` / `round-kit.js`)
- **Timer:** un solo componente (`.bq-timer`), stesso posto (in alto a destra sotto la testata), stesso formato `29 s`. Oggi: pillola centrata (Popolazione), cerchietto (Per un pelo), `0:40` (All you can quiz), `0:05` (Moooseca!), nessuno visibile in Identikit sul telefono (controlla se la manche ne ha uno).
- **Barra del tempo:** un colore solo (oggi rossa, gialla, verde, blu).
- **Biscotto che parla:** un solo fumetto, senza etichetta maiuscola. Oggi sono almeno 5 stili diversi, e in Flashback la frase è senza fumetto.
- **Bottone Invia:** stessa forma e stessi stati acceso/spento ovunque.
- **"N/M risposte":** stesso componente, su una riga, stessa posizione.
- **Schermo grande:** testata (manche, giro, PIN) leggibile da 3 metri, almeno 24 px; `Pausa` e `Termina partita` nello stesso posto e con lo stesso nome ("Pausa" / "Pausa classifica" oggi si alternano; in Per un pelo sono centrati).
- **Telefono:** niente fasce vuote: il contenuto riempie l'altezza (`min-height: 100dvh`, scena che si allarga), senza scroll.
- **Testi:** minimo 13 px sul telefono; niente etichette tutte maiuscole spaziate.
- **Lobby:** togli il titolo "Cultura generale" sopra la testata (mettilo dentro la scheda); il PIN in miele su crema non si legge: usa prugna (contrasto AA).
- **Emoji:** `finale.js` usa 🍪 👍 👎: sostituisci con icone a linea o con Biscotto pixel.

## 2. Manche per manche
1. **Popolazione** · telefono: elimina il buco sotto la testata e in fondo; bilancia più grande; "0/1 risposte inviate" su una riga. Schermo: Biscotto, fumetto e globo raggruppati in un'unica colonna guida.
2. **Cronologia** · telefono: lista a tutta altezza (vuoto il terzo in basso); orologio-globo più piccolo; togli l'etichetta orfana "Presentazione"; "PRIMA / DOPO" più grandi. Schermo: stato risposte leggibile.
3. **Il Museo** · telefono: segnaposto tagliato ("Titolo del quadro o p") → "Titolo o pittore"; il biglietto sborda dalla cornice; parete vuota troppo grande; spiega o togli i 3 trattini gialli sotto il campo. Schermo: testo del fumetto più grande.
4. **Prato fiorito** · telefono: la nuvola passa sopra il testo delle regole; regole più grandi e scure; la riga "Tocca le risposte giuste, poi invia" ripete il fumetto: togline una.
5. **Per un pelo** · il migliore sul telefono; uniforma solo timer. Schermo: "0 risposte inviate" è minuscolo; pulsanti come nelle altre manche.
6. **Identikit** · telefono: indizio e campo in font pixel piccolo e poco contrastato → testo in Atkinson, pixel solo nei titoli; un quarto di schermo vuoto in basso. Schermo: elenco indizi illeggibile da lontano: l'indizio attuale grande, i precedenti più piccoli.
7. **All you can quiz** · telefono: titolo troncato "All you can q..." (riduci o accorcia la riga della testata, mai i puntini); la riga delle istruzioni tocca il nastro. Schermo: i nomi dei tavoli si spezzano a metà parola ("Pasticc/eria", "Astron/omia"): carta più larga o corpo adattivo, `overflow-wrap: normal`.
8. **Flashback** · telefono: vuoto tra giornale e anno; fumetto a Biscotto. Schermo: ok, uniforma timer e testata.
9. **Punti di vista** · legenda doppia (pillole in alto e didascalia sotto) su telefono e schermo: tieni solo la didascalia. Telefono: sagome piccole in un riquadro vuoto: scala la scena per riempirlo.
10. **Cartolina** · telefono in orizzontale: manca la testata BisQuiz (manche e giro) e la domanda sull'anno; etichette della mappa tagliate. Schermo: cartolina più grande.
11. **Moooseca!** · telefono: Biscotto e consolle schiacciano il punteggio e il giradischi; vuoto al centro; "Batteria" scritto due volte. Schermo: Biscotto staccato dalla lista, "Scrivi" troppo piccolo.

## 3. Da controllare (non visti in questo giro)
Risposta svelata, classifica, round bonus Imprevisto, tutorial, sigla, finale, 1920×1080, telefono vero. Scorri tutto in locale (`Shift+N` salta un giro) e correggi con le stesse regole.

## Fatto quando
Stessa testata, timer, fumetto e Invia in tutte le 11; nessun testo tagliato, sovrapposto o spezzato a metà; niente scroll né fasce vuote a 375×812 e 1920×1080; test verdi, console pulita.
