# Prato fiorito · “Il giardino pericoloso”

Manche 4. Sei risposte, cinque giuste e una **mina** (prima era un'ortica). Il gioco e i punti stanno nel server e non cambiano: qui c'è solo la grafica.

- `prato.css`: tutto sotto `body.meadow-quiz`. Palette primaverile (`--g-grass`, `--g-deep`, `--g-sage`, `--g-primula`, `--g-rosa`, `--g-cielo`, `--g-terra`, `--g-crema`). Le risposte sono **gradoni di terreno** stile “A Short Hike” (cima d'erba con riga di luce, fianco di terra a strati, contorno scuro con angoli a scalini, ciuffi e un oggettino diverso per gradone): il bottone `.meadow-option` contiene `.meadow-tuft` ×2, `.meadow-face` (fiore, risposta, punti) e `.meadow-cliff` (costruiti in `src/04`). Stati: scelta = cima gialla, giusta = erba brillante, mina = terra crepata senza erba. Fondale a tre piani (cielo, colline con alberi, prato) in `.garden-sky`.
- `prato.js`: crea il fondale, fa passare ogni tanto una farfalla, mette **Biscotto giardiniere** (cappello di paglia, grembiule, annaffiatoio: costume `gardener` in `mascot.js`, fumetto da `presenter.js`) e i premi: terra e foglie al tocco, petali se il prato è salvo, esplosione e scossa se c'è la mina, vibrazione, serie “N di fila” (`sessionStorage` `garden-streak`).
- Dove sta Biscotto: sul telefono è una striscia accanto al timer (`#meadow-meta`); sull'host da 850px in su è in cima al diorama (`#meadow-scene`). Non copre mai le risposte.
- Battute: oggetto `LINES` in cima a `prato.js` (intro, consigli, attesa, prato salvo, mina, curiosità). Per aggiungerne basta scrivere una frase nella lista giusta. Mai indizi prima della rivelazione.
- `src/04-prato-fiorito.js`: disegna la mina (`mineIcon`) e i testi “mina”.
- `atlante.js` salta il Prato: i premi li fa `prato.js`.
- Uscita dei gradoni: nella presentazione del round (`MEADOW_INTRO` = 6,5 s in `server/modules/meadow.js`) `prato.js` (`stageOptions`) fa uscire un gradone al secondo dalla buca (scatti, rimbalzo, briciole, ciuffi, fiore, vibrazione). Le risposte restano bloccate finché `data-intro` non cade, poi parte il timer. Se si cambia il ritmo, adatta `MEADOW_INTRO` (0,5 s + 1 s × 6 + assestamento).
- Carattere unico: `fit()` in `prato.js` cerca per bisezione (10-20 px, fino a 44 sull'host) la grandezza più grande che fa stare tutte le risposte; la scrive in `--fit` su `#meadow-options`. Se nemmeno 10 px bastano, `data-squeeze` permette di andare a capo dentro le parole.
- Biscotto stuzzica: a rivelazione, `LINES.tease[n]` (n = risposte scelte 0-3) e `LINES.brave` (4-5 senza mina); con la mina restano le battute `boom`.
