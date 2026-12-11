# Inventario brand: colori e font nei CSS principali

Generato il 2026-12-11 con grep e analisi dei selettori. Nessun file sorgente modificato.

**Come leggere i dati**
- "Colori grezzi": valori scritti a mano (`#hex`, `rgb()`, `rgba()`, `hsl()`), alpha inclusa, contati per occorrenza.
- **Interfaccia** = selettore con btn, button, timer, score, stamp, rank, answer, feedback, correct, wrong.
- **Scena** = selettore con bg, scene, sky, sushi, flower, board, stage, deco.
- **Altro** = selettore che non contiene nessuna di queste parole. Vale anche per i selettori su più righe, che lo script non legge bene: in quel caso indico solo la riga.

---

## style.css (32 colori grezzi)
- Variabili: `--panel` #fffdfd, `--ink` #454751, `--frame` #6194b3, `--rim` #b9e0ee, `--panel-shadow` (composta).
- Interfaccia: #173f58 x2 (`body`), #ba9500 x2 e #213c75 x2 (`h1`), #123c5b x2 (`h1`).
- Scena: nessun colore riconoscibile.
- Font: `'Arial Black', 'Arial Rounded MT Bold', Arial` (testi), `Pokemon, monospace` (titoli). @font-face: 1 (Pokemon).

## app.css (221 colori grezzi)
- Variabili: `--ink` #000 (in tema scuro #f7eaf6), `--panel` #fff, `--frame` #000, `--night` #21192f, `--dusk` #493553, `--surface` #332641, `--surface-raised` #493452, `--secondary` #d9c5e1, `--accent`, `--higher`, `--lower`, `--stage`, `--time`, `--art-height`, `--surface-line`.
- Interfaccia: #000 x16 e #fff x9 (contesto non classificabile automaticamente), #e8cb77 x6 (L2493 `#meadow-fastest::after`, classificato altro), #e8cb77 x4 (L1214 `:is(.vault-quiz, .vault-finished)`).
- Scena: #e8b94f x6 e #4a2f23 x5 (L2493 `#meadow-fastest::after`), #d7f6e3 x4 (L450, media query).
- Font: `@font-face` x8. Il file contiene anche stili per il tema `.gameboy`.

## dashboard.css (38 colori grezzi)
- Variabili: `--cg-bg` #0f1629, `--cg-panel` #1b2440, `--cg-panel-2` #243052, `--cg-line` #45557c, `--cg-line-soft` #2f3c60, `--cg-ink` #f1f5ff, `--cg-muted` #aab7d2, `--cg-accent` #e8cb77, `--cg-accent-ink` #1b1608, `--cg-bad`, `--cg-bad-bg`, `--cg-title`, `--cg-text`, `--ease-out`, `--stage`, `--surface`.
- Interfaccia: #e8cb77 x5 (L13 `.live-shell:not(.host, .player)`), #243052 x3 (L8), #2b3246 x2 e #7f89a1 x2 (L185 `#app button`).
- Scena: nessun colore classificato come scena.
- Font: nessun `font-family` diretto. Usa `--cg-title` (Bricolage Grotesque) e `--cg-text` (CG Text).

## atlante.css (25 colori grezzi)
- Variabili: `--atlas-paper` #f4ead5, `--atlas-sheet` #fffaf0, `--atlas-ink` #2b1d16, `--atlas-red` #c0392f, `--atlas-teal` #2f6f73, `--atlas-mono`, `--atlas-hand`, `--cg-title`.
- Interfaccia: #a52f26 x2 (L60 pulsanti `[data-command="start"]`).
- Scena: #c0392f x2 e #2f6f73 x2 (L14-15 `body.culture-quiz.atlas`), #fff3dc x2 (L146 `.population-country`).
- Font: `"Space Mono", monospace` (dati), `Fraunces, serif` (titoli), `Caveat` (@font-face x3).

## cronologia.css (116 colori grezzi)
- Variabili: `--atlas-paper` #070b12, `--atlas-sheet` #0c131d, `--atlas-ink` #e4ebf3, `--atlas-teal` #5fd4d6, `--atlas-red` #ff6b5a, `--chrono-amber` #f3b24a, `--chrono-line` #5fd4d633, `--chrono-tick`, più le `--cg-*` del tema dashboard.
- Interfaccia: #04161b x4 (L191, classificato UI).
- Scena: #5fd4d680 x8 (L262 `.chronology-items`), #5fd4d659 x6 (L196 `#chronology-stage`), #000 x6 (L228 `::before`), #5fd4d6b3 x6 (L263), #5fd4d633 x5 (L184), #0c131d x4 (L179), #05090f x3 (L360 `.chronology-position`).
- Font: `var(--atlas-mono)` (dettaglio), `'Bricolage Grotesque'` (`--cg-title`).

## prato.css (90 colori grezzi)
- Variabili: `--g-grass` #79b86a, `--g-deep` #315c43, `--g-sage` #b6d4a1, `--g-primula` #f6d76b, `--g-rosa` #e99aa8, `--g-cielo` #a9d7e8, `--g-terra` #d77b58, `--g-crema` #fff3d9, `--g-soil` #7a4b32, più `--atlas-*` e `--cg-*`.
- Interfaccia: #315c43 x3 (L5 `body.culture-quiz.meadow-quiz`), #121a15 x3 (L289 `.meadow-option[data-result="bomb"]`).
- Scena: #fff x5 (L51 `.garden-cloud`), #fffaf0 x5 (L14), #f6d76b x3 (L7), #79b86a x2 (L4), #a9d7e8 x2 (L9).
- Font: nessun `font-family` diretto, usa le variabili `--atlas-*`.

## museo.css (192 colori grezzi)
- Variabili: `--cg-panel` #3a0f1a, `--cg-panel-2` #4b1624, `--cg-line` #84404d, `--cg-line-soft` #5a2331, `--cg-muted` #e6c9bd, `--gold` (gradiente oro), `--brass`.
- Interfaccia: #fff3bf x9 (L9, testo oro), #0000 x9 (L12), #f7e08c x6 (L97 `#puzzle-frame::after`).
- Scena: #5e400f x17 (L9 `body.culture-quiz.puzzle-quiz`), #000a x8 (L116 `#puzzle-frame > i`), #2a1a04 x7 (L76 `#puzzle-frame`), #b8862b x6 (L9), #8a6420 x6 (L33 `#puzzle-sign`).
- Font: `var(--cg-title)` per `#puzzle-ticket-text`. Nessun @font-face.

## sushi.css (74 colori grezzi)
- Variabili: `--ink` #2b1720, `--cream` #fbf3df, `--muted` #8a6a55, `--yellow` #ffd34d, `--green` #7bc043, `--lime` #9be36b, `--red` #b8322a, `--salmon` #ff8a7a, `--okgreen` #3d7a1e, `--pixel`, `--arcade`.
- Interfaccia: nessun colore classificato come interfaccia.
- Scena: #ffd34d x4 (L7 `#sushi-stage`), #0007 x3 (L115), #0006 x2 (L29), #ff5fa2 x2 (L56), #35d4ff x2 (L57), #f7d9b8 x2 (L91), #f1e4c6 x2 (L120).
- Font: `"Pixelify Sans"` (`--pixel`) e `"Press Start 2P"` (`--arcade`). @font-face: 2.

## identikit.css (41 colori grezzi)
- Variabili: `--ink` #0e0c18, `--night` #17131f, `--cream` #f3eee2, `--lilac` #c9bfe6, `--muted` #8f86b3, `--dim` #5e567f, `--slot` #2c2744, `--edge` #3a3360, `--yellow` #f5c542, `--green` #5fd38d, `--red` #e2413b, `--pixel`, `--arcade`.
- Interfaccia: nessun colore classificato come interfaccia.
- Scena: #3a3360 x4 (L8 `#identikit-stage`), #0000 x4 (L33 `.ik-screen`), #110e1d x4 (L33), #1d1933 x3 (L36), #ffecaa00 x2 (L70 `.ik-cone`).
- Font: `"Pixelify Sans"` e `"Press Start 2P"`. @font-face: 2.

## flashback.css (88 colori grezzi)
- Variabili: `--fb-paper` #f0e6cf, `--fb-ink` #2a2017, `--fb-red` #a8231b, `--fb-serif` (Georgia), `--fb-skip`, `--fb-ease`, `--tilt`.
- Interfaccia: #2a201733 x2 (L89 `#flashback-stage .fb-stamp`), #fff x11 (L31 `.host #flashback-stage`, testo).
- Scena: #aab7d2 x4 (L27), #000c x3 (L51 `.fb-paper`), #d0021b x3 (L150 `.fb-crt-screen`), #0006 x2 (L51), #1e2a52 x2 (L148).
- Font: `var(--fb-serif)` (Georgia). Nessun @font-face.

## pelo.css (143 colori grezzi)
- Variabili: `--pelo-wood` #4a2d1b, `--pelo-wood-dark` #22150c, `--pelo-mat` #1c4135, `--pelo-paper` #eee2c6, `--pelo-paper-shade` #d9c8a2, `--pelo-tape` #f2c23a, `--pelo-tape-edge` #b8891b, `--pelo-ink` #24190f, `--pelo-chalk`, `--pelo-red`, `--pelo-brass`, `--pelo-serif`, `--pelo-chalk-font`, `--pelo-spring`, più `--cg-*`.
- Interfaccia: #0000005c x3 (L165 `#vault-keypad button`).
- Scena: #00000066 x9 (L114 `.vault-prompt`), #00000059 x5 (L58 `#vault-stage[data-role="host"]`), #00000073 x4 (L134), #8a8f97 x4 (L203 `.vault-lock::before`), #fffc x3 (L208).
- Font: `'Pelo Chalk'` (`--pelo-chalk-font`) e `'Pelo Serif'` (`--pelo-serif`). @font-face: 2.

## punti.css (83 colori grezzi)
- Variabili: `--ref` #3d5afe, `--tgt` #ff4f6d, `--sun` #ffc928, `--ok` #12a26a, `--ink` #1b1a33, `--muted` #6b6f86, `--paper` #fbf8f2, `--film` #1d1915, `--gh`, `--c`, `--l`.
- Interfaccia: #45557c x5 (L146 `#pv-slider button`).
- Scena: #aab7d2 x5 (L26 `.host #punti-stage`), #fbf8f266 x5 (L130 `#pv-count3::before`), #0000 x4 (L229 `#pv-board`).
- Font: nessuno esplicito. Non ha @font-face.

## music.css (61 colori grezzi)
- Variabili: `--bg` #0e0e0f, `--s1` #171718, `--s2` #222224, `--s3` #2e2e31, `--tx` #f4f4f1, `--mu` #a5a5a1, `--ac` #1fdf64, `--ac-ink` #06210f, `--warm` #ffb547, `--ease`, `--tt`.
- Interfaccia: #0000 x7 (L64 `.mu-disc`).
- Scena: #000 x3 (L115 `.mu-arm`), #000c x2 (L59 `.mu-tt`), #2b1600 x2 (L120 `#mu-fire`), #e6399b x2 (L196, media query reduced-motion).
- Font: `var(--cg-text, system-ui)`.

## cartolina.css (49 colori grezzi)
- Variabili: `--bg` #0f1629, `--panel` #1b2440, `--panel-2` #243052, `--line` #45557c, `--ink` #f1f5ff, `--muted` #aab7d2, `--gold` #e8cb77, `--gold-ink` #1b1608, `--bad` #ef7474, `--ok` #8fdca0, `--paper` #f4ead5.
- Interfaccia: non ci sono colori classificati come interfaccia.
- Scena: #f7f0de x3 (L63 `#ct-card`), rgb(0 0 0 / .4) x3 (L63), rgb(15 22 41 / .85) x2 (L91 `#ct-card`), rgb(15 22 41 / .88) x2 (L111).
- Font: `var(--cg-text)`. Il timbro postale usa `rgb(28 34 66 / .9)`.

## bonus.css (44 colori grezzi)
- Variabili: `--night` #0f1629, `--plum` #2a1d3a, `--ink` #fff6e6, `--muted` #cdbfa8, `--gold` #e8cb77, `--cookie` #e9a94f, `--choc` #3a1d10, `--cream` #fff4dc, `--red` #e5483a, `--good` #52cc8d, `--bad` #ef7474, `--ease`.
- Interfaccia: #c9b48e x2 (L202 `.bn-opt`), #b0901f x3 (L135 `.bn-a`).
- Scena: #ffffff10 x2 (L148 `.bn-a`), #0f1629 e #2a1d3a (L3 `#bonus`).
- Font: `var(--cg-text, 'Atkinson Hyperlegible Next', system-ui, sans-serif)`.

## avatar.css (29 colori grezzi)
- Variabili: nessuna dichiarata. Usa i valori diretti.
- Interfaccia: #e8cb77 x7 (oro, bordi e selezione), #fff6e6 x2 (L33 `.av-dialog`).
- Scena: #ffffff1f x2 e #0007 x2 (L10 e L19, `.av-tile`).
- Font: `var(--cg-title, inherit)` (titoli), `var(--cg-text, system-ui, sans-serif)`.

## standings.css (77 colori grezzi)
- Variabili: `--night` #0f1629, `--ink` #fff6e6, `--muted` #cdbfa8, `--gold` #e8cb77, `--gold-hi` #fff2c4, `--cookie` #e9a94f, `--choc` #3a1d10, `--cream` #fff4dc, `--good` #52cc8d, `--bad` #ef7474, `--red-lo` #5a0614, `--title`.
- Interfaccia: #e8cb7766 x2 (L30 `.st-logo`), #0f1629cc x3 (L101 `.st-reel`).
- Scena: #000 x5 (L30 `.st-logo`), #0008 x3 (L50 `.st-screen`), #1b2440 x3 (L70), #fff x3 (L32 `.st-logo`).
- Font: `Monoton` (@font-face x1, logo), `var(--cg-text, 'Atkinson Hyperlegible Next', system-ui, sans-serif)`.

## finale.css (146 colori grezzi)
- Variabili: `--night` #0f1629, `--plum` #2a1d3a, `--ink` #fff6e6, `--muted` #cdbfa8, `--gold` #e8cb77, `--cookie` #e9a94f, `--choc` #3a1d10, `--cream` #fff4dc, `--silver` #c9d3e6, `--bronze` #d08a52, `--good` #52cc8d, `--cell`.
- Interfaccia: #2f3c60 x4 (L228 `.fn-dialog`), #ffffff08 x4 (L109 `.fn-step-block`).
- Scena: #000 x8 e #fff x8 (L46-49 `.fn-marquee`), #0008 x4 (L90 `.fn-spot`), #5a0614 x3 (L46 `.fn-marquee`), #e8cb77 x3 (L5 `#finale`).
- Font: `Monoton` (@font-face x1), `var(--cg-text, 'Atkinson Hyperlegible Next', system-ui, sans-serif)`.

## sigla.css (35 colori grezzi)
- Variabili: `--ink` #4a302b, `--paper` #f5e5c8, `--paper-2` #e9b978, `--cookie` #b97843, `--cookie-2` #4a302b, `--night` #211c2b, `--red` #b8302a, `--red-2` #7e1c19, `--gold` #e9b978, `--card-w`, `--plank`, `--r`.
- Interfaccia: nessun colore classificato come interfaccia.
- Scena: #000 x4 (L55 `.sg-valance`), #4a302b x2 e #e9b978 x2 (L3 `.sg`), rgb(59 29 14 / .35) x2 (L92 `.sg-card-back, .sg-card-face`).
- Font: `'Bricolage Grotesque', 'CG Text', system-ui, sans-serif`.

## shades.css (45 colori grezzi)
- Variabili: `--paper` #f3f2ee, `--paper-ink` #23202b, `--pick` #888, `--pick-hue` #f00, `--pick-s`, `--pick-v`, `--pick-h`, `--answer`, `--mine`, `--ratio`, `--shades-ease`, `--palette`, `--track`.
- Interfaccia: #0003 x3 (L165 `#shades-send`), #fff x3 (L53 `#shades-clock`), #000a x2 (L49 `#shades-clock`).
- Scena: #f00 x5 (L6 `#shades-stage`), #0006 x3 (L39 `.shades-sr`), #e4572e x2 (L14 `#shades-stage`), #0008 x2 (L90 `#shades-art`), #000 x2 (L145 `.shades-track`).
- Font: nessuno esplicito. Non ha @font-face.

## album.css (63 colori grezzi)
- Variabili: `--paper` #f5eedf, `--paper-edge` #e4d8bf, `--paper-ink` #2a2733, `--paper-muted` #6a5f6e, `--paper-good` #1d7246, `--paper-bad` #a8323a, `--leather` #5c2231, `--hand` (Caveat, Segoe Print).
- Interfaccia: #e8cb77 x2 (L21 `#album-stage`), #f3dc95 x2 (L23).
- Scena (aggiunta): #2a2733 x2 (L13 `#album-stage`).
- Scena: #d9cbb0 x5 (L78 `.album-page, .album-face`), #b8913f x3 (L23 `#album-stage`), #000a x2 (L76), #2a1a1066 x2 (L105 `#album-leaf`).
- Font: `var(--hand)` (Caveat, input), `var(--cg-title)` (bottone). @font-face: 1 (Caveat).

## solo.css (57 colori grezzi)
- Variabili: `--bg` #0f1629, `--panel` #1b2440, `--line` #2f3c60, `--ink` #f1f5ff, `--muted` #aab7d2, `--accent` #e8cb77, `--accent-ink` #1b1608, `--accent-soft` #e8cb7733, `--title`, `--text`.
- Interfaccia: #fff x4 (L84 `#g-clock`), #000a x3 (L80 `#g-clock`).
- Scena: #f00 x4 (L140 `.track`), #e4572e x3 (L15 `:root`), #f3d34a x2, #2fb8a6 x2, #6a5fd6 x2, #c64ca3 x2 (L15 `:root`, palette).
- Font: `var(--title)` (Bricolage Grotesque), `"Atkinson"` (@font-face x2, `--text`).

---

## Tabella riassuntiva

| File | Colori grezzi | Font principali | Prefisso variabili |
|---|---:|---|---|
| style.css | 32 | Arial Black, Pokemon | nessuno |
| app.css | 221 | @font-face x8, Bricolage (`--cg-title`) | `--cg-`, `--live-`, `--panel-`, `--surface-` |
| dashboard.css | 38 | Bricolage, CG Text | `--cg-` |
| atlante.css | 25 | Space Mono, Fraunces, Caveat | `--atlas-`, `--cg-` |
| cronologia.css | 116 | Space Mono, Bricolage | `--atlas-`, `--chrono-`, `--cg-` |
| prato.css | 90 | Space Mono (tramite `--atlas-`) | `--g-`, `--atlas-`, `--cg-` |
| museo.css | 192 | Bricolage (`--cg-title`) | `--cg-`, `--gold`, `--brass` |
| sushi.css | 74 | Pixelify Sans, Press Start 2P | nessuno (`--pixel`, `--arcade`) |
| identikit.css | 41 | Pixelify Sans, Press Start 2P | nessuno |
| flashback.css | 88 | Georgia | `--fb-` |
| pelo.css | 143 | Pelo Chalk, Pelo Serif | `--pelo-`, `--cg-` |
| punti.css | 83 | nessuno | nessuno |
| music.css | 61 | `--cg-text` | `--ac-`, `--s1`, `--tx` (corti) |
| cartolina.css | 49 | `--cg-text` | nessuno (corti) |
| bonus.css | 44 | Atkinson (`--cg-text`) | nessuno (corti) |
| avatar.css | 29 | `--cg-title`, `--cg-text` | nessuno |
| standings.css | 77 | Monoton, Atkinson | `--cg-`, corti |
| finale.css | 146 | Monoton, Atkinson | corti |
| sigla.css | 35 | Bricolage, CG Text | `--card-`, `--paper`, `--red` (corti) |
| shades.css | 45 | nessuno | `--pick-`, `--shades-` |
| album.css | 63 | Caveat, Bricolage | `--paper-`, `--album-` |
| solo.css | 57 | Bricolage, Atkinson | `--accent`, `--pick-` |

**Totale colori grezzi nei 22 file: 1749.**

## Colori che compaiono in più di 3 file (candidati a token)

Il conteggio è il numero di file in cui il colore compare, tra parentesi le occorrenze totali.

- `#fff` (16 file, 67 occ.), `#000` (11, 50 occ.), `#0006` (13, 20 occ.), `#0008` (9, 21 occ.), `#000a` (8, 22 occ.), `#0007` (8, 11 occ.): ombre e bianco/nero. Sono alpha generiche, da trasformare in token `--shadow-*` e `--ink-*`.
- `#e8cb77` (9 file, 25 occ.): oro del tema `--cg-accent`. È il candidato principale, e in più file appare come `#e8cb7733`, `#e8cb7766`, `#e8cb7755`.
- `#0f1629` (8, 14 occ.): sfondo notte `--cg-bg`.
- `#1b2440` (6, 10 occ.): pannello `--cg-panel`.
- `#243052` (4, 7 occ.): pannello secondario `--cg-panel-2`.
- `#aab7d2` (7, 17 occ.): testo tenue `--cg-muted`.
- `#f1f5ff` (7, 9 occ.): testo principale `--cg-ink`.
- `#45557c` (5, 9 occ.): bordo `--cg-line`.
- `#2f3c60` (4, 7 occ.): bordo tenue `--cg-line-soft`.
- `#ef7474` (6, 7 occ.): errore `--cg-bad` / `--bad`.
- `#52cc8d` (5, 5 occ.): successo `--good`.
- `#1b1608` (6, 6 occ.): testo sull'oro `--cg-accent-ink`.
- `#fff6e6` (4, 5 occ.): testo caldo `--ink` del tema bonus/finale.
- `#fffaf0` (5, 9 occ.): carta `--atlas-sheet`.

**Attenzione:** lo stesso nome di variabile cambia valore da file a file. Per esempio `--ink` vale #454751 in style, #000 in app, #2b1720 in sushi, #0e0c18 in identikit, #4a302b in sigla, #1b1a33 in punti, #fff6e6 in bonus. Lo stesso vale per `--paper`, `--red`, `--night` e `--gold`. Prima di unificare i token serve scegliere un solo valore per nome.
