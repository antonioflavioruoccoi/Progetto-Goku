var pr = Math.cos(Math.PI / 6),
  h = (e) => Math.round(e * 10) / 10,
  Ja = "#121a30";
function mr(e) {
  let t = parseInt(e.slice(1), 16);
  return [t >> 16, (t >> 8) & 255, t & 255];
}
function hr(e, t, n) {
  let o = mr(e),
    r = mr(t);
  return (
    "#" +
    o
      .map((a, s) =>
        Math.round(a + (r[s] - a) * n)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
var He = (e, t = 0.22) => hr(e, "#fff3dc", t),
  pe = (e, t = 0.32) => hr(e, "#0c1124", t);
function Qa(e) {
  let t = e;
  return () => (t = (t * 1103515245 + 12345) % 2147483648) / 2147483648;
}
function Ya({ s: e = 10, ex: t = [pr, 0.5], ey: n = [-pr, 0.5], seed: o = 1 } = {}) {
  let r = new Map(),
    a = { x0: 1 / 0, y0: 1 / 0, x1: -1 / 0, y1: -1 / 0 },
    s = (u, f) => {
      ((a.x0 = Math.min(a.x0, u)),
        (a.x1 = Math.max(a.x1, u)),
        (a.y0 = Math.min(a.y0, f)),
        (a.y1 = Math.max(a.y1, f)));
    },
    i = (u, f, d = 0) => {
      let m = [(u * t[0] + f * n[0]) * e, (u * t[1] + f * n[1] - d) * e];
      return (s(m[0], m[1]), m);
    },
    c = (u) => `${h(u[0])} ${h(u[1])}`,
    l = (u, f, d = "") =>
      `<path d="M${u.map(c).join("L")}Z" fill="${f}" stroke="${f}" stroke-width=".7" stroke-linejoin="round"${d}/>`,
    p = (u, f = "h") => {
      let d = `vs-${f}-${u.slice(1)}`;
      return (
        r.has(d) ||
          r.set(
            d,
            f === "h"
              ? `<linearGradient id="${d}"><stop offset="0" stop-color="${He(u, 0.2)}"/><stop offset=".4" stop-color="${u}"/><stop offset="1" stop-color="${pe(u, 0.45)}"/></linearGradient>`
              : `<radialGradient id="${d}" cx=".36" cy=".32" r=".78"><stop offset="0" stop-color="${He(u, 0.38)}"/><stop offset=".5" stop-color="${u}"/><stop offset="1" stop-color="${pe(u, 0.55)}"/></radialGradient>`,
          ),
        `url(#${d})`
      );
    },
    g = {
      P: i,
      pt: c,
      path: l,
      gradient: p,
      extend: s,
      defs: r,
      bounds: a,
      rand: Qa(o),
      s: e,
      box(u, f, d, m, y, b, x, { top: v, left: A, right: C, attrs: k = "" } = {}) {
        let M = [i(u, f + y, d), i(u + m, f + y, d), i(u + m, f + y, d + b), i(u, f + y, d + b)],
          S = [i(u + m, f, d), i(u + m, f + y, d), i(u + m, f + y, d + b), i(u + m, f, d + b)],
          L = [i(u, f, d + b), i(u + m, f, d + b), i(u + m, f + y, d + b), i(u, f + y, d + b)];
        return `<g${k}>${l(M, A ?? x)}${l(S, C ?? pe(x))}${l(L, v ?? He(x))}</g>`;
      },
      on(u, f, d) {
        return (m, y) =>
          i(u[0] + m * f[0] + y * d[0], u[1] + m * f[1] + y * d[1], u[2] + m * f[2] + y * d[2]);
      },
      quad(u, f, d, m, y, b, x = "") {
        return l([u(f, d), u(m, d), u(m, y), u(f, y)], b, x);
      },
      disc(u, f, d, m, y) {
        return l(
          Array.from({ length: 14 }, (b, x) =>
            u(f + m * Math.cos((x / 14) * 2 * Math.PI), d + m * Math.sin((x / 14) * 2 * Math.PI)),
          ),
          y,
        );
      },
      cyl(u, f, d, m, y, b, { top: x, cap: v = !0, attrs: A = "" } = {}) {
        let [C, k] = i(u, f, d),
          [, M] = i(u, f, d + y),
          S = Math.SQRT2 * m * t[0] * e,
          L = Math.SQRT2 * m * t[1] * e;
        return (
          s(C - S, M - L),
          s(C + S, k + L),
          `<g${A}><path d="M${h(C - S)} ${h(M)}V${h(k)}A${h(S)} ${h(L)} 0 0 0 ${h(C + S)} ${h(k)}V${h(M)}Z" fill="${p(b)}"/>` +
            (v
              ? `<ellipse cx="${h(C)}" cy="${h(M)}" rx="${h(S)}" ry="${h(L)}" fill="${x ?? He(b, 0.3)}"/>`
              : "") +
            "</g>"
        );
      },
      ball(u, f, d, m, y, b = "") {
        let [x, v] = i(u, f, d),
          A = m * e;
        return (
          s(x - A, v - A),
          s(x + A, v + A),
          `<circle cx="${h(x)}" cy="${h(v)}" r="${h(A)}" fill="${p(y, "r")}"${b}/>`
        );
      },
      shadow(u, f, d, m, y, b = 0.35) {
        return l(
          [
            i(u - b, f - b * 0.2, d),
            i(u + m + b, f - b * 0.2, d),
            i(u + m + b, f + y + b, d),
            i(u - b * 0.2, f + y + b, d),
          ],
          "#05070f",
          ' opacity=".35"',
        );
      },
      plinth(u, f, d, m, y = "#2c3653", b = 0.6) {
        return (
          g.shadow(u, f, -b, d, m, 0.9) +
          g.box(u, f, -b, d, m, b, y, { top: He(y, 0.1), right: pe(y, 0.45) })
        );
      },
      tree(u, f, d, m = 1, y = "#5f8a5a") {
        return (
          g.cyl(u, f, d, 0.12 * m, 0.9 * m, "#6b4a33", { cap: !1 }) +
          g.ball(u, f, d + 1.25 * m, 0.55 * m, y)
        );
      },
    };
  return g;
}
function Za(e) {
  let t = ["#c99a63", "#d3a670", "#bf8d58", "#d9b27e", "#c4925f"],
    n = e.plinth(-1.6, -1.6, 6.2, 6.2, "#3a3249");
  for (let o = 0; o < 18; o++) {
    let r = o * 0.6;
    for (let a = 0; a < 3; a++) {
      let s = t[Math.floor(e.rand() * t.length)],
        i = o === 11 && a === 1 ? 1.7 : o === 5 && a === 2 ? 0.5 : 0,
        c = i > 1 ? ' class="vault-pop" style="--i:0"' : "";
      n +=
        o % 2
          ? e.box(a + 0.03, i, r, 0.94, 3, 0.58, s, { attrs: c })
          : e.box(i, a + 0.03, r, 3, 0.94, 0.58, s, { attrs: c });
    }
  }
  return n;
}
function Wa(e) {
  let t = "#8b5d40",
    n = [
      [0, 30],
      [10, 22],
      [22, 16.5],
      [36, 13],
      [40, 12],
      [60, 8],
      [80, 5.5],
      [84, 5],
      [110, 3.3],
      [135, 2.2],
      [150, 1.8],
    ],
    o = (c) => {
      for (let l = 1; l < n.length; l++)
        if (c <= n[l][0]) {
          let [p, g] = n[l - 1],
            [u, f] = n[l];
          return g + ((f - g) * (c - p)) / (u - p);
        }
      return 1.8;
    },
    r = e.plinth(-40, -40, 80, 80, "#2f3a4f", 4);
  for (let [c, l] of [
    [-34, 26],
    [26, -34],
    [24, 28],
    [-36, -36],
  ])
    r += e.tree(c, l, 0, 7, "#5d7f52");
  let a = (c, l, p, g) => {
      let u = o(c),
        f = o(l),
        d = p
          ? [e.P(-u, u, c), e.P(u, u, c), e.P(f, f, l), e.P(-f, f, l)]
          : [e.P(u, -u, c), e.P(u, u, c), e.P(f, f, l), e.P(f, -f, l)],
        m = e.path(d, g),
        y = Math.max(2, Math.round(u / 5)),
        b = (v, A, C) => [v[0] + (A[0] - v[0]) * C, v[1] + (A[1] - v[1]) * C],
        x = "";
      for (let v = 0; v < y; v++) {
        let A = b(d[0], d[1], v / y),
          C = b(d[0], d[1], (v + 1) / y),
          k = b(d[3], d[2], v / y),
          M = b(d[3], d[2], (v + 1) / y);
        x += `M${e.pt(A)}L${e.pt(M)}M${e.pt(C)}L${e.pt(k)}`;
      }
      return (
        m +
        `<path d="${x}M${e.pt(d[3])}L${e.pt(d[2])}" stroke="${pe(g, 0.5)}" stroke-width=".8" fill="none"/>`
      );
    },
    s = (c) => {
      let l = [];
      for (let p = 0; p <= 16; p++) {
        let g = (Math.PI * p) / 16,
          u = -Math.cos(g) * 17,
          f = Math.sin(g) * 19,
          d = o(f);
        l.push(c ? e.P(u, d, f) : e.P(d, -u, f));
      }
      return e.path(l, Ja, ' opacity=".92"');
    },
    i = [
      [0, 10],
      [10, 22],
      [22, 36],
      [40, 60],
      [60, 80],
      [84, 110],
      [110, 135],
      [135, 150],
    ];
  for (let [c, l] of i)
    ((r += a(c, l, !0, t) + a(c, l, !1, pe(t, 0.3))),
      c === 0 && (r += s(!0) + s(!1)),
      l === 36 &&
        (r += e.box(-15, -15, 36, 30, 30, 4, "#a7744f", {
          attrs: ' class="vault-pop" style="--i:1"',
        })),
      l === 80 &&
        (r += e.box(-7.5, -7.5, 80, 15, 15, 4, "#a7744f", {
          attrs: ' class="vault-pop" style="--i:2"',
        })));
  return (
    (r += e.box(-2.6, -2.6, 150, 5.2, 5.2, 6, "#a7744f")),
    (r += `<g class="vault-pop" style="--i:3">${e.cyl(0, 0, 156, 0.7, 9, "#e9e1d2")}${e.cyl(0, 0, 165, 0.55, 5, "#c4533e")}${e.cyl(0, 0, 170, 0.35, 3, "#e9e1d2")}</g>`),
    r
  );
}
function Xa(e) {
  let t = e.plinth(-5, -5, 10, 10, "#33304a"),
    n = ["#9a6b4a", "#6f7f5a", "#8a5560", "#5a6f8a", "#a88a4a", "#6a5a80", "#7a6a55", "#4f6a66"],
    o = 0,
    r = 0,
    a = 0;
  for (let k = 0; k < 8; k++)
    ((r = (e.rand() - 0.5) * 0.7),
      (a = (e.rand() - 0.5) * 0.7),
      (t += `<g class="vault-pop" style="--i:${k}">${e.cyl(r, a, o, 3.1, 0.62, "#8e98ab")}${e.cyl(r, a, o + 0.22, 3.12, 0.16, n[k], { cap: !1 })}</g>`),
      (o += 0.66));
  let s = o - 0.04,
    [i, c] = e.P(r, a, s);
  ((t += `<ellipse cx="${h(i)}" cy="${h(c)}" rx="${h(e.s * 1.1)}" ry="${h(e.s * 0.64)}" fill="none" stroke="#6d7890" stroke-width="1.2"/>`),
    (t += e.cyl(r, a, s, 2.6, 0.12, "#4a3a63")));
  let [l, p] = e.P(r, a, s + 0.12),
    g = e.P(r + 1.4, a - 1.2, s + 7.4),
    u = e.s * 2.6;
  ((t += `<path d="M${h(l - u)} ${h(p)}Q${h(l - u * 0.35)} ${h(p - u * 1.1)} ${e.pt(g)}Q${h(l + u * 0.2)} ${h(p - u)} ${h(l + u)} ${h(p)}Q${h(l)} ${h(p + u * 0.5)} ${h(l - u)} ${h(p)}Z" fill="${e.gradient("#5a4677")}"/>`),
    (t += `<path d="M${h(l - u * 0.93)} ${h(p - u * 0.3)}Q${h(l)} ${h(p + u * 0.12)} ${h(l + u * 0.93)} ${h(p - u * 0.3)}L${h(l + u * 0.88)} ${h(p - u * 0.55)}Q${h(l)} ${h(p - u * 0.14)} ${h(l - u * 0.88)} ${h(p - u * 0.55)}Z" fill="#c9a24e"/>`));
  let f = e.P(r + 2.2, a + 2.2, 3.2),
    d = e.P(8, 3, 4),
    m = e.P(2, 9, -2),
    y = e.P(7, 7, 0),
    b = (k) => {
      let M = 1 - k;
      return [0, 1].map(
        (S) => M * M * M * f[S] + 3 * M * M * k * d[S] + 3 * M * k * k * m[S] + k * k * k * y[S],
      );
    },
    x = [],
    v = [],
    A = [],
    C = e.s * 0.55;
  for (let k = 0; k <= 40; k++) {
    let M = k / 40,
      S = b(M),
      L = b(Math.min(1, M + 0.01)),
      O = b(Math.max(0, M - 0.01)),
      I = L[0] - O[0],
      de = L[1] - O[1],
      G = Math.hypot(I, de) || 1,
      et = -de / G,
      Ue = I / G;
    if (
      (x.push([S[0] + et * C, S[1] + Ue * C]), v.push([S[0] - et * C, S[1] - Ue * C]), k % 2 === 0)
    )
      for (let vt of [0.72, -0.72])
        A.push(`M${h(S[0] + et * C * vt - 1)} ${h(S[1] + Ue * C * vt - 1)}h2v2h-2Z`);
    k % 5 === 2 && A.push(`M${h(S[0] - 2)} ${h(S[1] - 1.6)}h4v3.2h-4Z`);
  }
  (x.forEach((k) => e.extend(...k)),
    v.forEach((k) => e.extend(...k)),
    (t += `<path d="M${[...x, ...v.reverse()].map(e.pt).join("L")}Z" fill="#26232c" stroke="#3a3542" stroke-width=".8"/>`),
    (t += `<path d="${A.join("")}" fill="#d8b46a" opacity=".85"/>`));
  for (let [k, [M, S, L]] of [
    [-4, 3, 9],
    [5, -5, 11],
    [-6, -2, 4],
  ].entries()) {
    let [O, I] = e.P(M, S, L);
    t += `<path class="vault-pop" style="--i:${k + 3}" d="M${h(O)} ${h(I - 5)}Q${h(O + 0.8)} ${h(I - 0.8)} ${h(O + 5)} ${h(I)}Q${h(O + 0.8)} ${h(I + 0.8)} ${h(O)} ${h(I + 5)}Q${h(O - 0.8)} ${h(I + 0.8)} ${h(O - 5)} ${h(I)}Q${h(O - 0.8)} ${h(I - 0.8)} ${h(O)} ${h(I - 5)}Z" fill="#efd9a0"/>`;
  }
  return t;
}
function ei(e) {
  let t = e.plinth(0, 0, 9, 9, "#33433a");
  t += e.box(0, 0, 0, 9, 9, 0.05, "#5d7a54", { top: "#6b8a5e" });
  let n = [
      [0, 7],
      [5, 7],
      [5, 4],
      [1, 4],
      [1, 1],
      [7, 1],
    ],
    o = [];
  for (let c = 1; c < n.length; c++) {
    let [l, p] = n[c - 1],
      [g, u] = n[c],
      f = Math.max(Math.abs(g - l), Math.abs(u - p));
    for (let d = c === 1 ? 0 : 1; d <= f; d++)
      o.push([l + Math.sign(g - l) * d, p + Math.sign(u - p) * d]);
  }
  for (let [c, l] of o) {
    t += e.box(c, l, 0.05, 1, 1, 0.1, "#575c6e", { top: "#6a6f80" });
    let p = e.on([c, l, 0.15], [1, 0, 0], [0, 1, 0]);
    t += e.quad(p, 0.42, 0.2, 0.58, 0.5, "#e9dfc5", ' opacity=".8"');
  }
  let r = [];
  for (let [c, l] of [
    [7.6, 6.4],
    [8.2, 4.2],
    [3, 2.6],
    [0.3, 2.4],
    [7.4, 8.2],
    [3.2, 5.6],
    [0.4, 0.2],
  ])
    r.push([
      c + l,
      e.tree(c, l, 0.05, 1, ["#5f8a5a", "#6e9460", "#557d55"][Math.floor(e.rand() * 3)]),
    ]);
  for (let [c, [l, p]] of [
    [2.4, 6.6],
    [5.9, 5.6],
    [2.5, 3.6],
    [3.8, 0.6],
  ].entries())
    r.push([
      l + p,
      `<g class="vault-pop" style="--i:${c}">${e.box(l, p, 0.05, 0.12, 0.12, 1.3, "#d8d0bd")}${e.box(l - 0.25, p, 1.05, 0.62, 0.1, 0.45, "#c9a24e")}</g>`,
    ]);
  let a = e.box(6.2, 2.6, 0.05, 1.6, 0.7, 0.55, "#8b6b4b");
  for (let c = 0; c < 4; c++)
    a += e.cyl(6.45 + c * 0.37, 2.95, 0.6, 0.13, 0.25, "#e7e3da", { top: "#7fb6c9" });
  r.push([6.2 + 2.6, a]);
  let s =
    e.box(7.3, 0.2, 0.15, 0.22, 0.22, 2.4, "#c8c0b0") +
    e.box(7.3, 1.6, 0.15, 0.22, 0.22, 2.4, "#c8c0b0");
  s += e.box(7.25, 0.15, 2.1, 0.32, 1.7, 0.6, "#e6e0d0");
  let i = e.on([7.57, 0.15, 2.1], [0, 1.7, 0], [0, 0, 0.6]);
  for (let c = 0; c < 8; c++)
    for (let l = 0; l < 3; l++)
      (c + l) % 2 && (s += e.quad(i, c / 8, l / 3, (c + 1) / 8, (l + 1) / 3, "#252a36"));
  return (
    r.push([8.5, `<g class="vault-pop" style="--i:5">${s}</g>`]),
    r.sort((c, l) => c[0] - l[0]),
    t + r.map(([, c]) => c).join("")
  );
}
function ti(e) {
  let t = [
      [0, 6],
      [1, 6],
      [2, 6],
      [2, 5],
      [2, 4],
      [3, 4],
      [4, 4],
      [5, 4],
      [5, 3],
      [5, 2],
      [6, 2],
      [7, 2],
      [8, 2],
    ],
    n = new Set(["0,6", "2,6", "2,4", "5,4", "5,2", "8,2"]),
    o = new Map(t.map((c, l) => [c.join(), l])),
    r = (c, l) => {
      let p = Math.min(...t.map(([g, u]) => Math.hypot(g - c, u - l)));
      return Math.max(
        0.4,
        Math.round((0.6 + 2.4 * Math.exp((-p * p) / 3.2) + ((c * 7 + l * 3) % 4) * 0.12) * 2) / 2,
      );
    },
    a = "#cdb892",
    s = e.shadow(0, 0, 0, 9, 9, 0.9),
    i = [];
  for (let c = 0; c < 9; c++) for (let l = 0; l < 9; l++) i.push([c, l]);
  i.sort((c, l) => c[0] + c[1] - l[0] - l[1] || c[0] - l[0]);
  for (let [c, l] of i) {
    let p = r(c, l),
      g = `${c},${l}`,
      u = ["#6f8f5e", "#66875a", "#789a64"][(c * 5 + l * 3) % 3];
    if (
      ((s += e.box(c, l, 0, 1, 1, p, "#7d6248", { top: u, left: "#7d6248", right: "#5d4836" })),
      !o.has(g))
    ) {
      (c * 13 + l * 7) % 9 === 0 && (s += e.tree(c + 0.5, l + 0.5, p, 0.55, "#4f7a4c"));
      continue;
    }
    let f = o.get(g),
      d = [t[f - 1], t[f + 1]].filter(Boolean).map(([v, A]) => [v - c, A - l]),
      m = "",
      y = ([v, A]) => {
        let [C, k] = v ? (v < 0 ? [c, c + 0.5] : [c + 0.5, c + 1]) : [c + 0.34, c + 0.66],
          [M, S] = A ? (A < 0 ? [l, l + 0.5] : [l + 0.5, l + 1]) : [l + 0.34, l + 0.66],
          L = e.box(C, M, p, k - C, S - M, 0.55, a),
          O = 2;
        for (let I = 0; I < O; I++)
          L += v
            ? e.box(C + I * 0.25 + 0.03, S - 0.1, p + 0.55, 0.13, 0.1, 0.14, a)
            : e.box(k - 0.1, M + I * 0.25 + 0.03, p + 0.55, 0.1, 0.13, 0.14, a);
        return L;
      },
      b = d.filter(([v, A]) => v < 0 || A < 0),
      x = d.filter(([v, A]) => v > 0 || A > 0);
    if (((m += b.map(y).join("")), n.has(g))) {
      let v = e.box(c + 0.14, l + 0.14, p, 0.72, 0.72, 1.35, a, { right: pe(a, 0.38) }),
        A = e.on([c + 0.14, l + 0.86, p], [0.72, 0, 0], [0, 0, 1.35]),
        C = e.on([c + 0.86, l + 0.14, p], [0, 0.72, 0], [0, 0, 1.35]);
      v +=
        e.quad(A, 0.38, 0.45, 0.62, 0.78, "#2a2520") + e.quad(C, 0.38, 0.45, 0.62, 0.78, "#221d18");
      for (let [k, M] of [
        [0, 0],
        [0.52, 0],
        [0, 0.52],
        [0.52, 0.52],
        [0.26, 0.58],
        [0.58, 0.26],
      ])
        v += e.box(c + 0.14 + k, l + 0.14 + M, p + 1.35, 0.2, 0.2, 0.16, a);
      m += `<g class="vault-pop" style="--i:${[...n].indexOf(g)}">${v}</g>`;
    } else
      (!x.length ||
        !b.length ||
        x.length + b.length < 2 ||
        (x.length === 1 && b.length === 1 && x[0][0] !== -b[0][0])) &&
        (m += e.box(c + 0.34, l + 0.34, p, 0.32, 0.32, 0.55, a));
    ((m += x.map(y).join("")), (s += m));
  }
  return s;
}
function ni(e) {
  let t = e.plinth(-3, -3, 6.5, 6.5, "#2f3550");
  t += e.cyl(0, 0, 0, 1.3, 0.35, "#5b4332") + e.cyl(0, 0, 0.35, 0.14, 1.1, "#b8944f");
  let [n, o] = e.P(0, 0, 3.75),
    r = 2.25 * e.s;
  (e.extend(n - r, o - r),
    e.extend(n + r, o + r),
    (t += `<defs><clipPath id="vs-earth"><circle cx="${h(n)}" cy="${h(o)}" r="${h(r)}"/></clipPath></defs>`),
    (t += `<circle cx="${h(n)}" cy="${h(o)}" r="${h(r)}" fill="${e.gradient("#3f6c9e", "r")}"/>`));
  let a = [
    `M${h(n - r * 0.7)} ${h(o - r * 0.45)}q${h(r * 0.25)} ${h(-r * 0.3)} ${h(r * 0.55)} ${h(-r * 0.12)}t${h(r * 0.2)} ${h(r * 0.4)}q${h(-r * 0.1)} ${h(r * 0.35)} ${h(-r * 0.4)} ${h(r * 0.3)}t${h(-r * 0.38)} ${h(-r * 0.55)}Z`,
    `M${h(n + r * 0.05)} ${h(o + r * 0.05)}q${h(r * 0.4)} ${h(-r * 0.2)} ${h(r * 0.62)} ${h(r * 0.1)}t${h(-r * 0.05)} ${h(r * 0.5)}q${h(-r * 0.3)} ${h(r * 0.25)} ${h(-r * 0.45)} ${h(-r * 0.05)}t${h(-r * 0.12)} ${h(-r * 0.55)}Z`,
    `M${h(n - r * 0.55)} ${h(o + r * 0.35)}q${h(r * 0.2)} ${h(-r * 0.08)} ${h(r * 0.3)} ${h(r * 0.15)}t${h(-r * 0.1)} ${h(r * 0.3)}q${h(-r * 0.25)} ${h(r * 0.05)} ${h(-r * 0.2)} ${h(-r * 0.45)}Z`,
  ];
  ((t += `<g clip-path="url(#vs-earth)"><path d="${a.join("")}" fill="#7c9a5e" opacity=".9"/><path d="M${h(n - r)} ${h(o - r * 0.1)}q${h(r * 0.6)} ${h(-r * 0.25)} ${h(r * 1.2)} ${h(-r * 0.05)}M${h(n - r * 0.2)} ${h(o + r * 0.62)}q${h(r * 0.5)} ${h(-r * 0.15)} ${h(r)} ${h(r * 0.05)}" stroke="#eef0f2" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".55"/><circle cx="${h(n + r * 0.55)}" cy="${h(o + r * 0.45)}" r="${h(r * 1.05)}" fill="#0c1124" opacity=".38"/></g>`),
    (t += `<path d="M${h(n - r * 1.12)} ${h(o + r * 0.5)}A${h(r * 1.14)} ${h(r * 1.14)} 0 1 1 ${h(n + r * 0.2)} ${h(o + r * 1.13)}" stroke="#b8944f" stroke-width="2.2" fill="none"/>`),
    (t += e.box(1.6, 1.3, 0, 1.3, 1.1, 1.2, "#d2a33f", {
      attrs: ' class="vault-pop" style="--i:0"',
    })));
  let s = e.on([1.6, 2.4, 0], [1.3, 0, 0], [0, 0, 1.2]);
  t += e.disc(s, 0.5, 0.5, 0.28, "#2a2a33");
  let [i, c] = e.P(9, -6, 16),
    l = 1.15 * e.s;
  (e.extend(i - l, c - l), e.extend(i + l, c + l));
  let p = e.P(2.9, 1.8, 0.9),
    g = [i - l * 0.9, c + l * 0.4],
    u = [p[0] + 70, p[1] - 5],
    f = `M${e.pt(p)}Q${e.pt(u)} ${e.pt(g)}`;
  ((t += `<path class="vault-pop" style="--i:1" d="${f}" stroke="#e1b84f" stroke-width="5" fill="none"/><path d="${f}" stroke="#3a3020" stroke-width="5" stroke-dasharray=".8 4.2" fill="none" opacity=".7"/>`),
    (t += `<defs><clipPath id="vs-moon"><circle cx="${h(i)}" cy="${h(c)}" r="${h(l)}"/></clipPath></defs><g class="vault-pop" style="--i:2"><circle cx="${h(i)}" cy="${h(c)}" r="${h(l)}" fill="${e.gradient("#bdb8ad", "r")}"/><g clip-path="url(#vs-moon)" fill="#8d887d"><circle cx="${h(i - l * 0.3)}" cy="${h(c - l * 0.25)}" r="${h(l * 0.22)}"/><circle cx="${h(i + l * 0.25)}" cy="${h(c + l * 0.3)}" r="${h(l * 0.16)}"/><circle cx="${h(i + l * 0.35)}" cy="${h(c - l * 0.4)}" r="${h(l * 0.1)}"/><circle cx="${h(i + l * 0.6)}" cy="${h(c + l * 0.5)}" r="${h(l * 0.9)}" fill="#0c1124" opacity=".4"/></g></g>`));
  for (let [d, m, y] of [
    [-6, -6, 1.2],
    [4, -9, 0.9],
    [12, -2, 1],
    [-2, -11, 0.8],
    [14, -11, 1.1],
  ]) {
    let [b, x] = e.P(d, m, 12);
    t += `<circle cx="${h(b)}" cy="${h(x)}" r="${y}" fill="#e9dfc2" opacity=".55"/>`;
  }
  return t;
}
function oi(e) {
  let t =
      e.shadow(0, 0, -0.5, 11, 11, 0.8) +
      e.box(0, 0, -0.5, 11, 11, 0.5, "#3e5a4b", { top: "#d9d0b6" }),
    n = ["#8a5a44", "#8fb8c9", "#b9708f", "#d08a4c", "#b8483e", "#d9b44a", "#4f8a5b", "#3f5591"],
    o = { 1: 0, 3: 0, 6: 1, 8: 1, 9: 1 },
    r = [];
  for (let l = 0; l < 11; l++)
    for (let p = 0; p < 11; p++) (l === 0 || p === 0 || l === 10 || p === 10) && r.push([l, p]);
  r.sort((l, p) => l[0] + l[1] - p[0] - p[1]);
  let a = 0;
  for (let [l, p] of r) {
    let g = (l === 0 || l === 10) && (p === 0 || p === 10),
      u = g ? "#c9bd9c" : "#e6dec8";
    t += `<g class="vault-pop" style="--i:${a++ % 14}">${e.box(l + 0.04, p + 0.04, 0, 0.92, 0.92, 0.12, u, { top: u })}`;
    let f, d;
    if (
      (p === 10 && !g
        ? ((f = 0), (d = l))
        : l === 0 && !g
          ? ((f = 1), (d = 10 - p))
          : p === 0 && !g
            ? ((f = 2), (d = 10 - l))
            : l === 10 && !g && ((f = 3), (d = p)),
      f !== void 0 && d in o)
    ) {
      let m = n[f * 2 + o[d]],
        y = e.on([l + 0.04, p + 0.04, 0.12], [0.92, 0, 0], [0, 0.92, 0]),
        [b, x, v, A] = [
          [0, 0, 1, 0.3],
          [0.7, 0, 1, 1],
          [0, 0.7, 1, 1],
          [0, 0, 0.3, 1],
        ][f];
      t += e.quad(y, b, x, v, A, m);
    }
    t += "</g>";
  }
  let s = {
      1: [[0.5, 0.5]],
      2: [
        [0.28, 0.28],
        [0.72, 0.72],
      ],
      3: [
        [0.25, 0.25],
        [0.5, 0.5],
        [0.75, 0.75],
      ],
      5: [
        [0.25, 0.25],
        [0.75, 0.25],
        [0.5, 0.5],
        [0.25, 0.75],
        [0.75, 0.75],
      ],
      6: [
        [0.27, 0.22],
        [0.27, 0.5],
        [0.27, 0.78],
        [0.73, 0.22],
        [0.73, 0.5],
        [0.73, 0.78],
      ],
      4: [
        [0.28, 0.28],
        [0.72, 0.28],
        [0.28, 0.72],
        [0.72, 0.72],
      ],
    },
    i = (l, p, g, u, f, d) => {
      let m = e.box(l, p, g, u, u, u, "#efe9dc", { right: "#bdb5a3", top: "#fbf8f0" }),
        y = [
          e.on([l, p, g + u], [u, 0, 0], [0, u, 0]),
          e.on([l, p + u, g], [u, 0, 0], [0, 0, u]),
          e.on([l + u, p, g], [0, u, 0], [0, 0, u]),
        ];
      return (
        f.forEach((b, x) => {
          for (let [v, A] of s[b]) m += e.disc(y[x], v, A, 0.09, "#2d2a33");
        }),
        `<g class="vault-pop" style="--i:${d}">${m}</g>`
      );
    },
    c = (l, p, g, u, f, d, m) => {
      let y = f * 0.6,
        b = e.box(l, p, 0, g, u, f, d);
      return (
        (b += e.path(
          [
            e.P(l, p + u, f),
            e.P(l + g, p + u, f),
            e.P(l + g, p + u / 2, f + y),
            e.P(l, p + u / 2, f + y),
          ],
          He(d, 0.1),
        )),
        (b += e.path(
          [e.P(l + g, p, f), e.P(l + g, p + u, f), e.P(l + g, p + u / 2, f + y)],
          pe(d, 0.3),
        )),
        `<g class="vault-pop" style="--i:${m}">${b}</g>`
      );
    };
  return (
    (t += c(6.6, 2.6, 0.9, 0.9, 0.8, "#4f8a5b", 2) + c(7.6, 2.6, 0.9, 0.9, 0.8, "#4f8a5b", 3)),
    (t += i(3.6, 4, 0, 1.4, [5, 3, 2], 0) + i(5.6, 5.4, 0, 1.4, [6, 1, 4], 1)),
    (t += c(2.6, 7, 1.6, 0.95, 1.1, "#b8483e", 4)),
    t
  );
}
function ri(e) {
  let t = e.shadow(-1.5, -4, -6, 55, 14, 1);
  for (let i of [1, 50]) t += e.box(i, 5, -6, 1.6, 1.6, 4.6, "#2a2324");
  ((t += e.box(-1.5, -4, -1.6, 55, 14, 1.6, "#3b2c2b", { top: "#4d3a37" })),
    (t += e.box(-1.5, -4, 0, 55, 3, 3.6, "#3b2c2b", { top: "#56423e" })));
  let n = e.on([16, -1, 0.5], [20, 0, 0], [0, 0, 2.6]);
  t += e.quad(n, 0, 0, 1, 1, "#e8e0cc");
  let o = "";
  for (let i = 0; i < 4; i++) {
    let c = n(0.06, 0.2 + i * 0.2),
      l = n(0.94, 0.2 + i * 0.2);
    o += `M${e.pt(c)}L${e.pt(l)}`;
  }
  ((t += `<path d="${o}" stroke="#7a6f5e" stroke-width=".6"/>`),
    (t +=
      e.box(-1.5, -1, 0, 1.2, 10.6, 1.4, "#3b2c2b") +
      e.box(52.3, -1, 0, 1.2, 10.6, 1.4, "#3b2c2b")));
  let r = "ABCDEFG",
    a = "",
    s = "";
  for (let i = 0; i < 52; i++)
    ((a += e.box(i + 0.04, -1, 0, 0.92, 10, 0.7, "#efe9dc", {
      top: "#faf7ef",
      right: "#b9b1a0",
      attrs: ` class="vault-pop" style="--i:${i % 12}"`,
    })),
      i < 51 &&
        "ACDFG".includes(r[i % 7]) &&
        (s += e.box(i + 0.7, -1, 0.7, 0.6, 6, 0.75, "#1e1b20", {
          top: "#38333a",
          right: "#121014",
        })));
  return t + a + s;
}
function ai(e) {
  let t = e.plinth(-1, -1, 10, 8, "#3a3141");
  ((t += e.box(-1, -1, 0, 10, 8, 0.05, "#5a4636", { top: "#7a5a3f" })),
    (t += e.box(0, 0, 0.05, 4.2, 3.4, 1.3, "#4a3a30")),
    (t += e.box(0.2, 0.2, 1.35, 3.8, 3, 3, "#8a5a3c", { top: "#a8744f" })));
  let n = e.on([0.2, 3.2, 1.35], [3.8, 0, 0], [0, 0, 3]);
  ((t += e.quad(n, 0.06, 0.12, 0.7, 0.9, "#1b1a20")),
    ["#cfcac0", "#d6c35a", "#62b5b5", "#6aa05a", "#a2588f", "#b9473f", "#4a5f9a"].forEach(
      (u, f) => {
        t += e.quad(
          n,
          0.09 + f * 0.085,
          0.2,
          0.09 + (f + 1) * 0.085,
          0.84,
          u,
          ` class="vault-pop" style="--i:${f}"`,
        );
      },
    ),
    (t += e.quad(n, 0.09, 0.16, 0.685, 0.2, "#2b2a33")),
    (t += e.disc(n, 0.82, 0.7, 0.05, "#d8c79a") + e.disc(n, 0.82, 0.45, 0.05, "#d8c79a")));
  for (let u = 0; u < 5; u++)
    t += e.quad(n, 0.77, 0.14 + u * 0.04, 0.9, 0.155 + u * 0.04, "#5a3a28");
  let [r, a] = e.P(2.1, 1.7, 4.35),
    s = [
      [r - 26, a - 30],
      [r + 22, a - 34],
    ];
  (s.forEach((u) => e.extend(...u)),
    (t +=
      `<path d="M${h(r)} ${h(a)}L${e.pt(s[0])}M${h(r)} ${h(a)}L${e.pt(s[1])}" stroke="#bfb7a6" stroke-width="1.4"/>` +
      s.map(([u, f]) => `<circle cx="${h(u)}" cy="${h(f)}" r="2" fill="#d8cfbd"/>`).join("")),
    (t += `<ellipse cx="${h(r)}" cy="${h(a)}" rx="5" ry="2.6" fill="#3a3030"/>`),
    [
      "#3f5591",
      "#b8483e",
      "#d9b44a",
      "#4f8a5b",
      "#8a5a44",
      "#7a6aa0",
      "#d08a4c",
      "#4a7f86",
      "#b9708f",
      "#6b7a52",
    ].forEach((u, f) => {
      let d = 0.05 + f * 0.42,
        m = (e.rand() - 0.5) * 0.3,
        y = e.box(5.2 + m, 0.7, d, 2.3, 3.6, 0.38, "#24222a", { top: "#33313a" }),
        b = e.on([5.2 + m, 4.3, d], [2.3, 0, 0], [0, 0, 0.38]);
      ((y += e.quad(b, 0.08, 0.18, 0.92, 0.82, u)),
        (t += `<g class="vault-pop" style="--i:${f}">${y}</g>`));
    }),
    (t += e.cyl(3.2, 5.4, 0.05, 0.55, 1, "#c9a24e", { top: "#3a2618" })));
  let [c, l] = e.P(3.75, 5.4, 0.55);
  t += `<path d="M${h(c)} ${h(l - 5)}q7 1 6 6t-6 4" stroke="#a8843a" stroke-width="2.2" fill="none"/>`;
  let [p, g] = e.P(3.2, 5.4, 1.2);
  return (
    (t += `<path class="vault-pop" style="--i:3" d="M${h(p - 3)} ${h(g - 2)}q-4 -6 0 -11t0 -11M${h(p + 3)} ${h(g - 3)}q-4 -6 0 -10t0 -10" stroke="#e8e1d1" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".55"/>`),
    e.extend(p - 8, g - 26),
    t
  );
}
function ii(e) {
  let t = [],
    n = (s, i, c) => t.push([s, i, c]);
  (n(0, 0, "s"), n(17, 0, "p"));
  for (let s of [1, 2]) {
    (n(0, s, "s"), n(1, s, "s"));
    for (let i = 12; i < 18; i++) n(i, s, "p");
  }
  for (let s of [3, 4]) for (let i = 0; i < 18; i++) n(i, s, i < 2 ? "s" : i < 12 ? "d" : "p");
  for (let s of [5, 6])
    for (let i = 0; i < 18; i++) i !== 2 && n(i, s, i < 2 ? "s" : i < 12 ? "d" : "p");
  for (let s of [7.6, 8.6]) for (let i = 2; i < 17; i++) n(i, s, "f");
  let o = { s: "#c8775a", p: "#d6b25a", d: "#7f9f86", f: "#7b89b8" },
    r = { s: 1.1, p: 0.8, d: 0.6, f: 0.45 },
    a =
      e.shadow(-0.6, -0.6, -0.5, 19.2, 10.8, 0.8) +
      e.box(-0.6, -0.6, -0.5, 19.2, 10.8, 0.5, "#2b3350", { top: "#343d5c" });
  return (
    t.sort((s, i) => s[0] + s[1] - i[0] - i[1] || s[0] - i[0]),
    t.forEach(([s, i, c], l) => {
      let p = r[c] + ((s * 7 + i * 3) % 5) * 0.06;
      a += `<g class="vault-pop" style="--i:${(s + Math.floor(i)) % 14}">${e.box(s + 0.07, i + 0.07, 0, 0.86, 0.86, p, o[c])}</g>`;
    }),
    a
  );
}
function si(e) {
  let t = e.shadow(-2, -2, 0, 4, 4, 0.6);
  ((t +=
    e.box(-2, -0.35, 0, 4, 0.7, 0.35, "#4a4a52") + e.box(-0.35, -2, 0, 0.7, 4, 0.35, "#4a4a52")),
    (t += e.cyl(0, 0, 0.35, 0.45, 0.5, "#5a5a63")));
  let [n, o] = e.P(0, 0, 0.85),
    r = o - 210;
  (e.extend(n - 40, r - 14),
    (t += `<path d="M${h(n - 2.2)} ${h(o)}V${h(r - 6)}h4.4V${h(o)}Z" fill="${e.gradient("#9a9aa3")}"/>`),
    (t += `<path d="M${h(n)} ${h(r - 6)}q0 -8 -8 -8h-4" stroke="#9a9aa3" stroke-width="3" fill="none"/>`));
  let a = n - 12,
    s = r,
    i = (d) => h(a + d),
    c = (d) => h(s + d),
    l = "#e5dac0",
    p = "#6e624c",
    g = e.gradient(l),
    u = (d, m, y, b, x) => {
      let v = y - d,
        A = b - m,
        C = Math.hypot(v, A),
        k = -A / C,
        M = v / C,
        S = x * 0.32,
        L = [
          [d, m],
          [y, b],
        ].flatMap(([O, I]) => [
          [O + k * S, I + M * S],
          [O - k * S, I - M * S],
        ]);
      return (
        e.extend(a + d - x, s + m - x),
        e.extend(a + y + x, s + b + x),
        `<path d="M${i(d + k * S)} ${c(m + M * S)}L${i(y + k * S)} ${c(b + M * S)}L${i(y - k * S)} ${c(b - M * S)}L${i(d - k * S)} ${c(m - M * S)}Z" fill="${g}" stroke="${p}" stroke-width=".7"/>` +
          L.map(
            ([O, I]) =>
              `<circle cx="${i(O)}" cy="${c(I)}" r="${h(x * 0.5)}" fill="${l}" stroke="${p}" stroke-width=".7"/>`,
          ).join("")
      );
    },
    f = "";
  for (let d of [-1, 1])
    ((f +=
      u(d * 8, 102, d * 10, 145, 5) +
      u(d * 9.2, 149, d * 9.6, 190, 3.6) +
      u(d * 12.4, 150, d * 12.2, 188, 2)),
      (f += `<circle cx="${i(d * 10)}" cy="${c(147)}" r="3" fill="${l}" stroke="${p}" stroke-width=".7"/>`),
      (f += `<path d="M${i(d * 7)} ${c(192)}l${d * 9} 3l${d * 1} 3h${-d * 11}Z" fill="${l}" stroke="${p}" stroke-width=".7"/>`));
  ((f += `<path d="M${i(-3)} ${c(90)}C${i(-18)} ${c(84)} ${i(-20)} ${c(98)} ${i(-12)} ${c(104)}L${i(-3)} ${c(110)}H${i(3)}L${i(12)} ${c(104)}C${i(20)} ${c(98)} ${i(18)} ${c(84)} ${i(3)} ${c(90)}Z" fill="${g}" stroke="${p}" stroke-width=".8"/>`),
    (f += `<path d="M${i(-4)} ${c(104)}Q${i(0)} ${c(98)} ${i(4)} ${c(104)}" stroke="${p}" stroke-width=".8" fill="none"/>`));
  for (let d = 0; d < 17; d++)
    f += `<rect x="${i(-2.6)}" y="${c(27 + d * 3.7)}" width="5.2" height="3" rx="1.2" fill="${l}" stroke="${p}" stroke-width=".6"/>`;
  for (let d = 0; d < 7; d++) {
    let m = 38 + d * 6,
      y = 15 - Math.abs(d - 2.4) * 1.3;
    for (let b of [-1, 1]) {
      let x = `M${i(b * 2.5)} ${c(m)}C${i(b * (y + 3))} ${c(m - 3)} ${i(b * (y + 2))} ${c(m + 9)} ${i(b * 3.5)} ${c(m + 10 - d * 0.6)}`;
      f += `<path d="${x}" stroke="${p}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="${x}" stroke="${l}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    }
  }
  f += `<rect x="${i(-1.8)}" y="${c(37)}" width="3.6" height="30" rx="1.6" fill="${g}" stroke="${p}" stroke-width=".7"/>`;
  for (let d of [-1, 1]) {
    ((f += u(d * 3, 35, d * 17, 33, 2.6)),
      (f +=
        u(d * 19, 36, d * 23, 70, 4.2) +
        u(d * 22.6, 74, d * 26, 102, 2.4) +
        u(d * 25, 74, d * 28.6, 101, 2.2)));
    for (let m = 0; m < 4; m++)
      f += `<path d="M${i(d * (25 + m * 1.4))} ${c(104)}l${d * (m * 0.5)} 11" stroke="${p}" stroke-width="2.2" stroke-linecap="round"/><path d="M${i(d * (25 + m * 1.4))} ${c(104)}l${d * (m * 0.5)} 11" stroke="${l}" stroke-width="1.2" stroke-linecap="round"/>`;
    f += `<ellipse cx="${i(d * 26.8)}" cy="${c(104)}" rx="4" ry="2.6" fill="${l}" stroke="${p}" stroke-width=".7"/>`;
  }
  return (
    (f += `<path d="M${i(-7)} ${c(17)}Q${i(-7)} ${c(27)} ${i(0)} ${c(28)}Q${i(7)} ${c(27)} ${i(7)} ${c(17)}Z" fill="${g}" stroke="${p}" stroke-width=".8"/>`),
    (f += `<path d="M${i(-4.5)} ${c(22)}H${i(4.5)}" stroke="${p}" stroke-width=".7" stroke-dasharray="1.2 .8"/>`),
    (f += `<ellipse cx="${i(0)}" cy="${c(10)}" rx="10.5" ry="11" fill="${e.gradient(l, "r")}" stroke="${p}" stroke-width=".8"/>`),
    (f += `<ellipse cx="${i(-4)}" cy="${c(12)}" rx="2.9" ry="3.3" fill="#2a2620"/><ellipse cx="${i(4)}" cy="${c(12)}" rx="2.9" ry="3.3" fill="#2a2620"/><path d="M${i(-1.2)} ${c(18)}L${i(0)} ${c(15.5)}L${i(1.2)} ${c(18)}Z" fill="#2a2620"/>`),
    t + `<g class="vault-pop" style="--i:0">${f}</g>`
  );
}
function ci(e) {
  let t = "#7a5236",
    n = e.plinth(-0.5, -0.8, 9.2, 8.4, "#4a3426", 0.7);
  n += e.box(-0.5, -0.8, 0, 9.2, 8.4, 0.05, t, { top: "#8d6242" });
  let o = [0, 2, 4, 6],
    r = ["#b4795a", "#a86d50", "#be8667", "#ae7556"],
    a = (i, c, l) => {
      let p = r[l % 4],
        g =
          e.box(i - 0.2, c - 0.12, 0.05, 0.16, 0.24, 0.75, pe(p, 0.1)) +
          e.box(i + 0.04, c - 0.12, 0.05, 0.16, 0.24, 0.75, pe(p, 0.1));
      g += e.box(i - 0.27, c - 0.18, 0.8, 0.54, 0.36, 0.82, p);
      let u = e.on([i - 0.27, c + 0.18, 0.8], [0.54, 0, 0], [0, 0, 0.82]);
      for (let f = 0; f < 3; f++)
        g += e.quad(u, 0.08, 0.25 + f * 0.22, 0.92, 0.3 + f * 0.22, pe(p, 0.25));
      return (
        (g += e.box(i + 0.27, c - 0.1, 0.95, 0.12, 0.2, 0.62, p)),
        (g += e.cyl(i, c, 1.62, 0.1, 0.1, p)),
        (g +=
          e.ball(i, c, 1.86, 0.19, He(p, 0.08)) +
          e.ball(i - 0.04, c - 0.04, 2.08, 0.07, pe(p, 0.2))),
        `<g class="vault-warrior" style="--i:${l}">${g}</g>`
      );
    },
    s = 0;
  return (
    (n += e.box(-0.5, -0.8, 0.05, 9.2, 0.5, 0.7, t, { top: "#946a48" })),
    o.forEach((i, c) => {
      for (let l = 0; l < 6; l++) n += a(0.8 + l * 1.4 + (c % 2) * 0.35, i + 0.55, s++);
      c < 3 && (n += e.box(-0.5, i + 1.25, 0.05, 9.2, 0.6, 0.7, t, { top: "#946a48" }));
    }),
    (n += `<g class="vault-dust" fill="#d9a77c">${[
      [2, 7.4],
      [5, 7.2],
      [7.5, 7.6],
    ]
      .map(([i, c]) => {
        let [l, p] = e.P(i, c, 0.3);
        return `<ellipse cx="${h(l)}" cy="${h(p)}" rx="12" ry="3"/>`;
      })
      .join("")}</g>`),
    n
  );
}
var gr = {
    "jenga-tower": { draw: Za, s: 10, seed: 7 },
    eiffel: { draw: Wa, s: 1, seed: 2 },
    "film-saga": { draw: Xa, s: 9, seed: 11 },
    marathon: { draw: ei, s: 10, seed: 5 },
    "great-wall": { draw: ti, s: 10, seed: 3 },
    lunar: { draw: ni, s: 9, seed: 4 },
    "board-game": { draw: oi, s: 10, seed: 6 },
    piano: { draw: ri, s: 5, ex: [0.95, 0.2], ey: [-0.42, 0.3], seed: 8 },
    "tv-series": { draw: ai, s: 10, seed: 9 },
    periodic: { draw: ii, s: 12, ex: [0.95, 0.14], ey: [-0.32, 0.42], seed: 10 },
    skeleton: { draw: si, s: 9, seed: 12 },
    "terracotta-army": { draw: ci, s: 10, seed: 13 },
  },
  as = Object.keys(gr);
function li() {
  return `<g class="vault-opening-tiles" transform="translate(160 96) matrix(1 .32 -1 .32 0 0)">${Array.from(
    { length: 36 },
    (t, n) => {
      let o = n % 6,
        r = Math.floor(n / 6);
      return `<rect style="--i:${(o + r) * 3 + (n % 3)}" x="${o * 23}" y="${r * 23}" width="22" height="22" rx="1.2" fill="${(o + r) % 2 ? "#e8cb77" : "#667aa3"}" opacity="${o === r || (o < 2 && r < 2) ? ".7" : ".28"}"/>`;
    },
  ).join("")}</g>`;
}
function yr(e, t) {
  let n = gr[e],
    o = Ya(n),
    r = n.draw(o),
    { x0: a, y0: s, x1: i, y1: c } = o.bounds,
    l = Math.min(296 / (i - a), 180 / (c - s)),
    p = 160 - ((a + i) / 2) * l,
    g = 97 - ((s + c) / 2) * l;
  return `<svg viewBox="0 0 320 194" fill="none" aria-hidden="true">
    <defs>${[...o.defs.values()].join("")}<radialGradient id="vs-glow"><stop stop-color="#f3d9a4" stop-opacity=".16"/><stop offset="1" stop-color="#f3d9a4" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="150" cy="88" rx="150" ry="92" fill="url(#vs-glow)"/>
    ${t ? li() : ""}
    <g class="vault-object"><g transform="translate(${h(p)} ${h(g)}) scale(${Math.round(l * 1e3) / 1e3})">${r}</g></g>
  </svg>`;
}
