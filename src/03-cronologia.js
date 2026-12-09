var z = (e) => document.getElementById("chronology-" + e),
  Ce = z("stage"),
  _t = z("board"),
  chronologyList = z("items"),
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
  chronologyCards = [],
  chronologyOrder = [],
  canSortChronology = !1;
function setChronologyPosition(e, t) {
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
var chronologyDrags = [],
  chronologyNote = "",
  chronologySnapTimer,
  reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  chronologyName = (card) => card.querySelector(".chronology-name").textContent,
  domCards = () => [...chronologyList.querySelectorAll(".chronology-card")];
function renderChronologyOrder() {
  for (let card of chronologyCards) {
    let position = chronologyOrder.indexOf(Number(card.dataset.item)) + 1;
    (card.setAttribute("aria-label", `${chronologyName(card)}, posizione ${position}`),
      setChronologyPosition(card, position));
  }
  (he(z("status"), chronologyNote || "Quando sei pronto, premi Invia"),
    (z("send").disabled = !canSortChronology || chronologyOrder.length !== 4));
}
// Sposta `card` all'indice `target`: riordina il DOM e fa scivolare le capsule (FLIP con GSAP).
function moveChronologyCard(card, target) {
  let before = domCards(),
    tops = new Map(before.map((c) => [c, c.getBoundingClientRect().top])),
    after = before.filter((c) => c !== card);
  (after.splice(target, 0, card), chronologyList.append(...after));
  if (window.gsap) {
    (gsap.killTweensOf(after), gsap.set(after, { y: 0 }));
    for (let c of after) {
      let dy = tops.get(c) - c.getBoundingClientRect().top,
        dragged = c === card;
      reducedMotion() || !dy
        ? gsap.set(c, { clearProps: "transform" })
        : gsap.fromTo(
            c,
            { y: dy },
            {
              y: 0,
              duration: dragged ? 0.4 : 0.22,
              ease: dragged ? "back.out(1.6)" : "power2.out",
              clearProps: "transform",
            },
          );
    }
  }
  (clearTimeout(chronologySnapTimer),
    chronologyCards.forEach((c) => c.classList.toggle("chrono-snap", c === card)),
    (chronologySnapTimer = setTimeout(() => card.classList.remove("chrono-snap"), 400)),
    navigator.vibrate?.(10),
    (chronologyOrder = after.map((c) => Number(c.dataset.item))),
    (chronologyNote = `${chronologyName(card)}: posizione ${target + 1}`),
    renderChronologyOrder());
}
function makeChronologyDraggable(card) {
  let order, centers, from, target;
  return Draggable.create(card, {
    type: "y",
    bounds: chronologyList,
    edgeResistance: 0.75,
    dragClickables: true,
    allowNativeTouchScrolling: false,
    onDragStart() {
      ((order = domCards()), gsap.killTweensOf(order));
      gsap.set(
        order.filter((c) => c !== card),
        { y: 0 },
      );
      centers = order.map((c) => {
        let box = c.getBoundingClientRect();
        return box.top + box.height / 2 - (c === card ? this.y : 0);
      });
      ((from = target = order.indexOf(card)),
        chronologyList.setAttribute("data-sorting", ""),
        card.setAttribute("data-dragging", ""));
    },
    onDrag() {
      let y = centers[from] + this.y,
        next = centers.reduce(
          (best, c, i) => (Math.abs(c - y) < Math.abs(centers[best] - y) ? i : best),
          0,
        );
      if (next === target) return;
      target = next;
      order.forEach((c, i) => {
        if (c === card) return;
        let shift = from < i && i <= target ? -1 : target <= i && i < from ? 1 : 0;
        gsap.to(c, {
          y: shift && centers[i + shift] - centers[i],
          duration: 0.2,
          ease: "power2.out",
          overwrite: true,
        });
      });
    },
    onDragEnd() {
      (chronologyList.removeAttribute("data-sorting"),
        card.removeAttribute("data-dragging"),
        moveChronologyCard(card, target));
    },
  })[0];
}
chronologyList.addEventListener("keydown", (event) => {
  let card = event.target.closest(".chronology-card"),
    step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
  if (!canSortChronology || !card || !step || Ce.dataset.phase !== "question") return;
  event.preventDefault();
  let target = domCards().indexOf(card) + step;
  target >= 0 &&
    target < chronologyCards.length &&
    (moveChronologyCard(card, target), card.focus());
});
var tr = () => [...chronologyOrder];
// "Ci scommetto!": raddoppia i punti del round, una volta sola in tutta la manche (il server lo verifica)
var chronologyBet = !1,
  chronologyBetBtn,
  chronologyBetsEl;
function renderChronologyBet(e, t, o, r, s, c) {
  let used = !!r && o.bets_used.includes(r.user_id);
  if (!t && !chronologyBetBtn) {
    chronologyBetBtn = U("button", "chronology-bet", "Ci scommetto! x2");
    chronologyBetBtn.type = "button";
    chronologyBetBtn.addEventListener("click", () => {
      chronologyBet = !chronologyBet;
      navigator.vibrate?.(chronologyBet ? [15, 40, 15] : 10);
    });
    z("send").before(chronologyBetBtn);
  }
  if (chronologyBetBtn) {
    chronologyBetBtn.setAttribute("aria-pressed", String(chronologyBet));
    chronologyBetBtn.hidden = s || c || used || !r;
  }
  if (!t) return;
  if (!chronologyBetsEl) z("instruction").after((chronologyBetsEl = U("p", "chronology-bets")));
  let names = e.players.filter((p) => o.bets.includes(p.user_id)).map((p) => p.nickname),
    key = names.join("|") + s;
  if (chronologyBetsEl.dataset.key === key) return;
  chronologyBetsEl.dataset.key = key;
  chronologyBetsEl.replaceChildren(...names.map((n) => U("span", "chronology-chip", s ? `${n} x2` : n)));
}
function nr(e, t) {
  let { room: n, chronology: o, me: r } = e,
    a = `${n.id}/${n.round}/${t}`,
    s = !!o.correct,
    i = a !== qt,
    c = !!r?.done;
  if (i) {
    (qt && za(), (qt = a), (chronologyNote = ""), (chronologyBet = !1));
    let l = o.category.split(" ").map((p, g, u) => {
      let f = U("span", "", p + (g < u.length - 1 ? " " : ""));
      return (f.style.setProperty("--i", g), f);
    });
    (z("category").replaceChildren(...l),
      (chronologyCards = o.items.map(({ id: p, name: g }) => {
        let u = U(t ? "div" : "button", "chronology-card");
        (t || (u.type = "button"), (u.dataset.item = p));
        let f = U("span", "chronology-text");
        return (
          f.append(U("span", "chronology-name", t ? g : Da(g)), U("span", "chronology-year")),
          u.append(U("span", "chronology-position"), f, U("span", "chronology-detail")),
          u
        );
      })),
      (chronologyOrder = c ? r.choice : o.items.map((p) => p.id)),
      chronologyList.replaceChildren(
        ...chronologyOrder.map((p) => chronologyCards.find((u) => Number(u.dataset.item) === p)),
      ),
      chronologyDrags.forEach((d) => d.kill()),
      (chronologyDrags =
        !t && window.Draggable ? chronologyCards.map(makeChronologyDraggable) : []),
      t ||
        (chronologyCards.forEach((u) => u.setAttribute("aria-keyshortcuts", "ArrowUp ArrowDown")),
        renderChronologyOrder()));
  }
  if (
    (c && (chronologyOrder = r.choice),
    (Ce.dataset.phase = s ? "reveal" : c ? "waiting" : "question"),
    Ce.toggleAttribute("data-paused", n.phase === "paused"),
    he(
      z("instruction"),
      t ? "Dal pi\xF9 antico al pi\xF9 recente" : "Trascina: in alto il pi\xF9 antico",
    ),
    (z("instruction").hidden = s),
    (z("send").hidden = t || s || c),
    s && er.prepare(e.players, r, qt),
    s && (i || Wo !== "reveal"))
  ) {
    (chronologyDrags.forEach((d) => d.disable()),
      window.gsap && gsap.set(chronologyCards, { clearProps: "transform" }),
      chronologyList.removeAttribute("data-sorting"),
      chronologyCards.forEach((u) => u.removeAttribute("data-dragging")));
    let l = new Map(o.items.map((u) => [u.id, u])),
      p = o.correct,
      bet = !!r && o.bets.includes(r.user_id);
    for (let u of chronologyCards) {
      let f = Number(u.dataset.item),
        d = chronologyOrder.indexOf(f),
        m = p.indexOf(f),
        y = c && d === m;
      (u.style.setProperty("--reveal", m),
        setChronologyPosition(u, m + 1),
        he(
          u.querySelector(".chronology-year"),
          String(l.get(f).year) + (!t && c && !y ? ` \xB7 tu: ${d + 1}\xB0` : ""),
        ),
        he(
          u.querySelector(".chronology-detail"),
          t || !c ? "" : y ? `+${o.points_per_match * (bet ? 2 : 1)}` : "0",
        ),
        !t && c && (u.dataset.result = y ? "correct" : "wrong"),
        t ||
          u.setAttribute(
            "aria-label",
            `${m + 1}. ${u.querySelector(".chronology-name").textContent}, ${l.get(f).year}` +
              (c ? (y ? ", posizione giusta" : `, tu: ${d + 1}\xB0`) : ""),
          ));
    }
    let g = p.map((u) => chronologyCards.find((f) => Number(f.dataset.item) === u));
    if (chronologyList.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let u = new Map(g.map((f) => [f, f.getBoundingClientRect()]));
      chronologyList.replaceChildren(...g);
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
    } else chronologyList.replaceChildren(...g);
  }
  renderChronologyBet(e, t, o, r, s, c);
  (t ||
    (s
      ? he(
          z("status"),
          c
            ? `${r.points / o.points_per_match / (o.bets.includes(r.user_id) ? 2 : 1)}/4 posizioni giuste \xB7 +${r.points} punti${o.bets.includes(r.user_id) ? " (x2)" : ""}`
            : "Risposta non inviata \xB7 0 punti",
        )
      : c
        ? he(z("status"), "In attesa delle altre risposte")
        : renderChronologyOrder()),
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
    m = Math.max(0, chronologyCards.length - Math.ceil(d / a.card_interval_ms)),
    k,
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
    (canSortChronology = n && !!e.me && !e.can_control));
  let b = Math.ceil(Math.min(t, s) / 1e3),
    x = String(b).padStart(2, "0");
  if (
    (Jo.textContent !== x && Jo.replaceChildren(U("span", "", x)),
    Ce.toggleAttribute("data-urgent", !y && !l && b <= 5 && r.phase === "question"),
    (z("progress").firstElementChild.style.transform =
      `scaleX(${u ? 0 : Math.min(1, t / (g ? a.ranking_ms : s))})`),
    chronologyCards.forEach((v, A) => v.toggleAttribute("data-present", A < m)),
    // soluzione: una carta ogni reveal_step_ms, dalla più vecchia, sul tempo del server
    (k = !l || !a.reveal_at || g ? 9 : Math.floor((Date.now() + Dt - a.reveal_at) / a.reveal_step_ms) + 1),
    chronologyCards.forEach((v) => v.toggleAttribute("data-shown", Number(v.style.getPropertyValue("--reveal")) < k)),
    !e.can_control)
  ) {
    for (let v of chronologyCards) v.disabled = !canSortChronology;
    for (let d of chronologyDrags)
      d.enabled() !== canSortChronology && d.enabled(canSortChronology);
    z("send").disabled = !canSortChronology || chronologyOrder.length !== 4;
    if (chronologyBetBtn) chronologyBetBtn.disabled = !canSortChronology;
  }
}
