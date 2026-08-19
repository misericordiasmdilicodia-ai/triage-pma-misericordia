# Gestione PMA — Fraternita di Misericordia S.M. di Licodia

App di triage/gestione PMA pronta per essere pubblicata online su **Cloudflare Pages**,
con dati condivisi in tempo (quasi) reale tra tutti i dispositivi collegati
(operatore, admin, schermo Report) tramite un archivio **Cloudflare KV**.

L'app aggiorna automaticamente i dati ogni 4 secondi, quindi tablet dell'operatore,
postazione admin e schermo Report vedranno sempre gli stessi pazienti senza bisogno
di ricaricare la pagina.

---

## Cosa ti serve prima di iniziare

- Un account Cloudflare gratuito → https://dash.cloudflare.com/sign-up
- Un account GitHub (consigliato, rende gli aggiornamenti futuri automatici)
- Node.js installato sul tuo computer (per i comandi `npm`) → https://nodejs.org

---

## Passo 1 — Carica il progetto su GitHub

1. Crea un nuovo repository su GitHub (es. `triage-pma-misericordia`), vuoto, senza README.
2. Nel terminale, dentro questa cartella:
   ```
   git init
   git add .
   git commit -m "Prima versione Gestione PMA"
   git branch -M main
   git remote add origin https://github.com/TUO-UTENTE/triage-pma-misericordia.git
   git push -u origin main
   ```

Se preferisci non usare Git/GitHub, puoi anche caricare la cartella direttamente
su Cloudflare Pages tramite upload manuale (vedi Passo 2, opzione B) — ma perderai
gli aggiornamenti automatici a ogni modifica.

---

## Passo 2 — Crea il progetto su Cloudflare Pages

**Opzione A — collegato a GitHub (consigliata)**

1. Vai su https://dash.cloudflare.com → **Workers & Pages** → **Create application** → scheda **Pages** → **Connect to Git**.
2. Autorizza Cloudflare ad accedere al repository appena creato e selezionalo.
3. Nelle impostazioni di build inserisci:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Clicca **Save and Deploy**. Al primo deploy l'app funzionerà ma i dati non si
   salveranno ancora: manca il collegamento al database KV (Passo 3).

**Opzione B — upload manuale (senza GitHub)**

1. Sul tuo computer: `npm install` e poi `npm run build` (crea la cartella `dist`).
2. Su Cloudflare: **Workers & Pages** → **Create application** → **Pages** → **Upload assets**.
3. Trascina la cartella `dist` generata.

---

## Passo 3 — Crea l'archivio dati (Cloudflare KV)

Questo è il "database" condiviso dove vengono salvati pazienti, utenti e impostazioni.

1. Installa Wrangler (CLI di Cloudflare), se non già presente:
   ```
   npm install -g wrangler
   wrangler login
   ```
2. Crea il Namespace KV:
   ```
   npx wrangler kv namespace create TRIAGE_KV
   ```
   Il comando restituisce un `id` tipo `abcd1234...`. Copialo.
3. Apri `wrangler.toml` in questo progetto e incolla l'id al posto di
   `INCOLLA_QUI_ID_NAMESPACE_KV`.
4. Collega il Namespace al progetto Pages appena creato:
   - Dashboard Cloudflare → il tuo progetto Pages → **Settings** → **Functions** →
     **KV namespace bindings** → **Add binding**.
   - Variable name: `TRIAGE_KV`
   - KV namespace: seleziona quello creato al punto 2.
   - Salva.
5. Se hai collegato GitHub (Opzione A), fai un nuovo commit/push (anche solo del
   `wrangler.toml` aggiornato) per far ripartire il deploy con il binding attivo.
   Se hai fatto l'upload manuale, ripeti la build (`npm run build`) e ricarica la
   cartella `dist`, oppure usa `npx wrangler pages deploy dist`.

---

## Passo 4 — Verifica

1. Apri l'indirizzo `https://TUO-PROGETTO.pages.dev` fornito da Cloudflare.
2. Vai nella scheda **Operatore**, inserisci un paziente di prova.
3. Apri lo stesso indirizzo su un altro dispositivo/browser (o in incognito):
   entro pochi secondi il paziente comparirà anche lì, e nella scheda **Report**.
4. Se vedi un errore "KV non collegato", significa che il binding del Passo 3
   non è stato salvato correttamente: ricontrolla nome (`TRIAGE_KV`) e namespace.

---

## Passo 5 — Dominio personalizzato (opzionale)

Nel progetto Pages → **Custom domains** → **Set up a custom domain**, per usare
ad esempio `pma.misericordialicodia.it` invece dell'indirizzo `.pages.dev`
(serve che il dominio sia già gestito su Cloudflare, anche gratuitamente).

---

## Sviluppo locale (facoltativo)

Per provare l'app sul tuo computer prima di pubblicarla:

```
npm install
npx wrangler pages dev -- npm run dev
```

oppure, per testare solo il frontend senza le funzioni KV:

```
npm run dev
```//
(in questo caso il salvataggio dati non funzionerà finché non gira anche `wrangler pages dev`)

---

## Note

- Gli **utenti/operatori** e le **credenziali** vengono creati direttamente dall'app
  (scheda Admin) e salvati nel KV: non serve configurare nulla a parte quanto sopra.
- Il piano gratuito di Cloudflare KV/Pages è ampiamente sufficiente per l'uso di
  una singola Misericordia (limiti molto più alti del traffico previsto).
- Per un backup periodico dei dati, usa il pulsante **Esporta CSV** nella scheda Admin.
