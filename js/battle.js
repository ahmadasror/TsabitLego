/* Multiplayer Battle Quiz Module */

const BattleMode = {
  ws: null,
  roomCode: null,
  playerName: '',
  playerAvatar: 0,
  isHost: false,
  state: null,
  timerInterval: null,
  timeLeft: 15,
  answered: false,
  currentQuestion: null,
  reconnectAttempts: 0,
  MAX_RECONNECT: 3,

  handleJoinLink(code) {
    if (!code || code.length !== 4) {
      App.showToast('Invalid room code');
      location.hash = 'battle';
      return;
    }
    this.cleanup();
    const user = App.getActiveUser();
    const name = user ? user.name : 'Player';
    this.playerName = name;

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="location.hash='home'">← Back</button>
        <div class="section-header">
          <div class="section-icon">⚔️</div>
          <h2>Join Battle</h2>
          <p style="color:var(--text-secondary);font-size:13px;margin-top:4px">You've been invited!</p>
        </div>
        <div class="battle-create-card glass-card">
          <div class="battle-code-display" style="margin-bottom:16px;padding:12px;text-align:center;">
            <div class="battle-code-label">Room Code</div>
            <div class="battle-code-big">${code}</div>
          </div>
          <label class="battle-label">Your Name</label>
          <input type="text" class="battle-input" id="battleJoinLinkName" value="${name}" maxlength="12">
          <button class="primary-btn" onclick="BattleMode.joinFromLink('${code}')" id="joinLinkBtn">⚔️ Join Battle!</button>
        </div>
      </div>
    `;
  },

  async joinFromLink(code) {
    const nameEl = document.getElementById('battleJoinLinkName');
    const name = nameEl ? nameEl.value.trim() : this.playerName;
    if (!name || !App._isValidName(name)) { App.showToast(!name ? 'Enter your name!' : 'Please enter a real name! 🐧'); return; }
    this.playerName = name;
    this.roomCode = code;
    this.isHost = false;

    const btn = document.getElementById('joinLinkBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Joining...'; }

    try {
      const apiUrl = (App.apiBase || '') + '/api/battle/join';
      const resp = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room_code: code, name, avatar: this.playerAvatar }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.detail || 'Failed');
      this.connectWS();
    } catch (e) {
      App.showToast(e.message || 'Room not found');
      if (btn) { btn.disabled = false; btn.textContent = '⚔️ Join Battle!'; }
    }
  },

  render() {
    this.cleanup();
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="BattleMode.cleanup();location.hash='home'">← Back</button>
        <div class="section-header">
          <div class="section-icon">⚔️</div>
          <h2>Battle Quiz</h2>
          <p style="color:var(--text-secondary);font-size:13px;margin-top:4px">Challenge your friends!</p>
        </div>
        <div class="menu-grid" style="margin-top:16px;">
          <button class="menu-btn battle-create" onclick="BattleMode.showCreate()">
            <span class="menu-icon" style="font-size:36px">🏠</span>
            Create Room
            <span class="badge">HOST</span>
          </button>
          <button class="menu-btn battle-join" onclick="BattleMode.showJoin()">
            <span class="menu-icon" style="font-size:36px">🚪</span>
            Join Room
            <span class="badge">CODE</span>
          </button>
        </div>
      </div>
    `;
  },

  showCreate() {
    const user = App.getActiveUser();
    const name = user ? user.name : 'Player';
    const avatar = App.getSelectedAvatar ? (App.getSelectedAvatar() || 0) : 0;
    this.playerName = name;
    this.playerAvatar = typeof avatar === 'number' ? avatar : 0;

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="BattleMode.render()">← Back</button>
        <div class="section-header">
          <div class="section-icon">🏠</div>
          <h2>Create Room</h2>
        </div>
        <div class="battle-create-card glass-card">
          <label class="battle-label">Your Name</label>
          <input type="text" class="battle-input" id="battleCreateName" value="${name}" maxlength="12">
          <button class="primary-btn" onclick="BattleMode.createRoom()" id="createRoomBtn">Create Room</button>
        </div>
      </div>
    `;
  },

  showJoin() {
    const user = App.getActiveUser();
    const name = user ? user.name : 'Player';
    this.playerName = name;

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="BattleMode.render()">← Back</button>
        <div class="section-header">
          <div class="section-icon">🚪</div>
          <h2>Join Room</h2>
        </div>
        <div class="battle-create-card glass-card">
          <label class="battle-label">Your Name</label>
          <input type="text" class="battle-input" id="battleJoinName" value="${name}" maxlength="12">
          <label class="battle-label">Room Code</label>
          <input type="text" class="battle-input battle-code-input" id="battleJoinCode" maxlength="4"
            placeholder="0000" inputmode="numeric" pattern="[0-9]*">
          <button class="primary-btn" onclick="BattleMode.joinRoom()" id="joinRoomBtn">Join</button>
        </div>
      </div>
    `;
  },

  async createRoom() {
    const nameEl = document.getElementById('battleCreateName');
    const name = nameEl ? nameEl.value.trim() : this.playerName;
    if (!name || !App._isValidName(name)) { App.showToast(!name ? 'Enter your name!' : 'Please enter a real name! 🐧'); return; }
    this.playerName = name;
    this.isHost = true;

    const btn = document.getElementById('createRoomBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Creating...'; }

    try {
      const apiUrl = (App.apiBase || '') + '/api/battle/create';
      console.log('[Battle] createRoom POST', apiUrl, { name, avatar: this.playerAvatar });
      const resp = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, avatar: this.playerAvatar, grade: App.getGrade() }),
      });
      const data = await resp.json();
      console.log('[Battle] createRoom response', resp.status, data);
      if (!resp.ok) throw new Error(data.detail || 'Failed');
      this.roomCode = data.room_code;
      this.connectWS();
    } catch (e) {
      console.error('[Battle] createRoom error', e);
      App.showToast('Failed to create room: ' + e.message);
      if (btn) { btn.disabled = false; btn.textContent = 'Create Room'; }
    }
  },

  async joinRoom() {
    const nameEl = document.getElementById('battleJoinName');
    const codeEl = document.getElementById('battleJoinCode');
    const name = nameEl ? nameEl.value.trim() : this.playerName;
    const code = codeEl ? codeEl.value.trim() : '';
    if (!name || !App._isValidName(name)) { App.showToast(!name ? 'Enter your name!' : 'Please enter a real name! 🐧'); return; }
    if (code.length !== 4) { App.showToast('Enter 4-digit room code!'); return; }
    this.playerName = name;
    this.roomCode = code;
    this.isHost = false;

    const btn = document.getElementById('joinRoomBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Joining...'; }

    try {
      const apiUrl = (App.apiBase || '') + '/api/battle/join';
      console.log('[Battle] joinRoom POST', apiUrl, { room_code: code, name, avatar: this.playerAvatar });
      const resp = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room_code: code, name, avatar: this.playerAvatar }),
      });
      const data = await resp.json();
      console.log('[Battle] joinRoom response', resp.status, data);
      if (!resp.ok) throw new Error(data.detail || 'Failed');
      this.connectWS();
    } catch (e) {
      console.error('[Battle] joinRoom error', e);
      App.showToast(e.message || 'Room not found');
      if (btn) { btn.disabled = false; btn.textContent = 'Join'; }
    }
  },

  shareWA() {
    const url = `https://tuxceria.biz.id/play/#join/${this.roomCode}`;
    const text = `🎮 Join my Tsabit Lego Battle Quiz!\n\n🔑 Room Code: *${this.roomCode}*\n\n👉 Tap to join: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  },

  copyCode() {
    navigator.clipboard.writeText(this.roomCode).then(() => {
      App.showToast('Room code copied!');
    }).catch(() => {
      App.showToast(this.roomCode);
    });
  },

  connectWS() {
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const basePath = App.apiBase || '';
    const url = `${proto}://${location.host}${basePath}/ws/battle/${this.roomCode}?name=${encodeURIComponent(this.playerName)}&avatar=${this.playerAvatar}`;
    console.log('[Battle] connectWS', url);
    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        this.handleMessage(msg);
      } catch (_) {}
    };

    this.ws.onclose = () => {
      if (this.state && this.state.status !== 'finished') {
        this.tryReconnect();
      }
    };

    this.ws.onerror = () => {};
  },

  tryReconnect() {
    if (this.reconnectAttempts >= this.MAX_RECONNECT) {
      App.showToast('Connection lost');
      return;
    }
    this.reconnectAttempts++;
    setTimeout(() => this.connectWS(), 2000);
  },

  handleMessage(msg) {
    switch (msg.type) {
      case 'player_joined':
        this.state = msg.data;
        if (this.state.status === 'waiting') this.renderLobby();
        break;
      case 'countdown':
        this.renderCountdown(msg.data.count);
        break;
      case 'question':
        this.renderBattleQuestion(msg.data);
        break;
      case 'result':
        this.renderResult(msg.data);
        break;
      case 'end':
        this.renderPodium(msg.data);
        break;
      case 'player_disconnected':
        this.state = msg.data.room;
        if (this.state.status === 'waiting') this.renderLobby();
        App.showToast(`${msg.data.name} disconnected`);
        break;
      case 'ping':
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(JSON.stringify({ type: 'pong' }));
        }
        break;
    }
  },

  renderLobby() {
    const app = document.getElementById('app');
    const players = this.state.players || [];
    const avatars = (typeof DATA !== 'undefined' && DATA.avatarSvgs) ? DATA.avatarSvgs : [];
    const colors = (typeof DATA !== 'undefined' && DATA.avatarColors) ? DATA.avatarColors : [];

    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="BattleMode.leave()">← Leave</button>
        <div class="section-header">
          <div class="section-icon">⚔️</div>
          <h2>Battle Lobby</h2>
        </div>
        <div class="battle-code-display glass-card">
          <div class="battle-code-label">Room Code</div>
          <div class="battle-code-big">${this.roomCode}</div>
          <div class="battle-code-hint">Share this code with friends!</div>
          <div class="battle-share-actions" style="display:flex;gap:10px;margin-top:12px;justify-content:center;">
            <button class="primary-btn" style="font-size:13px;padding:10px 18px;display:flex;align-items:center;gap:6px;" onclick="BattleMode.shareWA()">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.79 23.73l4.87-1.274A11.926 11.926 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.6c-2.07 0-4.046-.54-5.782-1.562l-.414-.246-4.3 1.128 1.148-4.196-.27-.43A9.55 9.55 0 012.4 12c0-5.292 4.308-9.6 9.6-9.6s9.6 4.308 9.6 9.6-4.308 9.6-9.6 9.6z"/></svg>
              Share via WhatsApp
            </button>
            <button class="primary-btn" style="font-size:13px;padding:10px 18px;background:var(--lego-blue);" onclick="BattleMode.copyCode()">
              📋 Copy
            </button>
          </div>
        </div>
        <div class="battle-players-list">
          ${players.map((p, i) => `
            <div class="battle-player-card glass-card" style="border-left: 4px solid ${colors[p.avatar] || '#e3000b'}">
              <div class="battle-player-avatar">${avatars[p.avatar] || '🧑'}</div>
              <div class="battle-player-info">
                <div class="battle-player-name">${p.name}${i === 0 ? ' <span class="battle-host-badge">HOST</span>' : ''}</div>
                <div class="battle-player-status ${p.connected ? 'online' : 'offline'}">${p.connected ? '● Online' : '○ Offline'}</div>
              </div>
            </div>
          `).join('')}
        </div>
        ${players.length < 2 ? '<div class="battle-waiting-hint">Waiting for players to join...</div>' : ''}
        ${this.isHost && players.length >= 2 ? `
          <button class="primary-btn battle-start-btn" onclick="BattleMode.startGame()">Start Battle!</button>
        ` : ''}
        ${!this.isHost ? '<div class="battle-waiting-hint">Waiting for host to start...</div>' : ''}
      </div>
    `;
  },

  startGame() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'start' }));
    }
  },

  renderCountdown(count) {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page battle-countdown-page">
        <div class="battle-countdown-num">${count}</div>
        <div class="battle-countdown-label">Get Ready!</div>
      </div>
    `;
    if (typeof Audio !== 'undefined' && Audio.countdown) Audio.countdown();
  },

  renderBattleQuestion(data) {
    this.answered = false;
    this.currentQuestion = data;
    this.timeLeft = data.time_limit || 15;
    clearInterval(this.timerInterval);

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <div class="battle-q-header">
          <span class="battle-q-count">Q${data.index + 1}/${data.total}</span>
          <div class="battle-timer" id="battleTimer">${this.timeLeft}s</div>
        </div>
        <div class="battle-timer-bar">
          <div class="battle-timer-fill" id="battleTimerFill"></div>
        </div>
        <div class="question-card battle-q-card">
          <div class="q-text">${data.q}</div>
        </div>
        <div class="answers battle-answers" id="battleAnswers">
          ${data.choices.map((c, i) => `
            <button class="answer-btn battle-answer-btn" onclick="BattleMode.submitAnswer(${i})" data-idx="${i}">${c}</button>
          `).join('')}
        </div>
      </div>
    `;

    const maxTime = data.time_limit || 15;
    this._questionStartTime = Date.now();
    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      const display = document.getElementById('battleTimer');
      const fill = document.getElementById('battleTimerFill');
      if (display) {
        display.textContent = this.timeLeft + 's';
        if (this.timeLeft <= 5) display.classList.add('timer-danger');
      }
      if (fill) {
        fill.style.width = ((maxTime - this.timeLeft) / maxTime * 100) + '%';
      }
      if (this.timeLeft <= 0) {
        clearInterval(this.timerInterval);
        if (!this.answered) this.submitAnswer(-1);
      }
    }, 1000);
  },

  submitAnswer(idx) {
    if (this.answered) return;
    this.answered = true;
    clearInterval(this.timerInterval);

    const elapsed = (Date.now() - this._questionStartTime) / 1000;
    const btns = document.querySelectorAll('.battle-answer-btn');
    btns.forEach((btn, i) => {
      btn.style.pointerEvents = 'none';
      if (i === idx) btn.classList.add('selected');
    });

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'answer',
        data: { answer: idx, time: Math.round(elapsed * 10) / 10 },
      }));
    }

    // Show waiting indicator
    const answers = document.getElementById('battleAnswers');
    if (answers) {
      const wait = document.createElement('div');
      wait.className = 'battle-waiting-answer';
      wait.textContent = 'Waiting for others...';
      answers.after(wait);
    }
  },

  renderResult(data) {
    clearInterval(this.timerInterval);
    const app = document.getElementById('app');
    const myResult = data.results[this.playerName] || {};
    const correctIdx = data.correct_idx;
    const correctText = this.currentQuestion ? this.currentQuestion.choices[correctIdx] : '';

    const scoreboard = data.scoreboard || [];
    app.innerHTML = `
      <div class="page">
        <div class="battle-result-banner ${myResult.correct ? 'correct' : 'wrong'}">
          ${myResult.correct ? '✅ Correct!' : '❌ Wrong!'}
          ${myResult.correct ? `<span class="battle-pts">+${myResult.points} pts</span>` : `<span class="battle-correct-answer">Answer: ${correctText}</span>`}
        </div>
        <div class="battle-scoreboard">
          ${scoreboard.map((p, i) => `
            <div class="battle-score-row ${p.name === this.playerName ? 'me' : ''}">
              <span class="battle-score-rank">#${i + 1}</span>
              <span class="battle-score-name">${p.name}</span>
              <span class="battle-score-pts">${p.score} pts</span>
            </div>
          `).join('')}
        </div>
        <div class="battle-waiting-hint">Next question coming...</div>
      </div>
    `;
  },

  renderPodium(data) {
    clearInterval(this.timerInterval);
    const scoreboard = data.scoreboard || [];
    const myRank = scoreboard.findIndex(p => p.name === this.playerName) + 1;
    const myScore = scoreboard.find(p => p.name === this.playerName);
    const bricksEarned = myScore ? Math.round(myScore.score / 2) : 0;
    const avatars = (typeof DATA !== 'undefined' && DATA.avatarSvgs) ? DATA.avatarSvgs : [];
    const colors = (typeof DATA !== 'undefined' && DATA.avatarColors) ? DATA.avatarColors : [];

    // Award bricks
    if (bricksEarned > 0 && typeof App !== 'undefined' && App.addBricks) {
      App.addBricks(bricksEarned, 'spaceship');
    }

    if (myRank === 1 && typeof App !== 'undefined' && App.showConfetti) {
      App.showConfetti();
    }

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <div class="section-header">
          <div class="section-icon">🏆</div>
          <h2>Battle Complete!</h2>
        </div>
        <div class="battle-podium">
          ${scoreboard.slice(0, 3).map((p, i) => `
            <div class="battle-podium-item rank-${i + 1}" style="--podium-color: ${colors[p.avatar] || '#ffd700'}">
              <div class="battle-podium-avatar">${avatars[p.avatar] || '🧑'}</div>
              <div class="battle-podium-medal">${['🥇', '🥈', '🥉'][i]}</div>
              <div class="battle-podium-name">${p.name}</div>
              <div class="battle-podium-score">${p.score} pts</div>
              <div class="battle-podium-bar"></div>
            </div>
          `).join('')}
        </div>
        <div class="battle-my-result glass-card">
          <div style="font-size:16px;font-weight:700">Your Result</div>
          <div class="battle-result-stats">
            <div class="r-stat">
              <div class="r-stat-val">#${myRank}</div>
              <div class="r-stat-label">Rank</div>
            </div>
            <div class="r-stat">
              <div class="r-stat-val">${myScore ? myScore.score : 0}</div>
              <div class="r-stat-label">Score</div>
            </div>
            <div class="r-stat">
              <div class="r-stat-val">+${bricksEarned}</div>
              <div class="r-stat-label">Bricks</div>
            </div>
          </div>
        </div>
        <div style="display:flex;gap:10px;margin-top:16px">
          <button class="primary-btn" onclick="BattleMode.render()">Play Again</button>
          <button class="secondary-btn" onclick="BattleMode.cleanup();location.hash='home'">Home</button>
        </div>
      </div>
    `;
  },

  leave() {
    this.cleanup();
    this.render();
  },

  cleanup() {
    clearInterval(this.timerInterval);
    if (this.ws) {
      try { this.ws.close(); } catch (_) {}
      this.ws = null;
    }
    this.roomCode = null;
    this.state = null;
    this.isHost = false;
    this.answered = false;
    this.currentQuestion = null;
    this.reconnectAttempts = 0;
  },
};
