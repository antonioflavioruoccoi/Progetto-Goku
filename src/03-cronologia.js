var z = (e) => document.getElementById("chronology-" + e),
  Ce = z("stage"),
  _t = z("board"),
  je = z("items"),
  Jo = z("seconds"),
  Rt = z("leaderboard"),
  Ua = Rt.querySelector("ol"),
  Qo = 800,
  Yo = 1200,
  Zo = 650,
  Da = (e) => e.split(" - ", 1)[0],
  he = (e, t) => {
    e.textContent !== t && (e.textContent = t);
  },
  U = (e, t, n = "") => {
    let o = document.createElement(e);
    return ((o.className = t), (o.textContent = n), o);
  },
  qt,
  Wo,
  Ie = [],
  J = [],
  Ne = !1;
function Xo(e, t) {
  let n = e.querySelector(".chronology-position"),
    o = t ? String(t) : "";
  n.textContent !== o && n.replaceChildren(...(o ? [U("span", "", o)] : []));
}
function za() {
  if (!_t.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let e = (Rt.hidden ? _t : Rt).cloneNode(!0);
  for (let t of [e, ...e.querySelectorAll("[id]")]) t.removeAttribute("id");
  (e.classList.add("chronology-outgoing"),
    (e.inert = !0),
    e.setAttribute("aria-hidden", "true"),
    _t.before(e),
    e
      .animate([{ opacity: 0.7 }, { opacity: 0, transform: "translateY(-14px)" }], {
        duration: 220,
        easing: "ease-out",
      })
      .finished.then(
        () => e.remove(),
        () => e.remove(),
      ));
}
function hn(e, t) {
  let n,
    o = [],
    r = [],
    a = !1;
  function s(c, l, p) {
    let g = JSON.stringify([p, c.map((f) => [f.user_id, f.nickname, f.score, f.round_points])]);
    if (g === n) return;
    ((n = g),
      (r = []),
      (a = !1),
      (o = c.map((f) => {
        let d = U("li", "chronology-ranking-row"),
          m = U("span", "chronology-ranking-position"),
          y = f.round_points ?? 0,
          b = U("span", "chronology-ranking-delta", y ? `+${y}` : ""),
          x = U("strong", "chronology-ranking-points");
        return (
          f.user_id === l?.user_id && d.setAttribute("aria-current", "true"),
          d.append(m, U("span", "chronology-ranking-name", f.nickname), b, x),
          { player: f, node: d, position: m, delta: b, points: x, gain: y, start: f.score - y }
        );
      })));
    let u = [...o].sort(
      (f, d) => d.start - f.start || f.player.nickname.localeCompare(d.player.nickname),
    );
    (u.forEach((f, d) => {
      ((f.rankBefore = d && f.start === u[d - 1].start ? u[d - 1].rankBefore : d + 1),
        (f.position.textContent = String(f.rankBefore)));
    }),
      e.replaceChildren(...u.map((f) => f.node)),
      (t.hidden = o.length > 0));
  }
  function i(c, l) {
    let p = Qo + Yo,
      g = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      u = a ? 1 : g ? +(c >= p) : Math.max(0, Math.min(1, (c - Qo) / Yo));
    for (let { start: f, gain: d, delta: m, points: y } of o)
      (he(y, `${f + Math.round(d * u)} pt`), (m.hidden = !d || u === 0));
    if (u === 1 && !a) {
      a = !0;
      let f = !g && !!e.animate && c < p + Zo,
        d = f ? o.map((y) => y.node.getBoundingClientRect().top) : [],
        m = e.scrollTop;
      (e.replaceChildren(...o.map((y) => y.node)),
        (e.scrollTop = m),
        o.forEach(({ node: y, position: b, player: x }, v) => {
          if ((he(b, String(x.rank)), !f)) return;
          let A = d[v] - y.getBoundingClientRect().top;
          if (!A) return;
          let C = y.animate([{ transform: `translateY(${A}px)` }, { transform: "none" }], {
            duration: Zo,
            easing: "cubic-bezier(.2, .72, .3, 1)",
          });
          ((C.currentTime = c - p), r.push(C));
        }));
    }
    for (let f of r)
      (l && f.playState === "running" && f.pause(), !l && f.playState === "paused" && f.play());
  }
  return { prepare: s, tick: i };
}
var er = hn(Ua, z("ranking-empty"));
function gn() {
  for (let e of Ie) {
    let t = J.indexOf(Number(e.dataset.item)) + 1;
    (e.setAttribute("aria-pressed", String(t > 0)),
      e.setAttribute(
        "aria-label",
        `${e.querySelector(".chronology-name").textContent}${t ? `, posizione ${t}` : ""}`,
      ),
      Xo(e, t));
  }
  (he(
    z("status"),
    J.length === 4
      ? "Ordine completo \xB7 premi Invia"
      : `Tocca il ${J.length + 1}\xB0 evento in ordine di tempo \xB7 ${J.length}/4`,
  ),
    (z("reset").disabled = !Ne || !J.length),
    (z("send").disabled = !Ne || J.length !== 4));
}
je.addEventListener("click", (e) => {
  let t = e.target.closest("button[data-item]");
  if (!Ne || !t) return;
  let n = Number(t.dataset.item);
  ((J = J.includes(n) ? J.filter((o) => o !== n) : [...J, n]), gn());
});
z("reset").addEventListener("click", () => {
  Ne &&
    ((J = []),
    gn(),
    je.animate &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      je.animate(
        [
          { opacity: 0.65, transform: "translateY(3px)" },
          { opacity: 1, transform: "none" },
        ],
        170,
      ));
});
var tr = () => [...J];
function nr(e, t) {
  let { room: n, chronology: o, me: r } = e,
    a = `${n.id}/${n.round}/${t}`,
    s = !!o.correct,
    i = a !== qt,
    c = !!r?.done;
  if (i) {
    (qt && za(), (qt = a), (J = []));
    let l = o.category.split(" ").map((p, g, u) => {
      let f = U("span", "", p + (g < u.length - 1 ? " " : ""));
      return (f.style.setProperty("--i", g), f);
    });
    (z("category").replaceChildren(...l),
      (Ie = o.items.map(({ id: p, name: g }) => {
        let u = U(t ? "div" : "button", "chronology-card");
        (t || (u.type = "button"), (u.dataset.item = p));
        let f = U("span", "chronology-text");
        return (
          f.append(U("span", "chronology-name", t ? g : Da(g)), U("span", "chronology-year")),
          u.append(U("span", "chronology-position"), f, U("span", "chronology-detail")),
          u
        );
      })),
      je.replaceChildren(...Ie));
  }
  if (
    (c && (J = r.choice),
    (Ce.dataset.phase = s ? "reveal" : c ? "waiting" : "question"),
    Ce.toggleAttribute("data-paused", n.phase === "paused"),
    he(
      z("instruction"),
      t
        ? "Dal pi\xF9 antico al pi\xF9 recente"
        : "Tocca gli eventi dal pi\xF9 antico al pi\xF9 recente",
    ),
    (z("instruction").hidden = s),
    (z("reset").hidden = z("send").hidden = t || s || c),
    s && er.prepare(e.players, r, qt),
    s && (i || Wo !== "reveal"))
  ) {
    let l = new Map(o.items.map((u) => [u.id, u])),
      p = o.correct;
    for (let u of Ie) {
      let f = Number(u.dataset.item),
        d = J.indexOf(f),
        m = p.indexOf(f),
        y = c && d === m;
      (u.style.setProperty("--reveal", m),
        Xo(u, m + 1),
        he(
          u.querySelector(".chronology-year"),
          String(l.get(f).year) + (!t && c && !y ? ` \xB7 tu: ${d + 1}\xB0` : ""),
        ),
        he(
          u.querySelector(".chronology-detail"),
          t || !c ? "" : y ? `+${o.points_per_match}` : "0",
        ),
        !t && c && (u.dataset.result = y ? "correct" : "wrong"),
        t ||
          (u.setAttribute("aria-pressed", String(d >= 0)),
          u.setAttribute(
            "aria-label",
            `${m + 1}. ${u.querySelector(".chronology-name").textContent}, ${l.get(f).year}` +
              (c ? (y ? ", posizione giusta" : `, tu: ${d + 1}\xB0`) : ""),
          )));
    }
    let g = p.map((u) => Ie.find((f) => Number(f.dataset.item) === u));
    if (je.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let u = new Map(g.map((f) => [f, f.getBoundingClientRect()]));
      je.replaceChildren(...g);
      for (let f of g) {
        let d = u.get(f),
          m = f.getBoundingClientRect(),
          y = d.left - m.left,
          b = d.top - m.top;
        (y || b) &&
          f.animate([{ transform: `translate(${y}px, ${b}px)` }, { transform: "none" }], {
            duration: 520,
            easing: "cubic-bezier(.2, .72, .3, 1)",
          });
      }
    } else je.replaceChildren(...g);
  }
  (t ||
    (s
      ? he(
          z("status"),
          c
            ? `${r.points / o.points_per_match}/4 posizioni giuste \xB7 +${r.points} punti`
            : "Risposta non inviata \xB7 0 punti",
        )
      : c
        ? he(z("status"), "In attesa delle altre risposte")
        : gn()),
    (Wo = Ce.dataset.phase));
}
function or(e, t, n, o) {
  if (Ce.hidden) return;
  let { room: r, chronology: a, duration_ms: s, me: i, can_control: c } = e,
    l = !!a.correct,
    p = r.phase === "paused",
    g = l && a.view === "ranking",
    u = l && !g,
    f = g ? a.ranking_ms - t : 0,
    d = p && !l ? Math.max(0, t - s) : o,
    m = Math.max(0, Ie.length - Math.ceil(d / a.card_interval_ms)),
    y = d > 0;
  (Ce.toggleAttribute("data-intro", y),
    Ce.toggleAttribute("data-category-only", m <= 0),
    Ce.toggleAttribute("data-ranking", g),
    Ce.toggleAttribute("data-solution", u),
    (_t.hidden = g),
    (Rt.hidden = !g),
    (z("actions").hidden = c || g),
    g && er.tick(f, p),
    c &&
      (he(document.querySelector('[data-command="pause"]'), g ? "Pausa classifica" : "Pausa"),
      he(
        document.querySelector('[data-command="resume"]'),
        g ? "Riprendi classifica" : "Riprendi",
      )),
    he(
      z("phase"),
      p
        ? g
          ? "Classifica in pausa"
          : "In pausa"
        : u
          ? c
            ? "Ordine corretto \xB7 premi Avanti per la classifica"
            : "In attesa del conduttore\u2026"
          : g
            ? `Classifica \xB7 ${r.round === a.total ? (r.manche < r.manche_total ? "poi la prossima manche" : "poi il podio") : "poi il prossimo round"}`
            : y
              ? "Presentazione"
              : i?.done
                ? "Risposta inviata"
                : "",
    ),
    (Ne = n && !!e.me && !e.can_control));
  let b = Math.ceil(Math.min(t, s) / 1e3),
    x = String(b).padStart(2, "0");
  if (
    (Jo.textContent !== x && Jo.replaceChildren(U("span", "", x)),
    Ce.toggleAttribute("data-urgent", !y && !l && b <= 5 && r.phase === "question"),
    (z("progress").firstElementChild.style.transform =
      `scaleX(${u ? 0 : Math.min(1, t / (g ? a.ranking_ms : s))})`),
    Ie.forEach((v, A) => v.toggleAttribute("data-present", A < m)),
    !e.can_control)
  ) {
    for (let v of Ie) v.disabled = !Ne;
    ((z("reset").disabled = !Ne || !J.length), (z("send").disabled = !Ne || J.length !== 4));
  }
}
