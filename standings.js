// Classifica di fine manche (Cultura generale, tutte tranne l'ultima: lì c'è il gran finale).
// app.js chiama window.goStandings a ogni aggiornamento; il server decide tempi e pagine (standingsView in
// server/worker-index.js): 15 giocatori per pagina, 10 secondi a pagina. Pausa e Shift+N (skip_round) dell'Host.
import { avatarImg, loadSelfies } from "./avatar.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.createElement("section");
root.id = "standings";
root.hidden = true;
root.setAttribute("aria-label", "Classifica di fine manche");
document.body.append(root);

let v = null, snap = null, api = null, host = false, end = 0, page = -1, tick = 0, sending = false, dom = null;

function h(tag, cls = "", text = "") {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== "") n.textContent = text;
  return n;
}
const vibrate = (p) => { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(p); } catch {} };
const left = () => v.paused ? v.remaining_ms : Math.max(0, end - Date.now());
const pages = () => Math.max(1, Math.ceil(v.players.length / v.per_page));
const pageNow = () => Math.min(pages() - 1, Math.floor((v.ms - left()) / v.page_ms));

function countUp(el, from, to) {
  if (reduce.matches || from === to) return void (el.textContent = to);
  const t0 = performance.now(), d = 900;
  const step = (t) => {
    const k = Math.min(1, (t - t0) / d), e = 1 - (1 - k) ** 3;
    el.textContent = Math.round(from + (to - from) * e);
    if (k < 1 && el.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function row(p, i, me, n) {
  const d = n - 1 - i; // dal fondo verso il primo: il leader arriva per ultimo
  const li = h("li", "st-row" + (p.user_id === me ? " is-me" : ""));
  li.dataset.rank = String(p.rank);
  li.style.setProperty("--i", d);
  const move = p.move > 0 ? h("span", "st-move is-up", `▲${p.move}`) : p.move < 0 ? h("span", "st-move is-down", `▼${-p.move}`) : h("span", "st-move", "");
  const name = h("span", "st-name");
  name.append(h("span", "st-nick", p.nickname), move);
  const pts = h("strong", "st-pts", String(p.score - p.gain));
  li.append(h("span", "st-pos", `${p.rank}°`), avatarImg(p, "av-img st-av"), name, h("span", "st-gain" + (p.gain ? "" : " is-zero"), p.gain > 0 ? `+${p.gain}` : p.gain < 0 ? `−${-p.gain}` : "+0"), pts);
  setTimeout(() => countUp(pts, p.score - p.gain, p.score), reduce.matches ? 0 : 450 + d * 110);
  return li;
}

function renderPage(n) {
  page = n;
  const me = snap?.me?.user_id;
  // telefono: solo tu e 2 sopra e 2 sotto (la riga intera non ci sta); tutti gli altri solo sul maxischermo
  const at = v.players.findIndex((p) => p.user_id === me);
  const list = host || at < 0
    ? v.players.slice(n * v.per_page, (n + 1) * v.per_page)
    : v.players.slice(Math.max(0, Math.min(at - 2, v.players.length - 5)), Math.max(0, Math.min(at - 2, v.players.length - 5)) + 5);
  dom.list.classList.toggle("is-two", list.length > 8);
  dom.list.style.setProperty("--n", Math.max(6, list.length));
  dom.list.replaceChildren(...list.map((p, i) => row(p, i, me, list.length)));
  dom.dots.replaceChildren(...Array.from({ length: pages() }, (_, k) => h("i", k === n ? "is-on" : "")));
  dom.dots.hidden = pages() < 2 || !(host || at < 0);
  dom.pageLabel.textContent = pages() > 1 && (host || at < 0) ? `Pagina ${n + 1} di ${pages()}` : "";
}

function build() {
  root.replaceChildren();
  const top = h("header", "st-top");
  const kicker = h("p", "st-kicker", `Fine manche ${v.manche}${snap?.room?.manche_total ? ` di ${snap.room.manche_total}` : ""}`);
  const title = h("h2", "st-title", "Classifica");
  const sub = h("p", "st-sub", v.name);
  top.append(kicker, title, sub);
  const list = h("ol", "st-list");
  const foot = h("footer", "st-foot");
  const bar = h("div", "st-bar");
  bar.append(h("i"));
  const dots = h("div", "st-dots");
  const pageLabel = h("span", "st-page");
  const meta = h("div", "st-meta");
  meta.append(pageLabel, dots);
  foot.append(bar, meta);
  const paused = h("p", "st-paused", "In pausa");
  paused.setAttribute("role", "status");
  dom = { list, dots, bar: bar.firstChild, pageLabel, paused, meta };
  if (host) {
    const pause = h("button", "st-btn st-ghost");
    pause.type = "button";
    pause.addEventListener("click", () => command(v.paused ? "resume" : "pause"));
    const skip = h("button", "st-btn");
    skip.type = "button";
    skip.textContent = "Avanti"; // Shift+N resta una scorciatoia nascosta (app.js)
    skip.addEventListener("click", () => command("skip_round"));
    const ctr = h("div", "st-ctrl");
    ctr.append(pause, skip);
    meta.append(ctr);
    dom.pause = pause;
  } else {
    const me = v.players.find((p) => p.user_id === snap?.me?.user_id);
    if (me) {
      const card = h("div", "st-mine");
      card.append(avatarImg(me, "av-img st-av"), h("span", "", "Tu"), h("strong", "", `${me.rank}°`), h("span", "", `${me.score} pt`), h("span", "st-gain" + (me.gain ? "" : " is-zero"), me.gain > 0 ? `+${me.gain}` : me.gain < 0 ? `−${-me.gain}` : "+0"));
      foot.prepend(card);
      vibrate(me.rank <= 3 ? [40, 50, 40, 50, 120] : 30);
    }
  }
  root.append(h("div", "st-glow"), h("div", "st-sparks"), top, paused, list, foot);
  page = -1;
}

async function command(c) {
  if (sending || !api) return;
  sending = true;
  try {
    await api.rpc("command", { room_id: snap.room.id, revision: snap.room.revision, command: c });
    await api.refresh();
  } catch (e) {
    api.error?.(e.message);
    await api.refresh?.();
  } finally {
    sending = false;
  }
}

function frame() {
  if (!v) return;
  const n = pageNow();
  if (n !== page) renderPage(n);
  const into = (v.ms - left()) - n * v.page_ms;
  dom.bar.style.transform = `scaleX(${Math.min(1, into / v.page_ms)})`;
}

function close() {
  if (!v) return;
  v = null;
  clearInterval(tick);
  document.body.classList.remove("standings-on");
  root.classList.add("is-out");
  setTimeout(() => { if (!v) { root.hidden = true; root.classList.remove("is-out"); root.replaceChildren(); } }, 450);
}

window.goStandings = (s, isHost, tools) => {
  const nv = s?.standings;
  if (!nv) return close();
  api = tools;
  host = !!isHost;
  const fresh = !v || v.manche !== nv.manche || !root.childElementCount;
  v = nv;
  snap = s;
  end = Date.now() + nv.remaining_ms;
  if (fresh) {
    root.hidden = false;
    document.body.classList.add("standings-on");
    build();
    clearInterval(tick);
    tick = setInterval(frame, 100);
  }
  loadSelfies(tools?.rpc, s.room.id, nv.players);
  root.classList.toggle("is-paused", !!v.paused);
  dom.paused.hidden = !v.paused;
  if (dom.pause) dom.pause.textContent = v.paused ? "Riprendi" : "Pausa";
  frame();
};
