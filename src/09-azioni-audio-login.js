async function On() {
  if (((Be = await V("identity")), Z(""), ie === "play"))
    (P("join-panel", !K), (w("code").value = Tr.get("code") || ""), K && (await Ln()));
  else if (ie === "invite") {
    if ((P("invite", !0), !Ze)) throw Error("Link di invito mancante o non valido.");
    await _r();
  } else
    ie === "admin" && Be.role !== "admin"
      ? (P("auth", !0), ke("Inserisci la password amministratore."))
      : Be.role === "player"
        ? ke("Per diventare Host apri un link generato dall\u2019amministratore.")
        : (P("logout", !0), K ? await Ln() : await lt());
}
ue(
  "password-form",
  async () => {
    (await V("login", { password: w("password").value }),
      (w("password").value = ""),
      P("auth", !1),
      ke(""),
      await On());
  },
  "submit",
);
ue("logout", async () => {
  (await V("logout"),
    sessionStorage.removeItem("goku-invite"),
    (location.href = we.href + ie + "/"));
});
async function _r() {
  if (!Ze) throw Error("Invito mancante.");
  (await V("redeem", { token: Ze }),
    sessionStorage.removeItem("goku-invite"),
    (Ze = null),
    location.replace(we.href + "host/"));
}
ue("redeem", _r);
ue(
  "license-form",
  async (e) => {
    let t = new FormData(e.currentTarget),
      n = await V("license_create", {
        name: t.get("name"),
        hours: Number(t.get("hours")),
        max_rooms: Number(t.get("max_rooms")),
        quizzes: t.getAll("quizzes"),
      });
    ((w("invite-link").value = we.href + "invite/#token=" + n.token),
      P("invite-result", !0),
      await lt());
  },
  "submit",
);
ue("copy-invite", async () => {
  try {
    (await navigator.clipboard.writeText(w("invite-link").value), ke("Link copiato."));
  } catch {
    (w("invite-link").select(), ke("Selezionato: copia il link manualmente."));
  }
});
ue(
  "create-form",
  async () => {
    try {
      let e = await V("create", {
        quiz: w("quiz").value,
        name_filter: w("name-filter").checked,
        license_id: w("license-select").value || null,
      });
      location.href = `?room=${e.id}`;
    } catch (e) {
      throw e.status === 0 || e.status >= 500
        ? (await lt().catch(() => {}),
          Error("Creazione non confermata. Controlla le stanze in dashboard prima di riprovare."))
        : e;
    }
  },
  "submit",
);
ue(
  "join-form",
  async () => {
    (Be || (Be = await V("identity")),
      (K = (
        await V("join", {
          code: w("code").value.trim(),
          nickname: w("nickname").value,
          ...window.avatarChoice?.(),
        })
      ).id),
      history.replaceState(null, "", `?room=${K}`),
      await Ln());
  },
  "submit",
);
ue("fullscreen", async () => {
  document.fullscreenElement
    ? await document.exitFullscreen()
    : await document.documentElement.requestFullscreen();
});
var Rr = () => {
  w("fullscreen").textContent =
    (!w("chronology-stage").hidden ||
      !w("meadow-stage").hidden ||
      !w("vault-stage").hidden ||
      document.body.classList.contains("population-quiz")) &&
    document.fullscreenElement
      ? "Esci da schermo intero"
      : "Schermo intero";
};
document.addEventListener("fullscreenchange", Rr);
for (let e of document.querySelectorAll("[data-command]"))
  e.addEventListener("click", async () => {
    if (!le) {
      le = !0;
      try {
        (Z(""),
          e.dataset.command === "start" &&
            $.room.quiz !== "culture" &&
            w("music")
              .play()
              .catch(() => {}));
        let t = e.dataset.command;
        (await V("command", {
          room_id: K,
          revision: $.room.revision,
          command: t,
          ...(t === "advance" ? { round: $.room.round, manche: $.room.manche } : {}),
        }),
          await ne());
      } catch (t) {
        (Z(t.message), await ne());
      } finally {
        le = !1;
      }
    }
  });
ue(
  "answer-form",
  async () => {
    let e = w("answer").value.trim(),
      t =
        _?.answer === e && _.round === $.room.round
          ? _
          : { answer: e, round: $.room.round, request_id: crypto.randomUUID() };
    _ = t;
    let n = await V("answer", { room_id: K, ...t });
    ((_ = null),
      (w("feedback").textContent =
        n.result === "invalid"
          ? "Nome errato, riprova"
          : n.result === "correct"
            ? `Hai vinto ${n.points} punti!`
            : n.done
              ? "Peccato, hai sbagliato"
              : `Non \xE8 questo Pok\xE9mon! Restano ${3 - n.attempts} tentativi.`),
      n.result === "wrong" && !n.done && (w("answer").value = ""),
      await ne());
  },
  "submit",
);
for (let e of ["higher", "lower"])
  ue("price-" + e, async () => {
    let t = $.room.round,
      n =
        _?.answer === e && _.round === t
          ? _
          : { answer: e, round: t, request_id: crypto.randomUUID() };
    ((_ = n), Le());
    try {
      let o = await V("answer", { room_id: K, ...n });
      ($.room.round === t && $.me && Object.assign($.me, o), (_ = null));
    } finally {
      (await ne(), Xe());
    }
  });
ue("chronology-send", async () => {
  let { id: e, manche: t, round: n } = $.room,
    o = tr();
  if (!$.me || $.me.done || $.room.phase !== "question" || !Dn() || o.length !== 4) return;
  let r =
    _?.manche === t && _.round === n && _.bet === chronologyBet && o.every((a, s) => a === _.answer[s])
      ? _
      : { manche: t, round: n, answer: o, bet: chronologyBet, request_id: crypto.randomUUID() };
  ((_ = r), Le());
  try {
    let a = await V("answer", { room_id: e, ...r });
    $?.room.id === e &&
      $.room.manche === t &&
      $.room.round === n &&
      (Object.assign($.me, a), (_ = null));
  } finally {
    (await ne(), $ && Xe());
  }
});
ue("meadow-send", async () => {
  let { id: e, manche: t, round: n } = $.room,
    o = lr();
  if (!$.me || $.me.done || $.room.phase !== "question" || !Dn()) return;
  let r =
    _?.manche === t &&
    _.round === n &&
    o.length === _.answer.length &&
    o.every((a, s) => a === _.answer[s])
      ? _
      : { manche: t, round: n, answer: o, request_id: crypto.randomUUID() };
  ((_ = r), Le());
  try {
    let a = await V("answer", { room_id: e, ...r });
    $?.room.id === e &&
      $.room.manche === t &&
      $.room.round === n &&
      (Object.assign($.me, a), (_ = null));
  } finally {
    (await ne(), $ && Xe());
  }
});
w("population-match").addEventListener("click", async (e) => {
  let t = e.target.closest("button[data-country]");
  if (!t || t.disabled || le || !$?.me) return;
  le = !0;
  let n = $.room.round;
  (t.classList.add("population-selected"),
    t.setAttribute("aria-pressed", "true"),
    (t.disabled = !0),
    We(w("population-feedback"), `Hai scelto ${t.querySelector(".population-name").textContent}.`));
  let o =
    _?.answer === t.dataset.country && _.round === n
      ? _
      : { answer: t.dataset.country, round: n, request_id: crypto.randomUUID() };
  _ = o;
  try {
    let r = await V("answer", { room_id: K, ...o });
    ((_ = null), $.room.round === n && Object.assign($.me, r));
  } catch (r) {
    Z(r.message);
  } finally {
    (await ne(), (le = !1), Xe());
  }
});
w("music").volume = 0.7;
w("volume").oninput = () => {
  w("music").volume = Number(w("volume").value) / 100;
};
function Un() {
  let e = w("music"),
    t = $.room;
  if (t.quiz === "culture") {
    e.pause();
    let r = $.vault && t.phase !== "finished",
      a = w("enable-audio");
    (r &&
      ((a.textContent = ct() ? "Disattiva audio" : "Attiva audio"),
      a.setAttribute("aria-pressed", String(ct())),
      (a.title = a.textContent)),
      P("enable-audio", !!r));
    return;
  }
  ((w("enable-audio").textContent = "Attiva audio"),
    w("enable-audio").removeAttribute("aria-pressed"));
  let n = {
      cards: "Pokemon FireRedLeafGreen- Pallet Town.mp3",
      clues: "assets/audio/oak-notebook.m4a",
      price: "assets/audio/castelia-card-market.m4a",
    },
    o = new URL(n[t.manche || "cards"], we).href;
  if (
    (e.src !== o && (e.pause(), (e.src = o), e.load()),
    !$.can_control || ["lobby", "paused", "finished"].includes(t.phase))
  ) {
    (e.pause(), P("enable-audio", !1));
    return;
  }
  e.paused &&
    e
      .play()
      .then(() => P("enable-audio", !1))
      .catch(() => P("enable-audio", !0));
}
ue("enable-audio", async () => {
  if ($?.vault && $.room.phase !== "finished") {
    (await kr(), Un());
    return;
  }
  (await w("music").play(), P("enable-audio", !1));
});
w("volume").addEventListener("input", () => {
  $ && Un();
});
// Pulsante Audio: altoparlante + cursore verticale (#volume resta l'input 0-100 letto dal resto del gioco)
{
  const v = w("volume"),
    box = w("vol"),
    btn = w("vol-btn"),
    store = (k, x) => {
      try {
        return x === undefined ? localStorage.getItem(k) : localStorage.setItem(k, x);
      } catch {}
    };
  let prev = Number(store("goku-volume-prev")) || 70,
    touch = false,
    idle = 0;
  const paint = () => {
      const n = Number(v.value);
      box.dataset.level = n ? (n < 34 ? 1 : n < 67 ? 2 : 3) : 0;
      v.style.setProperty("--v", n + "%");
      v.setAttribute("aria-valuetext", n ? n + "%" : "muto");
      btn.setAttribute("aria-label", n ? "Silenzia audio" : "Riattiva audio");
      btn.setAttribute("aria-pressed", String(!n));
    },
    set = (n) => {
      v.value = Math.max(0, Math.min(100, n));
      v.dispatchEvent(new Event("input", { bubbles: true }));
    },
    close = () => box.classList.remove("open"),
    poke = () => {
      clearTimeout(idle);
      idle = setTimeout(close, 3500);
    };
  v.addEventListener("input", () => {
    paint();
    store("goku-volume", v.value);
    if (Number(v.value)) (prev = Number(v.value)), store("goku-volume-prev", prev);
    if (box.classList.contains("open")) poke();
  });
  btn.addEventListener("pointerdown", (e) => (touch = e.pointerType !== "mouse"));
  btn.addEventListener("click", () => {
    if (touch && !box.classList.contains("open")) (box.classList.add("open"), poke());
    else set(Number(v.value) ? 0 : prev);
    touch = false;
  });
  btn.addEventListener("keydown", (e) => {
    const d = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5 }[e.key];
    if (d) (e.preventDefault(), set(Number(v.value) + d));
  });
  document.addEventListener("pointerdown", (e) => box.contains(e.target) || close());
  const saved = store("goku-volume");
  if (saved !== null && saved !== "") set(Number(saved));
  else paint();
}
window.addEventListener("pagehide", () => {
  (w("music").pause(), Je());
});
async function Ln() {
  ((Oe = !1),
    P("dashboard", !1),
    P("join-panel", !1),
    P("room", !0),
    (w("back").href = ie === "play" ? we.href + "play/" : we.href + ie + "/"),
    (w("back").textContent =
      ie === "play" ? "Entra in un\u2019altra stanza" : "Torna alla dashboard"),
    await ne(),
    zt());
}
function zt() {
  if ((clearTimeout(Bn), !K || Oe)) return;
  ae && ((ae.onclose = null), ae.close());
  let e = new URL("/api/socket", location.origin);
  ((e.protocol = location.protocol === "https:" ? "wss:" : "ws:"), e.searchParams.set("room", K));
  let t = (ae = new WebSocket(e));
  ((t.onmessage = (n) => {
    if (ae !== t) return;
    let o;
    try {
      o = JSON.parse(n.data);
    } catch {
      t.close();
      return;
    }
    if (!o?.room) {
      t.close();
      return;
    }
    (Br(o, !0), (Lt = 500), ke(""));
  }),
    (t.onclose = () => {
      ae === t &&
        (ke("Aggiornamento in tempo reale interrotto. Riconnessione in corso\u2026"),
        (Bn = setTimeout(
          async () => {
            (await ne(), ae === t && zt());
          },
          Lt + Math.random() * 300,
        )),
        (Lt = Math.min(15e3, Lt * 2)));
    }),
    (t.onerror = () => {
      ae === t && t.close();
    }));
}
function Br(e, t = !1) {
  ($ &&
    (e.room.revision < $.room.revision ||
      (e.room.revision === $.room.revision && new Date(e.server_now) < new Date($.server_now)))) ||
    ($ && (e.room.phase !== $.room.phase || e.room.deadline !== $.room.deadline) && (Ut = !1),
    ($ = e),
    t && e.server_now && (Dt = new Date(e.server_now).getTime() - Date.now()),
    Xe());
}
async function ne() {
  if (!(!K || Oe || Ot)) {
    Ot = !0;
    try {
      Br(await V("state", { room_id: K }));
    } catch (e) {
      [401, 403, 404].includes(e.status)
        ? ((Oe = !0),
          clearTimeout(Bn),
          ae && ((ae.onclose = null), ae.close(), (ae = null)),
          ($ = null),
          qn(),
          Nr(!1),
          w("audio-control").parentNode === w("vault-audio") &&
            document.body.append(w("audio-control")),
          P("audio-control", !1),
          (document.body.className = "live-shell"),
          (Qe = 0),
          (Ye = null),
          (w("answer").dataset.round = ""),
          w("music").pause(),
          P("room", !1),
          ke(""),
          ie === "play"
            ? (e.status === 401 && (Be = null),
              (K = null),
              history.replaceState(null, "", we.href + "play/"),
              P("join-panel", !0),
              w("code").focus(),
              Z(e.message + " Inserisci il PIN per entrare di nuovo."))
            : (ie === "admin" && e.status === 401 && (P("auth", !0), P("logout", !1)),
              Z(
                e.message +
                  (e.status === 401 ? " Accedi di nuovo." : " Apri la dashboard dal menu."),
              )))
        : ae?.readyState !== WebSocket.OPEN && ke("Riconnessione in corso. " + e.message);
    } finally {
      Ot = !1;
    }
  }
}
function Dn() {
  return $
    ? $.room.phase === "paused"
      ? $.remaining_ms
      : Math.max(
          0,
          Math.min($.duration_ms || 3e4, new Date($.room.deadline).getTime() - Date.now() - Dt),
        )
    : 0;
}
var $i = (e) =>
  e >= 1e9
    ? `${(e / 1e9).toLocaleString("it-IT", { maximumFractionDigits: 2 })} mld`
    : `${(e / 1e6).toLocaleString("it-IT", { maximumFractionDigits: e >= 1e8 ? 0 : 1 })} mln`;
function wi() {
  let { room: e, me: t } = $,
    n = w("culture-stage"),
    o = `${e.id}/${e.round}`,
    r = n.dataset.round !== o;
  n.dataset.round = o;
  let { countries: a, values: s, correct: i } = $.population,
    c = new Intl.NumberFormat("it-IT"),
    l = r && !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    p = (m, y) =>
      m.animate?.(
        [
          { opacity: 0, transform: "translateY(9px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 380, delay: y, fill: "backwards", easing: "cubic-bezier(.2,.72,.3,1)" },
      );
  (l && p(w("culture-prompt"), 0),
    n.toggleAttribute("data-revealed", !!s),
    (w("population-year").textContent = `Stime ${$.population.year}`),
    a.forEach((m, y) => {
      let b = w(`population-${y ? "b" : "a"}`),
        x = t?.choice === m.id,
        v = b.querySelector(".population-flag"),
        A = new URL(`assets/flags/${m.iso2.toLowerCase()}.svg`, we).href;
      (v.src !== A &&
        ((v.dataset.loading = ""),
        (v.onload = () => delete v.dataset.loading),
        (v.src = A),
        v.complete && v.naturalWidth && delete v.dataset.loading),
        (b.dataset.country = m.id),
        (b.querySelector(".population-name").textContent = m.name));
      let C = s ? `${c.format(s[y])} abitanti` : "";
      (We(b.querySelector(".population-value"), C),
        b.setAttribute(
          "aria-label",
          s ? `${m.name}, ${C}${m.id === i ? ", nazione con pi\xF9 abitanti" : ""}` : m.name,
        ),
        b.classList.toggle("population-winner", !!s && m.id === i),
        b.classList.toggle("population-loser", !!s && m.id !== i),
        b.classList.toggle("population-selected", x),
        b.setAttribute("aria-pressed", String(x)),
        l && p(b, 70));
    }));
  let g = a.find((m) => m.id === t?.choice);
  We(
    w("population-feedback"),
    s
      ? ""
      : g
        ? `Hai scelto ${g.name}. In attesa della rivelazione.`
        : "",
  );
  let u = w("population-compare");
  if (((u.hidden = !s), s)) {
    let m = s[0] + s[1],
      y = u.querySelectorAll(".population-bar span"),
      b = u.querySelectorAll(".population-bar-labels span");
    s.forEach((x, v) => {
      ((y[v].style.flexGrow = String(x / m)),
        y[v].classList.toggle("population-bar-winner", a[v].id === i));
      let A = `${a[v].name} \xB7 ${$i(x)}`;
      b[v].textContent !== A && (b[v].textContent = A);
    });
  }
  // "Contro il branco!": popolazione.js anima il badge quando cambia questo valore
  let br = !s ? 0 : t ? t.branco : $.population.branco;
  br ? (n.dataset.branco = `${o}:${br}`) : delete n.dataset.branco;
  let f = w("population-score"),
    d = s && t ? (t.result === "correct" ? `+${t.points} punti` : "0 punti") : "";
  ((f.hidden = !d),
    (f.dataset.result = t?.result || ""),
    f.textContent !== d &&
      ((f.textContent = d),
      f.classList.remove("population-score-pop"),
      d && (f.offsetWidth, f.classList.add("population-score-pop"))));
}
