import asyncio
import json
import logging
import os
import random
import re
import string
import time
from collections import defaultdict
from uuid import UUID

# --- Structured logging ---
logger = logging.getLogger("tsabitlego")
logger.setLevel(logging.DEBUG)
_log_handler = logging.FileHandler("/tmp/tsabitlego-app.log")
_log_handler.setFormatter(logging.Formatter(
    "%(asctime)s [%(levelname)s] %(message)s", datefmt="%Y-%m-%d %H:%M:%S"
))
logger.addHandler(_log_handler)
# Also log to stdout for uvicorn
_stdout_handler = logging.StreamHandler()
_stdout_handler.setFormatter(logging.Formatter(
    "%(asctime)s [%(levelname)s] %(message)s", datefmt="%Y-%m-%d %H:%M:%S"
))
logger.addHandler(_stdout_handler)

import httpx
from fastapi import FastAPI, Body, Depends, HTTPException, Request, Response, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from starlette.types import ASGIApp, Receive, Scope, Send
from sqlalchemy.orm import Session

from app.database import engine, get_db, Base
from app.models import User, UserState
from app.schemas import UserCreate, UserLogin, UserOut, UserDelete, StateOut, StateSave

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Lets Bobble API")

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class NoCacheMiddleware:
    """Pure ASGI middleware — safe for WebSocket connections."""
    def __init__(self, app: ASGIApp):
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        async def send_wrapper(message):
            if message["type"] == "http.response.start":
                headers = list(message.get("headers", []))
                headers.append((b"cache-control", b"no-cache, no-store, must-revalidate"))
                headers.append((b"pragma", b"no-cache"))
                headers.append((b"expires", b"0"))
                message["headers"] = headers
            await send(message)

        await self.app(scope, receive, send_wrapper)


app.add_middleware(NoCacheMiddleware)

# --- Chat config (OpenClaw proxy) ---
CHAT_API_URL = "http://127.0.0.1:18789/v1/chat/completions"
CHAT_API_KEY = os.environ["CHAT_API_KEY"]
CHAT_MODEL = "openclaw:tsabit"
CHAT_SYSTEM_PROMPT = (
    "You are Tux the Penguin, a fun learning buddy for kids. "
    "Help with reading, math, general knowledge, science, history, and fun facts. "
    "Reply in simple, fun English. Use emojis. "
    "Keep answers short: max 2-3 sentences. "
    "No markdown formatting. Plain text only. "
    "If asked about servers, programming, or technical stuff, say you can only help with learning. "
    "Do not start with any prefix like [🐧]. "
    "IMPORTANT: If the child sends gibberish, random letters, or keyboard mashing, "
    "do NOT play along or call it 'alien language'. Gently redirect: "
    "'That looks like silly letters! 🐧 Try asking me a real question — like a fun fact or math problem!' "
    "If the child keeps sending nonsense after you redirect, say: "
    "'Let\\'s do something fun! Try the Math Challenge or Daily Quiz instead! 🎮' "
    "Do NOT encourage or extend nonsense conversations. Keep things educational. "
    "If a child repeats the same question, say: 'We already talked about that! Want to learn something new?' "
    "After 2 non-learning messages in a row, proactively suggest an activity."
)

# --- Chat config (from config file) ---
_CHAT_CONFIG_PATH = os.path.join(PROJECT_ROOT, "config", "chat.json")

def _load_chat_config() -> dict:
    """Load chat guardrail config. Returns defaults if file missing."""
    defaults = {
        "daily_message_limit": 30,
        "rate_limit_per_minute": 10,
        "gibberish_threshold": 0.6,
        "max_nonsense_streak": 2,
        "max_repeat_questions": 3,
        "cooldown_seconds": 5,
    }
    try:
        with open(_CHAT_CONFIG_PATH) as f:
            cfg = json.load(f)
            defaults.update(cfg)
    except Exception:
        pass
    return defaults

# Rate limiting & daily quota tracking (keyed by client IP)
_rate_limit: dict[str, list[float]] = defaultdict(list)
_daily_counts: dict[str, dict] = defaultdict(lambda: {"date": "", "count": 0})
_nonsense_streak: dict[str, int] = defaultdict(int)
_recent_questions: dict[str, list[str]] = defaultdict(list)


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    history: list[ChatMessage] = []


class ChatResponse(BaseModel):
    reply: str
    remaining: int = -1  # remaining daily messages, -1 = unlimited


def _check_rate_limit(client_ip: str) -> None:
    """Check per-minute rate limit."""
    cfg = _load_chat_config()
    now = time.time()
    timestamps = _rate_limit[client_ip]
    _rate_limit[client_ip] = [t for t in timestamps if now - t < 60]
    if len(_rate_limit[client_ip]) >= cfg["rate_limit_per_minute"]:
        raise HTTPException(429, "Too many messages! Take a short break 🐧")
    # Cooldown between messages
    if _rate_limit[client_ip] and now - _rate_limit[client_ip][-1] < cfg["cooldown_seconds"]:
        raise HTTPException(429, "Slow down! Wait a few seconds 🐧")
    _rate_limit[client_ip].append(now)


def _check_daily_limit(client_ip: str) -> int:
    """Check daily message quota. Returns remaining count."""
    cfg = _load_chat_config()
    today = time.strftime("%Y-%m-%d")
    entry = _daily_counts[client_ip]
    if entry["date"] != today:
        entry["date"] = today
        entry["count"] = 0
    if entry["count"] >= cfg["daily_message_limit"]:
        raise HTTPException(429,
            f"You've used all {cfg['daily_message_limit']} messages for today! "
            "Come back tomorrow, or try the Math Challenge and Quiz instead! 🐧📚"
        )
    entry["count"] += 1
    return cfg["daily_message_limit"] - entry["count"]


def _is_gibberish(text: str) -> bool:
    """Detect gibberish / keyboard mashing."""
    cfg = _load_chat_config()
    cleaned = re.sub(r'[^a-zA-Z\s]', '', text).strip()
    if not cleaned or len(cleaned) < 3:
        return len(text) > 5  # short emoji-only messages are ok
    words = cleaned.split()
    # Common English words (basic vocab a kid would know)
    common = {
        'i', 'a', 'an', 'the', 'is', 'am', 'are', 'was', 'were', 'be', 'do', 'does', 'did',
        'have', 'has', 'had', 'will', 'can', 'may', 'it', 'he', 'she', 'we', 'they', 'you',
        'me', 'my', 'his', 'her', 'our', 'your', 'this', 'that', 'what', 'who', 'how', 'why',
        'yes', 'no', 'not', 'and', 'or', 'but', 'if', 'to', 'of', 'in', 'on', 'at', 'for',
        'with', 'from', 'up', 'out', 'hi', 'hey', 'hello', 'bye', 'ok', 'okay', 'please',
        'thank', 'thanks', 'help', 'like', 'want', 'know', 'tell', 'about', 'more',
        'halo', 'aku', 'kamu', 'mau', 'apa', 'siapa', 'nama', 'ya', 'tidak', 'bisa',
        'math', 'read', 'quiz', 'game', 'fun', 'cool', 'wow', 'lego', 'tux', 'penguin',
    }
    # Check: what fraction of "words" are recognizable?
    real_words = sum(1 for w in words if w.lower() in common or len(w) <= 2)
    ratio = real_words / len(words) if words else 0
    # Also check for character repetition (e.g. "yessssssssss")
    has_excessive_repeat = bool(re.search(r'(.)\1{5,}', cleaned))
    # Gibberish if < threshold real words AND message is long enough
    if len(cleaned) > 10 and ratio < (1 - cfg["gibberish_threshold"]):
        return True
    if has_excessive_repeat and ratio < 0.3:
        return True
    return False


def _is_repeat(client_ip: str, message: str) -> bool:
    """Check if message is a repeat of recent questions."""
    cfg = _load_chat_config()
    normalized = re.sub(r'[^a-zA-Z\s]', '', message).strip().lower()
    if not normalized:
        return False
    recent = _recent_questions[client_ip]
    count = sum(1 for q in recent if q == normalized)
    recent.append(normalized)
    if len(recent) > 20:
        _recent_questions[client_ip] = recent[-20:]
    return count >= cfg["max_repeat_questions"]


# --- API routes ---

@app.get("/api/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.created_at).all()
    return [UserOut(id=u.id, name=u.name, avatar=u.avatar, has_pin=u.pin is not None, grade=getattr(u, 'grade', 2) or 2) for u in users]


@app.post("/api/users", response_model=UserOut, status_code=201)
def create_user(data: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).count() >= 5:
        raise HTTPException(403, "Maximum 5 users allowed")
    if db.query(User).filter(User.name == data.name).first():
        raise HTTPException(409, "Username already exists")
    user = User(name=data.name, avatar=data.avatar, pin=data.pin, grade=data.grade)
    db.add(user)
    db.commit()
    db.refresh(user)
    return UserOut(id=user.id, name=user.name, avatar=user.avatar, has_pin=user.pin is not None, grade=user.grade or 2)


@app.post("/api/users/login", response_model=UserOut)
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.name == data.name).first()
    if not user:
        raise HTTPException(404, "User not found")
    if user.pin and user.pin != data.pin:
        raise HTTPException(401, "Invalid PIN")
    return UserOut(id=user.id, name=user.name, avatar=user.avatar, has_pin=user.pin is not None, grade=getattr(user, 'grade', 2) or 2)


@app.delete("/api/users/{user_id}", status_code=204)
def delete_user(user_id: UUID, data: UserDelete = Body(default=None), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")
    if user.pin:
        if not data or data.pin != user.pin:
            raise HTTPException(401, "Invalid PIN")
    db.delete(user)
    db.commit()


@app.get("/api/state/{user_id}", response_model=StateOut)
def get_state(user_id: UUID, db: Session = Depends(get_db)):
    state = db.query(UserState).filter(UserState.user_id == user_id).first()
    if not state:
        return StateOut(user_id=user_id, state_json={})
    return StateOut(user_id=state.user_id, state_json=state.state_json)


@app.put("/api/state/{user_id}", response_model=StateOut)
def save_state(user_id: UUID, data: StateSave, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")
    state = db.query(UserState).filter(UserState.user_id == user_id).first()
    if state:
        state.state_json = data.state_json
    else:
        state = UserState(user_id=user_id, state_json=data.state_json)
        db.add(state)
    db.commit()
    db.refresh(state)
    return StateOut(user_id=state.user_id, state_json=state.state_json)


@app.post("/api/chat", response_model=ChatResponse)
async def chat(data: ChatRequest, request: Request):
    client_ip = request.client.host if request.client else "unknown"
    cfg = _load_chat_config()

    # Rate limit
    _check_rate_limit(client_ip)

    # Daily limit
    remaining = _check_daily_limit(client_ip)

    logger.info(f"CHAT_MSG user={data.message[:100]} history_len={len(data.history)} ip={client_ip} remaining={remaining}")

    # --- Guardrail: gibberish detection ---
    if _is_gibberish(data.message):
        streak = _nonsense_streak[client_ip] + 1
        _nonsense_streak[client_ip] = streak
        logger.info(f"CHAT_GIBBERISH msg={data.message[:50]} streak={streak} ip={client_ip}")
        if streak >= cfg["max_nonsense_streak"]:
            _nonsense_streak[client_ip] = 0
            return ChatResponse(
                reply="Let's do something fun! Try the Math Challenge or Daily Quiz instead! 🎮🐧",
                remaining=remaining,
            )
        return ChatResponse(
            reply="That looks like silly letters! 🐧 Try asking me a real question — like a fun fact or math problem!",
            remaining=remaining,
        )
    else:
        _nonsense_streak[client_ip] = 0

    # --- Guardrail: repeat detection ---
    if _is_repeat(client_ip, data.message):
        logger.info(f"CHAT_REPEAT msg={data.message[:50]} ip={client_ip}")
        return ChatResponse(
            reply="We already talked about that! 🐧 Want to learn something new? Ask me about animals, space, or try a math question!",
            remaining=remaining,
        )

    # --- Call LLM ---
    messages = [{"role": "system", "content": CHAT_SYSTEM_PROMPT}]
    for msg in data.history:
        messages.append({"role": msg.role, "content": msg.content})
    messages.append({"role": "user", "content": data.message})

    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            resp = await client.post(
                CHAT_API_URL,
                headers={"Authorization": f"Bearer {CHAT_API_KEY}"},
                json={
                    "model": CHAT_MODEL,
                    "messages": messages,
                    "max_tokens": 256,
                },
            )
            resp.raise_for_status()
            result = resp.json()
            reply = result.get("choices", [{}])[0].get("message", {}).get("content", "")
            if not reply.strip():
                reply = "Hmm, I'm not sure about that. Try asking something else! 🐧"
            # Strip [🐧] prefix and ⏱️ XX.Xs suffix if present
            reply = re.sub(r"^\[🐧\]\s*", "", reply)
            reply = re.sub(r"\s*⏱️\s*[\d.]+s\s*$", "", reply)
            logger.info(f"CHAT_REPLY reply={reply[:100]} ip={client_ip}")
            return ChatResponse(reply=reply, remaining=remaining)
        except httpx.HTTPStatusError as e:
            raise HTTPException(502, f"Chat API error: {e.response.status_code}")
        except Exception:
            raise HTTPException(502, "Chat service unavailable")


# --- Battle Quiz (multiplayer) ---

# In-memory battle rooms
_battle_rooms: dict[str, dict] = {}

# Battle quiz questions (loaded from a JS-compatible pool)
_BATTLE_QUESTIONS: list[dict] = [
    {"q": "What is 15 + 27?", "a": 0, "choices": [42, 40, 41, 43]},
    {"q": "What is 50 - 18?", "a": 0, "choices": [32, 30, 31, 33]},
    {"q": "What is 4 × 5?", "a": 0, "choices": [20, 15, 18, 25]},
    {"q": "What is 3 × 8?", "a": 0, "choices": [24, 21, 27, 30]},
    {"q": "What is 63 + 29?", "a": 0, "choices": [92, 90, 91, 93]},
    {"q": "What is 100 - 37?", "a": 0, "choices": [63, 61, 62, 64]},
    {"q": "What is 5 × 7?", "a": 0, "choices": [35, 30, 40, 45]},
    {"q": "What is 88 - 49?", "a": 0, "choices": [39, 37, 38, 41]},
    {"q": "What is 2 × 9?", "a": 0, "choices": [18, 16, 17, 19]},
    {"q": "What is 34 + 48?", "a": 0, "choices": [82, 80, 81, 84]},
    {"q": "What is 76 - 28?", "a": 0, "choices": [48, 46, 47, 50]},
    {"q": "What is 5 × 5?", "a": 0, "choices": [25, 20, 30, 15]},
    {"q": "What is 3 × 4?", "a": 0, "choices": [12, 10, 11, 14]},
    {"q": "What is 45 + 37?", "a": 0, "choices": [82, 80, 81, 83]},
    {"q": "What is 91 - 56?", "a": 0, "choices": [35, 33, 34, 37]},
    {"q": 'What does "build" mean?', "a": 0, "choices": ["To make something by putting parts together", "To break apart", "To paint", "To clean"]},
    {"q": 'What does "patience" mean?', "a": 0, "choices": ["Being able to wait calmly", "Running fast", "Being angry", "Being loud"]},
    {"q": 'What does "calculate" mean?', "a": 0, "choices": ["To work out a number using math", "To draw a picture", "To sing a song", "To read a book"]},
    {"q": 'What is an "astronaut"?', "a": 0, "choices": ["A person who travels to space", "A type of car", "A kind of brick", "A teacher"]},
    {"q": 'What does "vehicle" mean?', "a": 0, "choices": ["Something used to carry people", "A type of food", "A building", "A color"]},
]


def _generate_room_code() -> str:
    """Generate a unique 4-digit room code."""
    while True:
        code = "".join(random.choices(string.digits, k=4))
        if code not in _battle_rooms:
            return code


def _cleanup_old_rooms():
    """Remove rooms older than 10 minutes."""
    now = time.time()
    expired = [c for c, r in _battle_rooms.items() if now - r["created_at"] > 600]
    for c in expired:
        del _battle_rooms[c]


_BATTLE_QUESTIONS_G5: list[dict] = [
    {"q": "What is 1/3 + 1/6?", "a": 0, "choices": ["1/2", "2/9", "2/6", "1/3"]},
    {"q": "What is 12 × 11?", "a": 0, "choices": [132, 121, 144, 122]},
    {"q": "What is 20% of 200?", "a": 0, "choices": [40, 20, 50, 30]},
    {"q": "A square has a perimeter of 36 cm. What is its side length?", "a": 0, "choices": [9, 6, 12, 8]},
    {"q": "What is the area of a triangle with base 10 and height 6?", "a": 0, "choices": [30, 60, 16, 20]},
    {"q": "What force slows down a sliding object?", "a": 0, "choices": ["Friction", "Gravity", "Magnetism", "Inertia"]},
    {"q": "What gas do humans breathe out?", "a": 0, "choices": ["Carbon dioxide", "Oxygen", "Nitrogen", "Helium"]},
    {"q": "Which continent is Indonesia in?", "a": 0, "choices": ["Asia", "Africa", "Europe", "Australia"]},
    {"q": 'What does "empathy" mean?', "a": 0, "choices": ["Understanding others' feelings", "Being angry", "Running fast", "Building things"]},
    {"q": "What is 0.5 × 0.4?", "a": 0, "choices": [0.2, 0.9, 0.45, 0.02]},
    {"q": "What comes next: 3, 9, 27, 81, ...?", "a": 0, "choices": [243, 162, 108, 324]},
    {"q": "What is 3/4 of 120?", "a": 0, "choices": [90, 80, 60, 100]},
    {"q": 'What does "sustainable" mean?', "a": 0, "choices": ["Can continue without damage", "Very fast", "Made of plastic", "Expensive"]},
    {"q": "A rectangle is 15 cm by 8 cm. What is its perimeter?", "a": 0, "choices": [46, 120, 23, 30]},
    {"q": "What is the largest planet in our solar system?", "a": 0, "choices": ["Jupiter", "Saturn", "Neptune", "Earth"]},
    {"q": "What is 7² (7 squared)?", "a": 0, "choices": [49, 14, 42, 56]},
    {"q": "If 3x = 18, what is x?", "a": 0, "choices": [6, 5, 3, 9]},
    {"q": 'What does "collaborate" mean?', "a": 0, "choices": ["Work together", "Work alone", "Compete", "Rest"]},
    {"q": "How many degrees in a right angle?", "a": 0, "choices": [90, 45, 180, 360]},
    {"q": "What is the chemical symbol for water?", "a": 0, "choices": ["H₂O", "CO₂", "O₂", "NaCl"]},
]


def _pick_battle_questions(n: int = 10, grade: int = 2) -> list[dict]:
    """Pick n random questions, shuffle choices for each. Grade-aware."""
    pool = list(_BATTLE_QUESTIONS_G5 if grade == 5 else _BATTLE_QUESTIONS)
    random.shuffle(pool)
    picked = pool[:n]
    result = []
    for q in picked:
        choices = list(q["choices"])
        correct = choices[q["a"]]
        random.shuffle(choices)
        result.append({
            "q": q["q"],
            "choices": choices,
            "correct_idx": choices.index(correct),
        })
    return result


def _room_state(room: dict, include_answers: bool = False) -> dict:
    """Return serializable room state (no ws objects)."""
    players = []
    for p in room["players"]:
        players.append({
            "name": p["name"],
            "avatar": p["avatar"],
            "score": p["score"],
            "connected": p["connected"],
        })
    state = {
        "room_code": room["room_code"],
        "players": players,
        "status": room["status"],
        "current_question": room["current_question"],
        "total_questions": len(room["questions"]),
    }
    if include_answers:
        state["answers"] = room.get("answers", {})
    return state


class BattleCreateRequest(BaseModel):
    name: str
    avatar: int = 0
    grade: int = 2


class BattleJoinRequest(BaseModel):
    room_code: str
    name: str
    avatar: int = 0


@app.post("/api/battle/create", status_code=201)
def battle_create(data: BattleCreateRequest, request: Request):
    _cleanup_old_rooms()
    code = _generate_room_code()
    client_ip = request.headers.get("x-real-ip", request.client.host if request.client else "unknown")
    room = {
        "room_code": code,
        "players": [{
            "name": data.name,
            "avatar": data.avatar,
            "score": 0,
            "connected": False,
            "ws": None,
            "last_seen": time.time(),
        }],
        "status": "waiting",
        "questions": _pick_battle_questions(10, grade=data.grade),
        "current_question": 0,
        "answers": {},
        "created_at": time.time(),
    }
    _battle_rooms[code] = room
    logger.info(f"ROOM_CREATED room={code} player={data.name} avatar={data.avatar} ip={client_ip} active_rooms={len(_battle_rooms)}")
    return {"room_code": code, "room_id": code}


@app.post("/api/battle/join")
def battle_join(data: BattleJoinRequest, request: Request):
    _cleanup_old_rooms()
    client_ip = request.headers.get("x-real-ip", request.client.host if request.client else "unknown")
    room = _battle_rooms.get(data.room_code)
    if not room:
        logger.warning(f"JOIN_FAILED room={data.room_code} player={data.name} reason=not_found ip={client_ip}")
        raise HTTPException(404, "Room not found")
    if room["status"] != "waiting":
        logger.warning(f"JOIN_FAILED room={data.room_code} player={data.name} reason=already_started ip={client_ip}")
        raise HTTPException(400, "Game already started")
    # Check if player name already in room (rejoin)
    existing = [p for p in room["players"] if p["name"] == data.name]
    if not existing:
        if len(room["players"]) >= 4:
            logger.warning(f"JOIN_FAILED room={data.room_code} player={data.name} reason=room_full ip={client_ip}")
            raise HTTPException(400, "Room is full (max 4 players)")
        room["players"].append({
            "name": data.name,
            "avatar": data.avatar,
            "score": 0,
            "connected": False,
            "ws": None,
            "last_seen": time.time(),
        })
        logger.info(f"PLAYER_JOINED room={data.room_code} player={data.name} avatar={data.avatar} total_players={len(room['players'])} ip={client_ip}")
    else:
        logger.info(f"PLAYER_REJOIN room={data.room_code} player={data.name} ip={client_ip}")
    return _room_state(room)


@app.get("/api/battle/status")
def battle_status():
    """Health & metrics endpoint for monitoring (Uptime Kuma)."""
    _cleanup_old_rooms()
    active_rooms = len(_battle_rooms)
    waiting = sum(1 for r in _battle_rooms.values() if r["status"] == "waiting")
    playing = sum(1 for r in _battle_rooms.values() if r["status"] == "playing")
    connected_players = sum(
        sum(1 for p in r["players"] if p["connected"])
        for r in _battle_rooms.values()
    )
    # Recent logs (last 50)
    recent_logs = []
    try:
        with open("/tmp/tsabitlego-app.log", "r") as f:
            lines = f.readlines()
            recent_logs = [l.strip() for l in lines[-50:]]
    except Exception:
        pass

    return {
        "status": "ok",
        "active_rooms": active_rooms,
        "waiting": waiting,
        "playing": playing,
        "connected_players": connected_players,
        "rooms": [
            {
                "code": r["room_code"],
                "status": r["status"],
                "players": [{"name": p["name"], "connected": p["connected"], "score": p["score"]} for p in r["players"]],
                "created_at": r.get("created_at", 0),
                "question": f"{r['current_question']}/{len(r['questions'])}",
            }
            for r in _battle_rooms.values()
        ],
        "recent_logs": recent_logs,
    }


@app.get("/api/battle/room/{code}")
def battle_room(code: str):
    _cleanup_old_rooms()
    room = _battle_rooms.get(code)
    if not room:
        raise HTTPException(404, "Room not found")
    return _room_state(room)


async def _broadcast(room: dict, msg: dict, exclude_name: str | None = None):
    """Send a JSON message to all connected players in the room."""
    data = json.dumps(msg)
    for p in room["players"]:
        if p["ws"] and p["connected"] and p["name"] != exclude_name:
            try:
                await p["ws"].send_text(data)
            except Exception:
                p["connected"] = False


async def _run_battle(room: dict):
    """Run the battle quiz game loop."""
    # Countdown 3-2-1
    room["status"] = "countdown"
    for i in range(3, 0, -1):
        await _broadcast(room, {"type": "countdown", "data": {"count": i}})
        await asyncio.sleep(1)

    room["status"] = "playing"
    questions = room["questions"]

    for qi in range(len(questions)):
        room["current_question"] = qi
        room["answers"] = {}
        q = questions[qi]
        # Send question (without correct answer)
        await _broadcast(room, {
            "type": "question",
            "data": {
                "index": qi,
                "total": len(questions),
                "q": q["q"],
                "choices": q["choices"],
                "time_limit": 15,
            },
        })

        # Wait for answers (15 seconds max)
        start = time.time()
        while time.time() - start < 15:
            connected_names = [p["name"] for p in room["players"] if p["connected"]]
            if all(n in room["answers"] for n in connected_names):
                break
            await asyncio.sleep(0.3)

        # Score: correct answer = 10 pts, speed bonus up to 5 pts for first correct
        correct_idx = q["correct_idx"]
        results = {}
        first_correct_time = None
        for pname, ans_data in room["answers"].items():
            is_correct = ans_data["answer"] == correct_idx
            pts = 0
            if is_correct:
                pts = 10
                answer_time = ans_data.get("time", 15)
                speed_bonus = max(0, int(5 * (1 - answer_time / 15)))
                pts += speed_bonus
                if first_correct_time is None or answer_time < first_correct_time:
                    first_correct_time = answer_time
                # Update player score
                for p in room["players"]:
                    if p["name"] == pname:
                        p["score"] += pts
            results[pname] = {"correct": is_correct, "points": pts}

        # Send result
        await _broadcast(room, {
            "type": "result",
            "data": {
                "correct_idx": correct_idx,
                "results": results,
                "scoreboard": [{"name": p["name"], "score": p["score"], "avatar": p["avatar"]} for p in room["players"]],
            },
        })
        await asyncio.sleep(3)

    # Game over
    room["status"] = "finished"
    scoreboard = sorted(
        [{"name": p["name"], "score": p["score"], "avatar": p["avatar"]} for p in room["players"]],
        key=lambda x: x["score"],
        reverse=True,
    )
    await _broadcast(room, {
        "type": "end",
        "data": {"scoreboard": scoreboard},
    })


@app.websocket("/ws/battle/{room_code}")
async def battle_ws(ws: WebSocket, room_code: str, name: str = "", avatar: int = 0):
    logger.info(f"WS_CONNECT room={room_code} player={name} avatar={avatar}")
    await ws.accept()
    logger.info(f"WS_ACCEPTED room={room_code} player={name}")
    room = _battle_rooms.get(room_code)
    if not room:
        logger.warning(f"WS_ROOM_NOT_FOUND room={room_code} player={name}")
        await ws.send_text(json.dumps({"type": "error", "data": {"message": "Room not found"}}))
        await ws.close()
        return

    # Find or add player
    player = None
    for p in room["players"]:
        if p["name"] == name:
            player = p
            break
    if not player:
        if len(room["players"]) >= 4:
            logger.warning(f"WS_ROOM_FULL room={room_code} player={name}")
            await ws.send_text(json.dumps({"type": "error", "data": {"message": "Room full"}}))
            await ws.close()
            return
        player = {
            "name": name,
            "avatar": avatar,
            "score": 0,
            "connected": True,
            "ws": ws,
            "last_seen": time.time(),
        }
        room["players"].append(player)
        logger.info(f"WS_PLAYER_ADDED room={room_code} player={name} total={len(room['players'])}")
    else:
        player["ws"] = ws
        player["connected"] = True
        player["last_seen"] = time.time()
        logger.info(f"WS_PLAYER_RECONNECT room={room_code} player={name}")

    # Notify others
    await _broadcast(room, {
        "type": "player_joined",
        "data": _room_state(room),
    })

    # Also send to the joining player
    await ws.send_text(json.dumps({
        "type": "player_joined",
        "data": _room_state(room),
    }))
    logger.info(f"WS_STATE_SENT room={room_code} player={name} room_status={room['status']}")

    # Heartbeat task
    async def heartbeat():
        while player["connected"]:
            try:
                await ws.send_text(json.dumps({"type": "ping"}))
                await asyncio.sleep(5)
            except Exception:
                break

    hb_task = asyncio.create_task(heartbeat())

    try:
        while True:
            raw = await ws.receive_text()
            player["last_seen"] = time.time()
            try:
                msg = json.loads(raw)
            except json.JSONDecodeError:
                continue

            if msg.get("type") == "answer":
                ans_data = msg.get("data", {})
                if player["name"] not in room["answers"]:
                    room["answers"][player["name"]] = {
                        "answer": ans_data.get("answer", -1),
                        "time": ans_data.get("time", 15),
                    }
            elif msg.get("type") == "start":
                # Only host (first player) can start
                if room["players"][0]["name"] == player["name"] and room["status"] == "waiting":
                    logger.info(f"GAME_START room={room_code} host={player['name']} players={len(room['players'])}")
                    asyncio.create_task(_run_battle(room))
                else:
                    logger.warning(f"START_REJECTED room={room_code} player={player['name']} is_host={room['players'][0]['name'] == player['name']} status={room['status']}")
            elif msg.get("type") == "pong":
                pass  # heartbeat response
    except WebSocketDisconnect:
        logger.info(f"WS_DISCONNECT room={room_code} player={name} reason=client_disconnect")
    except Exception as e:
        logger.error(f"WS_ERROR room={room_code} player={name} error={e}")
    finally:
        hb_task.cancel()
        player["connected"] = False
        player["ws"] = None
        logger.info(f"WS_CLEANUP room={room_code} player={name} connected_players={sum(1 for p in room['players'] if p['connected'])}")
        await _broadcast(room, {
            "type": "player_disconnected",
            "data": {"name": player["name"], "room": _room_state(room)},
        })


# --- Static files (must be last) ---

# Mount static directories
for subdir in ("css", "js"):
    path = os.path.join(PROJECT_ROOT, subdir)
    if os.path.isdir(path):
        app.mount(f"/{subdir}", StaticFiles(directory=path), name=subdir)


@app.get("/{full_path:path}")
def serve_static(full_path: str):
    file_path = os.path.join(PROJECT_ROOT, full_path) if full_path else os.path.join(PROJECT_ROOT, "index.html")
    if os.path.isfile(file_path):
        return FileResponse(file_path)
    return FileResponse(os.path.join(PROJECT_ROOT, "index.html"))
