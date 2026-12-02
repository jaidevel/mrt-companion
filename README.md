# MRT Companion

Node.js 20+, ingen npm-avhengigheter. Kjør `npm start` og åpne http://127.0.0.1:8080. Data lagres i data/life.json, med forrige versjon i life.json.bak. En bruker, en aktiv nettleserfane; samtidige faner kan overskrive hverandre. Eksportert JSON kan gjenopprettes ved å stoppe serveren og erstatte life.json. Ta egne sikkerhetskopier.

## Server
Bruk en separat app, port og et permanent DATA_DIR utenfor release-mappen. Sett APP_PASSWORD til et langt unikt passord i prosessens miljø, også ved loopback bak reverse proxy. Bruk admin som brukernavn. Kjør én prosess via eksisterende prosessmanager (systemd/PM2/Forge). HOST=127.0.0.1, PORT=8081 (eller ledig port). Proxy eget subdomene til http://127.0.0.1:8081 med HTTPS. Ikke eksponer porten direkte. Bruk gjerne VPN/SSH-tunnel i stedet for offentlig subdomene. Ikke commit data eller passord. Eksempel på oppstart med Node 20+: `node --env-file=/path/to/private.env server.mjs`.

## Avgrensning
Uken er 2.-8. desember 2026. Fem kategorier for livsanalyse, 15 redigerbare aktiviteter for tidskartlegging. Automatisk lagring ved endringer. Eksport og utskrift av aktiv øvelse. Ingen brukeradministrasjon, synkronisering eller kryptering av data på disk.
