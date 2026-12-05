// Avatar dei giocatori: 10 personaggi (assets/avatars) o un selfie scattato all'ingresso.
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
    choice = id === "selfie" ? choice : { avatar: id };
    if (id !== "selfie") localStorage.setItem(KEY, id);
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
  const cam = h("button", "av-tile av-cam");
  cam.type = "button";
  cam.dataset.id = "selfie";
  cam.setAttribute("role", "radio");
  cam.setAttribute("aria-label", "Selfie");
  cam.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>Selfie</span>';
  cam.addEventListener("click", () => openSelfie((data) => {
    choice = { avatar: "selfie", selfie: data };
    cam.replaceChildren(Object.assign(h("img", "av-img is-selfie"), { src: data, alt: "" }));
    select("selfie", "Il tuo selfie");
  }));
  tiles.push(cam);
  grid.append(...tiles);
  box.append(legend, grid);
  form.querySelector("button:not([type=button])")?.before(box);
  select(choice.avatar, AVATARS.find((a) => a[0] === choice.avatar)[1]);
}

/* ---------- Selfie: consenso, fotocamera, scatto ---------- */
function openSelfie(done) {
  const dlg = h("dialog", "av-dialog");
  dlg.setAttribute("aria-label", "Scatta un selfie");
  const close = () => { stop(); dlg.close(); dlg.remove(); };
  let stream = null;
  const stop = () => stream?.getTracks().forEach((t) => t.stop());

  // 1. Informativa e consenso (GDPR art. 6 e 13): il selfie è facoltativo
  const info = h("div", "av-step");
  info.append(
    h("h3", "", "Il tuo selfie come icona"),
    h("p", "", "La foto serve solo a mostrarti nelle classifiche e sul podio di questa partita: la vedono i giocatori e lo schermo della stanza."),
    h("p", "", "Non la usiamo per altro, nessun riconoscimento facciale. Viene cancellata in automatico entro 15 minuti dalla fine della partita (al massimo dopo 12 ore). È facoltativo: puoi sempre scegliere un personaggio."),
    h("p", "av-small", "Hai meno di 14 anni? Chiedi prima a un genitore. Per domande scrivi all'organizzatore della partita.")
  );
  const agree = h("label", "av-agree");
  const box = Object.assign(h("input"), { type: "checkbox" });
  agree.append(box, " Ho letto e acconsento all'uso del mio selfie per questa partita");
  const go = h("button", "av-btn", "Apri la fotocamera");
  go.type = "button";
  go.disabled = true;
  box.addEventListener("change", () => { go.disabled = !box.checked; });
  const cancel = h("button", "av-btn av-ghost", "Annulla");
  cancel.type = "button";
  cancel.addEventListener("click", close);
  const row = h("div", "av-row");
  row.append(cancel, go);
  info.append(agree, row);

  // 2. Fotocamera frontale (il browser chiede il permesso); senza fotocamera si sceglie una foto
  const shot = h("div", "av-step");
  shot.hidden = true;
  const frame = h("div", "av-frame");
  const video = Object.assign(h("video"), { playsInline: true, muted: true, autoplay: true });
  const flash = h("div", "av-flash");
  frame.append(video, flash);
  const msg = h("p", "av-small");
  msg.setAttribute("role", "status");
  const snap = h("button", "av-btn av-snap", "Scatta");
  snap.type = "button";
  const back = h("button", "av-btn av-ghost", "Annulla");
  back.type = "button";
  back.addEventListener("click", close);
  const row2 = h("div", "av-row");
  row2.append(back, snap);
  const file = Object.assign(h("input"), { type: "file", accept: "image/*", capture: "user", hidden: true });
  shot.append(frame, msg, row2, file);

  const finish = (src, mirror) => {
    const c = document.createElement("canvas");
    c.width = c.height = 160;
    const g = c.getContext("2d");
    const w = src.videoWidth || src.naturalWidth || src.width, hh = src.videoHeight || src.naturalHeight || src.height, s = Math.min(w, hh);
    if (mirror) { g.translate(160, 0); g.scale(-1, 1); } // come allo specchio, come nell'anteprima
    g.drawImage(src, (w - s) / 2, (hh - s) / 2, s, s, 0, 0, 160, 160);
    const data = c.toDataURL("image/jpeg", 0.72);
    flash.classList.add("is-on");
    vibrate([20, 30, 20]);
    setTimeout(() => { close(); done(data); }, 260);
  };
  snap.addEventListener("click", () => {
    if (stream) return finish(video, true);
    file.click();
  });
  file.addEventListener("change", () => {
    const f = file.files?.[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => { finish(img); URL.revokeObjectURL(img.src); };
    img.src = URL.createObjectURL(f);
  });
  go.addEventListener("click", async () => {
    info.hidden = true;
    shot.hidden = false;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("no camera");
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 640 } }, audio: false });
      video.srcObject = stream;
      msg.textContent = "Sorridi! Il viso al centro del cerchio.";
    } catch {
      frame.hidden = true;
      msg.textContent = "Fotocamera non disponibile o permesso negato. Puoi scegliere una foto, oppure un personaggio.";
      snap.textContent = "Scegli una foto";
    }
  });

  dlg.append(info, shot);
  dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  document.body.append(dlg);
  dlg.showModal();
}
