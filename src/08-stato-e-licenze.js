function re(e, t = {}, n = "") {
  let o = document.createElementNS(di, e);
  for (let [r, a] of Object.entries(t)) o.setAttribute(r, a);
  return (n && (o.textContent = n), o);
}
function gi(e, t, n, o) {
  let r = [1, 2].map((a) => {
    let s = o(e) + ((o(t) - o(e)) * a) / 3;
    return n ? 10 ** s : s;
  });
  for (let a = 1; a <= 8; a++) {
    let s = r.map((c) => Number(c.toPrecision(a))),
      i = [e, ...s, t];
    if (s.every((c) => c > e && c < t) && new Set(i).size === 4) return i;
  }
  return [e, ...r.map((a) => Math.round(a * 100) / 100), t];
}
function yi(e, t) {
  let n = e[0]?.[0] ?? t,
    o = e.at(-1)?.[0] ?? t,
    r = Math.min(n, t ?? n),
    a = Math.max(o, t ?? o),
    s = a / r >= 10,
    i = r === a ? r - 0.5 : r,
    c = r === a ? a + 0.5 : a,
    l = s ? Math.log10 : (p) => p;
  return { log: s, position: (p) => (l(p) - l(i)) / (l(c) - l(i)), ticks: gi(i, c, s, l) };
}
function Er(e, t) {
  let n = E("vault-axis"),
    { distribution: o, solution: r } = e.vault_result,
    a = t !== "rain",
    s = Math.max(240, Math.round(n.clientWidth));
  if (ge?.key === ee && ge.revealed === a && ge.width === s) return;
  let i = E("vault-scale-label");
  if ((n.setAttribute("viewBox", `0 0 ${s} 98`), !a && !o.length)) {
    (n.firstChild && n.replaceChildren(),
      n.setAttribute("aria-label", "Nessuna stima ricevuta"),
      q(i, "Nessuna stima ricevuta"));
    return;
  }
  let c = yi(o, a ? r : void 0),
    l = (d) => 54 + c.position(d) * (s - 108);
  q(i, `${c.log ? "Scala logaritmica" : "Scala lineare"} \xB7 ${e.vault.unit}`);
  let p = o.reduce((d, [, m]) => d + m, 0);
  if (
    (n.setAttribute(
      "aria-label",
      `${i.textContent} \xB7 ${p} stime${a ? ` \xB7 Soluzione ${_e.format(r)}` : ""}`,
    ),
    ge?.key !== ee || !n.firstChild)
  ) {
    let d = re("defs");
    d.append(re("circle", { id: "vault-dot", r: 5 }));
    let m = re("g", { class: "vault-ticks" }),
      y = re("g", { class: "vault-dots" }),
      b = re("g", { class: "vault-true" }),
      x = o.map(([v, A], C) => {
        let k = re("g", { class: "vault-position" }),
          M = re("g", { class: "vault-drop", style: `--i:${C % 14}` });
        return (
          M.append(re("use", { href: "#vault-dot" })),
          k.append(M, re("text", { y: -9, "text-anchor": "middle" })),
          y.append(k),
          { value: v, count: A, group: k }
        );
      });
    (n.replaceChildren(d, m, y, b), (ge = { key: ee, marks: m, groups: x, gold: b }));
  }
  (Object.assign(ge, { width: s, revealed: a }),
    ge.marks.replaceChildren(
      re("path", { d: `M54 70H${s - 54}` }),
      ...c.ticks.flatMap((d) => {
        let m = l(d);
        return [
          re("path", { d: `M${m} 66v8` }),
          re("text", { x: m, y: 92, "text-anchor": "middle" }, _e.format(d)),
        ];
      }),
    ));
  let g = [0, 0, 0, 0],
    u,
    f = 0;
  for (let { value: d, count: m, group: y } of ge.groups) {
    let b = l(d),
      x = g.findIndex((k) => b - k >= 16),
      v = x < 0 ? 3 : x;
    g[v] = b;
    let A = `translate(${b}px,${60 - v * 14}px)`;
    y.style.transform !== A && (y.style.transform = A);
    let C = y.lastElementChild;
    x < 0 && u && b - f < 34
      ? ((u.count += m), q(u.label, `\xD7${u.count}`), q(C, ""))
      : m > 1 || x < 0
        ? u && b - f < 34
          ? ((u.count += m), q(u.label, `\xD7${u.count}`), q(C, ""))
          : ((f = b), (u = { label: C, count: m }), q(C, `\xD7${m}`))
        : q(C, "");
  }
  if (a) {
    let d = l(r);
    ge.gold.replaceChildren(
      re("path", { d: `M54 70H${d}V12` }),
      re("circle", { cx: d, cy: 70, r: 6 }),
    );
  }
}
var w = (e) => document.getElementById(e),
  bi = 80 / 3,
  Sr = 3,
  P = (e, t) => (w(e).hidden = !t);
function Nr(e) {
  let t = document.querySelector('meta[name="viewport"]'),
    n = "width=device-width,initial-scale=1" + (e ? ",viewport-fit=cover" : "");
  t.content !== n && (t.content = n);
}
var D = (e, t, n) => {
    let o = document.createElement(e);
    return ((o.textContent = t), n && (o.className = n), o);
  },
  We = (e, t) => {
    e.textContent !== t && e.replaceChildren(...(t ? [D("span", t, "population-change")] : []));
  },
  ie = location.pathname.split("/").filter(Boolean).at(-1) || "play",
  we = new URL("../", location.href),
  Tr = new URLSearchParams(location.search),
  Be,
  te,
  $,
  K = Tr.get("room"),
  ae,
  Dt = 0,
  Ot = !1,
  Qe = 0,
  Ye = null,
  le = !1,
  _ = null,
  Ut = !1,
  Mr = "",
  Bn,
  Lt = 500,
  Rn = new Map(),
  Pr = null,
  Oe = !1,
  Ze = new URLSearchParams(location.hash.slice(1)).get("token");
Ze
  ? (sessionStorage.setItem("goku-invite", Ze),
    history.replaceState(null, "", location.pathname + location.search))
  : ie === "invite" && (Ze = sessionStorage.getItem("goku-invite"));
var ke = (e) => {
    w("notice").textContent = e;
  },
  Z = (e) => {
    let t = w("error");
    ((t.textContent = e),
      clearTimeout(Z.t),
      e &&
        (Z.t = setTimeout(() => {
          t.textContent === e && (t.textContent = "");
        }, 5e3)));
  },
  qr = (e, t = 5) =>
    e.manche === 11
      ? `Moooseca! ${e.round}/6`
      : e.manche === 10
      ? `Cartolina dal passato ${e.round}/6`
      : e.manche === 9
      ? `Punti di vista ${e.round}/6`
      : e.manche === 8
      ? `Flashback ${e.round}/8`
      : e.manche === 7
      ? `All you can quiz ${e.round}/3`
      : e.manche === 6
        ? `Identikit ${e.round}/6`
        : e.manche === 5
          ? `Per un pelo ${e.round}/6`
          : e.manche === 4
            ? `Prato fiorito ${e.round}/5`
            : e.manche === 3
              ? `Il Museo ${e.round}/5`
              : e.manche === 2
                ? `Cronologia ${e.round}/${t}`
                : `Confronto ${e.round}/10 \xB7 manche ${e.manche}/${e.manche_total}`;
async function V(e, t = {}) {
  let n = Date.now(),
    o;
  try {
    o = await fetch("/api/rpc", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: e, payload: t }),
      signal: window.AbortSignal?.timeout?.(8e3),
    });
  } catch {
    throw Object.assign(Error("Connessione non disponibile. Riprova."), { status: 0 });
  }
  let r = await o.json().catch(() => null);
  if (!o.ok || !r || r.error)
    throw Object.assign(Error(r?.error || "Servizio temporaneamente non disponibile. Riprova."), {
      status: o.status,
    });
  return (r.server_now && (Dt = new Date(r.server_now).getTime() - (n + Date.now()) / 2), r);
}
function ue(e, t, n = "click") {
  w(e).addEventListener(n, async (o) => {
    if ((o.preventDefault(), le)) return;
    le = !0;
    let r =
      o.currentTarget.tagName === "FORM"
        ? o.currentTarget.querySelector("button")
        : o.currentTarget;
    (r.tagName === "BUTTON" && (r.disabled = !0), Z(""));
    try {
      await t(o);
    } catch (a) {
      Z(a.message);
    } finally {
      ((le = !1), r.tagName === "BUTTON" && (r.disabled = !1), Le());
    }
  });
}
async function lt() {
  if (((te = await V("dashboard")), ie === "admin" && !te.admin))
    throw Error("Area riservata all\u2019amministratore.");
  (P("dashboard", !0),
    P("admin-tools", ie === "admin" && te.admin),
    P("license-select-label", !te.admin),
    P("auth", !1),
    P("logout", !0),
    w("licenses").replaceChildren(),
    w("license-select").replaceChildren());
  for (let t of te.licenses) {
    let n = D("div", "", "license");
    if (
      (n.append(
        D("strong", `${t.name || `Host ${t.id.slice(0, 8)}`} \xB7 ${t.status}`),
        D(
          "p",
          `${new Date(t.starts_at).toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" })} \u2192 ${new Date(t.expires_at).toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" })}`,
        ),
        D(
          "p",
          `Stanze: ${t.used_rooms} / ${t.max_rooms} \xB7 Quiz: ${t.quizzes.map((o) => (o === "culture" ? "Cultura generale" : "Pok\xE9mon")).join(", ")}`,
        ),
      ),
      te.admin && t.status !== "revocato")
    ) {
      let o = D("button", "Revoca");
      ((o.onclick = async () => {
        o.disabled = !0;
        try {
          (await V("license_revoke", { license_id: t.id }), await lt());
        } catch (r) {
          (Z(r.message), (o.disabled = !1));
        }
      }),
        n.append(o));
    }
    if ((w("licenses").append(n), t.status === "attivo" && t.used_rooms < t.max_rooms)) {
      let o = D(
        "option",
        `${t.name || `Host ${t.id.slice(0, 8)}`} \xB7 ${t.max_rooms - t.used_rooms} stanze \xB7 scade ${new Date(t.expires_at).toLocaleString()}`,
      );
      ((o.value = t.id), w("license-select").append(o));
    }
  }
  w("licenses-count").textContent = te.licenses.length;
  te.licenses.length ||
    w("licenses").append(
      D(
        "p",
        te.admin
          ? "Nessuna licenza generata."
          : "Nessuna licenza associata. Apri il tuo invito personale e riscattalo.",
      ),
    );
  let e = new Set(
    te.admin ? ["pokemon", "culture"] : te.licenses.flatMap((t) => t.quizzes || ["pokemon"]),
  );
  for (let t of w("quiz").options) ((t.hidden = !e.has(t.value)), (t.disabled = !e.has(t.value)));
  (e.has(w("quiz").value) || (w("quiz").value = e.has("culture") ? "culture" : "pokemon"),
    (w("create-room").disabled = !te.admin && !w("license-select").options.length),
    w("rooms").replaceChildren());
  for (let t of te.rooms) {
    let n = D("div", "", "room-item");
    n.append(
      D("strong", `PIN ${t.code} \xB7 ${t.quiz === "culture" ? "Cultura generale" : "Pok\xE9mon"}`),
      D(
        "p",
        `${{ lobby: "In attesa", intro: "Presentazione", question: "In gioco", paused: "In pausa", reveal: "Soluzione", finished: "Conclusa" }[t.phase] || t.phase} \xB7 ${t.quiz === "culture" ? qr(t) : t.manche === "price" ? "Pok\xE9Price " + (t.round - 12) + "/12" : t.manche === "clues" ? "Indizio " + (t.round - 6) + "/6" : "Carta " + t.round + "/6"}`,
      ),
    );
    let o = D("button", "Apri stanza");
    if (
      ((o.onclick = () => {
        location.href = `?room=${t.id}`;
      }),
      n.append(o),
      te.admin && t.phase !== "finished")
    ) {
      let r = D("button", "Interrompi");
      ((r.onclick = async () => {
        r.disabled = !0;
        try {
          let a = await V("state", { room_id: t.id });
          (await V("command", { room_id: t.id, revision: a.room.revision, command: "end" }),
            await lt());
        } catch (a) {
          (Z(a.message), (r.disabled = !1));
        }
      }),
        n.append(r));
    }
    w("rooms").append(n);
  }
  w("rooms-count").textContent = te.rooms.length;
  te.rooms.length || w("rooms").append(D("p", "Nessuna stanza."));
}
