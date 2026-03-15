# Tsabit Belajar — Planning

## Overview
Aplikasi web belajar untuk anak kelas 2 SD, kurikulum IB PYP.
Target user: Tsabit (8 tahun). Tema utama: **Lego** (building blocks metaphor).

## Pendekatan Lego

### Konsep Inti
Seluruh app menggunakan metafora Lego:
- **Belajar = Membangun.** Setiap soal benar = 1 brick. Kumpulkan bricks untuk build sesuatu.
- **Progress = Build Project.** Selesaikan 10 soal math = bangun 1 Lego vehicle. 50 soal = full Lego city.
- **XP = Bricks.** Bukan angka abstrak — visual brick counter.
- **Level = Instruction Steps.** Seperti booklet instruksi Lego — step 1, step 2, dst.
- **Badges = Completed Sets.** Selesaikan milestone = unlock Lego set baru.

### Visual Theme
- Color palette: Lego primary colors (merah, biru, kuning, hijau, putih)
- UI elements pakai rounded rectangles (brick-shaped buttons)
- Header: studded Lego plate texture (CSS)
- Font: bold, blocky (mirip Lego packaging)
- Jawaban benar: animasi brick snap ke tempatnya
- Jawaban salah: brick goyang, coba lagi (no negative feedback)

### Build Projects (reward system)
Setiap kategori punya build target:
- **Math:** Bangun Lego Monster Truck (50 bricks)
- **Reading:** Bangun Lego Race Car (50 bricks)
- **Quiz:** Bangun Lego Spaceship (30 bricks)
- **Games:** Bangun Lego Castle (50 bricks)
- **All complete:** Unlock Lego City (semua model di-display)

## Konteks Kurikulum IB PYP Kelas 2
- Inquiry-based learning
- Transdisciplinary themes
- Bahasa: bilingual (Bahasa Indonesia + English)
- Math: addition, subtraction, multiplication intro, place value, measurement, time
- Literacy: reading comprehension, writing sentences, vocabulary
- Sudah bisa baca-tulis

## Fitur MVP

### 1. Math Challenge
- Penjumlahan & pengurangan (1-100)
- Perkalian dasar (1-5)
- Word problems bertema ("5 monster truck parkir, 3 pergi. Berapa sisa?")
- Place value (puluhan, satuan)
- Difficulty adaptive (makin benar makin susah)

### 2. Reading & Vocabulary
- Cerita pendek bertema (monster truck race, Lego building adventure)
- Reading comprehension quiz setelah baca
- Vocabulary builder (English-Indonesia)
- Fill in the blank

### 3. Quiz Mode
- Daily quiz (5-10 soal campuran math + vocab)
- Timed challenge
- Streak system (berapa hari berturut-turut)

### 4. Mini Games
- Math racing: jawab soal cepat = monster truck maju
- Word builder: susun huruf jadi kata
- Memory match: English-Indonesia pairs

## Tech Stack
- **Frontend:** Vanilla HTML/CSS/JS (no framework)
- **Styling:** Colorful tapi tidak kekanakan — age-appropriate
- **Font:** Google Fonts — **Nunito** (rounded, friendly, highly readable for kids)
- **Language:** All UI and content in **English only**
- **Audio:** Web Speech API (TTS) untuk pronunciation
- **Server:** Python HTTP server
- **Storage:** LocalStorage untuk progress, streak, scores

## Design Principles
- UI clean, engaging, tidak terlalu childish (8 tahun bukan balita)
- Gamification: bricks (XP), level up, badges, streak counter
- Positive reinforcement tapi bukan condescending
- Bilingual interface (toggle ID/EN)
- Timer untuk challenge mode (opsional)
- Parent dashboard: progress, accuracy, time spent

## Target Device & Performance
- **Primary device:** Redmi Note 13 (atau sekelasnya)
- **Layout:** Mobile-first, 100% responsive
- **Performance:** Ringan — no framework, no heavy assets
- **Max page load:** < 1 detik di 4G
- **No external CDN/dependencies** — semua inline atau local
- **CSS animations** prefer `transform` & `opacity` (GPU-accelerated)
- **Test checklist:** Harus smooth di Chrome Android Redmi Note

## Struktur Folder
```
tsabit-belajar/
├── PLAN.md
├── PROGRESS.md
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js           ← routing, state, progress tracking
│   ├── math.js          ← math challenges
│   ├── reading.js       ← reading & vocabulary
│   ├── quiz.js          ← daily quiz
│   ├── games.js         ← mini games
│   └── data.js          ← soal bank, cerita, vocabulary
├── stories/             ← cerita pendek (JSON)
└── server.py
```

## Milestones

### M1: Skeleton + Navigation + Animations
- Landing page: 4 menu (Math, Reading, Quiz, Games)
- SPA navigation (no reload, slide transitions)
- XP/level display di header (brick counter)
- Theme & styling (Lego look & feel dari mockup)
- LocalStorage setup
- **Engaging animations (CSS only, no libraries):**
  - Brick snap animation saat jawab benar
  - Page slide transitions (masuk/keluar)
  - Menu buttons: staggered bounce on load + press effect
  - Progress bar animated fill
  - Streak fire pulse/glow
  - Build project vehicle assembles piece by piece
  - Confetti burst saat milestone complete
  - Stud bar shimmer effect
  - Counter number count-up animation
  - Smooth state transitions (opacity + transform + spring easing)

### M2: Math Challenge
- Addition & subtraction (adaptive difficulty)
- Word problems bertema
- Score tracking

### M3: Reading & Vocabulary
- 3-5 cerita pendek
- Comprehension quiz
- Vocabulary builder EN-ID

### M4: Quiz Mode + Streak
- Daily quiz generator
- Streak counter
- Leaderboard (personal best)

### M5: Mini Games
- Math racing game
- Word builder
- Memory match

### M6: Polish
- Animations & transitions
- Sound effects
- Parent dashboard
- Badge system

## Workflow
- Iterasi mandiri, commit per milestone
- Update PROGRESS.md setiap iterasi
- Cron job 30 menit: report progress ke Ahmad via Telegram
- Tidak perlu approval — deliver working product
