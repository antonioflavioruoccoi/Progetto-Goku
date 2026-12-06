var qe = (e) => document.getElementById(e),
  ja = (e) =>
    e.manche_total > 10
      ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
      : e.manche_total > 9
        ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
        : e.manche_total > 8
          ? [1, 2, 3, 4, 5, 6, 7, 8, 9]
          : e.manche_total > 7
            ? [1, 2, 3, 4, 5, 6, 7, 8]
            : e.manche_total > 6
              ? [1, 2, 3, 4, 5, 6, 7]
              : e.manche_total > 5
                ? [1, 2, 3, 4, 5, 6]
                : e.manche_total > 4
                  ? [1, 2, 3, 4, 5]
                  : e.manche_total > 3
                    ? [1, 2, 3, 4]
                    : [1, 2, 3];
var fr = null,
  se = (e, t, n = "") => {
    let o = document.createElement(e);
    return (t && (o.className = t), n && (o.textContent = n), o);
  };
function Ha(e) {
  let t = [];
  for (let n of e) {
    if (n.rank > 3) break;
    let o = t.at(-1);
    o?.rank === n.rank ? o.players.push(n) : t.push({ rank: n.rank, score: n.score, players: [n] });
  }
  return t;
}
function Ka(e, t = [1, 2, 3]) {
  return e.length > 0 &&
    e.every(
      (o) => o.manche_scores && t.reduce((r, a) => r + (o.manche_scores[a] || 0), 0) === o.score,
    )
    ? e.map((o) => t.map((r) => o.manche_scores[r] || 0))
    : null;
}
function Ga(e) {
  let t = qe("confetti"),
    n = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  ((t.hidden = n),
    !(n || fr === e) &&
      ((fr = e),
      t.replaceChildren(
        ...Array.from({ length: 70 }, (o, r) => {
          let a = se("span");
          return (
            a.style.setProperty("--x", `${Math.round(Math.random() * 100)}%`),
            a.style.setProperty("--d", `${(Math.random() * 1.6).toFixed(2)}s`),
            a.style.setProperty("--t", `${(2.6 + Math.random() * 1.8).toFixed(2)}s`),
            a.style.setProperty("--r", `${Math.round(Math.random() * 720 - 360)}deg`),
            a.style.setProperty("--s", (0.6 + Math.random() * 0.8).toFixed(2)),
            (a.dataset.tone = String(r % 3)),
            a
          );
        }),
      )));
}
function vn(e, t, n) {
  let o = qe("final-table-wrap");
  if (!e) {
    ((o.hidden = !0), (qe("confetti").hidden = !0), qe("podium").removeAttribute("data-culture"));
    return;
  }
  let { players: r, room: a } = e,
    s = qe("podium");
  s.dataset.culture = "";
  let i = Ha(r),
    c = [i[1], i[0], i[2]].filter(Boolean);
  (s.setAttribute(
    "aria-label",
    i
      .map(
        (g) =>
          `${g.rank}\xB0 posto: ${g.players.map((u) => u.nickname).join(", ")}, ${g.score} punti`,
      )
      .join(". "),
  ),
    s.replaceChildren(
      ...c.map((g) => {
        let u = se("div", "podium-step");
        ((u.dataset.place = String(i.indexOf(g) + 1)), (u.dataset.rank = String(g.rank)));
        let f = se("div", "podium-names");
        for (let y of g.players) {
          let b = se("strong", "podium-name", y.nickname);
          (y.user_id === n?.user_id && b.setAttribute("aria-current", "true"), f.append(b));
        }
        let d = g.players.length > 1 ? se("span", "podium-tie", "Pari merito") : null,
          m = se("div", "podium-block");
        return (
          m.append(se("span", "podium-rank", `${g.rank}\xB0`)),
          u.append(...[f, d, se("span", "podium-points", `${g.score} punti`), m].filter(Boolean)),
          u
        );
      }),
    ));
  let l = ja(a),
    p = null;
  if (
    ((qe("final-meadow-col").hidden = l.length < 4),
    (qe("final-vault-col").hidden = l.length < 5),
    (qe("final-identikit-col").hidden = l.length < 6),
    (qe("final-shades-col").hidden = l.length < 7),
    (qe("final-flashback-col").hidden = l.length < 8),
    (qe("final-punti-col").hidden = l.length < 9),
    (qe("final-cartolina-col").hidden = l.length < 10),
    (qe("final-music-col").hidden = l.length < 11),
    (o.hidden = !p),
    (qe("ranking").hidden = !!p),
    p)
  ) {
    let g = qe("final-table").tBodies[0],
      u = JSON.stringify(r.map((f) => [f.user_id, f.rank, f.score, f.manche_scores]));
    g.dataset.signature !== u &&
      ((g.dataset.signature = u),
      g.replaceChildren(
        ...r.map((f, d) => {
          let m = se("tr");
          (f.user_id === n?.user_id && m.setAttribute("aria-current", "true"),
            m.append(se("td", "final-rank", `${f.rank}\xB0`), se("th", "final-name", f.nickname)),
            (m.firstChild.nextSibling.scope = "row"));
          for (let y of p[d]) m.append(se("td", "final-points", String(y)));
          return (m.append(se("td", "final-total", String(f.score))), m);
        }),
      ));
  }
  Ga(a.id);
}
