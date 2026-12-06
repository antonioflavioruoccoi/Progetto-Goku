// Avatar dei giocatori: 10 personaggi (assets/avatars). I selfie delle partite già in corso si vedono ancora (rpc "avatars"),
// ma nel modulo di ingresso si scelgono solo i disegni.
// Scelta nel modulo "Entra nella partita" (app.js manda window.avatarChoice() con il join);
// si vedono solo nella classifica di fine manche (standings.js) e nel podio (finale.js).
// I selfie stanno sul server finché dura la partita (rpc "avatars"), poi il server li cancella.
export const AVATARS = [
  ["frollo", "Professor Frollo"], ["doppio", "Doppio"], ["crumb", "Detective Crumb"], ["beat", "Beat"], ["pepito", "Pepito"],
  ["fondente", "Mago Fondente"], ["bruto", "Bruto ma buono"], ["ciocco", "Re Ciocco"], ["bianca", "Bianca"], ["vaniglio", "Vaniglio"]
];
const BASE = new URL("./assets/avatars/", import.meta.url).href;
const KEY = "goku-avatar";
const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/* ---------- Immagine dell'avatar (classifiche e podio) ---------- */
const selfies = new Map(), tried = new Set();
let selfieRoom = "", loading = null;
export function loadSelfies(rpc, roomId, players = []) {
  if (roomId !== selfieRoom) { selfies.clear(); tried.clear(); selfieRoom = roomId; }
  const ids = players.filter((p) => p.avatar === "selfie" && !tried.has(p.user_id)).map((p) => p.user_id);
  if (!ids.length || loading || !rpc) return;
  ids.forEach((id) => tried.add(id));
  loading = rpc("avatars", { room_id: roomId })
    .then((r) => {
      for (const [id, data] of Object.entries(r?.avatars || {})) selfies.set(id, data);
      for (const img of document.querySelectorAll("img[data-selfie]")) if (selfies.has(img.dataset.selfie)) img.src = selfies.get(img.dataset.selfie);
    })
    .catch(() => {})
    .finally(() => { loading = null; });
}
export function avatarImg(p, cls = "av-img") {
  const img = document.createElement("img");
  img.className = cls;
  img.alt = "";
  img.decoding = "async";
  img.draggable = false;
  const preset = AVATARS.find((a) => a[0] === p.avatar)?.[0] ?? AVATARS[hash(p.user_id) % AVATARS.length][0];
  img.src = BASE + preset + ".webp";
  if (p.avatar === "selfie") {
    img.dataset.selfie = p.user_id;
    img.classList.add("is-selfie");
    if (selfies.has(p.user_id)) img.src = selfies.get(p.user_id);
  }
  return img;
}

/* ---------- Scelta nel modulo di ingresso ---------- */
let choice = { avatar: localStorage.getItem(KEY) || AVATARS[Math.floor(Math.random() * AVATARS.length)][0] };
if (choice.avatar === "selfie" || !AVATARS.some((a) => a[0] === choice.avatar)) choice = { avatar: AVATARS[0][0] };
window.avatarChoice = () => ({ ...choice });

function h(tag, cls = "", text = "") {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
}
const vibrate = (p) => { try { navigator.vibrate?.(p); } catch {} };

const form = document.getElementById("join-form");
if (form) {
  const box = h("fieldset", "av-pick");
  const legend = h("legend", "", "Il tuo personaggio");
  const name = h("span", "av-name");
  name.setAttribute("aria-live", "polite");
  legend.append(" · ", name);
  const grid = h("div", "av-grid");
  grid.setAttribute("role", "radiogroup");
  const tiles = [];
  const select = (id, label) => {
    choice = { avatar: id };
    localStorage.setItem(KEY, id);
    for (const t of tiles) {
      const on = t.dataset.id === (choice.avatar);
      t.setAttribute("aria-checked", String(on));
      if (on) { t.classList.remove("is-pop"); void t.offsetWidth; t.classList.add("is-pop"); }
    }
    name.textContent = label;
    vibrate(12);
  };
  for (const [id, label] of AVATARS) {
    const t = h("button", "av-tile");
    t.type = "button";
    t.dataset.id = id;
    t.setAttribute("role", "radio");
    t.setAttribute("aria-label", label);
    t.title = label;
    t.append(avatarImg({ avatar: id }));
    t.addEventListener("click", () => select(id, label));
    tiles.push(t);
  }
  grid.append(...tiles);
  box.append(legend, grid);
  form.querySelector("button:not([type=button])")?.before(box);
  select(choice.avatar, AVATARS.find((a) => a[0] === choice.avatar)[1]);
}
