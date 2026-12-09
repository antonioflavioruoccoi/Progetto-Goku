# Audit di game design: le 11 manche di BisQuiz

Data: 7 dicembre 2026. Fonte: il codice (`server/modules/`, client delle manche, `docs/`).

**Come leggere:** le regole sono lette dal codice. Voti, noia e durate sono **ipotesi**: nessuna partita di prova è stata osservata. Voti da 1 a 5: **D** divertimento, **C** coinvolgimento, **O** originalità, **A** accessibilità, **B** bilanciamento.

## Verdetto

Il materiale è buono e vario nella veste, meno nella sostanza. Il problema non è che manchino idee: **la partita è troppo lunga, si siede nel finale e il punteggio non pesa le manche allo stesso modo.** Prima di aggiungere manche, conviene accorciare, riordinare e dare spettacolo alle soluzioni.

| # | Manche | D | C | O | A | B | Punti max |
|---|---|---|---|---|---|---|---|
| 1 | Popolazione | 3 | 3 | 2 | 5 | 3 | 1500 |
| 2 | Cronologia | 3 | 3 | 2 | 4 | 2 | 1000 |
| 3 | Il Museo | 3 | 3 | 3 | 2 | 3 | ≈1200–1600 |
| 4 | Prato fiorito | 4 | 4 | 4 | 4 | 4 | 1200 |
| 5 | Per un pelo | 3 | 3 | 2 | 4 | 2 | 1200 |
| 6 | Identikit | 4 | 3 | 3 | 3 | 3 | 1800 |
| 7 | All you can quiz | 5 | 5 | 4 | 3 | 3 | ≈1600+ |
| 8 | Flashback | 2 | 2 | 2 | 5 | 3 | 1600 |
| 9 | Punti di vista | 3 | 2 | 4 | 3 | 3 | 1500 |
| 10 | Cartolina | 3 | 2 | 3 | 3 | 1 | 2700 |
| 11 | Moooseca! | 4 | 4 | 3 | 3 | 3 | 1800 |

## Problemi trasversali

1. **Durata stimata 80–90 minuti.** Per un party game è il doppio di quello che un gruppo regge.
2. **Calo nel finale.** Flashback, Punti di vista e Cartolina (8, 9, 10) sono tre prove consecutive "muovi il cursore e aspetta", senza Biscotto e con soluzione che avanza solo a mano.
3. **Quattro manche su undici sono stime numeriche** (Per un pelo, Flashback, Punti di vista, Cartolina).
4. **Pesi disuguali:** Cartolina vale 2,7 volte Cronologia.
5. **Chi si scollega può bloccare tutti:** nelle manche senza controllo di presenza (es. Popolazione) il round finisce in anticipo solo se rispondono *tutti* gli iscritti.
6. **Bonus "primo a rispondere"** deciso dall'ordine di arrivo al server: premia chi ha la rete migliore.
7. **Doppioni fra manche:** Titanic, Wall Street 1929, Luna, Chernobyl, Muro di Berlino e Regno d'Italia stanno sia in Cronologia sia in Flashback. Chi ha giocato la 2 ha la risposta della 8.
8. **Codice morto:** il round `shades` non è nell'ordine di gioco (segnalato, non cancellato).

## Manche per manche

Legenda: **QW** quick win · **MS** miglioramento sostanziale · **II** idea innovativa.

### 1. Popolazione
10 duelli fra due Paesi, 15 s, fino a 150 punti secondo la velocità.
- **Forte:** si capisce in un secondo, ottima apertura. **Debole:** è un testa o croce; tirare a caso e subito rende.
- **Noia:** 10 s di soluzione per 10 volte. **Multiplayer:** vedi problema 5.
- **Biscotto:** c'è; fargli commentare le scelte del gruppo ("7 su 8 hanno detto Nigeria…").
- **QW:** soluzione 6 s invece di 10; escludere dall'attesa chi è scollegato.
- **MS:** ultimi 2 duelli a punti doppi.
- **II:** "Contro il branco": bonus se hai ragione e sei in minoranza.

### 2. Cronologia
5 categorie, 4 eventi da ordinare in 30 s, 50 punti per posizione esatta.
- **Forte:** discussione e rimpianto alla soluzione. **Debole:** un solo spostamento può azzerare un ordine quasi giusto. Molti film sono vicinissimi (1999–2014).
- **Noia:** 9 s di presentazione, poi si aspetta il clic dell'host. **Biscotto:** c'è (scienziato).
- **QW:** punteggio a coppie ordinate bene (6 coppie), non a posizione assoluta; allargare le distanze fra gli anni.
- **MS:** svelare una carta alla volta con urlo del gruppo sulla terza.
- **II:** "Ci scommetto": segni la carta di cui sei più sicuro, vale doppio.

### 3. Il Museo
5 quadri che si scoprono a tessere ogni 3 s; si scrive titolo o autore, 3 tentativi.
- **Forte:** tensione crescente, bello sul maxischermo. **Debole:** scrivere sul telefono; chi non conosce l'arte non ha nulla da fare.
- **Noia:** fino a ≈75 s a quadro. **Multiplayer:** chi indovina presto resta a guardare.
- **Biscotto:** c'è; suggerimento a metà ("È un italiano…").
- **QW:** tessera ogni 2 s; mostrare "3 hanno già indovinato".
- **MS:** ultimi secondi con 4 opzioni a punti ridotti per chi non ha risposto.
- **II:** "Il falsario": nel quadro compare un dettaglio estraneo, chi lo tocca prende un extra.

### 4. Prato fiorito
5 giri, 6 opzioni di cui 1 bomba; 40 punti a scelta sicura, zero se peschi la bomba.
- **Forte:** rischio vero, decisioni diverse a ogni giro, ride chi guarda. Tra le migliori.
- **Debole:** 15 s di soluzione sono lunghi. **Biscotto:** c'è, presenta.
- **QW:** soluzione 9 s; Biscotto che stuzzica ("Solo tre? Fifone.").
- **MS:** mostrare dal vivo quanti si sono già fermati, senza dire cosa hanno scelto.
- **II:** nessuna: funziona, non toccarne le regole.

### 5. Per un pelo
6 stime numeriche, 20 s; punti secondo la distanza logaritmica.
- **Forte:** il podio per vicinanza è chiaro. **Debole:** molto generoso (il doppio del valore vale ancora 140/200) e il podio non dà premio. Solo 12 domande: **metà catalogo a ogni partita**.
- **Noia:** ripetizione dalla seconda partita. **Biscotto:** non risulta; è la manche giusta per un Biscotto cassiere.
- **QW:** +50 al più vicino; portare le domande ad almeno 40.
- **MS:** regola "senza sforare": chi supera il valore dimezza.
- **II:** dopo le risposte, 5 s per puntare su chi si è avvicinato di più.

### 6. Identikit
6 personaggi, 5 indizi ogni 15 s, 250→50 punti, 3 vite.
- **Forte:** corsa contro gli altri, l'album finale gratifica. **Debole:** chi non conosce il personaggio aspetta fino a 75 s.
- **Biscotto:** c'è; reazioni ai "quasi".
- **QW:** indizi ogni 11 s.
- **MS:** al quinto indizio, 3 volti fra cui scegliere (punti minimi).
- **II:** "Interrogatorio": il gruppo vota quale categoria di indizio aprire.

### 7. All you can quiz
3 ondate di piatti sul nastro, 40 s l'una, serie, oro, wasabi, miglior chef.
- **Forte:** il pezzo più "videogioco": ritmo, rischio, feed dal vivo. **Debole:** 30 s di regole; anche i piatti "solo sushi" contano come errore; 9 tavoli su 12 a partita (ripetizione).
- **Biscotto:** c'è. **Accessibilità:** bersagli in movimento, difficile per chi è lento.
- **QW:** regole in 12 s con prova di un piatto; segno chiaro sui piatti trappola.
- **MS:** raddoppiare i tavoli.
- **II:** piatto "dispetto" da mandare a chi è primo.

### 8. Flashback
8 notizie, un cursore sull'anno, 150 −3 per anno, +50 se esatto.
- **Forte:** il giornale è una bella idea, accessibile a tutti. **Debole:** punteggio piatto e generoso, nessuna decisione oltre al numero, **muta e senza Biscotto**, la soluzione appare tutta insieme: niente suspense.
- **Noia:** 45 s di tempo quando di solito ne bastano 15; poi attesa del clic.
- **Biscotto:** inviato del telegiornale che nomina il più vicino e sfotte la bufala.
- **QW:** soluzione a puntate (dal più lontano al più vicino) con Biscotto e suoni. **← provata in locale**
- **MS:** 30 s di tempo; togliere i doppioni con Cronologia.
- **II:** "Scoop o prudenza": raddoppi se resti entro 5 anni, zero se sbagli.

### 9. Punti di vista
6 confronti di grandezza, cursore 1/8–8×.
- **Forte:** idea originale, la soluzione visiva sorprende. **Debole:** il cursore logaritmico non è intuitivo; la tolleranza è stretta rispetto alle altre manche.
- **Noia:** seconda prova col cursore di fila. **Biscotto:** assente; potrebbe essere l'unità di misura ("alto 12 Biscotti").
- **QW:** vibrazione a scatti a ×1, ×2, ×4; Biscotto in scala nella soluzione.
- **MS:** soluzione animata che "gonfia" la figura fino alla misura vera.
- **II:** disegnare la misura col dito invece del cursore.

### 10. Cartolina
6 foto, anno + luogo sulla mappa, 75 s.
- **Forte:** due abilità, mappa soddisfacente. **Debole:** vale fino a 450 a foto, **2700 totali: da sola ribalta la classifica**.
- **Noia:** 75 s × 6, la manche più lenta nel momento peggiore. **Biscotto:** assente.
- **QW:** dimezzare i punti di anno e luogo (max 1500); 45 s.
- **MS:** soluzione con le puntine che cadono una alla volta.
- **II:** cartolina "firmata Biscotto" con indizio comprabile a punti.

### 11. Moooseca!
6 canzoni, si aggiunge uno strumento per volta; 300 −50 a strato.
- **Forte:** finale rumoroso, tutti cantano. **Debole:** ≈2 minuti a canzone; l'audio esce solo dallo schermo dell'host (da remoto non si sente senza condivisione audio). Un commento nel codice dice 5 s per scrivere, sono 10.
- **Biscotto:** assente; direttore d'orchestra che introduce lo strumento.
- **QW:** dire all'host di attivare l'audio condiviso; Biscotto annuncia lo strato.
- **MS:** 5 canzoni, saltare agli ultimi strati se tutti hanno finito.
- **II:** "Buzz": prenoti subito, se sbagli salti lo strato dopo.

### Bonus Imprevisto (dopo le manche 3, 6, 9)
Carte da 50–200, negozio, Biscotto conduttore. Spezza bene il ritmo. **QW:** presentazione sempre sotto i 12 s (oggi 27/15/13).

## Priorità

| Ordine | Proposta | Tipo | Sforzo | Verifica più economica |
|---|---|---|---|---|
| P1 | Escludere gli scollegati dall'attesa | QW | piccolo (server) | chiudere un telefono a metà round |
| P1 | Cartolina max 1500 e 45 s | QW | piccolo (server) | classifica prima/dopo la manche 10 |
| P1 | Moooseca! fra le prove col cursore (8 Flashback, 9 Moooseca!, 10 Punti, 11 Cartolina) | QW | piccolo (server + testi) | guardare chi prende il telefono per altro |
| P1 | Soluzioni a puntate con Biscotto e suono | QW | medio (client) | il gruppo commenta ad alta voce? |
| P2 | Partita breve da 6 manche scelta dall'host | MS | medio | tempo reale e richiesta di rivincita |
| P2 | Più domande per Per un pelo e All you can quiz; niente doppioni | MS | contenuti | — |
| P2 | Punteggio Cronologia a coppie | MS | piccolo + test | reazioni "ma era quasi giusto!" |
| P2 | Soluzione con avanzamento automatico dopo 20 s (l'host può fermarlo) | QW | piccolo | — |
| P3 | Idee innovative (Contro il branco, Scoop o prudenza, Biscotto unità di misura) | II | vario | una alla volta, con prova |

## Le 5 modifiche a maggiore impatto

1. **Spettacolo nelle soluzioni** delle prove col cursore, con Biscotto che nomina vincitore e sfondone. È il momento in cui il gruppo ride: oggi è un grafico muto.
2. **Spezzare il trio 8–10** spostando Moooseca! in mezzo.
3. **Partita breve** (6 manche, ≈45 minuti): Popolazione, Prato fiorito, Identikit, All you can quiz, Punti di vista, Moooseca!
4. **Cartolina ribilanciata** a 1500 punti.
5. **Nessuno blocca il round** se si scollega.

## Controllo di realtà

- **Ipotesi centrale:** una soluzione raccontata a puntate tiene tutti sullo schermo più di un grafico istantaneo.
- **Verdetto:** plausibile, non dimostrata.
- **Prova:** una serata con 4–8 persone. Contare chi guarda lo schermo durante la soluzione e quante battute partono.
- **Si tiene se** la maggioranza guarda fino al verdetto; **si accorcia se** qualcuno chiede "avanti" o l'host preme prima della fine.
- **Cosa non fare:** niente nuove manche, niente negozi o valute in più finché la partita dura oltre un'ora.
