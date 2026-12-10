// Classifica di fine manche (Cultura generale, tutte tranne l'ultima: lì c'è il gran finale).
// app.js chiama window.goStandings a ogni aggiornamento; il server decide tempi e pagine (standingsView in
// server/worker-index.js): 15 giocatori per pagina, 10 secondi a pagina. Pausa e Shift+N (skip_round) dell'Host.
// Aspetto: cabinato da slot (bozza mockup/casino.html, vista "Tra le manche"); i punti girano come un rullo.
import { avatarImg, loadSelfies } from "./avatar.js";
import { h, reduce, tone, vibrateIfActive as vibrate } from "./round-kit.js";

const root = document.createElement("section");
root.id = "standings";
root.hidden = true;
root.setAttribute("aria-label", "Classifica");
document.body.append(root);

let v = null, snap = null, api = null, host = false, end = 0, page = -1, tick = 0, sending = false, dom = null, tl = null;

const left = () => v.paused ? v.remaining_ms : Math.max(0, end - Date.now());
const pages = () => Math.max(1, Math.ceil(v.players.length / v.per_page));
const pageNow = () => Math.min(pages() - 1, Math.floor((v.ms - left()) / v.page_ms));
const it = (n) => Number(n).toLocaleString("it");
const signed = (g) => g > 0 ? `+${it(g)}` : g < 0 ? `−${it(-g)}` : "+0";
const calm = () => reduce?.matches || !window.gsap;
const SFX = {
  tick: () => tone(1400, .03, { vol: .015 }),
  stop: () => { tone(180, .1, { vol: .04 }); tone(90, .16, { type: "sine", vol: .09, at: .01 }); },
  ching: () => [1568, 2093, 2637].forEach((f, i) => tone(f, .5, { type: "sine", vol: .05, at: i * .06 }))
};

// Rullo dei punti: numeri a caso che scorrono e si fermano sul punteggio vero (ultima cella)
function reel(score) {
  const box = h("span", "st-reel");
  const strip = h("span", "st-strip");
  const fake = calm() ? [] : Array.from({ length: 7 }, () => it(Math.round(Math.random() * Math.max(score, 99))));
  strip.append(...fake.map((t) => h("span", "", t)), h("span", "", it(score)));
  strip.style.setProperty("--k", fake.length);
  box.append(strip);
  return box;
}

function line(p, me) {
  const li = h("li", "st-line" + (p.user_id === me ? " is-me" : ""));
  li.dataset.rank = String(p.rank);
  const inner = h("div", "st-in");
  const mv = Number.isFinite(p.move) ? p.move : 0;
  const move = h("span", "st-mv " + (mv > 0 ? "is-up" : mv < 0 ? "is-down" : "is-eq"), mv > 0 ? `▲${mv}` : mv < 0 ? `▼${-mv}` : "=");
  move.setAttribute("aria-label", mv > 0 ? `salito di ${mv}` : mv < 0 ? `sceso di ${-mv}` : "stessa posizione");
  inner.append(
    h("span", "st-chip " + (["g", "s", "b"][p.rank - 1] || "k"), String(p.rank)),
    avatarImg(p, "av-img st-av"),
    h("b", "st-nick", p.nickname),
    move,
    h("span", "st-gain" + (p.gain ? "" : " is-zero"), signed(p.gain)),
    reel(p.score)
  );
  li.append(inner);
  return li;
}

// Insegna al neon: le lettere si accendono a scatti, come una slot che si avvia
function neon(t, at) {
  dom.logo.querySelectorAll("span").forEach((l, i) => {
    const s = at + .15 + i * .07 + Math.random() * .08;
    l.classList.add("off");
    t.call(() => l.classList.remove("off"), [], s).call(() => l.classList.add("off"), [], s + .05).call(() => l.classList.remove("off"), [], s + .11);
  });
}

function reveal(intro) {
  tl?.kill();
  tl = null;
  if (calm()) return;
  const g = window.gsap, rows = [...dom.list.children], last = rows.length - 1;
  const meRow = rows.find((r) => r.classList.contains("is-me"));
  tl = g.timeline({ defaults: { ease: "power3.out" } });
  if (intro) {
    neon(tl, 0);
    tl.from(dom.cab, { scale: .92, autoAlpha: 0, duration: .6 }, .1);
  }
  const t0 = intro ? .5 : 0;
  // righe dall'ultima alla prima: il leader entra per ultimo
  tl.from(rows, { rotateX: -90, autoAlpha: 0, transformOrigin: "50% 0", duration: .5, ease: "back.out(1.8)",
    stagger: { each: .08, from: "end", onStart: host ? SFX.tick : undefined } }, t0)
    .from(rows.map((r) => r.querySelector(".st-chip")), { rotate: -180, scale: 0, duration: .5, ease: "back.out(2)", stagger: { each: .08, from: "end" } }, t0 + .1);
  // rulli: girano tutti, si fermano uno dopo l'altro dal fondo, con rimbalzo
  rows.forEach((r, i) => {
    const strip = r.querySelector(".st-strip"), k = Number(strip.style.getPropertyValue("--k"));
    const stop = t0 + .5 + (last - i) * .12;
    tl.fromTo(strip, { yPercent: 0 }, { yPercent: -100 * k / (k + 1), duration: .9 + Math.min(i, 3) * .15, ease: "back.out(1.2)",
      onComplete: () => {
        r.classList.add("is-stopped");
        if (host) (r.dataset.rank === "1" ? SFX.ching : SFX.stop)();
        else if (r === meRow) SFX.ching();
      } }, stop - .4);
  });
  tl.from(dom.list.querySelectorAll(".st-mv.is-up, .st-mv.is-down"), { scale: 0, duration: .35, ease: "back.out(3)", stagger: .05 });
}

function renderPage(n) {
  const intro = page === -1;
  page = n;
  const me = snap?.me?.user_id;
  // telefono: solo tu e 2 sopra e 2 sotto; tutti gli altri solo sul maxischermo
  const at = v.players.findIndex((p) => p.user_id === me);
  const from = Math.max(0, Math.min(at - 2, v.players.length - 5));
  const list = host || at < 0 ? v.players.slice(n * v.per_page, (n + 1) * v.per_page) : v.players.slice(from, from + 5);
  const cols = list.length <= 5 ? 1 : list.length <= 10 ? 2 : 3;
  dom.list.dataset.cols = String(cols);
  dom.list.style.setProperty("--n", Math.max(list.length, 2));
  dom.list.style.setProperty("--rw", Math.max(Math.ceil(list.length / cols), 2));
  dom.list.replaceChildren(...list.map((p) => line(p, me)));
  dom.dots.replaceChildren(...Array.from({ length: pages() }, (_, k) => h("i", k === n ? "is-on" : "")));
  dom.dots.hidden = pages() < 2 || !(host || at < 0);
  dom.pageLabel.textContent = pages() > 1 && (host || at < 0) ? `Pagina ${n + 1} di ${pages()}` : "";
  reveal(intro);
}

function build() {
  root.replaceChildren();
  const logo = h("h2", "st-logo");
  logo.setAttribute("aria-label", "Classifica");
  logo.append(...[..."Classifica"].map((c) => h("span", "", c)));
  const cab = h("div", "st-cab");
  const screen = h("div", "st-screen");
  const list = h("ol", "st-table");
  const timer = h("div", "st-timer");
  timer.append(h("i"));
  const paused = h("p", "st-paused", "In pausa");
  paused.setAttribute("role", "status");
  screen.append(paused, list, timer);
  cab.append(screen);
  const foot = h("footer", "st-foot");
  const dots = h("div", "st-dots");
  const pageLabel = h("span", "st-page");
  const meta = h("div", "st-meta");
  meta.append(pageLabel, dots);
  foot.append(meta);
  dom = { logo, cab, list, dots, bar: timer.firstChild, pageLabel, paused };
  if (host) {
    const pause = h("button", "st-btn st-ghost");
    pause.type = "button";
    pause.addEventListener("click", () => command(v.paused ? "resume" : "pause"));
    const skip = h("button", "st-btn", "Avanti"); // Shift+N resta una scorciatoia nascosta (app.js)
    skip.type = "button";
    skip.addEventListener("click", () => command("skip_round"));
    const ctr = h("div", "st-ctrl");
    ctr.append(pause, skip);
    meta.append(ctr);
    dom.pause = pause;
  } else {
    const me = v.players.find((p) => p.user_id === snap?.me?.user_id);
    if (me) {
      const card = h("div", "st-mine");
      card.append(avatarImg(me, "av-img st-av"), h("span", "", "Tu"), h("strong", "", `${me.rank}°`), h("span", "", `${it(me.score)} pt`), h("span", "st-gain" + (me.gain ? "" : " is-zero"), signed(me.gain)));
      foot.prepend(card);
      vibrate(me.rank <= 3 ? [40, 50, 40, 50, 120] : 30);
    }
  }
  root.append(logo, cab, foot);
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
  dom.bar.style.transform = `scaleX(${Math.max(0, 1 - into / v.page_ms)})`; // si svuota
}

function close() {
  if (!v) return;
  v = null;
  clearInterval(tick);
  tl?.kill();
  tl = null;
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
  tl?.paused(!!v.paused);
  frame();
};
