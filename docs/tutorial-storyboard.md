# Storyboard tutorial delle manche (da approvare)

**Obiettivo:** prima della schermata d'intro di ogni manche, un mini-cartone che *mostra* le regole mentre succedono: un dito finto gioca una risposta finta sul telefono disegnato. Stesso mondo della sigla: cartone anni '30, pellicola, iride, Biscotto presentatore, palette prugna/cioccolato/biscotto/miele/crema.

## Regole comuni (motore condiviso)

- **Struttura fissa:** iride che si apre (0,8 s) → **3 sezioni** → «Tocca a voi!» (1,2 s) → l'iride si chiude e si riapre sulla schermata d'intro della manche (titolo + 3 regole + Avanti).
  1. **Cosa vedi** (la scena sulla TV) · 2. **Col dito** (cosa si fa sul telefono) · 3. **Punti** (come si fanno, con il contatore che sale).
- **Una cosa sola in movimento alla volta:** quando si muove il dito, Biscotto e la scritta stanno fermi; quando parla Biscotto, il dito aspetta.
- **Scritte:** una per volta, al massimo ~7 parole, a schermo almeno **1 s + 0,4 s a parola**; la parola chiave esce a miele con un colpetto (come `*parola` nella sigla). Mai due scritte insieme. Tre pallini in alto dicono in che sezione siamo (1·2·3).
- **Il dito:** mano guantata da cartone (bianca, contorno cioccolato). Prima di toccare si alza un po' (anticipazione), il tocco schiaccia il pulsante (squash) e lascia un'onda crema; nel trascinare il piatto/la carta si allunga un poco (stretch).
- **Ritmo:** swing a ~128 BPM (un battito ≈ 0,47 s). Ogni sezione parte su un battito; tocchi e "ding" cadono sui battiti.
- **Suoni (solo host, Tone.js):** jingle di 2 battute all'apertura, tappeto leggero di spazzole e contrabbasso, poi effetti a tempo: tocco (legnetto), giusto (ding), sbagliato (trombone giù), punti (monetine), trascinamento (fruscio). Chiusura con accordo di ottoni.
- **Impaginazione:**
  - *Telefono (verticale):* scritta in alto, telefono disegnato al centro (~60% dell'altezza), Biscotto piccolo in basso a sinistra.
  - *TV (orizzontale):* a sinistra la scena della TV in piccolo, a destra il telefono disegnato in grande, Biscotto tra i due; scritta in alto al centro.
  - Niente scroll, niente scritte sovrapposte, solo `transform` e `opacity`.
- **Dati finti e sempre uguali** (nessuna risposta vera della partita). Durate sotto: secondi a schermo, iride e chiusura comprese.
- **Salta:** solo l'host (pulsante «Salta» sulla TV), tutti gli schermi chiudono insieme. Con «riduci animazioni»: niente tutorial, subito la schermata delle regole.
- **Manche 1:** sigla → stacco → tutorial di Popolazione → intro.

## Le 11 manche

### 1 · Popolazione (~13 s)
| Sezione | Cosa si vede / cosa fa il dito | Scritta |
|---|---|---|
| Cosa vedi | Due carte-paese cadono e rimbalzano: Italia · Canada | «Due paesi: chi ha **più abitanti**?» |
| Col dito | Il dito tocca *Italia*: la carta si schiaccia, ding, compare «59 mln» contro «40 mln». La barra dei 15 s si svuota sopra | «**Tocca** il paese giusto» |
| Punti | Replay veloce: tocco subito → 150; tocco tardi → 90. Monetine | «Più sei **veloce**, più punti: fino a 150» |

### 2 · Cronologia (~15 s)
| Sezione | Cosa si vede / cosa fa il dito | Scritta |
|---|---|---|
| Cosa vedi | 4 eventi mescolati: Colosseo, Colombo, Luna, Smartphone | «Metti in **ordine** 4 eventi» |
| Col dito | Il dito trascina le carte una alla volta dal più antico al più recente; ogni carta si allunga mentre vola e si incastra | «**Trascina**: dal più antico al più recente» |
| Punti | 3 carte giuste diventano miele (+50 l'una), una no. Totale 150 | «**50 punti** per ogni posto giusto» |

### 3 · Il Museo (~19 s)
| Sezione | Cosa si vede / cosa fa il dito | Scritta |
|---|---|---|
| Cosa vedi | Un quadro finto coperto di tessere; ogni 2 s se ne gira una | «Un **quadro** si scopre a pezzi» |
| Col dito | Il dito scrive «La Gioconda» (con un errore: «Giocnda») → accettato. 3 cuori = 3 tentativi. Accanto: solo «Leonardo» → mezzo cuore miele, «metà punti» | «Scrivi il **titolo**: 3 tentativi» |
| Punti | Il cronometro si ferma: secondi rimasti ×3, +30 a chi è primo. Poi gli ultimi 5 s: compaiono 4 titoli, il dito ne tocca uno → 20 | «Prima indovini, **più punti**» · «Ultimi 5 secondi: scegli tra **4**» |

### 4 · Prato fiorito (~16 s)
| Sezione | Cosa si vede / cosa fa il dito | Scritta |
|---|---|---|
| Cosa vedi | Domanda finta «Paesi in Europa» e 6 boccioli | «Trova le **5 risposte** giuste» |
| Col dito | Il dito tocca Francia, Spagna, Grecia: i fiori sbocciano. Si avvicina a «Brasile», che diventa un'ortica: il dito si ritrae di scatto | «Attento all'**ortica**: il round vale 0» |
| Punti | Ogni fiore salvo +40, tutte e 5 per primo: +40 | «**40 punti** a fiore, +40 se sei primo» |

### 5 · Per un pelo (~14 s)
| Sezione | Cosa si vede / cosa fa il dito | Scritta |
|---|---|---|
| Cosa vedi | Domanda finta «Quanto è alta la Torre Eiffel?» | «Una domanda, una **cifra**» |
| Col dito | Il dito batte 3-0-0 sul tastierino e preme Invia. Barra dei 20 s | «Scrivi la tua **stima**» |
| Punti | Righello: 300 accanto alla soluzione 330, freccia vicina = tante monetine; un'altra stima lontana = poche | «Più sei **vicino**, più punti: fino a 200» |

### 6 · Identikit (~20 s)
| Sezione | Cosa si vede / cosa fa il dito | Scritta |
|---|---|---|
| Cosa vedi | Sagoma nera di un VIP finto sulla TV; arrivano gli indizi uno dopo l'altro, con il valore che scende 250 → 200 → 150 | «Chi è la **sagoma**? Un indizio ogni 11 s» |
| Col dito | Il dito scrive un nome quasi giusto → «Quasi!», nessuna vita persa; poi quello giusto → sagoma svelata. 3 cuori in alto | «Scrivi il nome: **3 vite**» |
| Punti | Monetine 250 al primo indizio; +50 a chi è primo. Biscotto fa «shh» | «Prima lo prendi, più vale. **Non svelarlo!**» |

### 7 · All you can quiz (~22 s)
*Sostituisce le 5 schede di regole che c'erano (22 s di testo). L'annuncio dei tavoli e il 3-2-1 prima di ogni ondata restano.*
| Sezione | Cosa si vede / cosa fa il dito | Scritta |
|---|---|---|
| Cosa vedi | Nastro con piatti-parola e 3 tavoli (tavoli finti: Frutta · Colori · Animali). 3 ondate da 40 s | «Piatti sul nastro, **3 tavoli**» |
| Col dito | Il dito trascina «Mela» su Frutta (+25), poi altre 3 di fila → +35. Poi tocca un'esca → −15, trombone. Nigiri d'oro su un tavolo: ×2 per 10 s. Wasabi: lo schermo trema, lucchetto 5 s | «**Trascina** il piatto sul tavolo» · «Esca o errore: **−15**» · «Oro: **×2**. Wasabi: bloccato **5 s**» |
| Punti | Il miglior chef dell'ondata prende il cappello: +75 | «Miglior chef dell'ondata: **+75**» |

### 8 · Flashback (~16 s)
| Sezione | Cosa si vede / cosa fa il dito | Scritta |
|---|---|---|
| Cosa vedi | Titolo di giornale finto «L'uomo cammina sulla Luna» | «Una notizia: **che anno** era?» |
| Col dito | Il dito trascina la barra fino al 1970, poi tocca −1 −1 → 1968, Invia. Barra dei 30 s | «Barra o tasti, poi **Invia**» |
| Punti | Soluzione 1969: 1 anno di errore = 197. Accanto: 50 anni di errore = 0 | «Esatto **200**, −3 per ogni anno sbagliato» |

### 9 · Punti di vista (~17 s)
| Sezione | Cosa si vede / cosa fa il dito | Scritta |
|---|---|---|
| Cosa vedi | Autobus blu (12 m) accanto a una sagoma rosa di giraffa | «Quanto è **grande** la sagoma?» |
| Col dito | Il dito sposta la barra, poi due dita allargano la sagoma; Invia; poi «Annulla» e un ritocco (si può cambiare fino alla fine dei 45 s) | «Barra o **due dita**, poi Invia» |
| Punti | Misura esatta 200, sotto l'1% di errore +50; errore della metà → 0 | «Esatto **200**, +50 se sbagli meno dell'1%» |

### 10 · Cartolina (~18 s)
| Sezione | Cosa si vede / cosa fa il dito | Scritta |
|---|---|---|
| Cosa vedi | Una cartolina d'epoca finta arriva in volo | «Da **dove** e da **quando**?» |
| Col dito | Il telefono disegnato **ruota in orizzontale**; il dito mette il pin sulla cartina, gira la rotella dell'anno, Invia | «Gira il telefono, metti il **pin**, scegli l'anno» |
| Punti | Due contatori: anno fino a 200, luogo fino a 200, doppio centro +50 | «Fino a **200 + 200**, +50 per il centro» |

### 11 · Moooseca! (~18 s)
| Sezione | Cosa si vede / cosa fa il dito | Scritta |
|---|---|---|
| Cosa vedi | Strumenti che entrano uno per giro: batteria → basso → piano → voce (icone che si accendono a tempo) | «Una canzone, **uno strumento** alla volta» |
| Col dito | Il dito cerca «Vola…», tocca il suggerimento, Invia. Sopra: 10 s di musica, poi 10 s a musica ferma | «Cerca la canzone e **Invia**» |
| Punti | Monetine: 300 al primo strumento, 250 al secondo, 200 al terzo… | «Prima la indovini, **più vale**: fino a 300» |

## Prestazioni e prove
- Un solo tutorial nel DOM, creato all'inizio e distrutto alla fine (`kill` della timeline). Biscotto fermo si ridisegna a 12 fps con il `frame()` di `sigla.js`.
- Misura con Playwright e CPU 4× e 6×. Solo se una manche scatta in modo misurabile: prova in video (< 300 KB), tenuto solo se va meglio.
- Prima di pubblicare: 11 video webm (390×844) + `mockup/tutorial-prova.html?m=N` (in locale, non va online).
