# Tutorial delle manche

Mini-cartone prima della schermata d'intro di ogni manche di Cultura generale: un dito finto gioca una risposta finta, Biscotto presenta. Storyboard approvato: [tutorial-storyboard.md](tutorial-storyboard.md).

## Come funziona
- **Server** (`server/worker-index.js`): entrando nell'intro di una manche salva `r.tutorial_at = now`. Comando `skip_tutorial` (solo host) lo sposta nel passato (e la sigla, se c'era). `skip_sigla` rimette `tutorial_at = now`: il tutorial della manche 1 parte subito.
- **Client** (`src/10-partita-fasi.js`): a ogni render chiama `window.goTutorial(snap, can_control, { rpc, refresh, error, id })`, accanto a `goSigla`. Inizio: manche 1 = fine della sigla (`siglaSeconds` di `sigla.js`); dalla 2 = `tutorial_at` + 2,2 s (dopo lo stacco). Tempo = `server_now - inizio`, quindi TV e telefoni vanno insieme e un ricaricamento riprende al punto giusto.
- Con "riduci animazioni" non parte. Audio solo sull'host (stessa band Tone.js della sigla, `sigla-audio.js`: cue `music` con `lead` = 2 battute di melodia, poi solo ritmo; effetti `tap`, `type`, `ding`, `buzz`, `coin` + quelli della sigla).
- Un solo tutorial nel DOM: creato all'inizio, distrutto alla fine (`kill` della timeline). Biscotto si ridisegna a 12 fps con `frame()` di `sigla.js`.
- All you can quiz: le vecchie 5 schede di regole (22 s, `RULES` in `sushi.js`, `rules_ms` nel server) sono state tolte; restano l'annuncio dei tavoli e il 3-2-1.

## File
- `tutorial.js` (motore + attrezzi), `tutorial.css` (sala, TV, telefono, dito, pezzi comuni).
- `tutorial/<id>.js`: una scena per manche, caricata solo quando serve. Id: `population chronology puzzle meadow vault identikit sushi flashback punti cartolina music`.
- Prova locale (non va online): `mockup/tutorial-prova.html` (menù) · `?m=3` manche 3 · `&t=5` dal secondo 5 · `&ferma=1` fotogramma fermo · `&telefono` senza audio.

## Scrivere una scena (`tutorial/<id>.js`)
```js
export const css = `...`;                 // stile della scena, classi con un prefisso proprio (es. .tc- per Cronologia)
export default function scene(k, t) {     // t = primo battito utile; restituisce il secondo in cui finisce
  k.section(t, 1); ...                   // 1 cosa vedi (TV) · 2 col dito (telefono) · 3 punti
  return k.say(...);
}
```
Modello: `tutorial/population.js`. Disegna dentro `k.tv` (640×360 px, schermo scuro) e `k.screen` (300×600 px, crema): coordinate fisse, il motore scala. Posiziona con `left/top` nel CSS, anima solo `x, y, scale, rotation, autoAlpha` sulla timeline `k.tl`.

Attrezzi (`k`): tutti in secondi della timeline, tutti reggono il salto di tempo (seek).
| Attrezzo | Cosa fa |
|---|---|
| `k.say(t, 'testo con *chiave', {dur, shout})` | scritta in alto, una per volta: dura almeno 1 s + 0,4 s a parola; restituisce la fine |
| `k.section(t, n)` | accende il pallino della sezione n |
| `k.focus(t, 'tv' \| 'phone')` | verticale: mostra uno schermo e nasconde l'altro; orizzontale: abbassa di tono l'altro |
| `k.tap(t, x, y, {target, on})` | il dito arriva, preme al tempo t (schiaccia `target`), onda e suono |
| `k.drag(t, el, [x,y], [x2,y2], {dur})` | trascina `el` (si allunga in volo, rimbalza all'arrivo) |
| `k.lift(t)` | il dito esce dal basso |
| `k.keyboard({numeric})` → `kb` | tastiera disegnata in fondo al telefono |
| `k.type(t, field, 'testo', {kb})` | scrive in `field` (un `.tu-field`) lettera per lettera, il dito tocca i tasti |
| `k.timer(t, parent, sec)` → barra | barra del tempo che si svuota in `sec` secondi |
| `k.points(t, el, da, a)` | contatore dei punti che sale, con monetine |
| `k.stamp(t, 'esatto' \| 'quasi' \| 'mancato', x, y)` | timbro del marchio, con ding o trombone |
| `k.pose(t, 'idle' \| 'point' \| 'cheer' \| 'wave' \| 'bow')` | posa di Biscotto |
| `k.cue(t, tipo)`, `k.beat(t)`, `k.BEAT` | suono a tempo; primo battito dopo t; un battito ≈ 0,47 s |
| `k.h(tag, classe, testo)` | crea un elemento |

Pezzi CSS pronti: `.tu-card`, `.tu-btn`, `.tu-field`, `.tu-num`, `.tu-timer`. Colori: `var(--ink)` prugna (contorni), `--paper` crema, `--paper-2`/`--gold` miele, `--cookie` biscotto, `--cookie-2` cioccolato, `--night`, `--red` (solo per errori/ortiche). Font `var(--bq-font-title)` e `var(--bq-font-text)`.

Regole: una sola cosa importante in movimento alla volta; una scritta per volta, ≤ ~7 parole; parti di ogni sezione su un battito (`k.beat`); anticipazione e squash & stretch; niente emoji come icone, niente gradienti viola, niente glow, niente `filter`/`box-shadow` animati; dati finti e sempre uguali.
