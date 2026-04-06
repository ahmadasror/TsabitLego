# Progress

## Status: ALL MILESTONES COMPLETE ✅
- [x] M1: Skeleton + Navigation + Animations + PlayCanvas
- [x] M2: Math Challenge (adaptive, 28 word problems, TTS)
- [x] M3: Reading (5 stories, vocabulary, read aloud)
- [x] M4: Quiz Mode (15s timer, streak, mixed questions)
- [x] M5: Mini Games (Math Race, Word Scramble, Memory Match)
- [x] M6: Polish (confetti, animations, parent dashboard, integration)
- [x] M7: Battle Quiz (multiplayer WebSocket, 2-4 players)
- [x] M8: Infrastructure (Uptime Kuma monitoring, structured logging)
- [x] M9: Theme System (Glass + Classic B/W pixel retro)

## Log
- 2026-03-15 11:08 — Planning document created
- 2026-03-15 11:38 — Spawned parallel Claude Code: core app + PlayCanvas
- 2026-03-15 11:44 — M1 core app complete
- 2026-03-15 11:45 — M1 PlayCanvas 3D build scene complete
- 2026-03-15 12:00 — M2+M4 complete (math + quiz)
- 2026-03-15 12:08 — M3+M5 complete (reading + games)
- 2026-03-15 12:18 — M6 complete (polish, parent dashboard, confetti)
- 2026-03-15 12:18 — E2E test passed, all sections verified

### 2026-03-16 — Battle Quiz & Infrastructure
- 09:47 — Battle Quiz UI scaffolded (mode picker, create/join room)
- 10:17 — Fixed API paths (apiBase for /play/ prefix)
- 10:17 — Fixed `websockets` package missing in venv
- 10:48 — Fixed nginx proxy: added `proxy_http_version 1.1` for WS upgrade
- 10:50 — Fixed nginx sites-enabled stale copy (was ignoring changes)
- 10:50 — Fixed nginx `Connection` header: use `$connection_upgrade` map
- 10:50 — Fixed middleware: replaced `BaseHTTPMiddleware` with pure ASGI (WS-safe)
- 10:58 — Deployed Uptime Kuma (Docker, port 3001 → status.tuxceria.biz.id)
- 11:00 — Configured nginx reverse proxy for Uptime Kuma
- 16:09 — Added structured battle logging (app.log + /api/battle/status endpoint)
- 16:11 — Set up 7 monitors in Uptime Kuma
- 16:58 — Standardized UI components: quiz mode picker & battle menu use menu-grid tiles
- 17:08 — Implemented global theme system (Glass + Classic)
- 17:15 — Added WhatsApp share with deep link (#join/XXXX)
- 17:19 — Implemented join deep link onboarding flow with sessionStorage persistence
- 17:38 — Successful 3-bot battle simulation (full game lifecycle verified)

## Known Issues
- Battle room cleanup: rooms expire after inactivity but health check monitors create rooms every 2min
- WS reconnect on mobile: occasional disconnect on screen lock, auto-reconnect handles it

## Server
- App: https://tuxceria.biz.id/play/
- Backend: 127.0.0.1:8082 (uvicorn, venv)
- Monitoring: https://status.tuxceria.biz.id
