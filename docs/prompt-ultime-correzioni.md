# Prompt: ultime correzioni BisQuiz (avanzo del 12/12/2026)

> Da incollare in una sessione nuova. Lavora su `main`, leggi `AGENTS.md` e `docs/prompt-correzioni-manche.md`.

Fai quello che in `docs/prompt-correzioni-manche.md` non è segnato "Fatto" qui sotto, più l'audio residuo. Poi `node build.mjs`, `node --test server/`, prova a 375×812 e 1920×1080, pubblica.

## Fatto (NON ancora guardato nel browser: controllalo per primo)
- Audio: effetti condividono un solo AudioContext (`window.bqAC`: round-kit, finale, punti, cartolina, bonus, Museo); musiche `audio/musica/*.m4a` a 96k (2,3 → 1,5 MB).
- Il Museo: segnaposto "Titolo o pittore".
- Lobby: PIN color prugna.
- All you can quiz: nome manche non troncato sul telefono; carte ordine più larghe, niente parole spezzate.

## Audio residuo (solo se lagga ancora: chiedi dove, quale telefono/TV, quale manche)
- Mai misurati i long task. Misurali con PerformanceObserver mentre suona la musica.
- `sigla-audio.js` (Tone.js, sintesi dal vivo): pre-renderizzare con OfflineAudioContext.
- `music.js` (Moooseca!): 3 tag `<audio>` risincronizzati ogni volta che sbagliano di 0,35 s; su iPhone meglio buffer WebAudio programmati con `currentTime`.
- `musica.js` usa ancora un contesto suo (si mette in pausa da solo): lasciarlo così se non serve.

## Correzioni residue
- Tutto il punto 1 (timer unico, barra, fumetto, Invia, "N/M risposte", testata schermo grande, fasce vuote, testi ≥13px, titolo "Cultura generale" in lobby, emoji in `finale.js`).
- Punto 2: tutte le manche, tranne le voci elencate in "Fatto".
- Punto 3 (schermate non controllate).
