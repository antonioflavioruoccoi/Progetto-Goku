"""Moooseca!: scarica le anteprime, trova il ritornello, separa gli strumenti.

Uso (venv con demucs, mlx-whisper, imageio-ffmpeg, soundfile):
  ~/Documents/moooseca-tools/.venv/bin/python -I moooseca/build.py [numero canzone ...]

Per ogni canzone prova due anteprime ufficiali da 30 s (Apple e Deezer), isola la voce,
trascrive con Whisper e sceglie i 10 s dove il titolo e' cantato piu' volte (il ritornello).
Scrive Moooseca canzoni/ (anteprime originali), moooseca/audio/ (giri) e moooseca/songs.json.
"""
import difflib, json, re, subprocess, sys, unicodedata, urllib.parse, urllib.request
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "Moooseca canzoni"
OUT = ROOT / "moooseca" / "audio"
SONGS_JSON = ROOT / "moooseca" / "songs.json"
CLIP, LEAD, SR = 10.0, 1.5, 44100

SONGS = [  # titolo, artista, lingua per Whisper
    ("Un'emozione da poco", "Anna Oxa", "it"), ("La musica non c'è", "Coez", "it"),
    ("Certe notti", "Ligabue", "it"), ("L'ombelico del mondo", "Jovanotti", "it"),
    ("Con il nastro rosa", "Lucio Battisti", "it"), ("Almeno tu nell'universo", "Mia Martini", "it"),
    ("Mon amour", "Annalisa", "it"), ("La noia", "Angelina Mango", "it"),
    ("Rossetto e caffè", "Sal Da Vinci", "it"), ("Yes I Know My Way", "Pino Daniele", "it"),
    ("Fuori dal tunnel", "Caparezza", "it"), ("Sotto casa", "Max Gazzè", "it"),
    ("Due", "Elodie", "it"), ("Per dimenticare", "Zero Assoluto", "it"),
    ("Una canzone d'amore", "883", "it"), ("Bam Bam Twist", "Achille Lauro", "it"),
    ("Wannabe", "Spice Girls", "en"), ("Beat It", "Michael Jackson", "en"),
    ("Dancing Queen", "ABBA", "en"), ("Umbrella", "Rihanna", "en"),
    ("Another One Bites the Dust", "Queen", "en"), ("Physical", "Dua Lipa", "en"),
    ("As It Was", "Harry Styles", "en"), ("Save Your Tears", "The Weeknd", "en"),
]
BAD = re.compile(r"\b(live|remix|acoustic|acustic|karaoke|instrumental|strumentale|cover|version|edit|mix|sped|slowed)\b", re.I)
STEM_NAMES = {"drums": "Batteria", "bass": "Basso", "guitar": "Chitarra", "piano": "Piano", "other": "Archi e synth"}
FFMPEG = __import__("imageio_ffmpeg").get_ffmpeg_exe()


def norm(text):
    text = unicodedata.normalize("NFD", text.lower())
    text = "".join(c for c in text if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9 ]+", " ", text.replace("'", " ")).split()


def get_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": "moooseca-build"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)


def same_song(title, artist, want_title, want_artist):
    t = " ".join(norm(re.sub(r"[(\[].*?[)\]]", "", title)))
    return t == " ".join(norm(want_title)) and not BAD.search(title) and norm(want_artist)[0] in norm(artist)


def find_previews(title, artist):
    q = urllib.parse.quote(f"{title} {artist}")
    out, meta = [], None
    for r in get_json(f"https://itunes.apple.com/search?term={q}&entity=song&limit=25&country=IT")["results"]:
        if r.get("previewUrl") and same_song(r["trackName"], r["artistName"], title, artist):
            meta = meta or {"cover": r["artworkUrl100"].replace("100x100bb", "600x600bb")}
            out.append(("apple", r["previewUrl"]))
    for r in get_json(f"https://api.deezer.com/search?q={q}&limit=25")["data"]:
        if r.get("preview") and same_song(r["title"], r["artist"]["name"], title, artist):
            meta = meta or {"cover": r["album"]["cover_xl"]}
            out.append(("deezer", r["preview"]))
    # versioni diverse (album, raccolte) hanno spesso anteprime su pezzi diversi: fino a 3 per fonte
    out = [x for i, x in enumerate(out) if [y[0] for y in out[:i]].count(x[0]) < 3]
    return out, meta


def load_wav(src):
    pcm = subprocess.run([FFMPEG, "-v", "error", "-i", str(src), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(pcm, dtype=np.float32).reshape(-1, 2).T.copy()


_model = None


def separate(wav):
    global _model
    import torch
    from demucs.apply import apply_model
    from demucs.pretrained import get_model
    if _model is None:
        _model = get_model("htdemucs_6s")
    device = "mps" if torch.backends.mps.is_available() else "cpu"
    x = torch.from_numpy(wav)
    ref = x.mean(0)
    stems = apply_model(_model, ((x - ref.mean()) / ref.std())[None], device=device)[0]
    stems = stems * ref.std() + ref.mean()
    return {name: stems[i].numpy() for i, name in enumerate(_model.sources)}


def title_hits(vocals, lang, title):
    import mlx_whisper
    mono = vocals.mean(0)
    mono16k = np.interp(np.arange(0, len(mono), SR / 16000), np.arange(len(mono)), mono).astype(np.float32)
    res = mlx_whisper.transcribe(mono16k, path_or_hf_repo="mlx-community/whisper-large-v3-turbo",
                                 language=lang, word_timestamps=True, condition_on_previous_text=False)
    words = [(w["start"], tok) for s in res["segments"] for w in s.get("words", []) for tok in norm(w["word"])]
    want = norm(title)
    hits = []
    for i in range(len(words) - len(want) + 1):
        window = words[i:i + len(want)]
        score = np.mean([difflib.SequenceMatcher(None, a, b).ratio() for (_, a), b in zip(window, want)])
        if score >= 0.75 and (not hits or window[0][0] - hits[-1] > 1.0):
            hits.append(window[0][0])
    return hits


def best_window(hits, duration):
    """Finestra di 10 s con piu' titoli cantati; parte LEAD s prima del primo."""
    best = max(hits, key=lambda h: (sum(h <= x < h + CLIP - LEAD for x in hits), -h))
    count = sum(best <= x < best + CLIP - LEAD for x in hits)
    return min(max(0.0, best - LEAD), duration - CLIP), count


def encode(audio, path):
    n = int(0.15 * SR)
    audio = audio.copy()
    audio[:, :n] *= np.linspace(0, 1, n)
    audio[:, -n:] *= np.linspace(1, 0, n)
    subprocess.run([FFMPEG, "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-",
                    "-b:a", "128k", str(path)], input=audio.T.astype(np.float32).tobytes(), check=True)


def layers_for(stems, start):
    a, b = int(start * SR), int((start + CLIP) * SR)
    clip = {k: v[:, a:b] for k, v in stems.items()}
    full_rms = np.sqrt(np.mean(sum(clip.values()) ** 2)) + 1e-9
    live = [k for k in STEM_NAMES if np.sqrt(np.mean(clip[k] ** 2)) / full_rms > 0.06]
    layers = [(STEM_NAMES[k], clip[k]) for k in live]
    if len(layers) > 4:  # piano + archi/synth diventano un unico strato
        layers = layers[:3] + [("Tastiere", layers[3][1] + layers[4][1])]
    return layers + [("Voce", clip["vocals"])], clip


def build(idx):
    title, artist, lang = SONGS[idx]
    sid = f"s{idx + 1:02d}"
    previews, meta = find_previews(title, artist)
    if not previews:
        return None, f"{title}: nessuna anteprima trovata"
    files, n = [], {}
    for source, url in previews:  # scarica tutto subito: i link Deezer scadono in pochi minuti
        n[source] = n.get(source, 0) + 1
        tag = source if n[source] == 1 else f"{source} {n[source]}"
        raw = RAW / f"{idx + 1:02d} {title} - {artist} ({tag}){Path(urllib.parse.urlparse(url).path).suffix or '.mp3'}"
        try:
            if not raw.exists():
                req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=30) as r:
                    raw.write_bytes(r.read())
            files.append((tag, raw))
        except OSError as e:
            print(f"  {title} ({tag}): download fallito, {e}", flush=True)
    best = None
    for tag, raw in files:
        if best and best[0] >= 2:
            break
        wav = load_wav(raw)
        stems = separate(wav)
        hits = title_hits(stems["vocals"], lang, title)
        if hits:
            start, count = best_window(hits, wav.shape[1] / SR)
            if not best or count > best[0]:
                best = (count, tag, start, stems)
    if not best:
        return None, f"{title}: titolo mai cantato nelle anteprime, DA CONTROLLARE"
    count, source, start, stems = best
    layers, clip = layers_for(stems, start)
    gain = 0.95 / max(np.abs(sum(clip.values())).max(), 1e-9)
    mix = 0
    for n, (_, audio) in enumerate(layers, 1):
        mix = mix + audio
        encode(mix * gain, OUT / f"{sid}-{n}.mp3")
    full = sum(stems.values())
    a = int(start * SR)
    encode(full[:, a:a + int(15 * SR)] * gain, OUT / f"{sid}-full.mp3")
    song = {"id": sid, "title": title, "artist": artist, "cover": meta["cover"],
            "layers": [name for name, _ in layers]}
    return song, f"{title}: {source}, ritornello da {start:.1f}s, titolo cantato {count}x, strati {song['layers']}"


def main():
    RAW.mkdir(exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    picks = [int(a) - 1 for a in sys.argv[1:]] or range(len(SONGS))
    done = {s["id"]: s for s in json.loads(SONGS_JSON.read_text())} if SONGS_JSON.exists() else {}
    for i in picks:
        song, report = build(i)
        print(report, flush=True)
        if song:
            done[song["id"]] = song
            SONGS_JSON.write_text(json.dumps(sorted(done.values(), key=lambda s: s["id"]), ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
