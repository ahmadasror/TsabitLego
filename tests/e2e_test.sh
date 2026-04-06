#!/usr/bin/env bash
# E2E test for TsabitLego — static files, frontend pages, and API
set -euo pipefail

BASE="http://127.0.0.1:8082"
PASS=0
FAIL=0

ok()   { PASS=$((PASS+1)); echo "  PASS: $1"; }
fail() { FAIL=$((FAIL+1)); echo "  FAIL: $1"; }

check() {
  local desc="$1" expected="$2" actual="$3"
  if [ "$actual" = "$expected" ]; then ok "$desc"; else fail "$desc (expected=$expected, got=$actual)"; fi
}

check_contains() {
  local desc="$1" needle="$2" file="$3"
  if grep -qF "$needle" "$file" 2>/dev/null; then ok "$desc"; else fail "$desc (missing: $needle)"; fi
}

echo "=== TsabitLego E2E Tests ==="

# =============================================
# SECTION 1: Static assets return 200
# =============================================
echo ""
echo "[1] Static file serving"
CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/")
check "GET / returns 200" "200" "$CODE"

CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/css/style.css")
check "GET /css/style.css returns 200" "200" "$CODE"

CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/js/app.js")
check "GET /js/app.js returns 200" "200" "$CODE"

CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/js/data.js")
check "GET /js/data.js returns 200" "200" "$CODE"

CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/js/avatar-scene.js")
check "GET /js/avatar-scene.js returns 200" "200" "$CODE"

# =============================================
# SECTION 2: Landing page (index.html) content
# =============================================
TMPDIR=$(mktemp -d)
trap "rm -rf $TMPDIR" EXIT

echo ""
echo "[2] Landing page content"
curl -s "$BASE/" > "$TMPDIR/index.html"
check_contains "Has <div id=app>" 'id="app"' "$TMPDIR/index.html"
check_contains "Loads app.js" 'js/app.js' "$TMPDIR/index.html"
check_contains "Loads data.js" 'js/data.js' "$TMPDIR/index.html"
check_contains "Loads avatar-scene.js" 'js/avatar-scene.js' "$TMPDIR/index.html"
check_contains "Loads style.css" 'css/style.css' "$TMPDIR/index.html"
check_contains "Has header with brick counter" 'brickCounter' "$TMPDIR/index.html"
check_contains "Has sound toggle" 'soundToggle' "$TMPDIR/index.html"
check_contains "Has user avatar button" 'userAvatarBtn' "$TMPDIR/index.html"

# =============================================
# SECTION 3: JS source has key routes/pages
# =============================================
echo ""
echo "[3] App.js has key route handlers"
curl -s "$BASE/js/app.js" > "$TMPDIR/app.js"
check_contains "Has renderWelcome" 'renderWelcome' "$TMPDIR/app.js"
check_contains "Has renderPickUser" 'renderPickUser' "$TMPDIR/app.js"
check_contains "Has renderAvatar" 'renderAvatar' "$TMPDIR/app.js"
check_contains "Has renderHome" 'renderHome' "$TMPDIR/app.js"
check_contains "Has confirmAvatarSelection" 'confirmAvatarSelection' "$TMPDIR/app.js"
check_contains "Has route handler for avatar" "case 'avatar'" "$TMPDIR/app.js"
check_contains "Has route handler for welcome" "case 'welcome'" "$TMPDIR/app.js"
check_contains "New user flow: welcome->avatar wiring" "location.hash = 'avatar'" "$TMPDIR/app.js"
check_contains "Avatar confirm goes to home" "location.hash = 'home'" "$TMPDIR/app.js"
check_contains "Has E2E flow documentation" 'E2E USER FLOW' "$TMPDIR/app.js"

# =============================================
# SECTION 4: Avatar page has carousel elements
# =============================================
echo ""
echo "[4] Avatar selection page elements in app.js"
check_contains "Has avatar-carousel-wrap" 'avatar-carousel-wrap' "$TMPDIR/app.js"
check_contains "Has avatar-carousel class" 'avatar-carousel' "$TMPDIR/app.js"
check_contains "Has avatar-carousel-item" 'avatar-carousel-item' "$TMPDIR/app.js"
check_contains "Has avatar-select-btn" 'avatar-select-btn' "$TMPDIR/app.js"
check_contains "Has avatarDots" 'avatarDots' "$TMPDIR/app.js"
check_contains "Has scroll/swipe handler" 'scroll' "$TMPDIR/app.js"
check_contains "Has avatar-swipe-hint" 'avatar-swipe-hint' "$TMPDIR/app.js"

# =============================================
# SECTION 5: CSS has avatar styles
# =============================================
echo ""
echo "[5] CSS has avatar and welcome styles"
curl -s "$BASE/css/style.css" > "$TMPDIR/style.css"
check_contains "Has .welcome-screen" '.welcome-screen' "$TMPDIR/style.css"
check_contains "Has .avatar-select-page" '.avatar-select-page' "$TMPDIR/style.css"
check_contains "Has .avatar-carousel-wrap" '.avatar-carousel-wrap' "$TMPDIR/style.css"
check_contains "Has .avatar-carousel-item" '.avatar-carousel-item' "$TMPDIR/style.css"
check_contains "Has .avatar-select-btn" '.avatar-select-btn' "$TMPDIR/style.css"
check_contains "Has .avatar-carousel-dots" '.avatar-carousel-dots' "$TMPDIR/style.css"

# =============================================
# SECTION 6: API — Create user with PIN
# =============================================
echo ""
echo "[6] Create user 'tux' with PIN"
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/api/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"tux","avatar":1,"pin":"1234"}')
CODE=$(echo "$RESP" | tail -1)
BODY=$(echo "$RESP" | head -1)
check "POST /api/users returns 201" "201" "$CODE"

TUX_ID=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
HAS_PIN=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin)['has_pin'])")
check "User has_pin is True" "True" "$HAS_PIN"
echo "  tux_id=$TUX_ID"

# =============================================
# SECTION 7: API — Login
# =============================================
echo ""
echo "[7] Login"
CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/users/login" \
  -H "Content-Type: application/json" \
  -d '{"name":"tux","pin":"1234"}')
check "Login with correct PIN returns 200" "200" "$CODE"

CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/users/login" \
  -H "Content-Type: application/json" \
  -d '{"name":"tux","pin":"0000"}')
check "Login with wrong PIN returns 401" "401" "$CODE"

# =============================================
# SECTION 8: API — Save & load state
# =============================================
echo ""
echo "[8] Save & load state"
STATE='{"bricks":42,"level":3}'
CODE=$(curl -s -o /dev/null -w "%{http_code}" -X PUT "$BASE/api/state/$TUX_ID" \
  -H "Content-Type: application/json" \
  -d "{\"state_json\":$STATE}")
check "PUT /api/state returns 200" "200" "$CODE"

LOADED=$(curl -s "$BASE/api/state/$TUX_ID" | python3 -c "import sys,json; d=json.load(sys.stdin)['state_json']; print(d['bricks'],d['level'])")
check "State roundtrip matches" "42 3" "$LOADED"

# =============================================
# SECTION 9: API — Delete user
# =============================================
echo ""
echo "[9] Delete user"
CODE=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE "$BASE/api/users/$TUX_ID" \
  -H "Content-Type: application/json" \
  -d '{"pin":"0000"}')
check "Delete with wrong PIN returns 401" "401" "$CODE"

CODE=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE "$BASE/api/users/$TUX_ID" \
  -H "Content-Type: application/json" \
  -d '{"pin":"1234"}')
check "Delete with correct PIN returns 204" "204" "$CODE"

# =============================================
# SECTION 10: API — Max 5 users limit
# =============================================
echo ""
echo "[10] Max 5 users limit"
IDS=()
for i in $(seq 1 5); do
  RESP=$(curl -s -X POST "$BASE/api/users" \
    -H "Content-Type: application/json" \
    -d "{\"name\":\"testuser$i\",\"avatar\":$((i % 6))}")
  ID=$(echo "$RESP" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
  IDS+=("$ID")
done
ok "Created 5 users"

CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"testuser6","avatar":0}')
check "6th user returns 403" "403" "$CODE"

# =============================================
# SECTION 11: API — List users
# =============================================
echo ""
echo "[11] List users"
CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/users")
check "GET /api/users returns 200" "200" "$CODE"

COUNT=$(curl -s "$BASE/api/users" | python3 -c "import sys,json; print(len(json.load(sys.stdin)))")
check "5 users in list" "5" "$COUNT"

# =============================================
# Cleanup
# =============================================
echo ""
echo "[12] Cleanup"
for ID in "${IDS[@]}"; do
  curl -s -o /dev/null -X DELETE "$BASE/api/users/$ID"
done
ok "Cleaned up test users"

# =============================================
# SECTION 13: Chat endpoint
# =============================================
echo ""
echo "[13] Chat with Tux endpoint"

# Test chat endpoint returns 200
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/api/chat" \
  -H "Content-Type: application/json" \
  --data-raw '{"message":"Halo","history":[]}')
CODE=$(echo "$RESP" | tail -1)
BODY=$(echo "$RESP" | head -1)
check "POST /api/chat returns 200" "200" "$CODE"

HAS_REPLY=$(echo "$BODY" | python3 -c "import sys,json; d=json.load(sys.stdin); print('yes' if d.get('reply') else 'no')")
check "Chat response has reply field" "yes" "$HAS_REPLY"

# Test chat with history
RESP2=$(curl -s -w "\n%{http_code}" -X POST "$BASE/api/chat" \
  -H "Content-Type: application/json" \
  --data-raw '{"message":"Siapa namamu?","history":[{"role":"user","content":"Halo"},{"role":"assistant","content":"Hai!"}]}')
CODE2=$(echo "$RESP2" | tail -1)
check "Chat with history returns 200" "200" "$CODE2"

# Test chat JS is loaded
CODE3=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/js/chat.js")
check "GET /js/chat.js returns 200" "200" "$CODE3"

# Test chat.js has key elements
curl -s "$BASE/js/chat.js" > "$TMPDIR/chat.js"
check_contains "Has TuxChat object" 'TuxChat' "$TMPDIR/chat.js"
check_contains "Has chat render" 'chat-messages' "$TMPDIR/chat.js"
check_contains "Has send function" 'async send' "$TMPDIR/chat.js"
check_contains "Has typing indicator" 'chat-typing' "$TMPDIR/chat.js"

# Test index.html loads chat.js
check_contains "index.html loads chat.js" 'js/chat.js' "$TMPDIR/index.html"

# =============================================
# SECTION 14: Battle Quiz — Create room
# =============================================
echo ""
echo "[14] Battle Quiz — Create room"
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/api/battle/create" \
  -H "Content-Type: application/json" \
  -d '{"name":"TestHost","avatar":0}')
CODE=$(echo "$RESP" | tail -1)
BODY=$(echo "$RESP" | head -1)
check "POST /api/battle/create returns 201" "201" "$CODE"

ROOM_CODE=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin)['room_code'])")
HAS_CODE=$(echo "$BODY" | python3 -c "import sys,json; d=json.load(sys.stdin); print('yes' if len(d.get('room_code',''))==4 else 'no')")
check "Room code is 4 digits" "yes" "$HAS_CODE"
echo "  room_code=$ROOM_CODE"

# =============================================
# SECTION 15: Battle Quiz — Join room
# =============================================
echo ""
echo "[15] Battle Quiz — Join room"
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/api/battle/join" \
  -H "Content-Type: application/json" \
  -d "{\"room_code\":\"$ROOM_CODE\",\"name\":\"TestJoiner\",\"avatar\":1}")
CODE=$(echo "$RESP" | tail -1)
check "POST /api/battle/join with valid code returns 200" "200" "$CODE"

# Join with invalid code
CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/battle/join" \
  -H "Content-Type: application/json" \
  -d '{"room_code":"9999","name":"Nobody","avatar":0}')
check "POST /api/battle/join with invalid code returns 404" "404" "$CODE"

# =============================================
# SECTION 16: Battle Quiz — Get room state
# =============================================
echo ""
echo "[16] Battle Quiz — Room state"
RESP=$(curl -s -w "\n%{http_code}" "$BASE/api/battle/room/$ROOM_CODE")
CODE=$(echo "$RESP" | tail -1)
BODY=$(echo "$RESP" | head -1)
check "GET /api/battle/room/{code} returns 200" "200" "$CODE"

PLAYER_COUNT=$(echo "$BODY" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['players']))")
check "Room has 2 players" "2" "$PLAYER_COUNT"

STATUS=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin)['status'])")
check "Room status is waiting" "waiting" "$STATUS"

# Invalid room
CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/battle/room/0000")
check "GET /api/battle/room with invalid code returns 404" "404" "$CODE"

# =============================================
# SECTION 17: Battle Quiz — Frontend files
# =============================================
echo ""
echo "[17] Battle Quiz — Frontend files"
CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/js/battle.js")
check "GET /js/battle.js returns 200" "200" "$CODE"

curl -s "$BASE/js/battle.js" > "$TMPDIR/battle.js"
check_contains "Has BattleMode object" 'BattleMode' "$TMPDIR/battle.js"
check_contains "Has createRoom function" 'createRoom' "$TMPDIR/battle.js"
check_contains "Has joinRoom function" 'joinRoom' "$TMPDIR/battle.js"
check_contains "Has renderLobby" 'renderLobby' "$TMPDIR/battle.js"
check_contains "Has renderPodium" 'renderPodium' "$TMPDIR/battle.js"
check_contains "Has WebSocket connect" 'WebSocket' "$TMPDIR/battle.js"

# Check index.html loads battle.js
check_contains "index.html loads battle.js" 'js/battle.js' "$TMPDIR/index.html"

# Check app.js has battle route
check_contains "app.js has battle route" "case 'battle'" "$TMPDIR/app.js"
check_contains "app.js has quiz mode picker" 'renderQuizModePicker' "$TMPDIR/app.js"

# Check CSS has battle styles
check_contains "CSS has battle styles" '.battle-menu' "$TMPDIR/style.css"
check_contains "CSS has battle podium" '.battle-podium' "$TMPDIR/style.css"
check_contains "CSS has battle lobby" '.battle-code-big' "$TMPDIR/style.css"

# =============================================
# SECTION 18: Battle Quiz — Room auto-cleanup
# =============================================
echo ""
echo "[18] Battle Quiz — Room cleanup (stale rooms removed)"
# Create a room then check it exists — we can't easily test 10min expiry in E2E,
# so we just verify the cleanup endpoint doesn't break normal operation
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/api/battle/create" \
  -H "Content-Type: application/json" \
  -d '{"name":"CleanupTest","avatar":0}')
CODE=$(echo "$RESP" | tail -1)
check "Create room for cleanup test returns 201" "201" "$CODE"
CLEANUP_CODE=$(echo "$RESP" | head -1 | python3 -c "import sys,json; print(json.load(sys.stdin)['room_code'])")
# Room should exist immediately after creation
CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/battle/room/$CLEANUP_CODE")
check "Newly created room exists" "200" "$CODE"

# --- Summary ---
echo ""
echo "=== Results: $PASS passed, $FAIL failed ==="
[ "$FAIL" -eq 0 ] && exit 0 || exit 1
