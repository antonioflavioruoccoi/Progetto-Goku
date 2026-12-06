#!/usr/bin/env python3
"""Manche 6 "Identikit": controlla indizi e ritratti dei VIP e li prepara per il sito.

Uso:  python3 server/build-identikit.py

1. Legge identikit/indizi.json  ->  { "Nome": { "risposte": [...], "indizi": [5], "intro": "...", "battuta": "..." } }
2. Cerca in identikit/vip/ il ritratto "vip-<nome-con-trattini>.png" e la sagoma "vip-<nome>-ombra.png".
3. Se manca qualcosa si ferma con un errore chiaro e non cambia nulla.
4. Copia le immagini in assets/identikit/ con un nome in codice (cosi' il nome del file non svela la risposta),
   scrive i dati nel codice del server (server/modules/identikit.js) e aggiorna .claude/deploy-files.txt.
Lo lancia anche .claude/deploy.py prima di ogni pubblicazione.
"""
import hashlib, json, os, re, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLUES = os.path.join(ROOT, "identikit", "indizi.json")
IMAGES = os.path.join(ROOT, "identikit", "vip")
ASSETS = "assets/identikit"
WORKER = os.path.join(ROOT, "server", "modules", "identikit.js")
DEPLOY = os.path.join(ROOT, ".claude", "deploy-files.txt")
START, END = "// identikit-data:start", "// identikit-data:end"
CLUE_COUNT = 5
# Per bilanciare la partita (server: 1 straniera, 1 straniero, 2 italiane, 2 italiani). Un VIP nuovo va aggiunto qui.
# sesso: "f"/"m"; it: True se italiano
META = {
    "Stefano De Martino": ("m", True), "Gerry Scotti": ("m", True), "Maria De Filippi": ("f", True),
    "Carlo Conti": ("m", True), "Laura Pausini": ("f", True), "Annalisa": ("f", True), "Fiorello": ("m", True),
    "Bruno Barbieri": ("m", True), "Renato Zero": ("m", True), "Diletta Leotta": ("f", True),
    "Raoul Bova": ("m", True), "Luca Argentero": ("m", True), "Will Smith": ("m", False),
    "Leonardo DiCaprio": ("m", False), "Anne Hathaway": ("f", False), "Angelina Jolie": ("f", False),
    "George Clooney": ("m", False), "Elodie": ("f", True), "Luciana Littizzetto": ("f", True),
    "Checco Zalone": ("m", True),
}
NEEDED = {("f", False): 1, ("m", False): 1, ("f", True): 2, ("m", True): 2}
nfc = lambda s: unicodedata.normalize("NFC", s).strip()
slug = lambda name: re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFD", name).encode("ascii", "ignore").decode().lower()).strip("-")
text_ok = lambda s, most: isinstance(s, str) and 0 < len(s.strip()) <= most


def fail(errors):
    print("ERRORE Identikit: niente e' stato cambiato.\n" + "\n".join(f"  - {e}" for e in errors))
    sys.exit(1)


def load():
    try:
        data = json.load(open(CLUES, encoding="utf-8"))
    except FileNotFoundError:
        fail([f"manca il file {os.path.relpath(CLUES, ROOT)}"])
    except json.JSONDecodeError as e:
        fail([f"indizi.json non e' scritto bene (riga {e.lineno}, colonna {e.colno}): {e.msg}"])
    if not isinstance(data, dict) or not data:
        fail(['indizi.json deve essere { "Nome": { "risposte": [...], "indizi": [5], "intro": "...", "battuta": "..." } }'])
    errors = []
    for name, v in data.items():
        if not isinstance(v, dict):
            errors.append(f"{name}: servono risposte, indizi, intro e battuta")
            continue
        if not isinstance(v.get("risposte"), list) or not v["risposte"] or not all(text_ok(a, 60) for a in v["risposte"]):
            errors.append(f"{name}: \"risposte\" deve essere una lista di nomi (il primo e' il nome completo)")
        clues = v.get("indizi")
        if not isinstance(clues, list) or len(clues) != CLUE_COUNT or not all(text_ok(c, 200) for c in clues):
            errors.append(f"{name}: servono esattamente {CLUE_COUNT} indizi non vuoti (massimo 200 caratteri)")
        for key in ("intro", "battuta"):
            if not text_ok(v.get(key), 200):
                errors.append(f"{name}: manca \"{key}\" (massimo 200 caratteri)")
        if nfc(name) not in META:
            errors.append(f"{name}: aggiungilo a META in server/build-identikit.py (sesso e se e' italiano)")
        for suffix in ("", "-ombra"):
            if not os.path.isfile(os.path.join(IMAGES, f"vip-{slug(name)}{suffix}.png")):
                errors.append(f"{name}: manca identikit/vip/vip-{slug(name)}{suffix}.png")
    for (sex, it), n in NEEDED.items():
        have = sum(1 for name in data if META.get(nfc(name)) == (sex, it))
        if have < n:
            errors.append(f"servono almeno {n} {'donne' if sex == 'f' else 'uomini'} {'italiani' if it else 'stranieri'}, ce ne sono {have}")
    if errors:
        fail(errors)
    return data


def copy_image(file):
    raw = open(os.path.join(IMAGES, file), "rb").read()
    path = f"{ASSETS}/{hashlib.sha256(raw).hexdigest()[:20]}.png"
    target = os.path.join(ROOT, path)
    if not os.path.exists(target):
        open(target, "wb").write(raw)
    return path


def main():
    data = load()
    os.makedirs(os.path.join(ROOT, ASSETS), exist_ok=True)
    vips = [{
        "name": nfc(name),
        "answers": [nfc(a) for a in v["risposte"]],
        "clues": [c.strip() for c in v["indizi"]],
        "intro": v["intro"].strip(),
        "quip": v["battuta"].strip(),
        "color": copy_image(f"vip-{slug(name)}.png"),
        "shadow": copy_image(f"vip-{slug(name)}-ombra.png"),
        "sex": META[nfc(name)][0],
        "it": META[nfc(name)][1],
    } for name, v in data.items()]
    used = {v[k] for v in vips for k in ("color", "shadow")}
    for f in os.listdir(os.path.join(ROOT, ASSETS)):
        if f"{ASSETS}/{f}" not in used:
            os.remove(os.path.join(ROOT, ASSETS, f))

    code = open(WORKER, encoding="utf-8").read()
    if code.count(START) != 1 or code.count(END) != 1:
        fail([f"in server/modules/identikit.js mancano i segnaposto {START} / {END}"])
    block = f"{START}\nvar IDENTIKIT_VIPS = {json.dumps(vips, ensure_ascii=False)};\n{END}"
    code = re.sub(re.escape(START) + r".*?" + re.escape(END), lambda _: block, code, flags=re.S)
    open(WORKER, "w", encoding="utf-8").write(code)

    lines = [l.rstrip("\n") for l in open(DEPLOY, encoding="utf-8") if l.strip() and not l.startswith(ASSETS + "/")]
    open(DEPLOY, "w", encoding="utf-8").write("\n".join(sorted(lines + sorted(used))) + "\n")
    print(f"Identikit pronto: {len(vips)} VIP, {len(used)} immagini in {ASSETS}/")


if __name__ == "__main__":
    main()
