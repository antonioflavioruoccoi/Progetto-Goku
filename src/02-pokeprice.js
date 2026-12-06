var W = (e) => document.getElementById(e),
  Oa = new Intl.NumberFormat("it-IT", { signDisplay: "always" }),
  fn = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }),
  pn = "",
  mn = !1,
  bt;
function Vo(e) {
  return e.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function jo(e, t, n) {
  let o = e.querySelector("img");
  (n &&
    o.getAttribute("src") !== t.image &&
    ((o.src = t.image), (o.alt = `Carta ${t.name}, ${t.set} ${t.number}`)),
    (e.querySelector("h2").textContent = t.name),
    (e.querySelector("p").textContent = `${t.set} \xB7 ${t.number}`));
}
function Ho(e, t) {
  let { price: n, me: o, room: r } = e,
    a = W("price-stage"),
    s = W("price-reference"),
    i = W("price-candidate"),
    c = `${r.id}:${r.round}`,
    l = pn !== c,
    p = l && i.dataset.card === n.reference.id,
    g = s.querySelector("strong"),
    u = i.querySelector("strong");
  if (
    l &&
    (jo(s, n.reference, t),
    jo(i, n.candidate, t),
    (i.dataset.card = n.candidate.id),
    (g.textContent = fn.format(n.reference.cents / 100)),
    (u.textContent = "??? \u20AC"),
    (pn = c),
    (mn = !1),
    delete a.dataset.revealing,
    t && p && Vo(s))
  ) {
    let m = i.getBoundingClientRect().left - s.getBoundingClientRect().left;
    (s.animate([{ transform: `translateX(${m}px)` }, { transform: "translateX(0)" }], {
      duration: 420,
      easing: "cubic-bezier(.2,.7,.2,1)",
    }),
      i.animate(
        [
          { transform: "translateX(24%)", opacity: 0 },
          { transform: "translateX(0)", opacity: 1 },
        ],
        { duration: 380, delay: 90, fill: "backwards", easing: "ease-out" },
      ));
  }
  if (n.direction && !mn) {
    mn = !0;
    let m = n.candidate.cents / 100;
    if ((bt !== void 0 && window.cancelAnimationFrame(bt), Vo(u))) {
      a.dataset.revealing = "";
      let y,
        b = (x) => {
          if (pn !== c) return;
          y ??= x;
          let v = Math.min((x - y) / 650, 1);
          ((u.textContent = fn.format(m * (1 - (1 - v) ** 3))),
            v < 1
              ? (bt = window.requestAnimationFrame(b))
              : ((bt = void 0), delete a.dataset.revealing));
        };
      bt = window.requestAnimationFrame(b);
    } else u.textContent = fn.format(m);
  }
  let f = e.players.length,
    d = W("price-outcome");
  if (t) d.textContent = "";
  else if (n.direction) {
    let m = n.direction.toUpperCase(),
      y = o?.result ? `${Oa.format(o.points)} punti` : "Nessuna risposta \xB7 0 punti";
    d.textContent = `${m} \xB7 ${y}`;
  } else d.textContent = o?.choice ? `Registrata: ${o.choice.toUpperCase()}` : "";
  ((i.dataset.direction = n.direction || ""),
    (a.dataset.result = o?.result || ""),
    (W("price-combo").hidden = !o?.bonus),
    (W("price-received").textContent = t
      ? `${e.received}/${f} hanno risposto`
      : [`${o?.score ?? 0} punti`, o?.streak ? `serie di ${o.streak}` : ""]
          .filter(Boolean)
          .join(" \xB7 ")),
    (W("price-choices").hidden = t || !o || !!n.direction));
  for (let m of ["higher", "lower"])
    W("price-" + m).setAttribute("aria-pressed", String(o?.choice === m));
}
function Ko(e, t, n, o, r) {
  let { room: a, price: s } = e;
  ((W("price-intro").hidden = !n),
    (W("price-play").hidden = n),
    (W("price-prompt").textContent =
      a.phase === "paused"
        ? "In pausa"
        : n
          ? "Si parte tra poco"
          : e.can_control
            ? "Quale carta ti spenna di pi\xF9?"
            : "Pi\xF9 alto o pi\xF9 basso?"));
  let i = n ? Math.max(0, Math.ceil(o / 1e3)) : Math.ceil(t / 1e3);
  ((W("price-seconds").textContent = `${i}s`),
    W("price-timer").style.setProperty(
      "--time",
      `${n ? Math.min(1, o / 5e3) : t / e.duration_ms}turn`,
    ),
    (W("price-higher").disabled = W("price-lower").disabled = !r || !!s.direction));
}
function Go(e) {
  let t = W("price-background");
  if (e !== !t.hidden) {
    if (((t.hidden = !e), !e)) {
      t.hasAttribute("src") && t.pause();
      return;
    }
    ((t.poster = t.dataset.poster),
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
        ((t.src = t.dataset.video), (t.muted = !0), t.play().catch(() => {})));
  }
}
