# Free Cloudflare Pages + D1 Cloud Sync Setup

Everything in this repo is built for **Cloudflare Pages + Cloudflare D1 (SQLite)** on the free tier (no credit card required). Even without D1 connected yet, the app saves automatically to **IndexedDB + localStorage** and works offline as an installable PWA.

## 1. Create the D1 Database (one time)
```bash
npx wrangler login
npx wrangler d1 create sukriti-planner-db
```
Copy the printed `database_id` into [wrangler.toml](../wrangler.toml).

## 2. Apply the Schema
```bash
npx wrangler d1 migrations apply sukriti-planner-db --remote
```

## 3. Deploy to Cloudflare Pages
1. Open the Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select `mj-929/year-planner-suks`, branch `main`.
3. Build settings:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Bind the D1 database:
   - **Settings → Bindings → Add → D1 database**
   - Variable name: `DB`
   - Database: `sukriti-planner-db`
5. Set your private sync secrets:
   - **Settings → Variables and Secrets → Add** (encrypt both):
     - `SYNC_PASSCODE` — a private passcode only you and Sukriti know
     - `TOKEN_SECRET` — any long random string (used to sign session tokens)
     - Optional: `VAULT_ID` — defaults to `sukriti-2027`

## 4. Connect Phone & Laptop
1. Open the live Cloudflare Pages URL on Sukriti's laptop → **Settings → Cloud sync** → enter `SYNC_PASSCODE`.
2. Open the same URL on her phone → **Add to Home Screen** (installs as a full-screen offline app) → **Settings → Cloud sync** → enter the same `SYNC_PASSCODE`.
3. Every change now:
   - Saves **immediately** to IndexedDB + localStorage on the device
   - Pushes quietly to Cloudflare D1 ~1.2 seconds later (and whenever the tab hides)
   - Pulls updates automatically on open, tab focus, reconnect, and every 30 seconds while open
   - **Merges by section** (`habits`, `trips`, `books`, `events`, `journal`, etc.) so editing different rooms on phone and laptop never overwrites each other
   - Saves rolling safety snapshots in `planner_snapshots` (view/restore right from Settings!)

## Personalizing Her Morning Notes & "Open when…" Letters
Edit [src/data/morning-notes.ts](../src/data/morning-notes.ts) before pushing, or edit them directly inside **Settings → Notes from me** (which also syncs across her devices via D1!).
