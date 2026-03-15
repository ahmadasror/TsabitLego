/* TsabitLego — SPA Router, State, Brick Counter */

const App = {
  // --- STATE ---
  state: {
    bricks: 0,
    streak: 0,
    lastPlayDate: null,
    mathDifficulty: 'easy',
    mathCorrect: 0,
    mathTotal: 0,
    readingCompleted: [],
    quizHistory: [],
    buildProgress: { truck: 0, racecar: 0, spaceship: 0, castle: 0 },
    gameBestScores: {},
    soundEnabled: true,
  },

  init() {
    this.loadState();
    this.updateStreak();
    window.addEventListener('hashchange', () => this.route());
    this.route();
  },

  // --- PERSISTENCE ---
  loadState() {
    const saved = localStorage.getItem('tsabitLego');
    if (saved) {
      try {
        Object.assign(this.state, JSON.parse(saved));
      } catch(e) { /* ignore corrupt data */ }
    }
  },

  saveState() {
    localStorage.setItem('tsabitLego', JSON.stringify(this.state));
  },

  // --- STREAK ---
  updateStreak() {
    const today = new Date().toDateString();
    if (this.state.lastPlayDate === today) return;
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (this.state.lastPlayDate === yesterday) {
      this.state.streak++;
    } else if (this.state.lastPlayDate !== today) {
      this.state.streak = this.state.streak > 0 ? 1 : 0;
    }
  },

  markPlayed() {
    const today = new Date().toDateString();
    if (this.state.lastPlayDate !== today) {
      if (this.state.streak === 0) this.state.streak = 1;
      this.state.lastPlayDate = today;
      this.saveState();
    }
  },

  // --- SOUND TOGGLE ---
  toggleSound() {
    this.state.soundEnabled = !this.state.soundEnabled;
    this.saveState();
    const btn = document.getElementById('soundToggle');
    if (btn) btn.textContent = this.state.soundEnabled ? '🔊' : '🔇';
    if (!this.state.soundEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    Music.onMuteToggle(this.state.soundEnabled);
    this.showToast(this.state.soundEnabled ? 'Sound ON' : 'Sound OFF');
  },

  updateSoundButton() {
    const btn = document.getElementById('soundToggle');
    if (btn) btn.textContent = this.state.soundEnabled ? '🔊' : '🔇';
  },

  isSoundEnabled() {
    return this.state.soundEnabled !== false;
  },

  // --- TOAST NOTIFICATIONS ---
  _toastTimeout: null,
  showToast(message) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    clearTimeout(this._toastTimeout);

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    this._toastTimeout = setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 300);
    }, 1800);
  },

  // --- BRICKS ---
  addBricks(n, category) {
    this.state.bricks += n;
    if (category && this.state.buildProgress[category] !== undefined) {
      this.state.buildProgress[category] += n;
    }
    this.saveState();
    Audio.brickSnap();
    this.showBrickReward(n);
    this.animateBrickCounter();
    this.checkLevelUp();
    // Track for parent dashboard
    if (!this.state.sessionStats) this.state.sessionStats = {};
    const today = new Date().toDateString();
    if (!this.state.sessionStats[today]) this.state.sessionStats[today] = { answered: 0, correct: 0, timeStarted: Date.now() };
    this.state.sessionStats[today].answered++;
    this.saveState();
  },

  showBrickReward(n) {
    const el = document.createElement('div');
    el.className = 'brick-reward';
    el.textContent = `+${n} 🧱`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  },

  animateBrickCounter() {
    const el = document.getElementById('brickCounter');
    if (!el) return;
    // Animate count up
    const target = this.state.bricks;
    const current = parseInt(el.textContent.replace(/[^0-9]/g, '')) || 0;
    const diff = target - current;
    if (diff <= 0) {
      el.textContent = '🧱 ' + target;
      return;
    }
    el.classList.add('bricks-animate');
    const steps = Math.min(diff, 10);
    const stepSize = diff / steps;
    let step = 0;
    const interval = setInterval(() => {
      step++;
      const val = Math.round(current + stepSize * step);
      el.textContent = '🧱 ' + val;
      if (step >= steps) {
        clearInterval(interval);
        el.textContent = '🧱 ' + target;
        setTimeout(() => el.classList.remove('bricks-animate'), 500);
      }
    }, 50);
  },

  updateBrickDisplay() {
    const el = document.getElementById('brickCounter');
    if (el) el.textContent = '🧱 ' + this.state.bricks;
  },

  // --- LEVEL ---
  getLevel() {
    const levels = DATA.levels;
    let current = levels[0];
    for (const l of levels) {
      if (this.state.bricks >= l.min) current = l;
    }
    return current;
  },

  getLevelIndex() {
    const levels = DATA.levels;
    let idx = 0;
    for (let i = 0; i < levels.length; i++) {
      if (this.state.bricks >= levels[i].min) idx = i;
    }
    return idx + 1;
  },

  // --- BUILD PROJECT ---
  getCurrentBuild() {
    const projects = DATA.buildProjects;
    for (const p of projects) {
      const progress = this.state.buildProgress[p.id] || 0;
      if (progress < p.target) return { ...p, progress };
    }
    return { ...projects[projects.length - 1], progress: projects[projects.length - 1].target };
  },

  getBuildStatus(projectId) {
    const project = DATA.buildProjects.find(p => p.id === projectId);
    if (!project) return 'locked';
    const progress = this.state.buildProgress[projectId] || 0;
    if (progress >= project.target) return 'done';
    if (progress > 0) return 'building';
    return 'locked';
  },

  // --- CONFETTI ---
  showConfetti() {
    const container = document.createElement('div');
    container.className = 'confetti-container';
    const colors = ['#e3000b', '#0057b8', '#00852b', '#ffd700', '#ff6b35', '#ff4488', '#44ddff'];
    const shapes = ['50%', '2px', '0'];
    for (let i = 0; i < 60; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = Math.random() * 0.6 + 's';
      piece.style.animationDuration = (2 + Math.random() * 1.5) + 's';
      piece.style.borderRadius = shapes[Math.floor(Math.random() * shapes.length)];
      piece.style.width = (Math.random() * 10 + 5) + 'px';
      piece.style.height = (Math.random() * 10 + 5) + 'px';
      if (Math.random() > 0.7) piece.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      container.appendChild(piece);
    }
    document.body.appendChild(container);
    Audio.confetti();
    setTimeout(() => container.remove(), 4000);
  },

  // --- BRICK CLICK FEEDBACK ---
  showBrickClick(x, y) {
    const el = document.createElement('div');
    el.className = 'brick-click-feedback';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 400);
  },

  // --- LEVEL UP ---
  _lastLevel: 0,
  checkLevelUp() {
    const newLevel = this.getLevelIndex();
    if (this._lastLevel > 0 && newLevel > this._lastLevel) {
      this.showLevelUp(this.getLevel());
    }
    this._lastLevel = newLevel;
  },

  showLevelUp(level) {
    Audio.levelUp();
    this.showConfetti();
    const overlay = document.createElement('div');
    overlay.className = 'level-up-overlay';
    overlay.innerHTML = `
      <div class="level-up-card">
        <div class="level-up-icon">⬆️</div>
        <h2>Level Up!</h2>
        <p>You reached a new level!</p>
        <div class="level-name">${level.name}</div>
      </div>
    `;
    overlay.addEventListener('click', () => overlay.remove());
    document.body.appendChild(overlay);
    setTimeout(() => { if (overlay.parentNode) overlay.remove(); }, 4000);
  },

  // --- BOTTOM NAV ---
  renderBottomNav(activeSection) {
    // Remove existing bottom nav
    const existing = document.querySelector('.bottom-nav');
    if (existing) existing.remove();

    const items = [
      { id: 'home', icon: '🏠', label: 'Home' },
      { id: 'math', icon: '🔢', label: 'Math' },
      { id: 'reading', icon: '📖', label: 'Reading' },
      { id: 'quiz', icon: '⚡', label: 'Quiz' },
      { id: 'games', icon: '🎮', label: 'Games' },
    ];

    const nav = document.createElement('div');
    nav.className = 'bottom-nav';
    nav.innerHTML = items.map(item => `
      <button class="bottom-nav-item ${activeSection === item.id ? 'active' : ''}"
              onclick="location.hash='${item.id}'">
        <span class="nav-icon">${item.icon}</span>
        ${item.label}
      </button>
    `).join('');
    document.body.appendChild(nav);
  },

  // --- ROUTER ---
  route() {
    const hash = location.hash.slice(1) || 'home';
    const app = document.getElementById('app');

    // Exit animation
    const currentPage = app.querySelector('.page');
    if (currentPage) {
      currentPage.classList.add('page-exit');
    }

    setTimeout(() => {
      switch(hash) {
        case 'home': this.renderHome(); break;
        case 'math': MathChallenge.render(); break;
        case 'reading': Reading.render(); break;
        case 'quiz': Quiz.render(); break;
        case 'games': Games.render(); break;
        case 'parent': this.renderParent(); break;
        default: this.renderHome();
      }
      this.updateHeader(hash);
      this.renderBottomNav(hash === 'parent' ? 'home' : hash);
      Music.switchTo(hash);
    }, currentPage ? 250 : 0);
  },

  updateHeader(page) {
    const h1 = document.querySelector('.header h1');
    const backBtn = document.querySelector('.header .back-btn');
    if (page === 'home') {
      h1.textContent = '🧱 Tsabit Lego';
      if (backBtn) backBtn.style.display = 'none';
    } else {
      const titles = { math: '🔢 Math', reading: '📖 Reading', quiz: '⚡ Quiz', games: '🎮 Games', parent: '📊 Dashboard' };
      h1.textContent = titles[page] || '🧱 Tsabit Lego';
      if (backBtn) backBtn.style.display = 'block';
    }
    this.updateBrickDisplay();
    this.updateSoundButton();
  },

  // --- HOME PAGE ---
  renderHome() {
    const build = this.getCurrentBuild();
    const level = this.getLevel();
    const levelIdx = this.getLevelIndex();
    const progressPct = build.target > 0 ? Math.min((build.progress / build.target) * 100, 100) : 0;
    const streak = this.state.streak;

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <div class="streak-bar">
          <div class="streak ${streak > 0 ? 'streak-active' : ''}"><span class="streak-embers"><span class="fire">🔥</span>${streak > 0 ? '<span class="ember"></span><span class="ember"></span><span class="ember"></span><span class="ember"></span><span class="ember"></span>' : ''}</span> ${streak > 0 ? streak + ' Day Streak!' : 'Start a streak!'}</div>
          <div class="level">Level ${levelIdx} • ${level.name}</div>
        </div>

        <div class="build-card clickable" onclick="window.open('build.html','_blank')">
          <h2>🏗️ Now Building</h2>
          <div class="vehicle">${build.emoji}</div>
          <div class="name">${build.name}</div>
          <div class="progress-bar"><div class="progress-fill" id="buildFill"></div></div>
          <div class="progress-text">${build.progress} / ${build.target} bricks</div>
          <div class="build-link">Tap to view 3D Build →</div>
        </div>

        <div class="menu-grid">
          <button class="menu-btn math" onclick="location.hash='math'">
            <span class="icon">🔢</span>Math
            <span class="badge">+5 🧱</span>
          </button>
          <button class="menu-btn reading" onclick="location.hash='reading'">
            <span class="icon">📖</span>Reading
            <span class="badge">+3 🧱</span>
          </button>
          <button class="menu-btn quiz" onclick="location.hash='quiz'">
            <span class="icon">⚡</span>Daily Quiz
            <span class="badge">NEW</span>
          </button>
          <button class="menu-btn games" onclick="location.hash='games'">
            <span class="icon">🎮</span>Games
            <span class="badge">🏆</span>
          </button>
        </div>

        <div class="sets">
          <div class="label">🏆 My Collection</div>
          <div class="icons">
            ${DATA.buildProjects.map(p => {
              const status = this.getBuildStatus(p.id);
              return `<div class="set-item ${status}">${p.emoji}${status === 'done' ? '<span class="check">✅</span>' : ''}</div>`;
            }).join('')}
          </div>
        </div>

        <div class="parent-link">
          <a href="#parent">📊 Parent Dashboard</a>
        </div>
      </div>
    `;

    // Animate progress bar fill
    requestAnimationFrame(() => {
      const fill = document.getElementById('buildFill');
      if (fill) fill.style.width = progressPct + '%';
    });

    // Play streak sound if active
    if (streak > 0) Audio.streak();

    // Button tap sounds on menu buttons
    document.querySelectorAll('.menu-btn').forEach(btn => {
      btn.addEventListener('click', () => Audio.buttonTap(), { once: true });
    });
  },

  // --- PARENT DASHBOARD ---
  renderParent() {
    const s = this.state;
    const today = new Date().toDateString();
    const todayStats = (s.sessionStats && s.sessionStats[today]) || { answered: 0, correct: 0, timeStarted: Date.now() };
    const mathAccuracy = s.mathTotal > 0 ? Math.round((s.mathCorrect / s.mathTotal) * 100) : 0;
    const readingDone = (s.readingCompleted || []).length;
    const totalStories = DATA.stories.length;
    const quizCount = (s.quizHistory || []).length;
    const quizAvg = quizCount > 0 ? Math.round(s.quizHistory.reduce((a, q) => a + q.score, 0) / quizCount * 10) : 0;
    const gamesPlayed = Object.keys(s.gameBestScores || {}).length;
    const timeSpent = todayStats.timeStarted ? Math.round((Date.now() - todayStats.timeStarted) / 60000) : 0;

    // Build progress percentages
    const truckPct = Math.min(((s.buildProgress.truck || 0) / 50) * 100, 100);
    const racecarPct = Math.min(((s.buildProgress.racecar || 0) / 50) * 100, 100);
    const spaceshipPct = Math.min(((s.buildProgress.spaceship || 0) / 30) * 100, 100);
    const castlePct = Math.min(((s.buildProgress.castle || 0) / 50) * 100, 100);

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="location.hash='home'">← Home</button>
        <div class="parent-header">
          <h2>📊 Parent Dashboard</h2>
          <p>Tsabit's learning progress</p>
        </div>

        <div class="parent-stats-grid">
          <div class="parent-stat-card">
            <div class="ps-val">${s.bricks}</div>
            <div class="ps-label">Total Bricks</div>
          </div>
          <div class="parent-stat-card">
            <div class="ps-val">${s.streak}🔥</div>
            <div class="ps-label">Streak Days</div>
          </div>
          <div class="parent-stat-card">
            <div class="ps-val">${todayStats.answered}</div>
            <div class="ps-label">Answered Today</div>
          </div>
          <div class="parent-stat-card">
            <div class="ps-val">${mathAccuracy}%</div>
            <div class="ps-label">Math Accuracy</div>
          </div>
        </div>

        <div class="parent-section" style="animation-delay: 0.1s">
          <h3>📚 Section Breakdown</h3>
          <div class="bar-chart">
            <div class="bar-row">
              <span class="bar-label">🔢 Math</span>
              <div class="bar-track"><div class="bar-fill math-bar" id="barMath" style="width:0%">${mathAccuracy}%</div></div>
            </div>
            <div class="bar-row">
              <span class="bar-label">📖 Reading</span>
              <div class="bar-track"><div class="bar-fill reading-bar" id="barReading" style="width:0%">${readingDone}/${totalStories}</div></div>
            </div>
            <div class="bar-row">
              <span class="bar-label">⚡ Quiz</span>
              <div class="bar-track"><div class="bar-fill quiz-bar" id="barQuiz" style="width:0%">${quizCount} done</div></div>
            </div>
            <div class="bar-row">
              <span class="bar-label">🎮 Games</span>
              <div class="bar-track"><div class="bar-fill games-bar" id="barGames" style="width:0%">${gamesPlayed}/3</div></div>
            </div>
          </div>
        </div>

        <div class="parent-section" style="animation-delay: 0.2s">
          <h3>🏗️ Build Progress</h3>
          <div class="bar-chart">
            <div class="bar-row">
              <span class="bar-label">🛻 Truck</span>
              <div class="bar-track"><div class="bar-fill math-bar" id="barTruck" style="width:0%">${s.buildProgress.truck || 0}/50</div></div>
            </div>
            <div class="bar-row">
              <span class="bar-label">🏎️ Race Car</span>
              <div class="bar-track"><div class="bar-fill reading-bar" id="barRacecar" style="width:0%">${s.buildProgress.racecar || 0}/50</div></div>
            </div>
            <div class="bar-row">
              <span class="bar-label">🚀 Spaceship</span>
              <div class="bar-track"><div class="bar-fill quiz-bar" id="barSpaceship" style="width:0%">${s.buildProgress.spaceship || 0}/30</div></div>
            </div>
            <div class="bar-row">
              <span class="bar-label">🏰 Castle</span>
              <div class="bar-track"><div class="bar-fill games-bar" id="barCastle" style="width:0%">${s.buildProgress.castle || 0}/50</div></div>
            </div>
          </div>
        </div>

        <div style="text-align:center; padding: 20px;">
          <button class="primary-btn" onclick="location.hash='home'">← Back Home</button>
        </div>
      </div>
    `;

    // Animate bars
    requestAnimationFrame(() => {
      const setBar = (id, pct) => { const el = document.getElementById(id); if (el) el.style.width = Math.max(pct, 8) + '%'; };
      setBar('barMath', mathAccuracy);
      setBar('barReading', (readingDone / totalStories) * 100);
      setBar('barQuiz', Math.min(quizCount * 10, 100));
      setBar('barGames', (gamesPlayed / 3) * 100);
      setBar('barTruck', truckPct);
      setBar('barRacecar', racecarPct);
      setBar('barSpaceship', spaceshipPct);
      setBar('barCastle', castlePct);
    });
  },
};

// Boot
document.addEventListener('DOMContentLoaded', () => {
  App.loadState();
  App._lastLevel = App.getLevelIndex();
  App.init();
});
