var vi = {
    population: {
      title: "Popolazione",
      icon: "globe",
      rules: [
        "10 confronti: quale dei due paesi ha pi\xF9 abitanti?",
        "15 secondi per rispondere a ogni confronto.",
        "Fino a 150 punti: pi\xF9 rispondi in fretta, pi\xF9 punti fai.",
      ],
    },
    chronology: {
      title: "Cronologia",
      icon: "hourglass",
      rules: [
        "5 round: ordina 4 eventi dal pi\xF9 antico al pi\xF9 recente.",
        "30 secondi per ogni round.",
        "50 punti per ogni posizione giusta.",
      ],
    },
    vault: {
      title: "Per un pelo",
      icon: "target",
      rules: [
        "6 domande con una risposta numerica: scrivi la tua stima.",
        "20 secondi per ogni domanda.",
        "Pi\xF9 la stima \xE8 vicina alla soluzione, pi\xF9 punti fai: fino a 200 a domanda.",
      ],
    },
    meadow: {
      title: "Prato fiorito",
      icon: "flower",
      rules: [
        "5 round: tocca le risposte giuste tra 6 opzioni.",
        "Una \xE8 un'ortica: se la prendi, il round vale 0.",
        "40 punti per ogni fiore salvo. Tutte e 5 giuste per primo: +40.",
      ],
    },
    puzzle: {
      title: "Il Museo",
      icon: "museo",
      rules: [
        "5 quadri famosi nascosti: ogni 2 secondi si gira una tessera.",
        "Scrivi il titolo: hai 3 tentativi, piccoli errori valgono. Solo il pittore? Met\xE0 punti, e puoi ancora tentare il titolo.",
        "Punti = secondi rimasti \xD7 3. Il primo a indovinare: +30 bonus. Negli ultimi 5 secondi, se non hai indovinato, scegli tra 4 titoli: 20 punti fissi.",
      ],
    },
    identikit: {
      title: "Identikit",
      icon: "identikit",
      rules: [
        "6 VIP scomparsi: sullo schermo vedi solo la sagoma nera. Scrivi chi \xE8 sul telefono.",
        "Ogni 11 secondi arriva un indizio, dal pi\xF9 difficile al pi\xF9 facile. Hai 3 vite per sospettato; se ci vai vicino \xE8 \xABQuasi!\xBB e non perdi vite.",
        "1 indizio = 250 punti, poi 50 in meno per ogni indizio. Il primo a indovinare: +50. Se lo prendi, non svelarlo!",
      ],
    },
    sushi: {
      title: "All you can quiz",
      icon: "sushi",
      rules: [
        "3 ondate da 40 secondi: sul nastro passano piatti con una parola. Trascinali sul tavolo giusto.",
        "Giusto: +25, dal quarto di fila +35. Sbagliato o esca: -15. Il nigiri d'oro raddoppia un tavolo per 10 s, il wasabi ti blocca 5 s.",
        "Chi chiude l'ondata con pi\xF9 punti \xE8 il miglior chef: +75.",
      ],
    },
    flashback: {
      title: "Flashback: Edizione Straordinaria",
      icon: "newspaper",
      rules: [
        "8 notizie famose, dal Settecento a oggi: leggi il titolo del giornale e indovina l'anno.",
        "Sul telefono scegli l'anno con la barra o con i tasti \u221210 \u22121 +1 +10, poi premi Invia. Hai 30 secondi.",
        "Anno esatto: 200 punti. Ogni anno di errore costa 3 punti, da 50 anni in su non prendi niente.",
      ],
    },
    music: {
      title: "Moooseca!",
      icon: "music",
      rules: [
        "6 canzoni da indovinare ascoltando uno strumento alla volta: ogni giro ne entra uno nuovo, l\u2019ultimo \xE8 la voce.",
        "Sul telefono cerca la canzone e premi Invia. Ogni giro: 10 secondi di musica, poi altri 10 a musica ferma per scrivere. Una risposta per strumento.",
        "Al primo strumento 300 punti, poi 50 in meno per ogni strumento che entra.",
      ],
    },
    cartolina: {
      title: "Cartolina dal passato",
      icon: "mail",
      rules: [
        "6 cartoline arrivano dal passato: da dove e da quando? Gira il telefono in orizzontale.",
        "Metti il pin sulla cartina e scegli l\u2019anno con la rotella, poi premi Invia. Hai 75 secondi e puoi annullare fino alla fine.",
        "Fino a 200 punti per l\u2019anno e 200 per il luogo, pi\xF9 50 se fai centro su tutti e due.",
      ],
    },
    punti: {
      title: "Punti di vista",
      icon: "ruler",
      rules: [
        "6 paragoni: accanto a un oggetto blu di misura nota c\u2019\xE8 una sagoma rosa. Quanto \xE8 grande davvero?",
        "Sul telefono ingrandisci o rimpicciolisci la sagoma con la barra, con i tasti \u2212 e + o con due dita, poi premi Invia. Puoi annullare e cambiare idea fino alla fine dei 45 secondi.",
        "Misura esatta: 200 punti, pi\xF9 50 se sbagli meno dell\u20191%. Se sbagli di met\xE0 o pi\xF9 non prendi niente.",
      ],
    },
  },
  ki = (e) =>
    [
      "population",
      "chronology",
      "puzzle",
      "meadow",
      "vault",
      "identikit",
      "sushi",
      "flashback",
      "punti",
      "cartolina",
      "music",
    ][e.manche - 1];
function xi(e, t, n) {
  let o = w("culture-opening"),
    r = vi[e];
  if (((o.hidden = !r), document.body.toggleAttribute("data-opening", !!r), !r)) return;
  let a = `${e}/${n}`;
  (o.dataset.kind !== a &&
    ((o.dataset.kind = a),
    o.style.setProperty("--opening-icon", `url('/assets/interface/${r.icon}.svg')`),
    (w("culture-opening-title").textContent = r.title),
    t.sigla?.length || window.goStacco?.(r.title.split(":")[0], t.manche, t.manche_total, `${t.id}/${t.manche}`),
    e === "shades" && window.goShadesTitle?.(w("culture-opening-title")),
    w("culture-opening-rules").replaceChildren(...r.rules.map((s) => D("li", s))),
    (w("culture-opening-wait").textContent = n
      ? "Premi Avanti quando tutti sono pronti."
      : "In attesa del conduttore\u2026")),
    (w("culture-opening-step").textContent = `Manche ${t.manche} di ${t.manche_total}`));
}
function Xe() {
  let e = $.room,
    t = $.can_control,
    n = ["question", "paused"].includes(e.phase),
    o = e.phase === "lobby",
    r = e.phase === "intro",
    a = e.phase === "finished",
    s = e.manche === "clues",
    i = e.quiz === "culture",
    c = i && !!$.population?.values,
    l = !!$.population && !a,
    p = $.chronology && !a,
    g = $.meadow && !a,
    pz = $.puzzle && !a,
    al = $.identikit && !a,
    sf = $.sushi && !a,
    fb = $.flashback && !a,
    pv = $.punti && !a,
    mu = $.music && !a,
    cq = $.cartolina && !a,
    u = $.vault && !a,
    f = $.vault && a,
    d = $.price,
    m = d && e.phase === "reveal" && d.round % 3 === 0;
  if (
    ((document.body.className =
      (t ? "host" : "player") +
      " " +
      e.phase +
      (o ? " live-shell" : "") +
      (s ? " gameboy" : "") +
      (i ? " culture-quiz" : "") +
      (l ? " population-quiz" : "") +
      (l || p || g ? " atlas" : "") +
      (p || g || pz || al || sf || fb || pv || mu || cq ? " chronology-quiz" : "") +
      (g ? " meadow-quiz" : "") +
      (pz ? " puzzle-quiz" : "") +
      (al ? " identikit-quiz" : "") +
      (sf ? " sushi-quiz" : "") +
      (fb ? " flashback-quiz" : "") +
      (pv ? " punti-quiz" : "") +
      (mu ? " music-quiz" : "") +
      (cq ? " cartolina-quiz" : "") +
      (d ? " pokeprice" : "") +
      (m ? " price-checkpoint" : "") +
      (u ? " vault-quiz" : "") +
      (f ? " vault-finished" : "") +
      (i && a ? " culture-final" : "")),
    (document.querySelector("h1").textContent = d
      ? "Pok\xE9Price"
      : s
        ? "Pok\xE9Indizi"
        : i
          ? "Cultura generale"
          : "Pixelcard"),
    P("pokemon-parade", s),
    P("clue-stage", s && !a),
    P("question-prompt", !t && !s && !d && !i),
    P("clue-reveal", s && !!$.solution_image),
    P("culture-stage", l),
    P("population-phase", l),
    P("population-progress", l),
    l && wi(),
    s)
  ) {
    let C = $.clues || [];
    (JSON.stringify(C) !== w("clues").dataset.content &&
      ((w("clues").dataset.content = JSON.stringify(C)),
      w("clues").replaceChildren(...C.map((k, M) => D("p", `${M + 1}. ${k}`, "clue-dialog")))),
      $.solution_image &&
        ((w("clue-image").src = we.href + $.solution_image),
        (w("clue-image").alt = "Sprite di " + $.solution),
        (w("clue-caption").textContent =
          `${$.solution}${$.me ? " \xB7 " + ($.me.points || 0) + " punti" : ""}`)),
      $.me?.result === "correct" &&
        (w("feedback").textContent = `Hai vinto ${$.me.points} punti!`));
  }
  (P("skip-hint", t && !o && !r && !a),
    P("lobby", o),
    P(
      "question",
      !d &&
        !p &&
        !g &&
        !u &&
        !pz &&
        !al &&
        !sf &&
        !fb &&
        !pv &&
        !mu &&
        !cq &&
        (n || ((t || s || i) && e.phase === "reveal") || (s && a && !!$.solution_image)),
    ),
    P("price-stage", !!d && !a),
    P("chronology-stage", !!p),
    p && nr($, t),
    P("meadow-stage", !!g),
    g && ur($, t),
    P("puzzle-stage", !!pz),
    pz && window.goPuzzle?.($, t, { rpc: V, refresh: ne, error: Z }),
    P("identikit-stage", !!al),
    al && window.goIdentikit?.($, t, { rpc: V, refresh: ne, error: Z }),
    P("sushi-stage", !!sf),
    sf && window.goSushi?.($, t, { rpc: V, refresh: ne, error: Z }),
    P("flashback-stage", !!fb),
    fb && window.goFlashback?.($, t, { rpc: V, refresh: ne, error: Z }),
    P("punti-stage", !!pv),
    pv && window.goPunti?.($, t, { rpc: V, refresh: ne, error: Z }),
    P("music-stage", !!mu),
    mu && window.goMusic?.($, t, { rpc: V, refresh: ne, error: Z }),
    P("cartolina-stage", !!cq),
    cq && window.goCartolina?.($, t, { rpc: V, refresh: ne, error: Z }),
    window.goBonus?.($, t, { rpc: V, refresh: ne, error: Z }),
    window.goStandings?.($, t, { rpc: V, refresh: ne, error: Z }),
    P("vault-stage", !!u),
    Nr(!!(u || f)));
  let y = w("audio-control"),
    b = w("vault-audio");
  (u && y.parentNode !== b && b.append(y),
    !u && y.parentNode === b && document.body.append(y),
    u ? Cr($, t, { submit: (C) => V("answer", C), refresh: ne, update: Le }) : qn(),
    Rr(),
    Go(!!d && !a));
  let x =
    !p &&
    !g &&
    !u &&
    !pz &&
    !al &&
    !sf &&
    !fb &&
    !pv &&
    !mu &&
    !cq &&
    (a || m || (l ? t || c : (i && e.round > 0) || (!d && e.phase === "reveal")));
  (P("results", x),
    P("controls", t && !a),
    P("fullscreen", t),
    P("audio-control", !!u || (t && !o && !a && !i)),
    P("revoked", ie !== "play" && !t),
    P("card-wrap", t && !s && !d && !i),
    P("answer-form", !!$.me && n && !d && !i),
    P("population-match", l),
    P("paused", e.phase === "paused" && !l),
    (w("room-code").textContent = e.code),
    // cornice BisQuiz: nome corto della manche in corso (solo Cultura generale)
    (w("manche-name").textContent = i && !o ? (vi[$.chronology ? "chronology" : ki(e)]?.title ?? "").split(":")[0] : ""),
    (w("round").textContent = o
      ? "Lobby"
      : r
        ? `Manche ${e.manche}/${e.manche_total}`
        : d
          ? `Round ${d.round}/${d.total}`
          : s
            ? `Pok\xE9Indizi ${e.round - 6}/6`
            : i && a
                ? "Partita conclusa"
                : i
                  ? `${qr(e, $.chronology?.total).replace(/^\D+/, "").split(" \xB7")[0]} \xB7 manche ${e.manche}/${e.manche_total}` // nome nella cornice (#manche-name)
                  : `Carta ${e.round}/6`));
  let v = u ? "" : `${$.received}/${p?.participants ?? $.players.length} risposte inviate`;
  if (
    (l ? We(w("received"), v) : (w("received").textContent = v),
    p &&
      (w("chronology-count").textContent = $.chronology.correct ? "" : w("received").textContent),
    o)
  ) {
    w("big-code").textContent = e.code;
    let C = we.href + "play/?code=" + e.code;
    ((w("join-link").textContent = C),
      (w("join-link").href = C),
      Mr !== e.code &&
        ((Mr = e.code),
        Ir.default.toCanvas(w("qr"), C, { width: 280, margin: 4 }).catch((k) => Z(k.message))),
      w("lobby-players").replaceChildren(
        ...$.players.map((k) =>
          D(
            "span",
            `${k.connected ? "\u25CF" : "\u25CB"} ${k.nickname}${k.connected ? "" : " \xB7 disconnesso"}`,
            "player-chip" + (k.connected ? "" : " offline"),
          ),
        ),
      ));
  }
  let A = `${e.id}/${e.manche}/${e.round}`;
  (w("answer").dataset.round !== A &&
    ((Ut = !1),
    (w("answer").value = ""),
    (w("answer").dataset.round = A),
    (w("feedback").textContent = ""),
    (_ = null)),
    t &&
      !s &&
      !i &&
      !d &&
      e.round > 0 &&
      Qe !== e.round &&
      ((Qe = e.round),
      (Ye = null),
      (w("card").className = "card reset"),
      V("card", { room_id: K })
        .then(({ asset: C }) => {
          let k = new Image();
          ((k.onload = () => {
            Qe === e.round &&
              ((Ye = k),
              (w("pokemon").src = k.src),
              (w("card").style.aspectRatio = `${k.naturalWidth}/${k.naturalHeight}`),
              setTimeout(() => {
                $.room.round !== e.round ||
                  Qe !== e.round ||
                  ((w("card").className = ["question", "paused"].includes($.room.phase)
                    ? "card flipped"
                    : "card flipped revealed"),
                  Le());
              }, 250));
          }),
            (k.onerror = () => {
              ((Qe = 0), Z("Impossibile caricare la carta."));
            }),
            (k.src = we.href + C));
        })
        .catch((C) => {
          ((Qe = 0), Z(C.message));
        })),
    !n && e.round > 0 && !i && w("card").classList.add("revealed"));
  for (let C of document.querySelectorAll("[data-command]")) {
    let k = C.dataset.command;
    ((C.hidden = !(
      k === "end" ||
      (k === "start" && o) ||
      (k === "pause" &&
        (e.phase === "question" ||
          (i &&
            e.phase === "reveal" &&
            !!e.deadline &&
            !al &&
            !sf &&
            !(p && $.chronology.view === "solution")))) ||
      (k === "resume" && e.phase === "paused") ||
      (k === "next" && (r || (e.phase === "reveal" && !p && !g))) ||
      (k === "advance" && p && e.phase === "reveal" && $.chronology.view === "solution")
    )),
      k === "next" &&
        (C.textContent = r
          ? "Avanti"
          : u
            ? e.round === 6
              ? e.manche_total > 5
                ? "Avvia Identikit"
                : "Mostra podio"
              : "Prossima domanda"
            : d
              ? d.round === d.total
                ? "Mostra podio"
                : "Prossimo round"
              : i
                ? e.manche === 11
                  ? e.round === 6
                    ? "Mostra podio"
                    : "Prossima canzone"
                  : e.manche === 10
                    ? e.round === 6
                      ? e.manche_total > 10
                        ? "Avvia Moooseca!"
                        : "Mostra podio"
                      : "Prossima cartolina"
                    : e.manche === 9
                      ? e.round === 6
                        ? e.manche_total > 9
                          ? "Avvia Cartolina dal passato"
                          : "Mostra podio"
                        : "Prossimo paragone"
                      : e.manche === 8
                        ? e.round === 8
                          ? e.manche_total > 8
                            ? "Avvia Punti di vista"
                            : "Mostra podio"
                          : "Prossima notizia"
                        : e.manche === 7
                          ? e.round === 3
                            ? e.manche_total > 7
                              ? "Avvia Flashback"
                              : "Mostra podio"
                            : "Prossima ondata"
                          : e.manche === 6
                            ? e.round === 6
                              ? e.manche_total > 6
                                ? "Avvia All you can quiz"
                                : "Mostra podio"
                              : "Prossimo sospettato"
                            : e.manche === 3
                              ? e.round === 5
                                ? e.manche_total > 3
                                  ? "Avvia Prato fiorito"
                                  : "Mostra podio"
                                : "Prossima immagine"
                              : e.round === 10
                                ? "Avvia Cronologia"
                                : "Prossimo confronto"
                : e.round === 6
                  ? "Avvia Pok\xE9Indizi"
                  : "Prossima domanda"));
  }
  if (
    (P("vault-pages", !i && !!f && $.players.length > Lr()),
    (i && a) || (vn(null), window.goFinale?.(null)),
    x)
  ) {
    let C = a
        ? "Podio finale"
        : i && !c
          ? "Classifica attuale"
          : d
            ? "Classifica intermedia"
            : "Soluzione e classifica",
      k = c
        ? `${$.population.countries[$.population.values[1] > $.population.values[0] ? 1 : 0].name} ha pi\xF9 abitanti (${new Intl.NumberFormat("it-IT").format(Math.max(...$.population.values))}, stima ${$.population.year}).`
        : $.solution
          ? `\xC8 ${$.solution}!`
          : "",
      M = $.players.find((I) => I.user_id === Be?.id),
      S = M ? `${M.nickname}: ${M.score} punti \xB7 posizione ${M.rank}` : "";
    for (let [I, de] of [
      ["results-title", C],
      ["solution", k],
      ["personal", S],
    ]) {
      let G = w(I);
      l ? We(G, de) : (G.textContent = de);
    }
    i && Pr !== e.id && (Rn.clear(), (Pr = e.id));
    let L = w("ranking");
    L.hidden = i && a;
    let O = l
      ? JSON.stringify([e.id, $.players.map((I) => [I.user_id, I.nickname, I.score, I.rank])])
      : "";
    if (
      ((!l || L.dataset.content !== O) &&
        ((L.dataset.content = O),
        L.replaceChildren(
          ...(f ? Ci($.players) : $.players).map((I) => {
            let de = i ? (Rn.get(I.user_id) || I.rank) - I.rank : 0,
              G = D("li", "", de > 0 ? "rank-up" : de < 0 ? "rank-down" : "");
            return (
              G.append(
                D(
                  "span",
                  `${I.rank}. ${I.nickname}${de > 0 ? " \u25B2" : de < 0 ? " \u25BC" : ""}`,
                ),
                D("strong", `${I.score} pt`),
              ),
              G
            );
          }),
        ),
        (Rn = new Map($.players.map((I) => [I.user_id, I.rank])))),
      w("podium").replaceChildren(),
      a && i)
    )
      (w("music").pause(),
        window.goFinale
          ? window.goFinale($, t, { rpc: V, refresh: ne, error: Z, me: M })
          : vn($, t, M));
    else if (a) {
      w("music").pause();
      let I = f ? _n($.players) : null,
        de = f ? [...I.values()].map((G) => G[0]) : $.players.filter((G) => G.rank <= 3);
      for (let G of de) {
        let et = D("div", "", "winner"),
          Ue = I?.get(G.rank);
        (et.append(
          D(
            "span",
            G.rank === 1
              ? (Ue?.length ?? $.players.filter((vt) => vt.rank === 1).length) > 1
                ? "Vincitore ex aequo"
                : "Vincitore"
              : `${G.rank}\xB0 posto`,
          ),
          D("strong", f && Ue.length > 1 ? `${Ue.length} a pari merito` : G.nickname),
          D("span", `${G.score} punti`),
        ),
          w("podium").append(et));
      }
    }
  }
  (d && !a && Ho($, t), Un(), Le());
}
var Re = 0,
  Lr = () => (window.innerHeight < 460 ? 2 : 4);
function Ci(e) {
  let t = Lr(),
    n = Math.max(1, Math.ceil(e.length / t));
  return (
    (Re = Math.min(Re, n - 1)),
    (w("vault-prev").disabled = Re === 0),
    (w("vault-next").disabled = Re === n - 1),
    (w("vault-page").textContent = `${Re + 1} / ${n}`),
    e.slice(Re * t, (Re + 1) * t)
  );
}
for (let [e, t] of [
  ["vault-prev", -1],
  ["vault-next", 1],
])
  w(e).addEventListener("click", () => {
    ((Re += t), Xe());
  });
window.addEventListener("resize", () => {
  $?.vault && $.room.phase === "finished" && Xe();
});
function Le() {
  if (!$) return;
  let e = $.room,
    t = Dn(),
    n = e.phase === "question" ? Math.max(0, new Date(e.starts_at).getTime() - Date.now() - Dt) : 0,
    o = n > 0;
  P("clue-intro", e.manche === "clues" && e.round === 7 && o);
  let r = Math.ceil((o ? n : t) / 1e3);
  if (
    (e.quiz === "culture" && xi(e.phase === "intro" ? ki(e) : "", e, $.can_control),
    window.goSigla?.($, $.can_control, { rpc: V, refresh: ne, error: Z, icon: (id) => vi[id]?.icon }),
    window.goTutorial?.($, $.can_control, { rpc: V, refresh: ne, error: Z, id: e.quiz === "culture" && ki(e) }),
    $.population && e.phase !== "finished")
  ) {
    We(w("seconds"), `${r}s`);
    let s = w("population-countdown"),
      i = !$.can_control && o;
    ((s.hidden = !i),
      i &&
        s.lastElementChild.textContent !== String(r) &&
        (s.lastElementChild.textContent = String(r)),
      We(
        w("population-phase"),
        e.phase === "paused"
          ? "In pausa"
          : o
            ? "Preparati"
            : $.population.values
              ? "Rivelazione"
              : "",
      ),
      w("question").toggleAttribute("data-urgent", e.phase === "question" && !o && r <= 5));
    let c = w("population-progress");
    (c.toggleAttribute("data-hidden-progress", !!$.population.values),
      (c.firstElementChild.style.transform = `scaleX(${Math.min(1, t / $.duration_ms)})`));
  } else
    w("seconds").textContent !== (o ? "Pronti\u2026" : `${r}s`) &&
      (w("seconds").textContent = o ? "Pronti\u2026" : `${r}s`);
  let a = e.phase === "question" && !o && t > 0 && !$.me?.done && !le;
  ($.can_control &&
    (document.querySelector('[data-command="pause"]').disabled = !!$.population && o),
    (w("answer").disabled = w("submit").disabled = !a));
  for (let s of w("population-match").querySelectorAll("button"))
    s.disabled = !a || $.can_control || !$.me;
  if (
    ($.vault &&
      e.phase !== "finished" &&
      (Ar(t, n),
      window.goPeloTick?.($, t),
      $.can_control &&
        (document.querySelector('[data-command="next"]').hidden =
          e.phase !== "reveal" || t > 500 || !t)),
    $.chronology && e.phase !== "finished" && or($, t, a, n),
    $.meadow && e.phase !== "finished" && dr($, t, a, n),
    $.puzzle && e.phase !== "finished" && window.goPuzzleTick?.($, t, n),
    $.identikit && e.phase !== "finished" && window.goIdentikitTick?.($, t, n),
    $.sushi && e.phase !== "finished" && window.goSushiTick?.($, t, n),
    $.flashback && e.phase !== "finished" && window.goFlashbackTick?.($, t, n),
    $.punti && e.phase !== "finished" && window.goPuntiTick?.($, t, n),
    $.music && e.phase !== "finished" && window.goMusicTick?.($, t, n),
    $.cartolina && e.phase !== "finished" && window.goCartolinaTick?.($, t, n),
    $.price &&
      e.phase !== "finished" &&
      (Ko($, t, o, n, a && !!$.me && !$.can_control),
      $.can_control &&
        (document.querySelector('[data-command="pause"]').hidden = o || e.phase !== "question")),
    !$.price && e.manche !== "clues" && Ye && ["question", "paused"].includes(e.phase))
  ) {
    let s = Sr + ((bi - Sr) * t) / 3e4,
      i = Math.ceil(310 / s),
      c = Math.round((i * Ye.naturalHeight) / Ye.naturalWidth),
      l = w("pixels");
    (l.width !== i || l.height !== c) &&
      ((l.width = i), (l.height = c), l.getContext("2d").drawImage(Ye, 0, 0, i, c));
  }
  (e.phase === "question" || (e.quiz === "culture" && e.phase === "reveal" && e.deadline)) &&
    t === 0 &&
    !Ut &&
    !Ot &&
    ((Ut = !0), ne());
}
setInterval(Le, 100);
window.addEventListener("offline", () => {
  K && !Oe && ke("Connessione assente. Riconnessione automatica al ritorno della rete.");
});
window.addEventListener("online", () => {
  Be && K && !Oe ? (ne(), zt()) : Oe || On().catch((e) => Z(e.message));
});
document.addEventListener("visibilitychange", () => {
  document.visibilityState === "visible" &&
    (K && !Oe
      ? (ne(), ae?.readyState !== WebSocket.OPEN && zt())
      : te && lt().catch((e) => Z(e.message)));
});
On().catch((e) => Z(e.message));
document.addEventListener("keydown", async (e) => {
  if (
    !(
      !e.shiftKey ||
      e.key.toLowerCase() !== "n" ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.repeat ||
      e.isComposing ||
      le
    ) &&
    !e.target?.closest?.(
      'input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"]',
    ) &&
    !(ie === "play" || !$?.can_control || !["question", "paused", "reveal"].includes($.room.phase))
  ) {
    (e.preventDefault(), (le = !0));
    try {
      (await V("command", { room_id: K, revision: $.room.revision, command: "skip_round" }),
        await ne());
    } catch (t) {
      (Z(t.message), await ne());
    } finally {
      le = !1;
    }
  }
});
// Lettura dello stato per la colonna sonora (musica.js): sola lettura, nessun effetto sul gioco
window.gokuMusica = () =>
  $ && {
    host: !!$.can_control,
    manche: $.chronology ? "chronology" : ki($.room),
    phase: $.room.phase,
    leftMs: Dn(),
    durationMs: $.duration_ms || 3e4,
    received: $.received || 0,
    total: $.players.length,
    key: $.room.deadline,
  };
