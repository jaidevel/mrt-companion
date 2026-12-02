# Agent guide: MRT Companion

Private single-user workbook for a fixed week of time mapping and life analysis. Norwegian UI (`lang="nb"`). Read `README.md` for run/deploy; this file is how to change the app without breaking its contract.

## What it is

- Package name `mrt-companion`; product title **MRT Companion**.
- Node.js **20+**, **no npm dependencies**. One process: `npm start` → `node --env-file=.env server.mjs`.
- Static UI in `public/` (`index.html`, `app.js`, `style.css`). Server is `server.mjs` only.
- One user, one active tab. Concurrent tabs can overwrite each other. No accounts, sync, or on-disk encryption.
- Exercise copy inside the UI may still say «mitt liv» (e.g. chapter headline); that is workbook content, not the product name.

## Hard constraints

- Do **not** add frameworks, bundlers, TypeScript, or npm packages unless the user explicitly asks.
- Keep the dense vanilla style already used in `server.mjs` / `public/*`; do not “clean up” into multi-file modules for taste alone.
- Preserve the `life.json` shape and server `valid()` checks. Changing shape means updating validation, defaults in `app.js`, export/restore docs, and this file together.
- UI copy stays Norwegian. Do not invent multi-user, cloud sync, or public hosting features.
- Never commit `data/`, `.env`, or passwords. `DATA_DIR` should be outside release dirs in production.

## Data contract (`/api/life`)

State object:

- `activities`: **exactly 15** items. Each: `{ name: string (≤200), minutes: number[7] }` with integer minutes `0..1440` per day.
- `notes`: **exactly 5** categories × **6** topic strings (each ≤50000 chars).

Defaults live in `public/app.js` (`names`, `categories`, `topics`, `days`). The mapped week is **2.–8. desember 2026** (Ons→Tir); treat that as product content, not a generic calendar.

Persist path: `$DATA_DIR/life.json` (default `./data`). Writes: copy to `life.json.bak`, write `life.json.tmp`, rename into place. Serialized via an in-process promise queue.

## HTTP surface

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/`, `/app.js`, `/style.css` | From `public/`. No auth, so the login screen can load. |
| GET | `/api/life` | When `APP_PASSWORD` is set, requires Basic auth user **`jaidev`**. File contents, or `null` if missing. |
| PUT | `/api/life` | Same Basic auth. JSON body; rejects cross-site `sec-fetch-site`, non-JSON, >2MB, invalid shape. |

Security headers are set on every response. Password comes only from `APP_PASSWORD` (never hardcode it). Binding to a non-loopback host **requires** `APP_PASSWORD`. Prefer `HOST=127.0.0.1` behind a reverse proxy or SSH tunnel.

## Front end behaviour

- Login form (`#login`) stores `btoa(user:password)` in `sessionStorage` key `mrt-auth` and sends `Authorization: Basic …` on every `/api/life` call. `401` shows the form again. «Logg ut» clears the key and reloads.
- Two tabs: Tidskartlegging (`#time`) and Livsanalyse (`#life`).
- Time inputs are hours in **15-minute** steps (stored as minutes). Metrics assume a 168-hour week (`10080` minutes).
- Autosave: dirty → status «Ikke lagret ennå» → debounced PUT (~350ms). Retry button on failure. `beforeunload` when dirty/saving.
- Export downloads `mrt-companion-backup.json`. Print opens all `<details>` and expands textareas temporarily.

## Commands

```bash
npm start
# or with env file (Node 20+):
node --env-file=/path/to/private.env server.mjs
```

Useful env: `HOST`, `PORT` (default `8080`), `DATA_DIR`, `APP_PASSWORD`.

There is no test suite. After behaviour or API changes, smoke: with `APP_PASSWORD` set, confirm `/` loads and `/api/life` is `401` until login, then edit an activity and a note, confirm status reaches «Lagret», reload and verify persistence, export JSON and confirm shape.

## Do not

- Expose the listen port publicly; do not drop Basic auth on `/api/life` when binding beyond loopback.
- Put the password in client code or in the repo.
- Trust client-supplied shape without going through `valid()`.
- Replace whole-file saves with partial merges unless the overwrite/queue model is redesigned on purpose.
- Hand-edit live `data/life.json` while the server is running if avoidable (restore: stop server, replace file).

## Keep current

If you change the data shape, auth/env contract, routes, week/labels, or run/deploy steps, update `README.md` and this file in the same change.
