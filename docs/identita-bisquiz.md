# Identità BisQuiz (un solo programma TV, 11 scenografie)

Decisa il 2026-12-11 (provvisoria, dal logo bozza in `assets/brand/`). Stato del lavoro: [brand-stato.md](brand-stato.md). Inventario dei vecchi colori: [brand-inventario.md](brand-inventario.md).

## Regola
- **`brand.css` è l'unica fonte** di colori, font, forme e tempi. Col kit definitivo si cambia solo quello (+ i font in `assets/fonts/`). Caricato per primo in `play/ host/ admin/ invite/index.html`.
- I componenti usano solo i **token semantici** (`--bq-surface`, `--bq-text`, `--bq-accent`, `--bq-correct`, `--bq-wrong`, `--bq-paper*`, `--bq-focus`…). I colori grezzi stanno solo nel primo blocco di `brand.css`.
- **70/30**: 70% BisQuiz (cornice, pulsanti, timbri, premi, classifica), 30% tema. Ogni scena ha al massimo **un colore proprio**: `--scene-accent` (es. Cronologia: turchese del nucleo).
- **Ponte**: le vecchie variabili rimandano ai token: `--cg-*` (app.css, tema notte; dashboard.css, tema crema), `--atlas-*` (atlante.css carta, cronologia.css notte), `--night/--gold/--ink…` di standings/finale/bonus, `--paper/--night/--ink/--red` della sigla, `--pixel` di sushi/identikit.

## Scelte (decise con l'utente)
- Colori (decisi dall'utente l'11/12): **fondi sempre crema** (mai prugna o notte come sfondo), **scritte cioccolato** (`--bq-text` = `--bq-cocoa`) e **giallo miele** solo con contorno (titoli, logo, "+punti"), **prugna solo per contorni e dettagli da far risaltare** (`--bq-stroke-color`), focus blu del cappello. La sala notte resta solo come scena della sigla.
- Font: **Lilita One** (titoli, `assets/fonts/lilita-one-latin.woff2`, OFL), **Atkinson Hyperlegible Next** (testo e numeri con `tabular-nums`). Press Start 2P, Pixelify, Monoton solo per titoli dentro una scena. Fraunces, Caveat, Space Mono, Bricolage non si usano più nel quiz di cultura (restano nei file della Pixelcard e di alcune scene: vedi brand-stato).
- Biscotto: il **pixel art di `mascot.js` resta com'è** (ha già il tocco da laureato del logo); il logo lo cita con i quadratini (`.bq-pixels`).
- Perimetro: Cultura generale + dashboard. Quiz Pokémon e Pixelcard non cambiano.

## Pezzi comuni
- **Componenti** (`brand.css`): `.bq-title`, `.bq-btn` (+ `data-variant="quiet"`), `.bq-chip`, `.bq-card`, `.bq-score`, `.bq-timer` (+ `data-urgent`), `.bq-stamp` (`data-kind` esatto/quasi/mancato), `.bq-pixels`.
- **Cornice**: la barra `.scoreboard` in alto diventa nera con logo `BisQuiz` (`.bq-wordmark`), nome corto della manche (`#manche-name`, scritto in `src/10-partita-fasi.js` dalla tabella `vi`) e contatore `2/5 · manche 4/11`. Sul telefono niente PIN.
- **Stacco di manche**: `window.goStacco(title, step, total, key)` in `sigla.js` (GSAP, ~1,8 s, niente con "riduci movimento"), chiamato da `xi()` in `src/10-partita-fasi.js` all'ingresso nell'intro di ogni manche tranne la 1 (lì c'è la sigla). `sessionStorage` evita la ripetizione dopo un ricaricamento.
- **Premi**: `bqReward({ kind, points, streak, mascot })` in `round-kit.js`: timbro `.bq-stamp`, "+punti" `.bq-points`, vibrazione `BQ_VIBE`, suono `tone`, animazione GSAP. Lo usano Popolazione e Cronologia (`atlante.js`).
- **Movimento**: `--bq-ease-out`, `--bq-ease-pop`, `--bq-dur-fast/base/slow`, `--bq-gsap-ease/pop` → `BQ_MOTION` in `round-kit.js` (letto da CSS, durate a 0 con `prefers-reduced-motion`).
- **Prova**: `brand-prova.html` (solo locale, non va online): tutti i token, font, componenti, cornice, stacco e premio su notte e crema.

---

# Scena "L'Atlante di Biscotto" (Popolazione, Cronologia, Prato fiorito)

Decisa il 2026-12-06. Anteprima: `proposte/identita-m1-m2-m4.html` (proposta A; B e C scartate).

## Stile
- Dal 2026-12-11 i colori vengono dai token di `brand.css` (carta `--bq-paper`, inchiostro `--bq-paper-ink`, timbri `--bq-paper-correct/wrong`, accento `--bq-rare`) e i font sono quelli BisQuiz.
- Biscotto esploratore (casco coloniale + lente da aggiungere in `mascot.js`).
- Su telefono **e** schermo grande.

## Scene
- **Popolazione** (`popolazione.js`, dati costa in `land.js`): bilancia incisa a china (SVG) con i due pulsanti veri come timbri sui piatti; pende sulla risposta scelta, poi sulla nazione giusta. Sull'host mappamondo che gira (disegnato pixel per pixel da una cartina piatta: niente poligoni che diventano neri) e Biscotto a sinistra; sul telefono Biscotto sotto la bilancia, alla rivelazione a metà tra bilancia e classifica. Biscotto dice una curiosità (testi in `FACTS`, altrimenti calcolata dai numeri). Le barre sono nascoste.
- **Cronologia** (stile “CHRONO CORE”, scuro notte, in `cronologia.css`/`cronologia.js`): asse PRIMA/DOPO con 4 slot, le carte sono “reperti” con angoli sottili e scansione quando si trascinano; nucleo temporale SVG (anelli lenti, accensione all'inizio, contatore anni, portale alla rivelazione). Biscotto scienziato è l'operatore: sullo schermo grande sta sopra il nucleo col fumetto. Sul telefono il nucleo sta in alto. Tutto lo stile della Cronologia è in `cronologia.css`.
- **Prato fiorito**: ha uno stile tutto suo, vedi [manche-prato-fiorito.md](manche-prato-fiorito.md) (usa la classe `atlas` solo per i font).

## Premi (solo grafica, i punti del server non cambiano)
- Timbro, vibrazione e suono comuni: `bqReward` di `round-kit.js` (vedi sopra).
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
