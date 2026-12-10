# Sigla "Bisquiz" (prima della manche 1)

Cartone anni '30 di ~37 s con 11 manche (timeline `endOf(n)` = 23,8 + 0,8·n s × `SLOW` = 1,18; ogni scritta resta ≥ 1 s + 0,4 s a parola, una carta ogni 2 battiti; storyboard in [sigla-storyboard.md](sigla-storyboard.md); palette prugna/cioccolato/biscotto/miele/crema, esportato da `sigla-audio.js`: `timeScale(1/SLOW)`, musica più lenta, cue di `sigla.js` moltiplicati per `SLOW`) con Biscotto presentatore: sipario, logo, carte-manche, 3-2-1, "SI COMINCIA!", iride che si riapre sul cartello della manche 1.

- File: `sigla.js` (scene GSAP), `sigla.css` (palette carta/velluto, pellicola, iride), `sigla-audio.js` (musica swing e rumori sintetizzati con WebAudio, nessun file audio).
- Server (`server/worker-index.js`): entrando nell'intro della manche 1 salva `r.sigla_at`; `publicRoom` manda `sigla` = manche che si giocheranno davvero (id + nome) solo in quell'intro. Comando `skip_sigla` (solo host) sposta `sigla_at` nel passato: tutti gli schermi chiudono insieme.
- Client: `src/10-partita-fasi.js` chiama `window.goSigla(snap, can_control, tools)` a ogni render. Il tempo della sigla = `server_now - sigla_at`, quindi TV e telefoni vanno insieme e un ricaricamento riprende al punto giusto. Icone dalle tabella `vi` di app.js.
- Audio solo sull'host; con "riduci animazioni" la sigla non parte.
- Pose nuove di Biscotto in `mascot.js` (`point`, `bow`, `cheer`, `count`, `mouth`): la posa si calcola dal tempo della timeline (`poseAt`), quindi il seek è sicuro.
- Durate e posizioni: `measure()` (verticale vs orizzontale); in orizzontale il CSS alza Biscotto e i numeri.
- Prova veloce: crea stanza via rpc, `start`, apri `/admin/?room=…`; nel pannello browser nascosto le animazioni sono ferme: muovi la timeline a mano con `gsap.globalTimeline.getChildren()` + `seek(t)`.

## Versione 3 (dicembre 2026)
- Apertura a iride con rumore di proiettore; lettere del logo sempre più fitte e botto finale (onda d'urto, stelline, applauso).
- Occhio di bue (`.sg-spot`, disegnato piccolo e ingrandito con `scale`) su Biscotto mentre parla, poi sulla carta in primo piano.
- Parola chiave delle battute: scrivila con `*` davanti (`'*Bisquiz!'`), esce evidenziata a miele con un colpetto.
- Carte: la prima gira di 1,5 giri, l'ultima ha il rullo di tamburi; entrambe durano 3 battiti (1,2) invece di 2.
- 3-2-1 dentro un disco da inizio pellicola (`.sg-leader`) con spicchio che gira; lampo crema e pioggia di briciole su "SI COMINCIA!".
- Suoni nuovi in `sigla-audio.js`: `projector`, `applause`, `spot`, `roll`.
- Prova locale: `mockup/sigla-prova.html` (non va online); `?t=12` parte dal secondo 12, `?n=7` cambia il numero di manche. Nel pannello nascosto metti in pausa la timeline e usa `tl.time(t)` (non pausarla prima che giri un fotogramma).
