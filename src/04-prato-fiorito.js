var rr = 5e3,
  N = (e) => document.getElementById("meadow-" + e),
  it = N("stage"),
  Fa = N("board"),
  ir = N("options"),
  sr = N("leaderboard"),
  cr = hn(sr.querySelector("ol"), N("ranking-empty")),
  ar = "http://www.w3.org/2000/svg",
  oe = (e, t) => {
    e.textContent !== t && (e.textContent = t);
  },
  yn,
  $t = [],
  $n = [],
  X = [],
  Te = !1;
function bn(e) {
  let t = document.createElementNS(ar, "svg");
  (t.setAttribute("viewBox", "-20 -20 40 40"),
    t.setAttribute("aria-hidden", "true"),
    t.setAttribute("class", "meadow-flower " + e));
  let n = (o, r) => {
    let a = document.createElementNS(ar, o);
    for (let [s, i] of Object.entries(r)) a.setAttribute(s, i);
    return a;
  };
  for (let o = 0; o < 6; o++) {
    let r = n("g", { transform: `rotate(${o * 60})` }),
      a = n("ellipse", { class: "meadow-petal", cx: 0, cy: -8.5, rx: 4.6, ry: 8.2 });
    (a.style.setProperty("--k", o), r.append(a), t.append(r));
  }
  return (
    t.append(
      n("circle", { class: "meadow-bud-core", r: 7.5 }),
      n("circle", { class: "meadow-heart", r: 4.4 }),
      n("path", {
        class: "meadow-burst",
        d: "M0-18 4-7 15-12 8-2 18 4 6 6 7 17 0 9-8 16-6 5-18 3-8-3-14-13-4-7z",
      }),
    ),
    t.append(mineIcon(n)),
    t
  );
}
// la cima del gradone: fiore, risposta, punti (il fianco di terra è un altro span)
function gradoneFace(name) {
  let f = U("span", "meadow-face");
  f.append(bn("meadow-option-flower"), U("span", "meadow-name", name), U("span", "meadow-detail"));
  return f;
}
// la mina mezza sepolta: si vede solo con data-boom
function mineIcon(n) {
  let g = n("g", { class: "meadow-mine" });
  for (let k = 0; k < 8; k++)
    g.append(n("rect", { class: "meadow-mine-spike", x: -1.6, y: -12, width: 3.2, height: 5, rx: 1, transform: `rotate(${k * 45})` }));
  g.append(
    n("circle", { class: "meadow-mine-body", r: 8.5 }),
    n("circle", { class: "meadow-mine-shine", cx: -3, cy: -3, r: 2.2 }),
    n("circle", { class: "meadow-mine-light", cy: -1, r: 2.4 }),
  );
  return g;
}
function wn() {
  for (let t of $t) {
    let n = X.includes(Number(t.dataset.option));
    (t.setAttribute("aria-pressed", String(n)),
      t.querySelector(".meadow-flower").toggleAttribute("data-open", n));
  }
  let e = X.length;
  (oe(
    N("status"),
    e
      ? `${e} ${e === 1 ? "fiore" : "fiori"} \xB7 ${e * 40} punti se eviti la mina${e === 5 ? ", +40 se sei il primo" : ""}`
      : "Tocca le risposte giuste, poi invia",
  ),
    (N("clear").disabled = !Te || !e),
    (N("send").disabled = !Te));
}
ir.addEventListener("click", (e) => {
  let t = e.target.closest("button[data-option]");
  if (!Te || !t) return;
  let n = Number(t.dataset.option);
  ((X = X.includes(n) ? X.filter((o) => o !== n) : [...X, n]), wn());
});
N("clear").addEventListener("click", () => {
  Te && ((X = []), wn());
});
var lr = () => [...X];
function Va(e, t) {
  ((X = []),
    N("category").replaceChildren(
      ...e.category.split(" ").map((n, o, r) => {
        let a = U("span", "", n + (o < r.length - 1 ? " " : ""));
        return (a.style.setProperty("--i", o), a);
      }),
    ),
    ($t = e.options.map(({ id: n, name: o }, r) => {
      let a = U(t ? "li" : "button", "meadow-option");
      return (
        t || (a.type = "button"),
        (a.dataset.option = n),
        a.style.setProperty("--i", r),
        a.toggleAttribute("data-long", o.length > 36),
        a.append(U("span", "meadow-tuft a"), U("span", "meadow-tuft b"), gradoneFace(o), U("span", "meadow-cliff")),
        a
      );
    })),
    ir.replaceChildren(...$t),
    ($n = e.options.map((n, o) => {
      let r = U("span", "meadow-bud");
      return (
        r.style.setProperty("--i", o),
        r.append(
          U("span", "meadow-stem"),
          bn("meadow-bud-flower"),
        ),
        r
      );
    })),
    N("ground").replaceChildren(...$n));
}
function ur(e, t) {
  let { room: n, meadow: o, me: r } = e,
    a = `${n.id}/${n.round}/${t}`,
    s = o.bomb !== void 0,
    i = !!r?.done;
  (a !== yn && ((yn = a), Va(o, t)),
    i ? (X = r.choice) : s && (X = []),
    (it.dataset.phase = s ? "reveal" : i ? "waiting" : "question"),
    it.toggleAttribute("data-paused", n.phase === "paused"),
    oe(N("round"), `${n.round}/${o.total}`),
    oe(
      N("instruction"),
      t
        ? `Quali sono giuste? Una sola \xE8 una mina. Tutte e 5 per primo: +${o.fastest_bonus} bonus.`
        : `Una \xE8 una mina: se la prendi, il round vale 0. Tutte e 5 giuste per primo: +${o.fastest_bonus}.`,
    ),
    (N("instruction").hidden = s));
  let c = s ? o.fastest : null,
    l = !t && !!r?.fastest;
  ((N("fastest").hidden = !c),
    c &&
      (oe(N("fastest-label"), l ? "Sei tu il pi\xF9 veloce" : "Il pi\xF9 veloce"),
      oe(N("fastest-name"), c),
      (N("fastest-name").hidden = l),
      oe(N("fastest-bonus"), `+${o.fastest_bonus} bonus`),
      N("fastest").toggleAttribute("data-mine", l)),
    (N("clear").hidden = N("send").hidden = t || s || i));
  let p = i && s && X.includes(o.bomb);
  ($t.forEach((g, u) => {
    let f = Number(g.dataset.option),
      d = s && f === o.bomb,
      m = X.includes(f);
    ((g.dataset.result = s ? (d ? "bomb" : "safe") : ""),
      g.toggleAttribute("data-picked", m),
      g.querySelector(".meadow-flower").toggleAttribute("data-open", t ? s && !d : m && !d),
      g.querySelector(".meadow-flower").toggleAttribute("data-boom", d),
      oe(
        g.querySelector(".meadow-detail"),
        s ? (d ? "Mina" : t || !m || p ? "" : `+${o.points_per_safe}`) : "",
      ),
      t || g.setAttribute("aria-pressed", String(m)),
      !t &&
        s &&
        g.setAttribute(
          "aria-label",
          `${g.querySelector(".meadow-name").textContent}${d ? ", mina" : ", risposta giusta"}${m ? ", scelta da te" : ""}`,
        ));
    let y = $n[u].querySelector(".meadow-flower");
    (y.toggleAttribute("data-open", s && !d), y.toggleAttribute("data-boom", d));
  }),
    s && cr.prepare(e.players, r, yn),
    t ||
      (s
        ? oe(
            N("status"),
            i
              ? p
                ? "Hai pestato la mina \xB7 0 punti"
                : X.length
                  ? `Prato salvo \xB7 +${r.points} punti${r.fastest ? ", bonus compreso" : ""}`
                  : "Nessun fiore piantato \xB7 0 punti"
              : "Risposta non inviata \xB7 0 punti",
          )
        : i
          ? oe(
              N("status"),
              X.length
                ? "Fiori piantati. In attesa degli altri."
                : "Inviato senza fiori. In attesa degli altri.",
            )
          : wn()));
}
function dr(e, t, n, o) {
  if (it.hidden) return;
  let { room: r, meadow: a, duration_ms: s, me: i, can_control: c } = e,
    l = a.bomb !== void 0,
    p = r.phase === "paused",
    g = l ? a.reveal_ms - t : 0,
    u = l && g >= rr,
    d = (p && !l ? Math.max(0, t - s) : o) > 0;
  (it.toggleAttribute("data-intro", d),
    it.toggleAttribute("data-ranking", u),
    (Fa.hidden = u),
    (sr.hidden = !u),
    (N("actions").hidden = c || u),
    u && cr.tick(g - rr, p),
    c &&
      (oe(document.querySelector('[data-command="pause"]'), u ? "Pausa classifica" : "Pausa"),
      oe(
        document.querySelector('[data-command="resume"]'),
        u ? "Riprendi classifica" : "Riprendi",
      )),
    oe(
      N("phase"),
      p
        ? u
          ? "Classifica in pausa"
          : "In pausa"
        : l
          ? `${u ? "Classifica" : "Il prato sboccia"} \xB7 ${r.round === a.total ? (r.manche < r.manche_total ? "prossima manche" : "al podio") : "prossimo round"}`
          : d
            ? "Presentazione"
            : i?.done
              ? "Risposta inviata"
              : "",
    ));
  let m = `${e.received}/${a.participants} risposte inviate`;
  (oe(N("count"), m), oe(N("sent"), l ? "Risultati" : m), (Te = n && !!i && !c));
  let y = Math.ceil(Math.min(t, s) / 1e3),
    b = String(y).padStart(2, "0");
  if (
    (N("seconds").textContent !== b && N("seconds").replaceChildren(U("span", "", b)),
    it.toggleAttribute("data-urgent", !d && !l && y <= 5 && r.phase === "question"),
    (N("progress").firstElementChild.style.transform =
      `scaleX(${Math.min(1, t / (l ? a.reveal_ms : s))})`),
    N("scene").setAttribute(
      "aria-label",
      `Prato del round ${r.round} di ${a.total}: ${l ? "cinque fiori sbocciati e una mina" : `sei boccioli chiusi, ${m}`}`,
    ),
    !c)
  ) {
    for (let x of $t) x.disabled = !Te;
    ((N("clear").disabled = !Te || !X.length), (N("send").disabled = !Te));
  }
}
