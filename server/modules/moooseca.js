import { pick, max, fail } from "./common.js";
var MUSIC_SONGS = [{"id": "s01", "title": "Un'emozione da poco", "artist": "Anna Oxa", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music/48/eb/e0/mzi.mtaxjbgl.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Chitarra", "Archi e synth", "Voce"]}, {"id": "s02", "title": "La musica non c'è", "artist": "Coez", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/64/d4/14/64d414fc-cf55-4b61-bef7-ce1108fea8ed/5021732608406.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Piano", "Archi e synth", "Voce"]}, {"id": "s03", "title": "Certe notti", "artist": "Ligabue", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/19/6d/68/196d68e2-8486-6ad8-75eb-6588ecac8576/190295037406.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Chitarra", "Archi e synth", "Voce"]}, {"id": "s04", "title": "L'ombelico del mondo", "artist": "Jovanotti", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music118/v4/ec/77/69/ec7769a6-6f6f-f2a5-e01f-58f0dfcb8024/00602537232666.rgb.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Chitarra", "Voce"]}, {"id": "s06", "title": "Almeno tu nell'universo", "artist": "Mia Martini", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/3a/31/71/3a3171d8-1e1d-01c3-0a6b-fed1540f6f89/22UMGIM27791.rgb.jpg/600x600bb.jpg", "layers": ["Batteria", "Chitarra", "Voce"]}, {"id": "s07", "title": "Mon amour", "artist": "Annalisa", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/d6/b3/d3/d6b3d3f5-92a8-4144-b2cd-773782de1e2a/5054197631382.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Archi e synth", "Voce"]}, {"id": "s08", "title": "La noia", "artist": "Angelina Mango", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/b0/40/72/b0407227-7416-6644-2818-77c89c74183a/197338113561.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Chitarra", "Archi e synth", "Voce"]}, {"id": "s09", "title": "Rossetto e caffè", "artist": "Sal Da Vinci", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/a8/60/4b/a8604bcf-2a7e-35f8-8df6-b164201f5f2b/8447053148426.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Chitarra", "Archi e synth", "Voce"]}, {"id": "s10", "title": "Yes I Know My Way", "artist": "Pino Daniele", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/76/40/ba/7640ba0d-3b78-7463-3841-029e0649196a/745099837525.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Chitarra", "Voce"]}, {"id": "s13", "title": "Due", "artist": "Elodie", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/b0/5d/51/b05d51ff-ea44-1051-1c1c-4082eb981921/24UM1IM32125.rgb.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Archi e synth", "Voce"]}, {"id": "s15", "title": "Una canzone d'amore", "artist": "883", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/a7/b6/94/a7b69407-6f20-3410-cc2f-df123929376e/s07.xvdijahs.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Chitarra", "Tastiere", "Voce"]}, {"id": "s16", "title": "Bam Bam Twist", "artist": "Achille Lauro", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/61/cc/aa/61ccaa98-7d2a-d33c-363b-e773451cd90b/190295150150.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Chitarra", "Voce"]}, {"id": "s17", "title": "Wannabe", "artist": "Spice Girls", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/e1/92/8f/e1928fcb-0204-ca19-597a-6edaf8e6ebc8/21UMGIM16233.rgb.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Chitarra", "Voce"]}, {"id": "s18", "title": "Beat It", "artist": "Michael Jackson", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/32/4f/fd/324ffda2-9e51-8f6a-0c2d-c6fd2b41ac55/074643811224.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Chitarra", "Voce"]}, {"id": "s19", "title": "Dancing Queen", "artist": "ABBA", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/60/f8/a6/60f8a6bc-e875-238d-f2f8-f34a6034e6d2/14UMGIM07615.rgb.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Piano", "Archi e synth", "Voce"]}, {"id": "s20", "title": "Umbrella", "artist": "Rihanna", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/2b/c0/81/2bc081c8-25f0-ba43-d451-587a54613778/16UMGIM59202.rgb.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Archi e synth", "Voce"]}, {"id": "s21", "title": "Another One Bites the Dust", "artist": "Queen", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/62/2e/97/622e97c4-d620-2ae1-2a47-a32e16a01492/602567988847.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Chitarra", "Voce"]}, {"id": "s22", "title": "Physical", "artist": "Dua Lipa", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/25/cd/d4/25cdd423-4a23-1913-04ed-921a58cccb7d/190295000639.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Archi e synth", "Voce"]}, {"id": "s23", "title": "As It Was", "artist": "Harry Styles", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/2a/19/fb/2a19fb85-2f70-9e44-f2a9-82abe679b88e/886449990061.jpg/600x600bb.jpg", "layers": ["Batteria", "Basso", "Chitarra", "Archi e synth", "Voce"]}];
var MUSIC_ROUNDS = 6;
var MUSIC_PLAY = 1e4;
var MUSIC_WRITE = 1e4;
var MUSIC_GAP = 5e3;
var MUSIC_STEP = MUSIC_PLAY + MUSIC_WRITE + MUSIC_GAP;
var MUSIC_INTRO = 3e3;
var MUSIC_GRACE = 600;
var drawMusic = () => pick(MUSIC_SONGS.map((_, i) => i), MUSIC_ROUNDS);
// Ogni giro: 10 s di ascolto, 5 s per scrivere a musica ferma, 5 s di pausa (2 s di risultati e 3-2-1); l'ultimo giro finisce dopo i 5 s per scrivere
var musicDuration = (song) => (song.layers.length - 1) * MUSIC_STEP + MUSIC_PLAY + MUSIC_WRITE;
var musicPoints = (step) => 300 - 50 * (step - 1);
function musicStep(elapsed, song) {
  const step = Math.min(song.layers.length, Math.floor(Math.max(0, elapsed) / MUSIC_STEP) + 1), within = elapsed - (step - 1) * MUSIC_STEP;
  return { step, open: within >= 0 && within < MUSIC_PLAY + MUSIC_WRITE + MUSIC_GRACE };
}
// Titolo giusto anche con versione, remaster, feat., accenti e apostrofi diversi (come moooseca/moooseca.js)
var musicTitle = (t) => String(t).toLowerCase().replace(/\s*[([].*?[)\]]/g, "").replace(/\s+-\s+.*$/, "").replace(/\s+(feat|ft)\.?\s.*$/, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2019']/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
var musicTitleOk = (guess, answer) => musicTitle(guess) !== "" && musicTitle(guess) === musicTitle(answer);
var musicSnapshot = (r, song, revealed, host) => ({
  total: MUSIC_ROUNDS,
  layers: song.layers,
  play_ms: MUSIC_PLAY,
  write_ms: MUSIC_WRITE,
  step_ms: MUSIC_STEP,
  max: musicPoints(1),
  // per ogni giocatore: ultimo giro a cui ha risposto e se ha indovinato (per i pallini sul maxischermo e il "chi è on fire")
  answered: Object.fromEntries(Object.entries(r.answers).filter(([id]) => r.players[id]).map(([id, a]) => [id, { last: Math.max(0, ...Object.keys(a.guesses || {}).map(Number)), step: a.step || 0 }])),
  ...host ? { audio: song.id } : {},
  ...revealed ? { title: song.title, artist: song.artist, cover: song.cover } : {}
});

// worker/cartolina.js (manche 10 "Cartolina dal passato"): da dove e da quando arriva la foto? Pin sulla cartina e anno.
// Dati copiati da cartolina/foto.json (server/cartolina-score.test.mjs controlla che coincidano). Foto in cartolina/foto/<id>.jpg.
export { MUSIC_SONGS, MUSIC_ROUNDS, MUSIC_STEP, drawMusic, musicDuration, musicPoints, musicStep, musicTitleOk };

export var musicRound = {
  question: (r) => MUSIC_SONGS[r.musicOrder[r.round - 1]],
  duration: musicDuration,
  intro: () => MUSIC_INTRO,
  reveal: () => null,
  presence: true,
  reopen: true,
  answer({ r, p, id, now, answer, q, duration }) {
    const { step, open } = musicStep(duration - (r.deadline - now), q);
    if (!open) fail("Aspetta il prossimo strumento");
    if (answer.done) fail("Hai gi\xE0 indovinato questa canzone");
    if (answer.guesses?.[step] !== void 0) fail("Hai gi\xE0 risposto per questo strumento");
    if (typeof p.answer !== "string" || !p.answer.trim() || p.answer.length > 200) fail("Scegli una canzone dall'elenco", 400);
    const ok = musicTitleOk(p.answer, q.title), result = { ok, step };
    r.answers[id] = { ...answer, guesses: { ...answer.guesses, [step]: ok }, ...ok ? { done: true, step, points: musicPoints(step) } : {}, requests: { ...answer.requests, [p.request_id]: result } };
    return result;
  },
  snapshot: (r, q, view) => ({ music: musicSnapshot(r, q, view.revealed, view.host) }),
  me: (a) => ({ guesses: a?.guesses || {}, step: a?.step || 0 })
};
