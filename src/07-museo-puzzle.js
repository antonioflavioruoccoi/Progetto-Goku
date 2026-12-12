var E = (e) => document.getElementById(e),
  H = E("vault-stage"),
  Ke = E("vault-keypad"),
  ve = E("vault-assisted"),
  kn = E("vault-send"),
  _e = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 2, useGrouping: "always" }),
  ui = window.matchMedia("(prefers-reduced-motion: reduce), (update: slow)"),
  di = "http://www.w3.org/2000/svg",
  br = [
    "NUMERO SIGILLATO!",
    "IL TUO CERVELLO HA DECISO.",
    "SPERIAMO CHE TU ABBIA RAGIONE.",
    "LA MATEMATICA STA TREMANDO.",
    "RISPOSTA CONSEGNATA. ORMAI \xC8 FATTA.",
  ],
  fi = [
    ["PRECISIONE DISUMANA!", "MA HAI IL LIBRO DELLE RISPOSTE?!", "CENTRO PERFETTO!"],
    ["CI SEI ANDATO VICINISSIMO!", "IL TUO SESTO SENSO FUNZIONA!", "QUASI UN CECCHINO DEI NUMERI!"],
    ["NON MALE, PROFESSORE!", "UN\u2019OTTIMA INTUIZIONE!"],
    [
      "LA FANTASIA NON TI MANCA!",
      "UN VIAGGIO NELL\u2019IMPROBABILE!",
      "HAI INVENTATO UN\u2019ALTRA REALT\xC0!",
    ],
  ],
  Y,
  Ae,
  st,
  F = "",
  me,
  ce,
  be,
  ye,
  ee,
  Q,
  xn,
  ge,
  Mn = 0,
  Ge = !1,
  Cn,
  wt = "",
  An,
  En;
function q(e, t) {
  e.textContent !== t && (e.textContent = t);
}
function $e(e, t) {
  let n = "goku-vault-" + e;
  try {
    if (t === void 0) return JSON.parse(sessionStorage.getItem(n));
    t === null
      ? sessionStorage.removeItem(n)
      : sessionStorage.setItem(n, JSON.stringify({ key: ee, value: t }));
  } catch {}
}
function Sn() {
  let e = window.visualViewport;
  (H.toggleAttribute("data-compact", !!ye && (e?.height ?? window.innerHeight) < 310),
    ye && e && e.height < window.innerHeight - 40
      ? (document.body.style.setProperty("--vault-visible-height", `${e.height}px`),
        document.body.style.setProperty("--vault-visible-top", `${e.offsetTop}px`))
      : (document.body.style.removeProperty("--vault-visible-height"),
        document.body.style.removeProperty("--vault-visible-top")));
}
function ct() {
  return Ae?.state === "running";
}
async function kr() {
  if (ct()) (Je(), await Ae.suspend());
  else {
    let e = window.AudioContext || window.webkitAudioContext;
    if (!e) throw Error("Audio non disponibile su questo dispositivo.");
    ((Ae ??= window.bqAC ||= new e()), await Ae.resume());
  }
}
function Je() {
  (st?.disconnect(), (st = void 0));
}
function Pn(e) {
  if (!ct() || document.hidden || Y?.state.room.phase === "paused") return;
  let t = Number(E("volume").value) / 100;
  if (!t) return;
  let n = {
    tap: [415],
    seal: [165, 247, 330],
    verify: [130, 196],
    rain: [392, 587, 784, 494],
    solution: [
      262,
      392,
      523,
      { "terracotta-army": 196, piano: 784, lunar: 880, "film-saga": 698 }[Y.state.vault.effect] ??
        659,
    ],
    tally: [330, 415, 523],
  }[e];
  (Je(),
    (st = Ae.createGain()),
    (st.gain.value = t * 0.17),
    st.connect(Ae.destination),
    n.forEach((o, r) => {
      let a = Ae.currentTime + r * 0.055,
        s = Ae.createOscillator(),
        i = Ae.createGain();
      ((s.type = e === "seal" || e === "verify" ? "triangle" : "sine"),
        (s.frequency.value = o),
        i.gain.setValueAtTime(0.001, a),
        i.gain.exponentialRampToValueAtTime(0.22, a + 0.012),
        i.gain.exponentialRampToValueAtTime(0.001, a + 0.16),
        s.connect(i).connect(st),
        s.start(a),
        s.stop(a + 0.17));
    }));
}
function Bt(e, t, n) {
  !ui.matches && !document.hidden && e.animate?.(t, { duration: n, easing: "ease-out" });
}
function In(e) {
  return e.replace(/^0+(?=\d)/, "");
}
function Nn(e, t = !0) {
  let n = F;
  F = In(e);
  let o = E("vault-number");
  (ve.value !== F && (ve.value = F),
    q(o, F ? _e.format(Number(F)) : "\u2014"),
    E("vault-display").setAttribute("aria-label", F ? `Stima ${o.textContent}` : "Stima in cifre"),
    t &&
      n !== F &&
      Bt(
        o,
        [
          { opacity: 0.35, transform: F.length >= n.length ? "translateY(3px)" : "none" },
          { opacity: 1, transform: "none" },
        ],
        F.length >= n.length ? 90 : 80,
      ));
}
function $r(e, t) {
  if (!Ge || be || me || ye) return;
  let n = e === "clear" ? "" : e === "back" ? F.slice(0, -1) : In(F + e);
  (n.length <= 8 && (Nn(n), $e("draft", F)),
    t &&
      Bt(
        t,
        [
          { transform: "translateY(-2px)", filter: "brightness(1.35)" },
          { transform: "none", filter: "none" },
        ],
        100,
      ),
    ct() && (Pn("tap"), navigator.vibrate?.(8)),
    Y.update());
}
function xr(e, t) {
  ce?.choice !== e &&
    ((ce = { choice: e }),
    (me = void 0),
    $e("send", null),
    $e("draft", null),
    t && ((Mn = window.performance.now() + 320), Pn("seal")));
}
async function wr() {
  if (!Ge || be || ce || (!me && Number(F) < 1)) return;
  let e = Y,
    { room: t } = e.state,
    n = me ?? {
      room_id: t.id,
      manche: t.manche,
      round: t.round,
      answer: Number(F),
      request_id: crypto.randomUUID(),
    };
  ((me = n), $e("send", n), (be = !0), ve.blur(), e.update());
  try {
    let o = await e.submit(n);
    Y && e.key === ee && xr(o.choice, !0);
  } catch {
  } finally {
    Y && e.key === ee && ((be = !1), Y.update(), e.refresh());
  }
}
function Tn(e) {
  ye = e;
  let t = E("vault-assist"),
    n = e ? "Tastierino" : "Inserimento assistito";
  (t.setAttribute("aria-pressed", String(e)), (t.title = n), q(E("vault-assist-name"), n), Sn());
}
function pi() {
  An = new window.AbortController();
  let e = { signal: An.signal };
  if (!Ke.children.length)
    for (let t of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "back"]) {
      let n = document.createElement("button");
      ((n.type = "button"),
        (n.dataset.key = t),
        (n.textContent = t === "clear" ? "Cancella" : t === "back" ? "\u232B" : t),
        (t === "clear" || t === "back") &&
          n.setAttribute("aria-label", t === "clear" ? "Cancella tutto" : "Backspace"),
        Ke.append(n));
    }
  (Ke.addEventListener(
    "click",
    (t) => {
      let n = t.target.closest("button[data-key]");
      n && $r(n.dataset.key, n);
    },
    e,
  ),
    E("vault-assist").addEventListener(
      "click",
      () => {
        (Tn(!ye), Y.update(), (ye ? ve : E("vault-display")).focus({ preventScroll: !0 }));
      },
      e,
    ),
    ve.addEventListener(
      "input",
      () => {
        if (be || me) return;
        let t = ve.value.trim();
        ((wt = ""),
          /^\d*$/.test(t)
            ? (Nn(In(t).slice(0, 8), !1), $e("draft", F))
            : ((ve.value = F), (wt = "Usa soltanto cifre da 0 a 9.")),
          Y.update());
      },
      e,
    ),
    kn.addEventListener("click", wr, e),
    H.addEventListener(
      "keydown",
      (t) => {
        t.altKey ||
          t.ctrlKey ||
          t.metaKey ||
          t.isComposing ||
          !Ge ||
          (t.key === "Enter" && [ve, E("vault-display")].includes(t.target)
            ? (t.preventDefault(), wr())
            : /^\d$|^Backspace$|^Delete$/.test(t.key) &&
              t.target.closest("#vault-entry") &&
              t.target !== ve &&
              (t.preventDefault(),
              $r(t.key === "Delete" ? "clear" : t.key === "Backspace" ? "back" : t.key)));
      },
      e,
    ),
    window.visualViewport?.addEventListener("resize", Sn, e),
    window.visualViewport?.addEventListener("scroll", Sn, e),
    document.addEventListener(
      "visibilitychange",
      () => {
        (H.toggleAttribute("data-away", document.hidden), document.hidden && Je());
      },
      e,
    ),
    window.ResizeObserver &&
      ((En = new window.ResizeObserver(() => {
        Y && !E("vault-scale").hidden && Er(Y.state, Q);
      })),
      En.observe(E("vault-scale"))));
}
function qn() {
  Y &&
    (An?.abort(),
    En?.disconnect(),
    Je(),
    Tn(!1),
    $e("draft", null),
    $e("send", null),
    H.removeAttribute("data-beat"),
    E("vault-art").replaceChildren(),
    (Y = ee = ge = null));
}
function Cr(e, t, n) {
  Y || pi();
  let o = `${e.room.id}/${e.room.manche}/${e.room.round}`;
  if (
    ((Y = { state: e, host: t, key: o, ...n }),
    (H.dataset.role = t ? "host" : "player"),
    (H.dataset.effect = e.vault.effect),
    o !== ee)
  ) {
    ee = o;
    let c = $e("draft"),
      l = $e("send");
    ((F = c?.key === ee ? c.value : ""),
      (me = l?.key === ee ? l.value : void 0),
      F || $e("draft", null),
      me || $e("send", null),
      (ce = void 0),
      (be = !1),
      (wt = ""),
      (Mn = 0),
      (Q = xn = Cn = ge = null),
      Tn(!1),
      H.removeAttribute("data-beat"),
      H.removeAttribute("data-sealing"),
      E("vault-art").replaceChildren(),
      Nn(F, !1));
  }
  (t &&
    !E("vault-art").firstChild &&
    (E("vault-art").innerHTML = yr(e.vault.effect, e.room.round === 1)),
    e.me?.done && xr(e.me.choice, be));
  let { vault: r, room: a } = e;
  (q(E("vault-round"), `Domanda ${a.round}/6`),
    q(E("vault-category"), `${r.category} \xB7 ${r.difficulty}`),
    q(E("vault-question"), t ? r.prompt : r.mobile),
    q(E("vault-unit"), `Unit\xE0 \xB7 ${r.unit}`),
    q(E("vault-display-unit"), r.unit),
    q(E("vault-opening-rule"), `6 stime. Fino a ${r.max_points ?? 200} punti a domanda.`));
  let s = `${e.received} ${e.received === 1 ? "risposta inviata" : "risposte inviate"}`,
    i = E("vault-presence");
  (t &&
    i.textContent &&
    i.textContent !== s &&
    Number.parseInt(i.textContent) < e.received &&
    a.phase === "question" &&
    Bt(E("vault-clock"), [{ boxShadow: "0 0 24px #43d6c0" }, { boxShadow: "none" }], 400),
    q(i, t ? s : ""));
}
function Ar(e, t) {
  if (!Y) return;
  let { state: n, host: o } = Y,
    { room: r, vault: a, vault_result: s, me: i, duration_ms: c } = n,
    l = r.phase === "paused",
    p = l && r.paused_from === "question" ? Math.max(0, e - c) : t,
    g = s ? Math.max(0, c - e) : 0,
    u = o && !!a.intro_ms && p > a.preview_ms,
    f = s
      ? g >= 7500
        ? "summary"
        : g >= 5e3
          ? "podium"
          : g >= 3e3
            ? "solution"
            : g >= 1e3
              ? "rain"
              : "verify"
      : u
        ? "announcement"
        : p > 0
          ? "intro"
          : "play",
    d = ["solution", "podium", "summary"].includes(f),
    m = d && (!!s.early || f !== "solution"),
    y = Q,
    b = Math.max(0, Math.min(c, e));
  if (
    ((Ge = !!i && !o && !s && !l && !p && b > 0),
    H.toggleAttribute("data-paused", l),
    H.toggleAttribute("data-assisted", ye && !ce && !s),
    H.toggleAttribute("data-first", r.round === 1),
    H.toggleAttribute("data-ranked", m),
    H.toggleAttribute("data-early", !!s?.early),
    l && Je(),
    f !== Q)
  ) {
    let S = { verify: 0, rain: 1e3, solution: 3e3, podium: 5e3, summary: 7500 }[f],
      L = u ? a.intro_ms : (a.preview_ms ?? 800),
      O = s ? g - S : p ? Math.max(0, L - p) : 0;
    if (
      (H.style.setProperty("--vault-delay", `-${Math.round(O)}ms`),
      (H.dataset.beat = Q = f),
      o && y && s && O < 350)
    ) {
      let I = { verify: "verify", rain: "rain", solution: "solution", podium: "tally" }[Q];
      I && Pn(I);
    }
  }
  let x = s ? 0 : Math.ceil((p || b) / 1e3);
  (E("vault-clock").style.setProperty("--arc", String(s ? 100 : (1 - b / c) * 100)),
    H.toggleAttribute("data-urgent", !s && !p && x <= 5 && x > 0),
    x !== xn &&
      ((xn = x),
      q(E("vault-seconds"), String(x)),
      !p &&
        !s &&
        [20, 10, 5, 0].includes(x) &&
        q(E("vault-clock-live"), x ? `${x} secondi rimanenti.` : "Tempo scaduto."),
      !l &&
        H.hasAttribute("data-urgent") &&
        y === Q &&
        Bt(E("vault-clock"), [{ scale: "1.09" }, { scale: "1" }], 260)),
    (E("vault-opening").hidden = !u),
    (E("vault-clock").hidden = u || (!o && !!s)),
    (E("vault-band").hidden = u),
    (E("vault-entry").hidden = o || !i || !!ce || !!s),
    (E("vault-hold").hidden = o || !i || d || !(ce || s)),
    (E("vault-art").hidden = !o || u || (!!s && Q !== "verify")),
    (E("vault-answer").hidden = !d),
    (E("vault-scale").hidden = !o || !s || Q === "verify"),
    (E("vault-ranking").hidden = !m));
  let v = !Ge || be || !!me;
  if (
    ((E("vault-assisted-label").hidden = !ye),
    (E("vault-number").hidden = ye),
    (Ke.hidden = ye),
    v !== Ke.hasAttribute("data-locked"))
  ) {
    Ke.toggleAttribute("data-locked", v);
    for (let S of Ke.children) S.disabled = v;
  }
  if (
    ((ve.readOnly = v),
    (E("vault-assist").disabled = v),
    (kn.disabled = !Ge || be || (!me && Number(F) < 1)),
    q(kn, be ? "Invio in corso\u2026" : me ? "Riprova invio" : "Conferma"),
    q(
      E("vault-status"),
      be
        ? "Invio in corso\u2026"
        : me && Ge
          ? "Conferma non ricevuta."
          : l
            ? "In pausa"
            : p
              ? "Preparati"
              : ye && wt
                ? wt
                : F.length === 8
                  ? "Limite di 8 cifre raggiunto."
                  : b
                    ? ""
                    : "Tempo scaduto.",
    ),
    !E("vault-hold").hidden)
  ) {
    let S = ce && window.performance.now() < Mn;
    (H.toggleAttribute("data-sealing", !!S),
      q(E("vault-hold-value"), ce ? `${_e.format(ce.choice)} ${a.unit}` : ""),
      q(
        E("vault-hold-status"),
        S ? "RISPOSTA SIGILLATA" : ce ? "RISPOSTA BLOCCATA" : "Tempo scaduto \xB7 nessuna risposta",
      ),
      q(E("vault-hold-joke"), ce ? br[(r.round - 1) % br.length] : ""));
  }
  let A = s?.distribution,
    C = A?.reduce((S, [, L]) => S + L, 0) >= 5 && A.at(-1)[0] / A[0][0] >= 10,
    k = A?.some(([S]) => S === s.solution),
    M =
      o &&
      r.round % 2 === 0 &&
      (Q === "rain" && C
        ? "LE STIME SONO OVUNQUE!"
        : Q === "podium" && !C && k
          ? "ABBIAMO UN CAMPIONE DI PRECISIONE!"
          : "");
  (q(
    E("vault-phase"),
    l
      ? "In pausa"
      : M ||
          {
            announcement: "Preparati",
            intro: "Preparati",
            play: b ? (ce ? "In attesa della sala" : "") : "Tempo scaduto",
            verify: "Verifichiamo\u2026",
            rain: o ? "Pioggia delle stime" : "Rivelazione in arrivo",
            solution: "Soluzione",
            podium: "Podio della domanda",
            summary: "Classifica generale",
          }[Q],
  ),
    s && d && mi(s, i, a, o, r.round, g),
    m && hi(n, o, Q),
    o && s && Q !== "verify" && y !== Q && Er(n, Q));
}
function mi(e, t, n, o, r, a) {
  let s = !o && t?.choice === e.solution;
  H.toggleAttribute("data-exact", s);
  let i = t?.points / (e.max_points ?? 100),
    c = t?.done && fi[s ? 0 : i >= 0.9 ? 1 : i >= 0.4 ? 2 : 3];
  q(E("vault-popup"), o ? e.popup : c ? c[(r - 1) % c.length] : "");
  let l = E("vault-solution"),
    p = _e.format(e.solution);
  (l.dataset.key !== ee &&
    ((l.dataset.key = ee),
    l.setAttribute("aria-label", p),
    l.replaceChildren(
      ...Array.from(p, (m, y) => {
        let b = document.createElement("span");
        return (
          (b.className = /^\d$/.test(m) ? "vault-digit" : "vault-separator"),
          b.setAttribute("aria-hidden", "true"),
          (b.textContent = m),
          !e.early &&
            b.className === "vault-digit" &&
            Q === "solution" &&
            a < 3650 &&
            ((b.dataset.reel = Array.from({ length: 4 }, (x, v) => (Number(m) + 6 + v) % 10).join(`
`)),
            b.style.setProperty("--i", String(y))),
          b
        );
      }),
    )),
    q(E("vault-solution-unit"), n.unit),
    q(E("vault-explanation"), e.explanation));
  let g = E("vault-source");
  ((g.hidden = !e.source), e.source && g.getAttribute("href") !== e.source && (g.href = e.source));
  let u = E("vault-personal"),
    f = o
      ? []
      : t?.done
        ? [
            [s ? "Stima esatta" : "La tua stima", `${_e.format(t.choice)} ${n.unit}`],
            ["Punti", `+${t.points}`],
          ]
        : [
            ["La tua stima", "Nessuna risposta"],
            ["Punti", "0"],
          ],
    d = JSON.stringify(f);
  u.dataset.signature !== d &&
    ((u.dataset.signature = d),
    u.replaceChildren(
      ...f.map(([m, y]) => {
        let b = document.createElement("span"),
          x = document.createElement("small"),
          v = document.createElement("strong");
        return ((x.textContent = m), (v.textContent = y), b.append(x, v), b);
      }),
    ));
}
function vr(e, t) {
  let n = document.createElement("li"),
    o = document.createElement("span"),
    r = document.createElement("strong");
  return ((o.textContent = e), (r.textContent = t), n.append(o, r), n);
}
function _n(e) {
  let t = new Map();
  for (let n of e) {
    if (n.rank > 3) break;
    (t.has(n.rank) || t.set(n.rank, []), t.get(n.rank).push(n));
  }
  return t;
}
function hi(e, t, n) {
  let { players: o, me: r, vault_result: a } = e,
    s = E("vault-podium"),
    i = E("vault-leaders");
  ((s.hidden = !t || n === "summary" || !a.podium.length), (i.hidden = !t));
  let c = o.find((l) => l.user_id === r?.user_id)?.rank;
  (q(
    E("vault-total"),
    t
      ? ""
      : [
          r?.rank ? `${r.rank}\xB0 nella domanda` : "",
          c ? `${c}\xB0 in classifica \xB7 ${r.score} punti totali` : "",
        ]
          .filter(Boolean)
          .join(" \xB7 "),
  ),
    !(!t || Cn === ee) &&
      ((Cn = ee),
      s.replaceChildren(
        ...a.podium.map(({ rank: l, players: p, points: g }) => {
          let u = new Map();
          for (let { choice: y } of p) u.set(y, (u.get(y) || 0) + 1);
          let f = p.map((y) => `${y.nickname} (${_e.format(y.choice)})`).join(" \xB7 "),
            d =
              p.length > 1 && f.length > 46
                ? `${l}\xB0 ex aequo \xB7 ${p.length} giocatori \xB7 ${[...u].map(([y, b]) => `${_e.format(y)} \xD7${b}`).join(" / ")}`
                : `${l}\xB0 \xB7 ${f}`,
            m = vr(d, `+${g} pt`);
          return ((m.dataset.rank = l), m);
        }),
      ),
      i.replaceChildren(
        ...[..._n(o)].map(([l, p]) =>
          vr(
            `${l}\xB0 \xB7 ${p.length === 1 ? p[0].nickname : `Ex aequo \xB7 ${p.length} giocatori`}`,
            `${p[0].score} pt`,
          ),
        ),
      )));
}
