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
- **Font:** Nunito (Google Fonts) — rounded, kid-friendly, readable
- **Audio:** Web Speech API (TTS)
- **Storage:** LocalStorage
- **Server:** Python HTTP server (port 8080)
- **Language:** All English

## Architecture: Hybrid
- Core quiz/reading/navigation = vanilla HTML/CSS/JS (fast, lightweight)
- Build visualization (assembling Lego from earned bricks) = PlayCanvas 3D canvas
- PlayCanvas loads only when viewing build scene, not on every page

## Execution Model
- **Planning:** Opus (orchestrator)
- **Coding:** Sonnet (Claude Code via --print)
- **Timebox:** 1 hour develop, 30 min test
- **Autonomy:** Full — no approval needed
- **Failsafe:** If stuck > 10 min on one issue, skip it, log in PROGRESS.md, move on
- **Parallelism:** Spawn multiple Claude Code instances per section when possible
- **E2E Test:** Mandatory before marking any milestone done

## Milestones (M1 first, others later)
- M1: Skeleton + Navigation + Animations + PlayCanvas build scene
- M2: Math Challenge
- M3: Reading & Vocabulary
- M4: Quiz Mode + Streak
- M5: Mini Games
- M6: Polish

## Design
- Lego colors: red #e3000b, blue #0057b8, green #00852b, yellow #ffd700, orange #ff6b35
- Brick-shaped buttons with shadow (box-shadow bottom for depth)
- Stud bar with shimmer animation
- Staggered bounce-in for menu items
- Progress bar animated fill with gradient
- Fire glow animation on streak
- Vehicle bounce on build card
- CSS-only animations (transform + opacity, GPU-accelerated)
- Confetti burst on milestone complete

## Key Files
- `PLAN.md` — full planning document & milestones
- `PROGRESS.md` — status tracking, updated every iteration
- `index.html` — main entry point (SPA)
- `css/style.css` — all styles
- `js/app.js` — routing, state, progress tracking
- `js/build-scene.js` — PlayCanvas 3D build visualization
- `server.py` — HTTP server

## Conventions
- Commit per milestone
- Update PROGRESS.md every iteration
- All UI in English
- Mobile-first responsive
- Max page load < 1 second on 4G
- Test on Redmi Note via local network before marking done
