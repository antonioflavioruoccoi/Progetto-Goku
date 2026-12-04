> Sostituita dal 4/12/2026 da [Identikit](manche-identikit.md): questa manche resta nel tag `backup-2026-12-04-prima-di-identikit`.

# Manche 6 Album dei ricordi

- **Manche 6 Album dei ricordi**: [album.js](../album.js) e [album.css](../album.css). Foto in `Album dei ricordi/` (`Nome Persona - bambino.jpg` e `Nome Persona - adulto.jpg`), indizi in [album-dei-ricordi/indizi.json](../album-dei-ricordi/indizi.json) (`{ "Nome Persona": ["difficile", "medio", "facile"] }`). Le foto da adulto vengono solo da Wikimedia Commons con licenza commerciale (CC BY, CC BY-SA, pubblico dominio): fonte e licenza di ognuna in [album-dei-ricordi/crediti.json](../album-dei-ricordi/crediti.json) (`"testo"` si vede in piccolo sotto la foto alla soluzione; senza, la build si ferma). Dopo una modifica lancia `python3 server/build-album.py`: controlla foto e indizi, copia le foto in `assets/album/` e aggiorna server e lista dei file (lo fa anche `deploy.py`). Test dei nomi: `node --test server/`.
