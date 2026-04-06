/*
 * Let's Bobble — SPA Router, State, Brick Counter, Multi-User
 *
 * ========== E2E USER FLOW ==========
 *
 * Routes (hash-based SPA):
 *   #welcome    — New user registration (name + 2D avatar picker)
 *   #avatar     — 3D avatar selection (carousel, swipe, SELECT button)
 *   #pick-user  — User switcher (shows all users, tap to switch)
 *   #home       — Main menu (greeting, streak, build card, section buttons)
 *   #math       — Math challenges
 *   #reading    — Reading stories
 *   #quiz       — Daily quiz
 *   #games      — Mini games
 *   #parent     — Parent dashboard
 *   #leaderboard — Leaderboard
 *
 * New User Flow:
 *   1. App boots → init() → loadRegistry() → no users → #welcome
 *   2. #welcome: enter name, pick 2D profile avatar, click "Start Building!"
 *   3. handleWelcomeStart() → addUser() → redirect to #avatar
 *   4. #avatar: 3D carousel with 6 minifigures (swipe/tap to browse)
 *   5. Tap SELECT → confirmAvatarSelection() → saves to localStorage → #home
 *
 * Returning User (has selectedAvatar in localStorage):
 *   1. init() → loadRegistry() → has activeUserId → loadState()
 *   2. getSelectedAvatar() returns truthy → redirect to #home
 *
 * Returning User (no selectedAvatar):
 *   1. init() → loadRegistry() → has activeUserId → loadState()
 *   2. getSelectedAvatar() returns null → redirect to #avatar
 *   3. After selecting → #home
 *
 * Multiple Users (no active user):
 *   1. init() → loadRegistry() → users exist but no activeUserId → #pick-user
 *   2. Tap a user card → switchUser() → #home
 *
 * Route Guard:
 *   route() checks: if hash != welcome/pick-user and no activeUserId,
 *   redirects to #pick-user (or #welcome if no users exist).
 *
 * Header:
 *   Hidden on #welcome and #pick-user (full-screen pages).
 *   Visible on all other pages. Shows avatar button (links to #pick-user),
 *   brick counter, and sound toggle.
 *
 * Avatar in Header:
 *   updateHeader() reads getSelectedAvatar() to map 3D character ID
 *   to the corresponding SVG in DATA.avatarSvgs for the header button.
 * ====================================
 */

const App = {
  // --- THEME ---
  getTheme() {
    return localStorage.getItem('tsabitLego_theme') || 'glass';
  },

  setTheme(theme) {
    if (theme !== 'glass' && theme !== 'classic') theme = 'glass';
    localStorage.setItem('tsabitLego_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    // Update meta theme-color
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'classic' ? '#ffffff' : '#f0f2f8';
    this._updateThemeIcon();
  },

  toggleTheme() {
    const current = this.getTheme();
    const next = current === 'glass' ? 'classic' : 'glass';
    this.setTheme(next);
    this.showToast(next === 'classic' ? '🎮 Classic Mode' : '✨ Glass Mode');
  },

  _updateThemeIcon() {
    const btn = document.getElementById('themeToggle');
    if (!btn) return;
    const theme = this.getTheme();
    btn.innerHTML = theme === 'classic'
      ? '<i data-lucide="sparkles"></i>'
      : '<i data-lucide="gamepad-2"></i>';
    this.initIcons();
  },

  // --- API ---
  apiBase: location.pathname.startsWith('/play') ? '/play' : '',
  _isOnline: true,
  _saveDebounceTimer: null,
  _saveDebounceMs: 2000,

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

  // --- MULTI-USER REGISTRY ---
  registry: null,
  activeUserId: null,

  _defaultState() {
    return {
      bricks: 0, streak: 0, lastPlayDate: null,
      mathDifficulty: 'easy', mathCorrect: 0, mathTotal: 0,
      readingCompleted: [], quizHistory: [],
      buildProgress: { truck: 0, racecar: 0, spaceship: 0, castle: 0 },
      categoryBricks: { math: 0, reading: 0, quiz: 0, games: 0 },
      completedBuilds: [],
      gameBestScores: {}, soundEnabled: true, sessionStats: {},
    };
  },

  // --- AVATAR HELPER ---
  getAvatarHtml(idx) {
    return DATA.avatarSvgs[idx] || DATA.avatarSvgs[0];
  },

  // --- LUCIDE INIT ---
  initIcons() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  },

  _brickSvg: `<svg class="lego-brick-svg" viewBox="0 0 48 32" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="10" width="44" height="20" rx="2" fill="#e3000b"/><rect x="2" y="28" width="44" height="2" rx="1" fill="#b30009"/><rect x="0" y="10" width="48" height="2" fill="#ff1a1a" opacity="0.3"/><circle cx="10" cy="8" r="4" fill="#e3000b" stroke="#b30009" stroke-width="0.5"/><circle cx="10" cy="6.5" r="2" fill="#ff4444" opacity="0.4"/><circle cx="22" cy="8" r="4" fill="#e3000b" stroke="#b30009" stroke-width="0.5"/><circle cx="22" cy="6.5" r="2" fill="#ff4444" opacity="0.4"/><circle cx="34" cy="8" r="4" fill="#e3000b" stroke="#b30009" stroke-width="0.5"/><circle cx="34" cy="6.5" r="2" fill="#ff4444" opacity="0.4"/></svg>`,
  get _brickIconHtml() { return `<span class="lego-brick-icon">${this._brickSvg}</span>`; },

  // --- API HELPERS ---
  async _apiFetch(path, options = {}) {
    try {
      const resp = await fetch(this.apiBase + path, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
      });
      this._isOnline = true;
      return resp;
    } catch (e) {
      this._isOnline = false;
      return null;
    }
  },

  _syncToApiIfNeeded() {
    if (!this._isOnline || !this.activeUserId) return;
    const localState = localStorage.getItem('tsabitLego_user_' + this.activeUserId);
    if (localState) {
      this._apiFetch('/api/state/' + this.activeUserId, {
        method: 'PUT',
        body: JSON.stringify({ state_json: JSON.parse(localState) }),
      });
    }
  },

  // --- MIGRATION ---
  migrateIfNeeded() {
    const oldData = localStorage.getItem('tsabitLego');
    const registry = localStorage.getItem('tsabitLego_users');
    if (oldData && !registry) {
      const userId = 'user_' + Date.now();
      const newRegistry = {
        activeUserId: userId,
        users: [{ id: userId, name: 'Tsabit', avatar: 0, createdAt: new Date().toISOString().slice(0, 10) }]
      };
      localStorage.setItem('tsabitLego_user_' + userId, oldData);
      localStorage.setItem('tsabitLego_users', JSON.stringify(newRegistry));
    }
  },

  // --- REGISTRY PERSISTENCE ---
  async loadRegistry() {
    const resp = await this._apiFetch('/api/users');
    if (resp && resp.ok) {
      const apiUsers = await resp.json();
      this.registry = {
        activeUserId: localStorage.getItem('tsabitLego_activeUser') || null,
        users: apiUsers.map(u => ({
          id: u.id, name: u.name, avatar: u.avatar, has_pin: u.has_pin,
          grade: u.grade || 2, createdAt: '',
        })),
      };
      // Validate activeUserId still exists
      if (this.registry.activeUserId && !this.registry.users.find(u => u.id === this.registry.activeUserId)) {
        this.registry.activeUserId = null;
      }
      this.activeUserId = this.registry.activeUserId;
      // Cache to localStorage for offline
      localStorage.setItem('tsabitLego_users', JSON.stringify(this.registry));
    } else {
      // Offline fallback
      const saved = localStorage.getItem('tsabitLego_users');
      if (saved) {
        try {
          this.registry = JSON.parse(saved);
          this.activeUserId = this.registry.activeUserId;
        } catch(e) {
          this.registry = { activeUserId: null, users: [] };
          this.activeUserId = null;
        }
      } else {
        this.registry = { activeUserId: null, users: [] };
        this.activeUserId = null;
      }
    }
  },

  saveRegistry() {
    // No-op: server is source of truth.
    // Just cache activeUserId locally for session restore.
    localStorage.setItem('tsabitLego_activeUser', this.activeUserId || '');
    localStorage.setItem('tsabitLego_users', JSON.stringify(this.registry));
  },

  getActiveUser() {
    if (!this.registry || !this.activeUserId) return null;
    return this.registry.users.find(u => u.id === this.activeUserId) || null;
  },

  // --- GRADE HELPER ---
  getGrade() {
    const user = this.getActiveUser();
    return (user && user.grade) ? user.grade : 2;
  },

  // --- PER-USER STATE ---
  async loadState() {
    if (!this.activeUserId) return;
    this.state = this._defaultState();
    const resp = await this._apiFetch('/api/state/' + this.activeUserId);
    if (resp && resp.ok) {
      const data = await resp.json();
      if (data.state_json && Object.keys(data.state_json).length > 0) {
        Object.assign(this.state, data.state_json);
      }
      // Cache to localStorage
      localStorage.setItem('tsabitLego_user_' + this.activeUserId, JSON.stringify(this.state));
    } else {
      // Offline fallback
      const saved = localStorage.getItem('tsabitLego_user_' + this.activeUserId);
      if (saved) {
        try { Object.assign(this.state, JSON.parse(saved)); } catch(e) {}
      }
    }
  },

  saveState() {
    if (!this.activeUserId) return;
    // Always save to localStorage immediately
    localStorage.setItem('tsabitLego_user_' + this.activeUserId, JSON.stringify(this.state));
    // Debounced PUT to API
    clearTimeout(this._saveDebounceTimer);
    this._saveDebounceTimer = setTimeout(() => {
      this._apiFetch('/api/state/' + this.activeUserId, {
        method: 'PUT',
        body: JSON.stringify({ state_json: this.state }),
      });
    }, this._saveDebounceMs);
  },

  // --- USER MANAGEMENT ---
  async addUser(name, avatarIdx, pin, grade) {
    grade = grade || 2;
    const resp = await this._apiFetch('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name: name.trim(), avatar: avatarIdx, pin: pin || null, grade: grade }),
    });
    if (resp && resp.status === 403) {
      this.showToast('Sudah penuh! Hapus pengguna lama untuk menambah baru.');
      return null;
    }
    if (resp && resp.status === 409) {
      this.showToast('Name already taken!');
      return null;
    }
    if (resp && resp.ok) {
      const user = await resp.json();
      this.registry.users.push({
        id: user.id, name: user.name, avatar: user.avatar, has_pin: user.has_pin,
        grade: user.grade || grade, createdAt: '',
      });
      this.registry.activeUserId = user.id;
      this.activeUserId = user.id;
      this.state = this._defaultState();
      this.saveState();
      this.saveRegistry();
      return user.id;
    }
    // Offline fallback
    if (this.registry.users.length >= 5) return null;
    const userId = 'user_' + Date.now();
    this.registry.users.push({
      id: userId, name: name.trim(), avatar: avatarIdx, has_pin: false,
      grade: grade, createdAt: new Date().toISOString().slice(0, 10)
    });
    this.registry.activeUserId = userId;
    this.activeUserId = userId;
    this.state = this._defaultState();
    this.saveState();
    this.saveRegistry();
    return userId;
  },

  async switchUser(userId) {
    if (this.activeUserId) this.saveState();
    this.registry.activeUserId = userId;
    this.activeUserId = userId;
    this.saveRegistry();
    await this.loadState();
    this._lastLevel = this.getLevelIndex();
    // Check for pending join deep link
    const pendingJoin = sessionStorage.getItem('tsabit_pending_join');
    if (pendingJoin) {
      sessionStorage.removeItem('tsabit_pending_join');
      location.hash = pendingJoin;
    } else {
      location.hash = 'home';
    }
  },

  async deleteUser(userId, pin) {
    const resp = await this._apiFetch('/api/users/' + userId, {
      method: 'DELETE',
      body: JSON.stringify({ pin: pin || null }),
    });
    if (resp && resp.status === 401) {
      this.showToast('Wrong PIN!');
      return false;
    }
    if (resp && !resp.ok && resp.status !== 204) {
      this.showToast('Could not delete user');
      return false;
    }
    this.registry.users = this.registry.users.filter(u => u.id !== userId);
    localStorage.removeItem('tsabitLego_user_' + userId);
    if (this.activeUserId === userId) {
      if (this.registry.users.length > 0) {
        await this.switchUser(this.registry.users[0].id);
      } else {
        this.registry.activeUserId = null;
        this.activeUserId = null;
        this.saveRegistry();
        location.hash = 'welcome';
      }
    } else {
      this.saveRegistry();
    }
    return true;
  },

  async getAllUsersWithStats() {
    const results = [];
    for (const u of this.registry.users) {
      let userState;
      if (u.id === this.activeUserId) {
        userState = this.state;
      } else {
        // Try API first, then localStorage cache
        const resp = await this._apiFetch('/api/state/' + u.id);
        if (resp && resp.ok) {
          const data = await resp.json();
          userState = (data.state_json && Object.keys(data.state_json).length > 0) ? data.state_json : this._defaultState();
          localStorage.setItem('tsabitLego_user_' + u.id, JSON.stringify(userState));
        } else {
          const saved = localStorage.getItem('tsabitLego_user_' + u.id);
          userState = saved ? JSON.parse(saved) : this._defaultState();
        }
      }
      const levels = DATA.levels;
      let levelName = levels[0].name;
      for (const l of levels) { if (userState.bricks >= l.min) levelName = l.name; }
      results.push({ ...u, bricks: userState.bricks || 0, streak: userState.streak || 0, levelName, buildProgress: userState.buildProgress || {} });
    }
    return results.sort((a, b) => b.bricks - a.bricks);
  },

  async init() {
    // Apply saved theme immediately
    this.setTheme(this.getTheme());

    this.migrateIfNeeded();
    await this.loadRegistry();

    // Try to sync localStorage state to API on reconnect
    this._syncToApiIfNeeded();

    if (this.registry.users.length === 0) {
      this.setHeaderVisible(false);
      window.addEventListener('hashchange', () => this.route());
      location.hash = 'welcome';
      this.route();
      return;
    }

    if (!this.activeUserId) {
      this.setHeaderVisible(false);
      window.addEventListener('hashchange', () => this.route());
      location.hash = 'pick-user';
      this.route();
      return;
    }

    await this.loadState();
    this.updateStreak();
    this._setupAutoSave();
    window.addEventListener('hashchange', () => this.route());
    if (!location.hash || location.hash === '#welcome' || location.hash === '#pick-user') {
      // First-time users without an avatar go to avatar selection
      if (!this.getSelectedAvatar()) {
        location.hash = 'avatar';
      } else {
        location.hash = 'home';
      }
    }
    // Preserve join deep links — don't override them
    this.route();

    // Show resume prompt if there's a paused activity (after route renders)
    setTimeout(() => {
      if (this.hasPausedActivity() && this.getCurrentSection() === 'home') {
        this.showResumePrompt();
      }
    }, 500);
  },

  setHeaderVisible(visible) {
    const header = document.querySelector('.header');
    const studBar = document.querySelector('.stud-bar');
    if (header) header.style.display = visible ? '' : 'none';
    if (studBar) studBar.style.display = visible ? '' : 'none';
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
    this._setSoundIcon();
    if (this.state.soundEnabled) {
      // Force unlock audio context when turning sound on
      Audio.unlock();
      // Play a test beep to confirm
      setTimeout(() => Audio.buttonTap(), 100);
    } else {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }
    Music.onMuteToggle(this.state.soundEnabled);
    this.showToast(this.state.soundEnabled ? '🔊 Sound ON' : '🔇 Sound OFF');
  },

  _setSoundIcon() {
    const btn = document.getElementById('soundToggle');
    if (!btn) return;
    btn.innerHTML = this.state.soundEnabled
      ? '<i data-lucide="volume-2"></i>'
      : '<i data-lucide="volume-x"></i>';
    this.initIcons();
  },

  updateSoundButton() {
    this._setSoundIcon();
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
    // Track category bricks
    if (!this.state.categoryBricks) this.state.categoryBricks = { math: 0, reading: 0, quiz: 0, games: 0 };
    const catMap = { truck: 'math', racecar: 'reading', spaceship: 'quiz', castle: 'games' };
    const catKey = catMap[category] || category;
    if (catKey && this.state.categoryBricks[catKey] !== undefined) {
      this.state.categoryBricks[catKey] += n;
    }
    // Build progress tracking
    if (category && this.state.buildProgress[category] !== undefined) {
      const prevProgress = this.state.buildProgress[category];
      this.state.buildProgress[category] += n;
      // Milestone celebrations
      this._checkBuildMilestone(category, prevProgress, this.state.buildProgress[category]);
    }
    this.saveState();
    Audio.brickSnap();
    this.showBrickReward(n);
    this.animateBrickCounter();
    this.checkLevelUp();
    if (!this.state.sessionStats) this.state.sessionStats = {};
    const today = new Date().toDateString();
    if (!this.state.sessionStats[today]) this.state.sessionStats[today] = { answered: 0, correct: 0, timeStarted: Date.now() };
    this.state.sessionStats[today].answered++;
    this.saveState();
  },

  _checkBuildMilestone(projectId, prevProgress, newProgress) {
    const project = DATA.buildProjects.find(p => p.id === projectId);
    if (!project) return;
    const target = this.getBuildTarget(project);
    const prevPct = Math.floor((prevProgress / target) * 100);
    const newPct = Math.min(Math.floor((newProgress / target) * 100), 100);

    // Every 10 bricks milestone
    const prevTen = Math.floor(prevProgress / 10);
    const newTen = Math.floor(Math.min(newProgress, target) / 10);
    if (newTen > prevTen && newPct < 100) {
      setTimeout(() => {
        Audio.correct();
        this.showToast(`${Math.min(newProgress, target)} bricks placed! Keep going! 🧱`);
      }, 600);
    }

    // Percentage milestones
    const milestones = [25, 50, 75];
    for (const m of milestones) {
      if (prevPct < m && newPct >= m) {
        setTimeout(() => {
          Audio.correct();
          const msgs = { 25: 'Quarter way there! 💪', 50: 'Halfway there! 🔥', 75: 'Almost done! 🚀' };
          this.showToast(msgs[m]);
        }, 800);
        break;
      }
    }

    // 100% completion
    if (prevPct < 100 && newPct >= 100) {
      setTimeout(() => {
        this.showConfetti();
        this.showToast(`${project.name} COMPLETE! 🎉`);
        // Mark in state
        if (!this.state.completedBuilds) this.state.completedBuilds = [];
        if (!this.state.completedBuilds.includes(projectId)) {
          this.state.completedBuilds.push(projectId);
          this.saveState();
        }
      }, 1000);
    }
  },

  showBrickReward(n) {
    const el = document.createElement('div');
    el.className = 'brick-reward';
    el.innerHTML = `+${n} ${this._brickSvg}`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  },

  animateBrickCounter() {
    const el = document.getElementById('brickCounter');
    if (!el) return;
    const target = this.state.bricks;
    const current = parseInt(el.textContent.replace(/[^0-9]/g, '')) || 0;
    const diff = target - current;
    if (diff <= 0) {
      el.innerHTML = this._brickIconHtml + '&nbsp;' + target;
      return;
    }
    el.classList.add('bricks-animate');
    const steps = Math.min(diff, 10);
    const stepSize = diff / steps;
    let step = 0;
    const interval = setInterval(() => {
      step++;
      const val = Math.round(current + stepSize * step);
      el.innerHTML = this._brickIconHtml + '&nbsp;' + val;
      if (step >= steps) {
        clearInterval(interval);
        el.innerHTML = this._brickIconHtml + '&nbsp;' + target;
        setTimeout(() => el.classList.remove('bricks-animate'), 500);
      }
    }, 50);
  },

  updateBrickDisplay() {
    const el = document.getElementById('brickCounter');
    if (el) el.innerHTML = this._brickIconHtml + '&nbsp;' + this.state.bricks;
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
  getBuildTarget(project) {
    if (!project) return 0;
    const grade = this.getGrade();
    if (grade >= 5 && project.grade5Target) return project.grade5Target;
    return project.target;
  },

  getCurrentBuild() {
    const projects = DATA.buildProjects;
    for (const p of projects) {
      const target = this.getBuildTarget(p);
      const progress = this.state.buildProgress[p.id] || 0;
      if (progress < target) return { ...p, target, progress };
    }
    const last = projects[projects.length - 1];
    return { ...last, target: this.getBuildTarget(last), progress: this.getBuildTarget(last) };
  },

  getBuildStatus(projectId) {
    const project = DATA.buildProjects.find(p => p.id === projectId);
    if (!project) return 'locked';
    const target = this.getBuildTarget(project);
    const progress = this.state.buildProgress[projectId] || 0;
    if (progress >= target) return 'done';
    if (progress > 0) return 'building';
    return 'locked';
  },

  getCompletedBuildCount() {
    return DATA.buildProjects.filter(p => this.getBuildStatus(p.id) === 'done').length;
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
    const existing = document.querySelector('.bottom-nav');
    if (existing) existing.remove();

    const items = [
      { id: 'home', icon: 'home', label: 'Home' },
      { id: 'math', icon: 'calculator', label: 'Math' },
      { id: 'reading', icon: 'book-open', label: 'Reading' },
      { id: 'quiz', icon: 'zap', label: 'Quiz' },
      { id: 'games', icon: 'gamepad-2', label: 'Games' },
    ];

    const nav = document.createElement('div');
    nav.className = 'bottom-nav';
    nav.innerHTML = items.map(item => `
      <button class="bottom-nav-item ${activeSection === item.id ? 'active' : ''}"
              onclick="location.hash='${item.id}'">
        <span class="nav-icon"><i data-lucide="${item.icon}"></i></span>
        ${item.label}
      </button>
    `).join('');
    document.body.appendChild(nav);
    this.initIcons();
  },

  // --- ROUTER ---
  // Stop all persistent audio/timers from any section before navigating
  stopAllSectionAudio() {
    // 1. Cancel Web Speech API TTS (Reading module)
    if ('speechSynthesis' in window) speechSynthesis.cancel();

    // 2. Clear Quiz timer interval
    if (Quiz.timerInterval) {
      clearInterval(Quiz.timerInterval);
      Quiz.timerInterval = null;
    }

    // 3. Clear MathRace timer
    if (MathRace.timer) {
      clearInterval(MathRace.timer);
      MathRace.timer = null;
    }

    // 4. Clear WordScramble hint timer
    if (WordScramble.hintTimer) {
      clearInterval(WordScramble.hintTimer);
      WordScramble.hintTimer = null;
    }

    // 5. Clear MemoryMatch timer
    if (MemoryMatch._timerUpdate) {
      clearInterval(MemoryMatch._timerUpdate);
      MemoryMatch._timerUpdate = null;
    }

    // 6. Stop background music (will be restarted by Music.switchTo)
    Music.stop();
  },

  _lastRouteSection: null,

  renderQuizModePicker() {
    App.markPlayed();
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="location.hash='home'">← Back</button>
        <div class="section-header">
          <div class="section-icon">⚡</div>
          <h2>Quiz</h2>
          <p style="color:var(--text-secondary);font-size:13px;margin-top:4px">Choose your mode</p>
        </div>
        <div class="menu-grid" style="margin-top:16px;">
          <button class="menu-btn quiz-solo" onclick="Quiz.render()">
            <span class="menu-icon" style="font-size:36px">🧠</span>
            Solo Quiz
            <span class="badge">1P</span>
          </button>
          <button class="menu-btn quiz-battle" onclick="location.hash='battle'">
            <span class="menu-icon" style="font-size:36px">⚔️</span>
            Battle Quiz
            <span class="badge">2-4P</span>
          </button>
        </div>
      </div>
    `;
  },

  route() {
    const hash = location.hash.slice(1) || 'home';
    const app = document.getElementById('app');

    // Track previous section for auto-save
    this._lastRouteSection = this._currentRouteSection || null;
    this._currentRouteSection = hash;

    // Stop all audio/timers from previous section
    this.stopAllSectionAudio();
    // Cleanup avatar scene if leaving
    if (typeof destroyAvatarScene === 'function') destroyAvatarScene();
    // Cleanup build scene if leaving
    if (this._buildSceneActive && !hash.startsWith('build/')) {
      this._buildSceneActive = false;
      if (typeof destroyBuildScene === 'function') destroyBuildScene();
    }

    // Guard: if no user, force welcome/pick-user
    if (hash !== 'welcome' && hash !== 'pick-user' && !this.activeUserId) {
      // Save deep link for after user setup
      if (hash.startsWith('join/')) {
        sessionStorage.setItem('tsabit_pending_join', hash);
      }
      location.hash = this.registry && this.registry.users.length > 0 ? 'pick-user' : 'welcome';
      return;
    }

    // Exit animation
    const currentPage = app.querySelector('.page');
    if (currentPage) {
      currentPage.classList.add('page-exit');
    }

    const isFullScreen = hash === 'welcome' || hash === 'pick-user';
    this.setHeaderVisible(!isFullScreen);
    const existingNav = document.querySelector('.bottom-nav');
    if (isFullScreen && existingNav) existingNav.remove();

    setTimeout(() => {
      // Handle join/XXXX deep link
      if (hash.startsWith('join/')) {
        BattleMode.handleJoinLink(hash.split('/')[1]);
        return;
      }

      // Build viewer route: #build/truck, #build/racecar, etc.
      if (hash.startsWith('build/')) {
        const projectId = hash.split('/')[1];
        this.renderBuildViewer(projectId);
      } else {
        switch(hash) {
          case 'welcome': this.renderWelcome(); break;
          case 'pick-user': this.renderPickUser(); break;
          case 'leaderboard': this.renderLeaderboard(); break;
          case 'home': this.renderHome(); break;
          case 'math': MathChallenge.render(); break;
          case 'reading': Reading.render(); break;
          case 'quiz': this.renderQuizModePicker(); break;
          case 'battle': BattleMode.render(); break;
          case 'games': Games.render(); break;
          case 'avatar': this.renderAvatar(); break;
          case 'build': this.renderBuild(); break;
          case 'parent': this.renderParent(); break;
          default: this.renderHome();
        }
      }
      if (!isFullScreen) {
        this.updateHeader(hash);
        this.renderBottomNav(hash === 'parent' || hash === 'leaderboard' || hash === 'build' || hash.startsWith('build/') ? 'home' : hash);
        Music.switchTo(hash);
      }
      // Show/hide pause FAB
      if (this.isActivitySection(hash)) {
        this.renderPauseFab();
      } else {
        this.removePauseFab();
      }
    }, currentPage ? 250 : 0);
  },

  updateHeader(page) {
    const h1 = document.querySelector('.header h1');
    const backBtn = document.getElementById('headerBackBtn');
    const user = this.getActiveUser();
    if (page === 'home') {
      h1.innerHTML = this._brickIconHtml + "&nbsp;Let's Bobble";
      if (backBtn) backBtn.style.display = 'none';
    } else {
      const titles = {
        math: '<i data-lucide="calculator"></i>&nbsp;Math',
        reading: '<i data-lucide="book-open"></i>&nbsp;Reading',
        quiz: '<i data-lucide="zap"></i>&nbsp;Quiz',
        battle: '<i data-lucide="swords"></i>&nbsp;Battle',
        games: '<i data-lucide="gamepad-2"></i>&nbsp;Games',
        build: '<i data-lucide="box"></i>&nbsp;Build',
        parent: '<i data-lucide="bar-chart-3"></i>&nbsp;Dashboard',
        leaderboard: '<i data-lucide="trophy"></i>&nbsp;Leaderboard',
        avatar: '<i data-lucide="user"></i>&nbsp;My Avatar',
      };
      // Handle build/xxx routes
      if (page && page.startsWith('build/')) page = 'build';
      h1.innerHTML = titles[page] || (this._brickIconHtml + "&nbsp;Let's Bobble");
      if (backBtn) { backBtn.innerHTML = '<i data-lucide="arrow-left"></i>'; backBtn.style.display = 'flex'; }
    }
    const avatarBtn = document.getElementById('userAvatarBtn');
    if (avatarBtn && user) {
      // Show selected 3D avatar character's SVG if available
      const selAvatar = this.getSelectedAvatar();
      const svgMap = { boy: 0, girl: 1, ninja: 2, princess: 3, robot: 4, astronaut: 5 };
      const svgIdx = selAvatar && svgMap[selAvatar] !== undefined ? svgMap[selAvatar] : user.avatar;
      avatarBtn.innerHTML = this.getAvatarHtml(svgIdx);
      avatarBtn.style.display = '';
    } else if (avatarBtn) {
      avatarBtn.style.display = 'none';
    }
    this.updateBrickDisplay();
    this.updateSoundButton();
    this._updateThemeIcon();
    this.initIcons();
  },

  // --- WELCOME SCREEN (multi-step: name → grade → character → create) ---
  _welcomeStep: 'name', // 'name' | 'grade' | 'character'
  _welcomeName: '',
  _selectedGrade: 2,

  renderWelcome() {
    const isFull = this.registry && this.registry.users.length >= 5;
    if (isFull) {
      const app = document.getElementById('app');
      app.innerHTML = `
        <div class="page welcome-screen">
          <div class="welcome-logo">${this._brickSvg}</div>
          <h1 class="welcome-title"><span style="display:block;font-size:0.6em;letter-spacing:3px;opacity:0.8">LET'S</span><span style="display:block;font-size:1.2em">BOBBLE</span></h1>
          <p class="welcome-subtitle">Welcome, Builder!</p>
          <p class="welcome-full">Max 5 players reached!</p>
          ${this.registry && this.registry.users.length > 0 ? `
            <button class="welcome-switch-btn" onclick="location.hash='pick-user'">Switch Player</button>
          ` : ''}
        </div>
      `;
      return;
    }
    this._welcomeStep = 'name';
    this._renderWelcomeStep();
  },

  _renderWelcomeStep() {
    const app = document.getElementById('app');
    const switchBtn = this.registry && this.registry.users.length > 0 ? `
      <button class="welcome-switch-btn" onclick="location.hash='pick-user'">Switch Player</button>
    ` : '';

    if (this._welcomeStep === 'name') {
      app.innerHTML = `
        <div class="page welcome-screen">
          <div class="welcome-logo">${this._brickSvg}</div>
          <h1 class="welcome-title"><span style="display:block;font-size:0.6em;letter-spacing:3px;opacity:0.8">LET'S</span><span style="display:block;font-size:1.2em">BOBBLE</span></h1>
          <p class="welcome-subtitle">Welcome, Builder!</p>
          <div class="welcome-form">
            <label class="welcome-label">What's your name?</label>
            <input type="text" class="welcome-input" id="welcomeName" placeholder="Type your name..." maxlength="12" autocomplete="off" value="${this._welcomeName}">
            <button class="welcome-start-btn" id="welcomeNextBtn" onclick="App.welcomeNextFromName()" disabled>
              Next →
            </button>
          </div>
          ${switchBtn}
        </div>
      `;
      const input = document.getElementById('welcomeName');
      const btn = document.getElementById('welcomeNextBtn');
      input.addEventListener('input', () => {
        btn.disabled = input.value.trim().length === 0;
      });
      if (this._welcomeName) btn.disabled = false;
      input.focus();

    } else if (this._welcomeStep === 'grade') {
      app.innerHTML = `
        <div class="page welcome-screen">
          <div class="welcome-logo">${this._brickSvg}</div>
          <h1 class="welcome-title">Hi, ${this._welcomeName}!</h1>
          <p class="welcome-subtitle">What grade are you in?</p>
          <div class="welcome-form">
            <div class="menu-grid" style="margin-top:8px;">
              <button class="menu-btn grade-pick ${this._selectedGrade === 2 ? 'grade-selected' : ''}" onclick="App.selectGrade(2)">
                <span class="menu-icon" style="width:48px;height:32px;display:inline-block">${this._brickSvg}</span>
                Grade 2
                <span class="badge" style="font-size:11px">Ages 7-8</span>
              </button>
              <button class="menu-btn grade-pick ${this._selectedGrade === 5 ? 'grade-selected' : ''}" onclick="App.selectGrade(5)">
                <span class="menu-icon" style="font-size:36px">🔬</span>
                Grade 5
                <span class="badge" style="font-size:11px">Ages 10-11</span>
              </button>
            </div>
            <button class="welcome-start-btn" id="welcomeNextBtn" onclick="App.welcomeNextFromGrade()" style="margin-top:16px">
              Next →
            </button>
          </div>
          ${switchBtn}
        </div>
      `;

    } else if (this._welcomeStep === 'character') {
      app.innerHTML = `
        <div class="page welcome-screen">
          <div class="welcome-logo">${this._brickSvg}</div>
          <h1 class="welcome-title">Pick your character</h1>
          <p class="welcome-subtitle">${this._welcomeName} • Grade ${this._selectedGrade}</p>
          <div class="welcome-form">
            <div class="avatar-picker" id="avatarPicker">
              ${DATA.avatarSvgs.map((svg, i) => `
                <button class="avatar-option ${i === this._selectedAvatar ? 'selected' : ''}" data-idx="${i}"
                        onclick="App.selectAvatar(${i})">
                  ${svg}
                </button>
              `).join('')}
            </div>
            <button class="welcome-start-btn" id="welcomeStartBtn" onclick="App.handleWelcomeStart()">
              Start Building!
            </button>
          </div>
          ${switchBtn}
        </div>
      `;
    }
  },

  _isValidName(name) {
    if (!name || name.length < 2) return false;
    if (name.length > 12) return false;
    // Must contain at least one vowel (real names do)
    if (!/[aeiouAEIOU]/.test(name)) return false;
    // No excessive repeated chars (e.g. "aaaaaa")
    if (/(.)\1{3,}/.test(name)) return false;
    // Must have at least 50% letters
    const letters = name.replace(/[^a-zA-Z]/g, '').length;
    if (letters / name.length < 0.5) return false;
    // Check if it looks like keyboard mashing: too many consonant clusters
    const cleaned = name.replace(/[^a-zA-Z]/g, '').toLowerCase();
    const consonantClusters = cleaned.match(/[^aeiou]{4,}/g);
    if (consonantClusters && consonantClusters.length > 0) return false;
    return true;
  },

  welcomeNextFromName() {
    const input = document.getElementById('welcomeName');
    const name = input ? input.value.trim() : '';
    if (!name) return;
    if (!this._isValidName(name)) {
      this.showToast('Please enter a real name! 🐧');
      input.focus();
      return;
    }
    this._welcomeName = name;
    this._welcomeStep = 'grade';
    this._renderWelcomeStep();
  },

  selectGrade(g) {
    this._selectedGrade = g;
    document.querySelectorAll('.grade-pick').forEach(el => el.classList.remove('grade-selected'));
    event.currentTarget.classList.add('grade-selected');
  },

  welcomeNextFromGrade() {
    this._welcomeStep = 'character';
    this._selectedAvatar = 0;
    this._renderWelcomeStep();
  },

  _selectedAvatar: 0,

  selectAvatar(idx) {
    this._selectedAvatar = idx;
    document.querySelectorAll('.avatar-option').forEach(el => {
      el.classList.toggle('selected', parseInt(el.dataset.idx) === idx);
    });
  },

  async handleWelcomeStart() {
    const name = this._welcomeName;
    if (!name) return;
    const btn = document.getElementById('welcomeStartBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Creating...'; }
    const userId = await this.addUser(name, this._selectedAvatar, null, this._selectedGrade);
    if (!userId) {
      if (btn) { btn.disabled = false; btn.textContent = 'Start Building!'; }
      return;
    }
    this.setHeaderVisible(true);
    this._lastLevel = this.getLevelIndex();
    // Check for pending join deep link
    const pendingJoin = sessionStorage.getItem('tsabit_pending_join');
    if (pendingJoin) {
      sessionStorage.removeItem('tsabit_pending_join');
      location.hash = pendingJoin;
    } else {
      // New users go to 3D avatar selection before home
      location.hash = 'avatar';
    }
  },

  // --- USER PICKER ---
  async renderPickUser() {
    const app = document.getElementById('app');
    app.innerHTML = `<div class="page welcome-screen"><div class="welcome-logo">${this._brickSvg}</div><h1 class="welcome-title">Loading...</h1></div>`;
    const users = await this.getAllUsersWithStats();
    app.innerHTML = `
      <div class="page welcome-screen">
        <div class="welcome-logo">${this._brickSvg}</div>
        <h1 class="welcome-title">Who's Playing?</h1>
        <div class="user-picker-grid">
          ${users.map(u => `
            <div class="user-card ${u.id === this.activeUserId ? 'active' : ''}" onclick="App.switchUser('${u.id}')">
              <button class="user-card-delete" onclick="event.stopPropagation(); App.confirmDeleteUser('${u.id}', '${u.name}', ${u.has_pin ? 'true' : 'false'})" title="Delete"><i data-lucide="trash-2" style="width:14px;height:14px"></i></button>
              <div class="user-card-avatar">${App.getAvatarHtml(u.avatar)}</div>
              <div class="user-card-name">${u.name}</div>
              <div class="user-card-stats">${App._brickSvg} ${u.bricks} ${u.streak > 0 ? '🔥' + u.streak : ''}</div>
              <div class="user-card-level">${u.levelName}</div>
            </div>
          `).join('')}
        </div>
        ${users.length < 5 ? `
          <button class="welcome-start-btn add-player-btn" onclick="location.hash='welcome'"><i data-lucide="user-plus" style="width:18px;height:18px;vertical-align:middle"></i> Add Player</button>
        ` : '<p class="welcome-full">Max 5 players</p>'}
      </div>
    `;
    this.initIcons();
  },

  async confirmDeleteUser(userId, name, hasPin) {
    let pin = null;
    if (hasPin) {
      pin = prompt('Enter PIN to delete ' + name + ':');
      if (pin === null) return; // cancelled
    } else {
      if (!confirm('Delete ' + name + '? All progress will be lost!')) return;
    }
    const ok = await this.deleteUser(userId, pin);
    if (ok !== false && this.activeUserId) {
      this.renderPickUser();
    }
  },

  // --- LEADERBOARD ---
  async renderLeaderboard() {
    const app = document.getElementById('app');
    app.innerHTML = `<div class="page"><p style="text-align:center;padding:40px">Loading...</p></div>`;
    const users = await this.getAllUsersWithStats();
    const medalColors = ['#ffd700', '#c0c0c0', '#cd7f32'];
    const medalLabels = ['1st', '2nd', '3rd'];

    const podiumHtml = users.length >= 2 ? `
      <div class="podium">
        ${users.slice(0, 3).map((u, i) => {
          const order = users.length >= 3 ? [1, 0, 2] : [1, 0];
          const pos = order[i];
          if (pos === undefined) return '';
          const p = users[pos];
          if (!p) return '';
          const heights = [120, 90, 70];
          return `
            <div class="podium-slot" style="order:${i}">
              <div class="podium-avatar">${App.getAvatarHtml(p.avatar)}</div>
              <div class="podium-name">${p.name}</div>
              <div class="podium-bricks">${App._brickIconHtml} ${p.bricks}</div>
              <div class="podium-step" style="background:${medalColors[pos]}; height:${heights[pos]}px">
                <span class="podium-rank">${medalLabels[pos]}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : '';

    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="location.hash='home'"><i data-lucide="arrow-left" style="width:16px;height:16px"></i> Home</button>
        <div class="section-header">
          <div class="section-icon"><i data-lucide="trophy"></i></div>
          <h2>Leaderboard</h2>
        </div>
        ${podiumHtml}
        <div class="leaderboard-list">
          ${users.map((u, i) => `
            <div class="leaderboard-row ${u.id === this.activeUserId ? 'leaderboard-row-me' : ''}">
              <div class="leaderboard-rank">${i < 3 ? ['🥇','🥈','🥉'][i] : '#' + (i + 1)}</div>
              <div class="leaderboard-avatar">${App.getAvatarHtml(u.avatar)}</div>
              <div class="leaderboard-info">
                <div class="leaderboard-name">${u.name} ${u.id === this.activeUserId ? '(You)' : ''}</div>
                <div class="leaderboard-level">${u.levelName} ${u.streak > 0 ? '<i data-lucide="flame" style="width:12px;height:12px;color:#e3000b;vertical-align:middle"></i>' + u.streak : ''}</div>
              </div>
              <div class="leaderboard-bricks">${App._brickIconHtml} ${u.bricks}</div>
            </div>
          `).join('')}
        </div>
        ${users.length < 2 ? '<p style="text-align:center;color:#999;padding:20px">Add more players to see rankings!</p>' : ''}
      </div>
    `;
    this.initIcons();
  },

  // --- HOME PAGE ---
  renderHome() {
    const build = this.getCurrentBuild();
    const level = this.getLevel();
    const levelIdx = this.getLevelIndex();
    const progressPct = build.target > 0 ? Math.min((build.progress / build.target) * 100, 100) : 0;
    const streak = this.state.streak;
    const user = this.getActiveUser();
    const greeting = user ? 'Hi, ' + user.name + '!' : '';

    const selectedAvatar = this.getSelectedAvatar();
    const hasAvatar = !!selectedAvatar;
    const avatarChar = hasAvatar && window.AVATAR_CHARACTERS
      ? window.AVATAR_CHARACTERS.find(c => c.id === selectedAvatar) : null;

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        ${!hasAvatar ? `
          <div class="home-avatar-prompt" onclick="location.hash='avatar'">
            <div style="font-size:32px">${this._brickSvg}</div>
            <div class="home-avatar-prompt-text">Choose Your Avatar!</div>
            <div class="home-avatar-prompt-sub">Pick a Lego minifigure to represent you</div>
          </div>
        ` : ''}
        ${greeting ? `<div class="home-greeting">${greeting}${avatarChar ? ' <span style="opacity:0.6">(' + avatarChar.name + ')</span>' : ''}</div>` : ''}
        <div class="streak-bar">
          <div class="streak ${streak > 0 ? 'streak-active' : ''}"><span class="streak-embers"><i data-lucide="flame" style="width:20px;height:20px;color:#e3000b"></i>${streak > 0 ? '<span class="ember"></span><span class="ember"></span><span class="ember"></span><span class="ember"></span><span class="ember"></span>' : ''}</span> ${streak > 0 ? streak + ' Day Streak!' : 'Start a streak!'}</div>
          <div class="level">Level ${levelIdx} &bull; ${level.name}</div>
        </div>

        <div class="build-card clickable" onclick="location.hash='build/${build.id}'">
          <h2>Now Building</h2>
          <div class="vehicle">${build.emoji}</div>
          <div class="name">${build.name}</div>
          <div class="progress-bar"><div class="progress-fill" id="buildFill"></div></div>
          <div class="progress-text">${build.progress} / ${build.target} bricks</div>
          <div class="build-link">Tap to view 3D Build &rarr;</div>
        </div>

        <div class="menu-grid">
          <button class="menu-btn math" onclick="location.hash='math'">
            <span class="menu-icon"><i data-lucide="calculator"></i></span>Math
            <span class="badge">+5</span>
          </button>
          <button class="menu-btn reading" onclick="location.hash='reading'">
            <span class="menu-icon"><i data-lucide="book-open"></i></span>Reading
            <span class="badge">+3</span>
          </button>
          <button class="menu-btn quiz" onclick="location.hash='quiz'">
            <span class="menu-icon"><i data-lucide="zap"></i></span>Daily Quiz
            <span class="badge">NEW</span>
          </button>
          <button class="menu-btn games" onclick="location.hash='games'">
            <span class="menu-icon"><i data-lucide="gamepad-2"></i></span>Games
            <span class="badge"><i data-lucide="trophy" style="width:12px;height:12px"></i></span>
          </button>
          <button class="menu-btn build-menu" onclick="location.hash='build'" style="grid-column: 1 / -1;">
            <span class="menu-icon" style="font-size:36px">🏗️</span>Build Projects
            <span class="badge">${this.getCompletedBuildCount()}/${DATA.buildProjects.length}</span>
          </button>
        </div>

        <div class="home-actions">
          <button class="home-action-btn leaderboard-btn" onclick="location.hash='leaderboard'">
            <i data-lucide="trophy" style="width:16px;height:16px;vertical-align:middle"></i> Leaderboard
          </button>
          <button class="home-action-btn switch-btn" onclick="location.hash='pick-user'">
            <i data-lucide="users" style="width:16px;height:16px;vertical-align:middle"></i> Switch Player
          </button>
          <button class="home-action-btn avatar-3d-btn" onclick="location.hash='avatar'" style="background:var(--lego-green);color:#fff">
            <i data-lucide="box" style="width:16px;height:16px;vertical-align:middle"></i> 3D Avatar
          </button>
        </div>

        <div class="sets">
          <div class="label"><i data-lucide="trophy" style="width:14px;height:14px;vertical-align:middle"></i> My Collection</div>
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

    requestAnimationFrame(() => {
      const fill = document.getElementById('buildFill');
      if (fill) fill.style.width = progressPct + '%';
    });

    if (streak > 0) Audio.streak();

    document.querySelectorAll('.menu-btn').forEach(btn => {
      btn.addEventListener('click', () => Audio.buttonTap(), { once: true });
    });
    this.initIcons();
  },

  // --- 3D AVATAR SELECTION ---
  _avatarApp: null,
  _avatarScenes: [],
  _carouselSelectedIdx: 0,

  getSelectedAvatar() {
    return localStorage.getItem('selectedAvatar') || null;
  },

  setSelectedAvatar(characterId) {
    localStorage.setItem('selectedAvatar', characterId);
  },

  renderAvatar() {
    // Cleanup previous avatar scene
    if (typeof destroyAvatarScene === 'function') destroyAvatarScene();

    const characters = window.AVATAR_CHARACTERS || [];
    const currentSelected = this.getSelectedAvatar();
    const currentIdx = characters.findIndex(c => c.id === currentSelected);
    this._carouselSelectedIdx = currentIdx >= 0 ? currentIdx : 0;

    // Map character configs to SVG avatars for preview (reuse DATA.avatarSvgs)
    const svgMap = { boy: 0, girl: 1, ninja: 2, princess: 3, robot: 4, astronaut: 5 };

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page avatar-select-page">
        <div class="avatar-select-title">Choose Your Avatar</div>
        <div class="avatar-select-subtitle">Pick your Lego minifigure!</div>
        <div class="avatar-swipe-hint"><i data-lucide="chevrons-right" style="width:16px;height:16px"></i> Swipe to browse</div>

        <div class="avatar-carousel-wrap" id="avatarCarouselWrap">
          <div class="avatar-carousel" id="avatarCarousel">
            ${characters.map((c, i) => `
              <div class="avatar-carousel-item ${i === this._carouselSelectedIdx ? 'selected' : ''}"
                   data-idx="${i}" data-id="${c.id}"
                   onclick="App.selectCarouselAvatar(${i})">
                <div class="avatar-carousel-canvas" id="avatar-slot-${i}" style="display:flex;align-items:center;justify-content:center;position:relative;">
                  ${i === this._carouselSelectedIdx
                    ? `<canvas id="avatar-canvas-active"></canvas>`
                    : `<div style="width:140px;height:140px;display:flex;align-items:center;justify-content:center">${DATA.avatarSvgs[svgMap[c.id] !== undefined ? svgMap[c.id] : i] || DATA.avatarSvgs[0]}</div>`
                  }
                </div>
                <div class="avatar-char-name">${c.name}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="avatar-carousel-dots" id="avatarDots">
          ${characters.map((c, i) => `
            <button class="avatar-dot ${i === this._carouselSelectedIdx ? 'active' : ''}"
                    data-idx="${i}" onclick="App.scrollToAvatar(${i})"></button>
          `).join('')}
        </div>

        <button class="avatar-select-btn" id="avatarSelectBtn" onclick="App.confirmAvatarSelection()">
          SELECT
        </button>
      </div>
    `;

    this.initIcons();

    // Setup scroll-snap observer for dot updates
    const wrap = document.getElementById('avatarCarouselWrap');
    if (wrap) {
      let scrollTimer;
      wrap.addEventListener('scroll', () => {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => this._updateCarouselDots(), 80);
      }, { passive: true });
    }

    // Scroll to current selection and init 3D
    requestAnimationFrame(() => {
      this.scrollToAvatar(this._carouselSelectedIdx, false);
      this._renderSelected3D();
    });
  },

  _renderSelected3D() {
    if (typeof destroyAvatarScene === 'function') destroyAvatarScene();
    const characters = window.AVATAR_CHARACTERS || [];
    const config = characters[this._carouselSelectedIdx];
    if (!config) return;

    requestAnimationFrame(() => {
      if (typeof initAvatarScene === 'function') {
        this._avatarApp = initAvatarScene('avatar-canvas-active', config.id);
      }
    });
  },

  selectCarouselAvatar(idx) {
    const characters = window.AVATAR_CHARACTERS || [];
    if (idx < 0 || idx >= characters.length) return;
    if (idx === this._carouselSelectedIdx) return;

    const svgMap = { boy: 0, girl: 1, ninja: 2, princess: 3, robot: 4, astronaut: 5 };

    // Destroy current 3D scene
    if (typeof destroyAvatarScene === 'function') destroyAvatarScene();

    // Replace old selected slot with SVG
    const oldSlot = document.querySelector('.avatar-carousel-item[data-idx="' + this._carouselSelectedIdx + '"] .avatar-carousel-canvas');
    if (oldSlot) {
      const oldConfig = characters[this._carouselSelectedIdx];
      const svgIdx = svgMap[oldConfig.id] !== undefined ? svgMap[oldConfig.id] : this._carouselSelectedIdx;
      oldSlot.innerHTML = `<div style="width:140px;height:140px;display:flex;align-items:center;justify-content:center">${DATA.avatarSvgs[svgIdx] || DATA.avatarSvgs[0]}</div>`;
    }

    // Set new selected slot to canvas
    const newSlot = document.querySelector('.avatar-carousel-item[data-idx="' + idx + '"] .avatar-carousel-canvas');
    if (newSlot) {
      newSlot.innerHTML = `<canvas id="avatar-canvas-active"></canvas>`;
    }

    this._carouselSelectedIdx = idx;

    // Update visual selection
    document.querySelectorAll('.avatar-carousel-item').forEach((el, i) => {
      el.classList.toggle('selected', i === idx);
    });

    this._renderSelected3D();
    this._updateCarouselDots();
    this.scrollToAvatar(idx);
  },

  scrollToAvatar(idx, smooth) {
    const wrap = document.getElementById('avatarCarouselWrap');
    const items = document.querySelectorAll('.avatar-carousel-item');
    if (!wrap || !items[idx]) return;

    const itemRect = items[idx].getBoundingClientRect();
    const wrapRect = wrap.getBoundingClientRect();
    const scrollLeft = wrap.scrollLeft + (itemRect.left - wrapRect.left) - (wrapRect.width / 2) + (itemRect.width / 2);

    wrap.scrollTo({
      left: scrollLeft,
      behavior: smooth !== false ? 'smooth' : 'auto'
    });
  },

  _updateCarouselDots() {
    const wrap = document.getElementById('avatarCarouselWrap');
    const items = document.querySelectorAll('.avatar-carousel-item');
    if (!wrap || items.length === 0) return;

    const wrapCenter = wrap.scrollLeft + wrap.clientWidth / 2;
    let closestIdx = 0;
    let closestDist = Infinity;

    items.forEach((item, i) => {
      const itemCenter = item.offsetLeft + item.offsetWidth / 2;
      const dist = Math.abs(itemCenter - wrapCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    });

    document.querySelectorAll('.avatar-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === closestIdx);
    });
  },

  confirmAvatarSelection() {
    const characters = window.AVATAR_CHARACTERS || [];
    const config = characters[this._carouselSelectedIdx];
    if (!config) return;

    this.setSelectedAvatar(config.id);
    this.showToast('Avatar selected: ' + config.name);
    if (typeof Audio !== 'undefined' && Audio.buttonTap) Audio.buttonTap();
    this.showConfetti();

    setTimeout(() => {
      location.hash = 'home';
    }, 600);
  },

  // --- BUILD LIST PAGE ---
  renderBuild() {
    this.markPlayed();
    const app = document.getElementById('app');
    const completedCount = this.getCompletedBuildCount();
    const total = DATA.buildProjects.length;

    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="location.hash='home'"><i data-lucide="arrow-left" style="width:16px;height:16px"></i> Home</button>
        <div class="section-header">
          <div class="section-icon">🏗️</div>
          <h2>Build Projects</h2>
          <p style="color:var(--text-secondary);font-size:13px;margin-top:4px">${completedCount}/${total} projects complete</p>
        </div>
        <div class="build-projects-grid">
          ${DATA.buildProjects.map(p => {
            const target = this.getBuildTarget(p);
            const progress = Math.min(this.state.buildProgress[p.id] || 0, target);
            const pct = target > 0 ? Math.round((progress / target) * 100) : 0;
            const isComplete = progress >= target;
            const catNames = { math: 'Math', reading: 'Reading', quiz: 'Quiz', games: 'Games' };
            return `
              <div class="build-project-card ${isComplete ? 'build-complete' : ''}"
                   onclick="location.hash='build/${p.id}'">
                <div class="build-project-emoji">${p.emoji}</div>
                ${isComplete ? '<div class="build-complete-badge">✅ COMPLETE</div>' : ''}
                <div class="build-project-name">${p.name}</div>
                <div class="build-project-category">${catNames[p.category] || p.category}</div>
                <div class="build-project-progress-bar">
                  <div class="build-project-progress-fill" style="width:${pct}%"></div>
                </div>
                <div class="build-project-progress-text">${progress}/${target} bricks • ${pct}%</div>
                ${isComplete ? '<div class="build-view-btn">👁️ View Model</div>' : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    this.initIcons();
  },

  // --- BUILD VIEWER PAGE (3D) ---
  _buildSceneActive: false,

  renderBuildViewer(projectId) {
    const project = DATA.buildProjects.find(p => p.id === projectId);
    if (!project) { location.hash = 'build'; return; }

    const target = this.getBuildTarget(project);
    const progress = Math.min(this.state.buildProgress[projectId] || 0, target);
    const isComplete = progress >= target;

    this._buildSceneActive = true;
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page build-viewer-page">
        <div class="build-viewer-header">
          <button class="section-back-btn" onclick="App._exitBuildViewer()"><i data-lucide="arrow-left" style="width:16px;height:16px"></i> Back</button>
          <div class="build-viewer-counter" id="buildViewerCounter">${progress}/${target} bricks</div>
        </div>
        <div class="build-viewer-canvas-wrap">
          <canvas id="build-viewer-canvas"></canvas>
        </div>
        <div class="build-viewer-info">
          <div class="build-viewer-project-name">${project.emoji} ${project.name}</div>
          <div class="build-viewer-progress-bar">
            <div class="build-viewer-progress-fill" style="width:${Math.round((progress/target)*100)}%"></div>
          </div>
          ${isComplete
            ? '<div class="build-viewer-message build-viewer-complete">🎉 Build Complete!</div>'
            : '<div class="build-viewer-message">Earn bricks from Math/Quiz/Reading/Games to build!</div>'
          }
        </div>
      </div>
    `;
    this.initIcons();

    // Initialize PlayCanvas after DOM is ready
    requestAnimationFrame(() => {
      if (typeof initBuildScene === 'function') {
        initBuildScene('build-viewer-canvas', projectId);
        // Pre-place earned bricks
        if (progress > 0 && typeof preplaceBricks === 'function') {
          preplaceBricks(progress);
        }
      }
    });
  },

  _exitBuildViewer() {
    this._buildSceneActive = false;
    if (typeof destroyBuildScene === 'function') destroyBuildScene();
    location.hash = 'build';
  },

  // --- PARENT DASHBOARD ---
  renderParent() {
    const s = this.state;
    const user = this.getActiveUser();
    const userName = user ? user.name : 'Player';
    const today = new Date().toDateString();
    const todayStats = (s.sessionStats && s.sessionStats[today]) || { answered: 0, correct: 0, timeStarted: Date.now() };
    const mathAccuracy = s.mathTotal > 0 ? Math.round((s.mathCorrect / s.mathTotal) * 100) : 0;
    const readingDone = (s.readingCompleted || []).length;
    const totalStories = (this.getGrade() === 5 ? (DATA.grade5Stories || []) : DATA.stories).length;
    const quizCount = (s.quizHistory || []).length;
    const gamesPlayed = Object.keys(s.gameBestScores || {}).length;

    const getBT = (id) => { const p = DATA.buildProjects.find(x => x.id === id); return p ? this.getBuildTarget(p) : 50; };
    const truckPct = Math.min(((s.buildProgress.truck || 0) / getBT('truck')) * 100, 100);
    const racecarPct = Math.min(((s.buildProgress.racecar || 0) / getBT('racecar')) * 100, 100);
    const spaceshipPct = Math.min(((s.buildProgress.spaceship || 0) / getBT('spaceship')) * 100, 100);
    const castlePct = Math.min(((s.buildProgress.castle || 0) / getBT('castle')) * 100, 100);

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="location.hash='home'"><i data-lucide="arrow-left" style="width:16px;height:16px"></i> Home</button>
        <div class="parent-header">
          <h2><i data-lucide="bar-chart-3" style="width:22px;height:22px;vertical-align:middle"></i> Parent Dashboard</h2>
          <p>${userName}'s learning progress</p>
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
              <div class="bar-track"><div class="bar-fill math-bar" id="barTruck" style="width:0%">${s.buildProgress.truck || 0}/${getBT('truck')}</div></div>
            </div>
            <div class="bar-row">
              <span class="bar-label">🏎️ Race Car</span>
              <div class="bar-track"><div class="bar-fill reading-bar" id="barRacecar" style="width:0%">${s.buildProgress.racecar || 0}/${getBT('racecar')}</div></div>
            </div>
            <div class="bar-row">
              <span class="bar-label">🚀 Spaceship</span>
              <div class="bar-track"><div class="bar-fill quiz-bar" id="barSpaceship" style="width:0%">${s.buildProgress.spaceship || 0}/${getBT('spaceship')}</div></div>
            </div>
            <div class="bar-row">
              <span class="bar-label">🏰 Castle</span>
              <div class="bar-track"><div class="bar-fill games-bar" id="barCastle" style="width:0%">${s.buildProgress.castle || 0}/${getBT('castle')}</div></div>
            </div>
          </div>
        </div>

        <div style="text-align:center; padding: 20px;">
          <button class="primary-btn" onclick="location.hash='home'">← Back Home</button>
        </div>
      </div>
    `;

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
    this.initIcons();
  },

  // ===== PAUSE & RESUME =====
  _activitySections: ['math', 'reading', 'quiz', 'games'],
  _pauseOverlayEl: null,

  isActivitySection(hash) {
    return this._activitySections.includes(hash);
  },

  getCurrentSection() {
    return (location.hash.slice(1) || 'home');
  },

  // Get current activity state from the active module
  getActivityState() {
    const section = this.getCurrentSection();
    switch (section) {
      case 'math': return typeof MathChallenge !== 'undefined' && MathChallenge.getPauseState ? MathChallenge.getPauseState() : null;
      case 'reading': return typeof Reading !== 'undefined' && Reading.getPauseState ? Reading.getPauseState() : null;
      case 'quiz': return typeof Quiz !== 'undefined' && Quiz.getPauseState ? Quiz.getPauseState() : null;
      case 'games': return typeof Games !== 'undefined' && Games.getPauseState ? Games.getPauseState() : null;
      default: return null;
    }
  },

  // Save paused activity to state
  savePausedState() {
    const section = this.getCurrentSection();
    if (!this.isActivitySection(section)) return;
    const progress = this.getActivityState();
    if (!progress) return;

    this.state.pausedActivity = {
      section,
      progress,
      timestamp: Date.now(),
      bricks: this.state.bricks,
    };
    this.saveState();
  },

  clearPausedState() {
    delete this.state.pausedActivity;
    this.saveState();
  },

  hasPausedActivity() {
    return !!(this.state.pausedActivity && this.state.pausedActivity.section);
  },

  // Show pause overlay
  pauseActivity() {
    const section = this.getCurrentSection();
    if (!this.isActivitySection(section)) return;

    // Save state first
    this.savePausedState();

    // Stop timers/audio
    this.stopAllSectionAudio();

    // Show overlay
    const overlay = document.createElement('div');
    overlay.className = 'paused-overlay';
    overlay.id = 'pausedOverlay';
    const sectionNames = { math: 'Math Challenge', reading: 'Reading', quiz: 'Daily Quiz', games: 'Games' };
    overlay.innerHTML = `
      <div class="paused-card">
        <div class="paused-icon">⏸️</div>
        <h2>Paused</h2>
        <p>${sectionNames[section] || section} — progress saved!</p>
        <div class="paused-actions">
          <button class="primary-btn" onclick="App.resumeFromPause()" style="background:linear-gradient(135deg, var(--lego-green), #006b22); box-shadow:0 4px 16px rgba(0,133,43,0.25)">▶️ Resume</button>
          <button class="secondary-btn" onclick="App.quitFromPause()">🏠 Quit to Home</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    this._pauseOverlayEl = overlay;
  },

  resumeFromPause() {
    // Remove overlay
    if (this._pauseOverlayEl) {
      this._pauseOverlayEl.remove();
      this._pauseOverlayEl = null;
    }

    // Restore the activity — re-render and restore state
    const section = this.getCurrentSection();
    const paused = this.state.pausedActivity;
    if (paused && paused.section === section && paused.progress) {
      this._restoreActivityState(section, paused.progress);
    }
    // Restart music
    Music.switchTo(section);
  },

  quitFromPause() {
    if (this._pauseOverlayEl) {
      this._pauseOverlayEl.remove();
      this._pauseOverlayEl = null;
    }
    // Keep paused state so they can resume later
    location.hash = 'home';
  },

  // Restore activity module state
  _restoreActivityState(section, progress) {
    switch (section) {
      case 'math':
        if (typeof MathChallenge !== 'undefined' && MathChallenge.restorePauseState) MathChallenge.restorePauseState(progress);
        break;
      case 'reading':
        if (typeof Reading !== 'undefined' && Reading.restorePauseState) Reading.restorePauseState(progress);
        break;
      case 'quiz':
        if (typeof Quiz !== 'undefined' && Quiz.restorePauseState) Quiz.restorePauseState(progress);
        break;
      case 'games':
        if (typeof Games !== 'undefined' && Games.restorePauseState) Games.restorePauseState(progress);
        break;
    }
  },

  // Show resume prompt on load
  showResumePrompt() {
    const paused = this.state.pausedActivity;
    if (!paused || !paused.section) return;

    const sectionNames = { math: 'Math Challenge', reading: 'Reading', quiz: 'Daily Quiz', games: 'Games' };
    const sectionEmojis = { math: '🔢', reading: '📖', quiz: '⚡', games: '🎮' };
    const ago = Math.round((Date.now() - paused.timestamp) / 60000);
    const timeText = ago < 1 ? 'just now' : ago < 60 ? ago + ' min ago' : Math.round(ago / 60) + 'h ago';

    const overlay = document.createElement('div');
    overlay.className = 'resume-modal-overlay';
    overlay.id = 'resumeModal';
    overlay.innerHTML = `
      <div class="resume-modal">
        <div class="resume-icon">${sectionEmojis[paused.section] || '📋'}</div>
        <h2>Continue where you left off?</h2>
        <div class="resume-info">Paused ${timeText}</div>
        <div class="resume-section-badge">${sectionNames[paused.section] || paused.section}</div>
        <div class="resume-actions">
          <button class="primary-btn" onclick="App.handleResume()" style="background:linear-gradient(135deg, var(--lego-green), #006b22); box-shadow:0 4px 16px rgba(0,133,43,0.25)">▶️ Resume</button>
          <button class="secondary-btn" onclick="App.handleStartFresh()">🔄 Start Fresh</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  },

  handleResume() {
    const modal = document.getElementById('resumeModal');
    if (modal) modal.remove();

    const paused = this.state.pausedActivity;
    if (!paused) return;

    const section = paused.section;
    const progress = paused.progress;

    // Navigate to the section
    location.hash = section;

    // After route renders, restore state
    setTimeout(() => {
      this._restoreActivityState(section, progress);
      this.clearPausedState();
    }, 350);
  },

  handleStartFresh() {
    const modal = document.getElementById('resumeModal');
    if (modal) modal.remove();
    this.clearPausedState();
  },

  // Render inline pause button next to quit in activity headers
  renderPauseFab() {
    // No-op: pause button is now rendered inline in each activity's header row
  },

  removePauseFab() {
    // No-op: pause button is inline, removed with activity page
  },

  // Auto-save on navigation/exit
  _setupAutoSave() {
    // Save on hashchange (navigating away)
    window.addEventListener('hashchange', () => {
      // If there's a pause overlay showing, don't double-save
      if (this._pauseOverlayEl) return;
      const prevSection = this._lastRouteSection;
      if (prevSection && this.isActivitySection(prevSection)) {
        this.savePausedState();
      }
    });

    // Save on browser close/tab close
    window.addEventListener('beforeunload', () => {
      const section = this.getCurrentSection();
      if (this.isActivitySection(section)) {
        // Synchronous save to localStorage as fallback
        const progress = this.getActivityState();
        if (progress) {
          this.state.pausedActivity = {
            section,
            progress,
            timestamp: Date.now(),
            bricks: this.state.bricks,
          };
          localStorage.setItem('tsabitLego_user_' + this.activeUserId, JSON.stringify(this.state));
          // Best-effort API save (sendBeacon)
          if (navigator.sendBeacon && this.activeUserId) {
            navigator.sendBeacon(
              this.apiBase + '/api/state/' + this.activeUserId,
              new Blob([JSON.stringify({ state_json: this.state })], { type: 'application/json' })
            );
          }
        }
      }
    });
  },
};

// Boot
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
