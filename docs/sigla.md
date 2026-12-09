# Sigla "Bisquiz" (prima della manche 1)

Cartone anni '30 di ~22 s (timeline 18,4 s × `SLOW` = 1,18, esportato da `sigla-audio.js`: `timeScale(1/SLOW)`, musica più lenta, cue di `sigla.js` moltiplicati per `SLOW`) con Biscotto presentatore: sipario, logo, carte-manche, 3-2-1, "SI COMINCIA!", iride che si riapre sul cartello della manche 1.

- File: `sigla.js` (scene GSAP), `sigla.css` (palette carta/velluto, pellicola, iride), `sigla-audio.js` (musica swing e rumori sintetizzati con WebAudio, nessun file audio).
- Server (`server/worker-index.js`): entrando nell'intro della manche 1 salva `r.sigla_at`; `publicRoom` manda `sigla` = manche che si giocheranno davvero (id + nome) solo in quell'intro. Comando `skip_sigla` (solo host) sposta `sigla_at` nel passato: tutti gli schermi chiudono insieme.
- Client: `src/10-partita-fasi.js` chiama `window.goSigla(snap, can_control, tools)` a ogni render. Il tempo della sigla = `server_now - sigla_at`, quindi TV e telefoni vanno insieme e un ricaricamento riprende al punto giusto. Icone dalle tabella `vi` di app.js.
- Audio solo sull'host; con "riduci animazioni" la sigla non parte.
- Pose nuove di Biscotto in `mascot.js` (`point`, `bow`, `cheer`, `count`, `mouth`): la posa si calcola dal tempo della timeline (`poseAt`), quindi il seek è sicuro.
- Durate e posizioni: `measure()` (verticale vs orizzontale); in orizzontale il CSS alza Biscotto e i numeri.
- Prova veloce: crea stanza via rpc, `start`, apri `/admin/?room=…`; nel pannello browser nascosto le animazioni sono ferme: muovi la timeline a mano con `gsap.globalTimeline.getChildren()` + `seek(t)`.
