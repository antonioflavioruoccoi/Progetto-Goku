# Dr. Goku

Quiz multiplayer online: https://dr-goku.antonioflavioruocco-i.workers.dev

- **Gioca live** (`/play/`): entra con il PIN o il QR della stanza.
- **Host** (`/host/`) e **Admin** (`/admin/`): creano e conducono le stanze.
- **Quiz originale** (`/`): Pixelcard, il quiz di carte Pokémon a giocatore singolo.

Quiz *Cultura generale*, 11 manche: Popolazione, Cronologia, Il Museo, Prato fiorito, Per un pelo, Identikit, 50 Sfumature, Flashback, Punti di vista, Cartolina, Moooseca!

## Modificare le foto

- **Puzzle (manche 5)**: le foto sono in `nome-cartella/`.
- **Identikit (manche 6)**: ritratti e sagome in `identikit/vip/`, indizi in
  `identikit/indizi.json`. Controlla tutto con `python3 server/build-identikit.py`:
  se manca un'immagine o un indizio ti dice cosa correggere. Dettagli in
  [docs/manche-identikit.md](docs/manche-identikit.md).

Istruzioni complete per chi lavora sul codice: [AGENTS.md](AGENTS.md).
