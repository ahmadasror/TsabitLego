# Tsabit Lego

## Project Overview
Learning web app for Grade 2 IB PYP student. Lego theme — learning = building.
Every correct answer = 1 brick. Collect bricks to build Lego projects.

- Target user: Tsabit (8 years old)
- Target device: Redmi Note 13 (mobile-first, lightweight)
- Audience: Tsabit wants to show this to Rezel — must look impressive

## Tech Stack
- **Core App:** Vanilla HTML/CSS/JS — no framework, no CDN (except Google Fonts)
- **3D Build Visualization:** PlayCanvas (hybrid — only for Lego build scene)
- **Fonts:** Inter (primary), Press Start 2P (classic theme)
- **Audio:** Web Speech API (TTS)
- **Storage:** LocalStorage (client), SQLite via SQLAlchemy (server)
- **Server:** FastAPI + Uvicorn (port 8082)
- **Reverse Proxy:** Nginx → `tuxceria.biz.id/play/`
- **Monitoring:** Uptime Kuma → `status.tuxceria.biz.id`
- **Language:** All English

## Architecture
- Core quiz/reading/navigation = vanilla HTML/CSS/JS (fast, lightweight)
- Build visualization = PlayCanvas 3D canvas (lazy-loaded)
- Backend API = FastAPI (user management, state persistence, battle mode)
- WebSocket = Battle Quiz multiplayer (via uvicorn + websockets)
- Cloudflare Tunnel → Nginx (port 80) → Uvicorn (port 8082)

## Key Features
- **Math Challenge** — Adaptive difficulty, 28+ word problems, TTS
- **Reading** — 5 stories, vocabulary, read aloud
- **Daily Quiz** — 15s timer, streak system, mixed questions
- **Mini Games** — Math Race, Word Scramble, Memory Match
- **Battle Quiz** — Multiplayer (2-4 players), WebSocket real-time
- **Chat with Tux** — AI chat widget (via OpenClaw proxy)
- **Theme System** — Glass (default) / Classic (B/W pixel retro)
- **Multi-user** — User profiles with avatars, parent dashboard

## Battle Quiz System
- **Create Room** → generates 4-digit room code
- **Join Room** → via code input or deep link (`#join/XXXX`)
- **WebSocket** → real-time game state, heartbeat, auto-reconnect
- **Share** → WhatsApp deep link with room code
- **Flow:** Create → Lobby (wait for players) → Start → 10 questions → Scoreboard
- **Monitoring:** `/api/battle/status` endpoint (rooms, players, logs)

### Battle API Endpoints
- `POST /api/battle/create` — Create room (returns room_code)
- `POST /api/battle/join` — Join room by code
- `GET /api/battle/room/{code}` — Get room state
- `GET /api/battle/status` — Health + metrics + recent logs
- `WS /ws/battle/{room_code}` — WebSocket connection

### Battle Logging
Structured logs to `/tmp/tsabitlego-app.log`:
- `ROOM_CREATED`, `PLAYER_JOINED`, `PLAYER_REJOIN`
- `JOIN_FAILED` (not_found, already_started, room_full)
- `WS_CONNECT`, `WS_ACCEPTED`, `WS_STATE_SENT`
- `WS_DISCONNECT`, `WS_ERROR`, `WS_CLEANUP`
- `GAME_START`, `START_REJECTED`

## Theme System
- `data-theme="glass"` (default) — Apple Glass + Lego, blur, gradients
- `data-theme="classic"` — B/W pixel retro, Press Start 2P font, solid borders
- Toggle button in header, persisted in localStorage
- ~400 lines of classic overrides in style.css

## Infrastructure
- **App URL:** https://tuxceria.biz.id/play/
- **Backend:** 127.0.0.1:8082 (uvicorn)
- **Nginx config:** `/etc/nginx/sites-available/tuxceria`
- **Monitoring:** https://status.tuxceria.biz.id (Uptime Kuma)
- **Docker:** uptime-kuma container on port 3001

### Nginx WebSocket Config (critical)
```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

location /play/ {
    proxy_pass http://127.0.0.1:8082/;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
}
```
**Note:** `proxy_http_version 1.1` is REQUIRED for WebSocket upgrade. Without it, nginx sends HTTP/1.0 which doesn't support WS. The `Connection` header must use the `$connection_upgrade` map variable, not a hardcoded `"upgrade"` string.

### Uvicorn Requirements
- `uvicorn[standard]` must be installed in venv (includes `websockets` package)
- Without it, WS upgrade silently fails and falls through to catch-all route
- Middleware must be pure ASGI (not `BaseHTTPMiddleware`) — it breaks WS connections

## Key Files
- `index.html` — SPA entry point
- `css/style.css` — All styles (~2400 lines, includes theme overrides)
- `js/app.js` — Routing, state, user management, theme system
- `js/battle.js` — Battle Quiz multiplayer module
- `js/quiz.js` — Solo quiz mode
- `js/math.js` — Math challenge
- `js/reading.js` — Reading module
- `js/games.js` — Mini games
- `js/chat.js` — Tux chat widget
- `js/data.js` — Question bank
- `js/audio.js` — Sound effects
- `js/music.js` — Background music
- `js/avatar-scene.js` — PlayCanvas 3D avatar
- `app/main.py` — FastAPI backend (API + WebSocket + static files)
- `app/database.py` — SQLAlchemy database config
- `app/models.py` — Database models
- `app/schemas.py` — Pydantic schemas

## Conventions
- Cache buster: `?v=YYYYMMDD[letter]` on all JS/CSS includes
- Bump cache buster on every change
- Sites-enabled must be **symlink** to sites-available (not a copy!)
- `nohup` processes need `screen` for long-running (nohup + & gets killed by shell exit)
- Test WS through nginx, not just direct — catches proxy issues early

## Monitoring (Uptime Kuma)
7 monitors configured:
1. TsabitLego - Homepage (GET /play/)
2. TsabitLego - API Health (GET /docs)
3. TsabitLego - Port 8082 (TCP)
4. Battle - Create Room API (POST local)
5. Battle - Create Room Public (POST via Cloudflare)
6. Battle - Room Code Response (keyword check)
7. Battle - Status & Logs (keyword "status": "ok")

## Lessons Learned
1. **nginx sites-enabled copies vs symlinks** — Always use symlinks. A stale copy in sites-enabled silently ignores changes to sites-available.
2. **`proxy_http_version 1.1`** — Without this, nginx defaults to HTTP/1.0 which breaks WebSocket upgrade.
3. **`uvicorn[standard]`** — Must install the full package for WebSocket support. Base uvicorn silently rejects WS with no clear error.
4. **`BaseHTTPMiddleware`** — Breaks WebSocket connections in FastAPI/Starlette. Use pure ASGI middleware instead.
5. **Background processes** — `nohup &` from exec sessions can get killed. Use `screen -dmS` for persistent processes.
6. **Cache busting** — Always bump version suffix when changing JS/CSS. Mobile browsers aggressively cache.
