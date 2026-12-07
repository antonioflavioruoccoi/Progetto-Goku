# Prato fiorito · “Il giardino pericoloso”

Manche 4. Sei risposte, cinque giuste e una **mina** (prima era un'ortica). Il gioco e i punti stanno nel server e non cambiano: qui c'è solo la grafica.

- `prato.css`: tutto sotto `body.meadow-quiz`. Palette primaverile (`--g-grass`, `--g-deep`, `--g-sage`, `--g-primula`, `--g-rosa`, `--g-cielo`, `--g-terra`, `--g-crema`). Le risposte sono zolle di prato con un ciuffo d'erba sopra e un dettaglio diverso per zolla (trifoglio, fungo, sassi, foglia, coccinella, margherita). Stati: scelta = giallo primula, giusta = verde vivo, mina = terra scavata e crepata. Fondale a tre piani (cielo, colline con alberi, prato) in `.garden-sky`.
- `prato.js`: crea il fondale, fa passare ogni tanto una farfalla, mette **Biscotto giardiniere** (cappello di paglia, grembiule, annaffiatoio: costume `gardener` in `mascot.js`, fumetto da `presenter.js`) e i premi: terra e foglie al tocco, petali se il prato è salvo, esplosione e scossa se c'è la mina, vibrazione, serie “N di fila” (`sessionStorage` `garden-streak`).
- Dove sta Biscotto: sul telefono è una striscia accanto al timer (`#meadow-meta`); sull'host da 850px in su è in cima al diorama (`#meadow-scene`). Non copre mai le risposte.
- Battute: oggetto `LINES` in cima a `prato.js` (intro, consigli, attesa, prato salvo, mina, curiosità). Per aggiungerne basta scrivere una frase nella lista giusta. Mai indizi prima della rivelazione.
- `src/04-prato-fiorito.js`: disegna la mina (`mineIcon`) e i testi “mina”.
- `atlante.js` salta il Prato: i premi li fa `prato.js`.
