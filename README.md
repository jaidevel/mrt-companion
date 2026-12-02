# MRT Companion

Node.js 20+, no npm dependencies. Run `npm start` (loads `.env`) and open http://127.0.0.1:8080. Data is stored in `data/life.json`, with the previous version in `life.json.bak`. One user, one active browser tab; concurrent tabs can overwrite each other. Exported JSON can be restored by stopping the server and replacing `life.json`. Keep your own backups.

## Server
Use a separate app, port, and a permanent `DATA_DIR` outside the release directory. Set `APP_PASSWORD` to a long unique password in the process environment, including when binding to loopback behind a reverse proxy. The login username is `jaidev`. Static pages load without auth so the login screen can appear. `GET` and `PUT` `/api/life` require that password (HTTP Basic) when `APP_PASSWORD` is set. Do not commit the password. Run a single process via an existing process manager (systemd/PM2/Forge). `HOST=127.0.0.1`, `PORT=8081` (or another free port). Proxy your own subdomain to `http://127.0.0.1:8081` with HTTPS. Do not expose the port directly. Prefer a VPN/SSH tunnel over a public subdomain. Do not commit data or passwords. Example start with Node 20+: `node --env-file=/path/to/private.env server.mjs`.

## Scope
The week is 2–8 December 2026. Five categories for life analysis, 15 editable activities for time mapping. Autosave on changes. Export and print of the active exercise. No user administration, sync, or encryption of data on disk.
