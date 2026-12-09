# Identità visiva “L'Atlante di Biscotto” (manche 1, 2, 4)

Decisa il 2026-12-06. Anteprima: `proposte/identita-m1-m2-m4.html` (proposta A; B e C scartate).

## Stile
- Carta avorio `#f4ead5`, inchiostro `#2b1d16`, rosso timbro `#c0392f`, verde petrolio `#2f6f73`, carta chiara `#fffaf0`.
- Titoli Fraunces (serif), numeri Space Mono, battute di Biscotto in Caveat. Da ospitare in `/assets/` come Bricolage, non da Google Fonts.
- Biscotto esploratore (casco coloniale + lente da aggiungere in `mascot.js`).
- Su telefono **e** schermo grande.

## Scene
- **Popolazione** (`popolazione.js`, dati costa in `land.js`): bilancia incisa a china (SVG) con i due pulsanti veri come timbri sui piatti; pende sulla risposta scelta, poi sulla nazione giusta. Sull'host mappamondo che gira (disegnato pixel per pixel da una cartina piatta: niente poligoni che diventano neri) e Biscotto a sinistra; sul telefono Biscotto sotto la bilancia, alla rivelazione a metà tra bilancia e classifica. Biscotto dice una curiosità (testi in `FACTS`, altrimenti calcolata dai numeri). Le barre sono nascoste.
- **Cronologia** (stile “CHRONO CORE”, scuro notte, in `cronologia.css`/`cronologia.js`): asse PRIMA/DOPO con 4 slot, le carte sono “reperti” con angoli sottili e scansione quando si trascinano; nucleo temporale SVG (anelli lenti, accensione all'inizio, contatore anni, portale alla rivelazione). Biscotto scienziato è l'operatore: sullo schermo grande sta sopra il nucleo col fumetto. Sul telefono il nucleo sta in alto. Tutto lo stile della Cronologia è in `cronologia.css`.
- **Prato fiorito**: ha uno stile tutto suo, vedi [manche-prato-fiorito.md](manche-prato-fiorito.md) (usa la classe `atlas` solo per i font).

## Premi (solo grafica, i punti del server non cambiano)
- Vibrazione + timbro “ESATTO”.
- Contatore di risposte giuste di fila.
- Biscotto: `wave` se giusto, `fall` se sbagliato (pose già in `mascot.js`).

## Dove si tocca (fatto il 2026-12-06)
- `atlante.css`: tutto lo stile, sotto `body.culture-quiz.atlas` (bilancia, timbri, binario, treno, premi). Font in `assets/fonts/` (Fraunces, Space Mono, Caveat), trenino in `assets/interface/treno.svg`.
- `atlante.js`: premi sul telefono. Guarda la pagina alla rivelazione: timbro “Esatto” / “Quasi!” (Cronologia in parte giusta) / “Mancato”, vibrazione, serie “N di fila!” (in `sessionStorage`), Biscotto esploratore (scienziato nella Cronologia) `wave`/`fall`.
- `mascot.js`: `createSprite(kind, { outfit })` veste Biscotto (`explorer`, `scientist`, `gardener`, tabella `OUTFITS`).
- `presenter.js`: il Biscotto presentatore (fumetto, scenette, battute a tempo) condiviso da Cronologia (`cronologia.js`) e Prato fiorito (`prato.js`).
- `app.js`: classe `atlas` sul body per le manche 1, 2, 4 (la classe `chronology-quiz` è condivisa da molte manche, quindi non basta).
- Collegati in `play/ host/ admin/ invite/index.html` e in `.claude/deploy-files.txt`. Server non toccato.

## Popolazione: "Contro il branco!" (2026-12-09)
+50 a chi risponde giusto quando almeno il 75% di chi ha risposto (minimo 4 risposte) sbaglia. Calcolo in `server/modules/population.js` (`score`); badge animato GSAP in `popolazione.js` (telefono: "+50" con vibrazione; schermo grande: quanti giocatori), stile in `atlante.css`. Test: `server/branco.test.mjs`.
