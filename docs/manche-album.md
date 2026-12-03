# Manche 6 Album dei ricordi

- **Manche 6 Album dei ricordi**: [album.js](../album.js) e [album.css](../album.css). Foto in `Album dei ricordi/` (`Nome Persona - bambino.jpg` e `Nome Persona - adulto.jpg`), indizi in [album-dei-ricordi/indizi.json](../album-dei-ricordi/indizi.json) (`{ "Nome Persona": ["difficile", "medio", "facile"] }`). Dopo una modifica lancia `python3 server/build-album.py`: controlla foto e indizi, copia le foto in `assets/album/` e aggiorna server e lista dei file (lo fa anche `deploy.py`). Test dei nomi: `node --test server/`.
