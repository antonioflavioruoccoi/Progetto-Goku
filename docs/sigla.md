# Sigla "Bisquiz" (prima della manche 1)

Cartone anni '30 di ~37 s con 11 manche (timeline `endOf(n)` = 23,8 + 0,8·n s × `SLOW` = 1,18; ogni scritta resta ≥ 1 s + 0,4 s a parola, una carta ogni 2 battiti; storyboard in [sigla-storyboard.md](sigla-storyboard.md); palette prugna/cioccolato/biscotto/miele/crema, esportato da `sigla-audio.js`: `timeScale(1/SLOW)`, musica più lenta, cue di `sigla.js` moltiplicati per `SLOW`) con Biscotto presentatore: sipario, logo, carte-manche, 3-2-1, "SI COMINCIA!", iride che si riapre sul cartello della manche 1.

- File: `sigla.js` (scene GSAP), `sigla.css` (palette carta/velluto, pellicola, iride), `sigla-audio.js` (musica swing e rumori sintetizzati con Tone.js, nessun file audio).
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

## Versione 4 (dicembre 2026)
- Audio con **Tone.js** (`assets/vendor/tone.min.js`, v15.1.22, build/Tone.js di npm): `sigla-audio.js` lo carica da solo e solo sull'host alla prima sigla (i telefoni non scaricano i 345 KB); il tempo perso a caricarlo viene recuperato (`late`). Band: tromba con vibrato, sezione ottoni, sax, pianoforte stride, contrabbasso pizzicato a passeggio (MonoSynth + PluckSynth), spazzole, ride, charleston, cassa felpata; riverbero da sala come mandata, compressore e limitatore. Strumenti nuovi a ogni avvio, `stopSigla` sfuma e li butta via (`token` ferma un avvio ancora in caricamento).
- Mix misurato con una registrazione offline (Tone.Offline): RMS ≈ -20 dB, picco -0,4 dBFS, nessun salto > 6 dB ai cue tranne "SI COMINCIA!" dopo la pausa (voluto).
- Orizzontale: il logo restava sotto la mantovana e tagliato nel primo piano (non voluto); ora `logoY` lo tiene sotto la mantovana e `logoZoom` lo rimpicciolisce durante lo zoom. Ventaglio un po' più in basso (`fanY`).
- Palco: assi in prospettiva con toni alterni e venature, luce calda al centro e ribalta con lampadine (solo CSS, `.sg-floor::before/::after`); in orizzontale è più alto così Biscotto ci sta sopra.
- Controllo visivo con Playwright (fuori dal progetto): screenshot ai secondi 0-35 in 1280×720 e 390×844 di `mockup/sigla-prova.html` + errori della console.

## Correzione prestazioni (11 dicembre 2026)
- Bug: preparare tutte le ~3000 note all'avvio bloccava lo schermo 2,6 s (CPU 4× più lenta); GSAP poi restava indietro per sempre (desync con i telefoni) e le prime note finivano nel passato.
- Ora: `prepareSigla()` (chiamata da `goSigla` sull'host in `lobby`) carica Tone.js, crea la band e la fa suonare una volta a volume zero; `playSigla` mette le note in coda e le passa a Tone.js 0,5 s prima, ogni 100 ms (note già passate saltate).
- `frame()` in `sigla.js` riallinea la timeline all'orologio se sbaglia di oltre 0,1 s (dopo qualsiasi blocco, su ogni schermo) e ridisegna Biscotto a 12 fps.
- Misura: `perf` con Playwright e `Emulation.setCPUThrottlingRate` (4× e 6×): ritardo della timeline costante, nessun blocco oltre ~0,2 s dopo l'avvio.
- Audio che spesso non si sentiva: lo sblocco ascoltava un solo `pointerdown` (su iPhone/iPad non vale come gesto; dopo una lunga attesa in sala il browser può sospendere l'audio). Ora `loadTone` riprova `resume()` a ogni pointerdown/pointerup/touchend/click/keydown finché l'audio non è acceso. Le note passano a Tone.js con 1 s di anticipo (max 40 ogni 100 ms) tramite l'orologio di Tone (`ctx.setInterval`, in un worker), che non rallenta come `setInterval` a pagina occupata o in secondo piano.
- Gli avvisi "AudioContext is suspended" al caricamento vengono dalla prova a volume zero degli strumenti: innocui.

## Condivisi col tutorial delle manche (12 dicembre 2026)
- `frame(s)` e `poseAt(t, s)` lavorano su uno stato passato da fuori (`s.slow = 1` per il tutorial); `siglaSeconds(n)` = durata a schermo, il tutorial della manche 1 parte lì ([tutorial.md](tutorial.md)).
- `stopSigla(true)` non butta la band: resta pronta per il tutorial che segue (niente blocco all'avvio).
- `music` accetta `lead`: melodia e ottoni solo nei primi `lead` secondi, poi tappeto di spazzole e contrabbasso. Effetti nuovi: `tap`, `type`, `ding`, `coin`, `buzz`.
- Misura: anche la sigla ha un blocco di ~1,3 s all'avvio dell'audio con CPU 4× (solo host).
- Audio che si inceppava o si fermava (12 dicembre): Tone.js ora usa un contesto con `latencyHint: 'playback'` (buffer più grande: niente buchi sui PC/TV lenti; le note sono già programmate 1 s prima, la sincronia non cambia). `stopSigla(true)` tiene la band solo se non ha note ancora in arrivo (`r.last`): saltando la sigla a metà, la sua musica non suona più sopra al tutorial.
