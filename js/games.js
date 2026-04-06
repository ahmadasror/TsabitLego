/* Games Module — Math Race, Word Scramble, Memory Match — Enhanced */

const Games = {
  render() {
    App.markPlayed();
    this.renderMenu();
  },

  renderMenu() {
    const best = App.state.gameBestScores || {};
    const app = document.getElementById('app');
    App.renderBottomNav('games');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="location.hash='home'">← Home</button>
        <div class="section-header">
          <div class="section-icon">🎮</div>
          <h2>Mini Games</h2>
          <p>Play games and earn bricks!</p>
        </div>

        <div class="game-menu">
          <div class="game-card" onclick="MathRace.start()" style="animation: slideUp 0.4s ease-out">
            <div class="game-card-icon">🏎️</div>
            <div class="game-card-info">
              <h3>Math Race</h3>
              <p>Race your monster truck by solving math!</p>
              ${best.mathRace ? `<div class="game-best">Best: ${best.mathRace} pts</div>` : ''}
            </div>
          </div>

          <div class="game-card" onclick="WordScramble.start()" style="animation: slideUp 0.55s ease-out">
            <div class="game-card-icon">🔤</div>
            <div class="game-card-info">
              <h3>Word Scramble</h3>
              <p>Unscramble letters to form words!</p>
              ${best.wordScramble ? `<div class="game-best">Best: ${best.wordScramble} pts</div>` : ''}
            </div>
          </div>

          <div class="game-card" onclick="MemoryMatch.start()" style="animation: slideUp 0.7s ease-out">
            <div class="game-card-icon">🃏</div>
            <div class="game-card-info">
              <h3>Memory Match</h3>
              <p>Match words with their meanings!</p>
              ${best.memoryMatch ? `<div class="game-best">Best: ${best.memoryMatch} pts</div>` : ''}
            </div>
          </div>
        </div>

      </div>
    `;
  },

  saveBestScore(game, score) {
    if (!App.state.gameBestScores) App.state.gameBestScores = {};
    const prev = App.state.gameBestScores[game] || 0;
    if (score > prev) {
      App.state.gameBestScores[game] = score;
      App.saveState();
      return true;
    }
    App.saveState();
    return false;
  },

  shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
};

/* ========== MATH RACE — Enhanced with visual truck ========== */
const MathRace = {
  score: 0,
  timeLeft: 60,
  timer: null,
  truckPos: 0,
  answered: false,
  current: null,

  start() {
    this.score = 0;
    this.timeLeft = 60;
    this.truckPos = 0;
    this.answered = false;
    Audio.gameStart();
    this.generateQuestion();
    this.renderGame();
    this.startTimer();
  },

  generateQuestion() {
    const ops = ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a, b, answer;

    if (op === '+') {
      a = Math.floor(Math.random() * 30) + 5;
      b = Math.floor(Math.random() * 30) + 5;
      answer = a + b;
    } else if (op === '-') {
      a = Math.floor(Math.random() * 40) + 15;
      b = Math.floor(Math.random() * 15) + 1;
      answer = a - b;
    } else {
      a = Math.floor(Math.random() * 8) + 2;
      b = Math.floor(Math.random() * 8) + 2;
      answer = a * b;
    }

    const choices = new Set([answer]);
    while (choices.size < 4) {
      const off = Math.floor(Math.random() * 5) + 1;
      const wrong = answer + (Math.random() > 0.5 ? off : -off);
      if (wrong >= 0) choices.add(wrong);
    }

    this.current = {
      q: `${a} ${op} ${b} = ?`,
      a: answer,
      choices: Games.shuffle([...choices])
    };
    this.answered = false;
  },

  renderGame() {
    const app = document.getElementById('app');
    const q = this.current;
    const pct = Math.min(this.truckPos, 100);
    // Truck position: scale to ~85% of road width so it doesn't overlap flag
    const truckLeft = Math.min(pct * 0.85, 85);

    app.innerHTML = `
      <div class="page">
        <div class="activity-header-row">
          <button class="section-quit-btn" onclick="if(confirm('Quit race?')){clearInterval(MathRace.timer);Games.renderMenu();App.renderBottomNav('games')}">✕ Quit</button>
          <button class="section-pause-btn" onclick="App.pauseActivity()">⏸ Pause</button>
        </div>
        <div class="section-header">
          <div class="section-icon">🏎️</div>
          <h2>Math Race</h2>
        </div>

        <div class="race-stats">
          <div class="stat">
            <div class="stat-val">${this.score}</div>
            <div class="stat-label">Score</div>
          </div>
          <div class="stat">
            <div class="stat-val ${this.timeLeft <= 10 ? 'difficulty-hard' : ''}" id="raceTimer">${this.timeLeft}s</div>
            <div class="stat-label">Time</div>
          </div>
        </div>

        <div class="race-track">
          <div class="race-road-visual">
            <div class="road-dashes"></div>
            <div class="race-finish-flag">🏁</div>
            <div class="race-truck-visual" id="raceTruck" style="left:${truckLeft}%">🛻</div>
          </div>
          <div style="margin-top:8px">
            <div class="race-progress-bar"><div class="race-progress-fill" style="width:${pct}%"></div></div>
          </div>
        </div>

        <div class="question-card" style="margin-top:16px">
          <div class="q-text" style="font-size:24px">${q.q}</div>
        </div>

        <div class="answers">
          ${q.choices.map((c, i) => `
            <button class="answer-btn" onclick="MathRace.answer(${i})">${c}</button>
          `).join('')}
        </div>
      </div>
    `;
  },

  startTimer() {
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.timeLeft--;
      const el = document.getElementById('raceTimer');
      if (el) {
        el.textContent = this.timeLeft + 's';
        if (this.timeLeft <= 10) el.classList.add('difficulty-hard');
      }
      if (this.timeLeft <= 0) {
        clearInterval(this.timer);
        this.finish();
      }
    }, 1000);
  },

  answer(idx) {
    if (this.answered) return;
    this.answered = true;

    const chosen = this.current.choices[idx];
    const correct = chosen === this.current.a;
    const btns = document.querySelectorAll('.answer-btn');

    btns.forEach((btn, i) => {
      if (this.current.choices[i] === this.current.a) btn.classList.add('correct');
      else if (i === idx && !correct) btn.classList.add('wrong');
      btn.style.pointerEvents = 'none';
    });

    if (!correct) Audio.wrong();

    if (correct) {
      this.score++;
      this.truckPos += 10;
      Audio.correct();
      App.addBricks(10, 'castle');

      // Boost animation on truck
      const truck = document.getElementById('raceTruck');
      if (truck) {
        truck.classList.add('truck-boost');
        // Show dust effect
        const dust = document.createElement('div');
        dust.className = 'race-dust';
        dust.textContent = '💨';
        dust.style.left = truck.style.left;
        dust.style.bottom = '16px';
        truck.parentNode.appendChild(dust);
        setTimeout(() => dust.remove(), 500);
      }
    }

    setTimeout(() => {
      if (this.timeLeft > 0) {
        this.generateQuestion();
        this.renderGame();
      }
    }, 600);
  },

  finish() {
    clearInterval(this.timer);
    const isNew = Games.saveBestScore('mathRace', this.score);
    if (this.score >= 8) App.showConfetti();

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="Games.renderMenu()">← Games</button>
        <div class="result-overlay" style="position:relative; background:none;">
          <div class="result-card">
            <div class="result-icon">${this.score >= 8 ? '🏆' : '🏎️'}</div>
            <h3>${isNew ? 'New Best Score!' : this.score >= 8 ? 'Amazing Race!' : 'Good Race!'}</h3>
            <p>You solved ${this.score} problems in 60 seconds!</p>
            <div class="result-stats">
              <div class="r-stat">
                <div class="r-stat-val">${this.score}</div>
                <div class="r-stat-label">Score</div>
              </div>
              <div class="r-stat">
                <div class="r-stat-val">+${this.score * 10}</div>
                <div class="r-stat-label">Bricks</div>
              </div>
            </div>
            <button class="primary-btn" onclick="MathRace.start()">Race Again</button>
            <button class="secondary-btn" onclick="Games.renderMenu()">Back to Games</button>
          </div>
        </div>
      </div>
    `;
  },
};

/* ========== WORD SCRAMBLE — Enhanced with hint timer ========== */
const WordScramble = {
  words: [],
  currentIdx: 0,
  score: 0,
  selectedLetters: [],
  scrambled: [],
  current: null,
  hintTimer: null,
  hintRevealed: false,
  wordStartTime: 0,
  elapsed: 0,

  start() {
    Audio.gameStart();
    this.words = Games.shuffle([...DATA.scrambleWords]).slice(0, 6);
    this.currentIdx = 0;
    this.score = 0;
    this.loadWord();
  },

  loadWord() {
    this.current = this.words[this.currentIdx];
    this.selectedLetters = [];
    this.hintRevealed = false;
    this.wordStartTime = Date.now();
    this.elapsed = 0;
    this.scrambled = Games.shuffle(this.current.word.split('').map((ch, i) => ({ ch, id: i })));
    clearInterval(this.hintTimer);
    this.renderGame();
    this.startHintTimer();
  },

  startHintTimer() {
    clearInterval(this.hintTimer);
    this.hintTimer = setInterval(() => {
      this.elapsed = Math.floor((Date.now() - this.wordStartTime) / 1000);
      const timerEl = document.getElementById('scrambleTimer');
      if (timerEl) timerEl.textContent = `⏱ ${this.elapsed}s`;

      // After 10 seconds, reveal first letter hint
      if (this.elapsed >= 10 && !this.hintRevealed) {
        this.revealFirstLetter();
      }
    }, 1000);
  },

  revealFirstLetter() {
    this.hintRevealed = true;
    const firstLetter = this.current.word[0];
    App.showToast(`💡 Hint: The word starts with "${firstLetter}"`);

    // Highlight the first slot
    const slots = document.querySelectorAll('.letter-slot');
    if (slots[0] && !this.selectedLetters[0]) {
      slots[0].classList.add('hint-letter-reveal');
      slots[0].textContent = firstLetter;
    }
  },

  renderGame() {
    const w = this.current;
    const app = document.getElementById('app');
    const answer = this.selectedLetters.map(l => l.ch).join('');
    const remaining = this.scrambled.filter(l => !this.selectedLetters.find(s => s.id === l.id));

    app.innerHTML = `
      <div class="page">
        <div class="activity-header-row">
          <button class="section-quit-btn" onclick="if(confirm('Quit game?')){clearInterval(WordScramble.hintTimer);Games.renderMenu();App.renderBottomNav('games')}">✕ Quit</button>
          <button class="section-pause-btn" onclick="App.pauseActivity()">⏸ Pause</button>
        </div>
        <div class="section-header">
          <div class="section-icon">🔤</div>
          <h2>Word Scramble</h2>
          <p>Word ${this.currentIdx + 1} of ${this.words.length}</p>
        </div>

        <div class="scramble-hint">
          <div class="hint-label">Hint:</div>
          <div class="hint-text">${w.hint}</div>
        </div>

        <div class="scramble-timer" id="scrambleTimer">⏱ ${this.elapsed}s</div>

        <div class="scramble-answer" id="scrambleAnswer">
          ${Array.from({ length: w.word.length }).map((_, i) => `
            <div class="letter-slot ${this.selectedLetters[i] ? 'filled' : ''}"
                 onclick="${this.selectedLetters[i] ? `WordScramble.removeLetter(${i})` : ''}">
              ${this.selectedLetters[i] ? this.selectedLetters[i].ch : ''}
            </div>
          `).join('')}
        </div>

        <div class="scramble-letters">
          ${remaining.map(l => `
            <button class="letter-btn" onclick="WordScramble.addLetter(${l.id})">${l.ch}</button>
          `).join('')}
        </div>

        <div class="scramble-actions">
          <button class="secondary-btn" onclick="WordScramble.clearLetters()">Clear</button>
          ${answer.length === w.word.length ? '<button class="primary-btn" onclick="WordScramble.checkAnswer()">Check ✓</button>' : ''}
        </div>
      </div>
    `;
  },

  addLetter(id) {
    const letter = this.scrambled.find(l => l.id === id);
    if (letter && !this.selectedLetters.find(s => s.id === id)) {
      Audio.buttonTap();
      this.selectedLetters.push(letter);
      this.renderGame();
    }
  },

  removeLetter(idx) {
    this.selectedLetters.splice(idx, 1);
    this.renderGame();
  },

  clearLetters() {
    this.selectedLetters = [];
    this.renderGame();
  },

  checkAnswer() {
    clearInterval(this.hintTimer);
    const answer = this.selectedLetters.map(l => l.ch).join('');
    const correct = answer === this.current.word;

    const slots = document.querySelectorAll('.letter-slot');
    slots.forEach(s => {
      s.classList.add(correct ? 'correct-slot' : 'wrong-slot');
    });

    if (correct) {
      this.score++;
      Audio.correct();
      App.addBricks(20, 'castle');
    } else {
      Audio.wrong();
    }

    this.currentIdx++;
    setTimeout(() => {
      if (this.currentIdx < this.words.length) {
        this.loadWord();
      } else {
        this.finish();
      }
    }, correct ? 800 : 1200);
  },

  finish() {
    clearInterval(this.hintTimer);
    const total = this.words.length;
    const isNew = Games.saveBestScore('wordScramble', this.score);
    if (this.score === total) App.showConfetti();

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="Games.renderMenu()">← Games</button>
        <div class="result-overlay" style="position:relative; background:none;">
          <div class="result-card">
            <div class="result-icon">${this.score === total ? '🏆' : '🔤'}</div>
            <h3>${isNew ? 'New Best Score!' : this.score === total ? 'Perfect!' : 'Well Done!'}</h3>
            <p>You unscrambled ${this.score} out of ${total} words!</p>
            <div class="result-stats">
              <div class="r-stat">
                <div class="r-stat-val">${this.score}</div>
                <div class="r-stat-label">Correct</div>
              </div>
              <div class="r-stat">
                <div class="r-stat-val">+${this.score * 20}</div>
                <div class="r-stat-label">Bricks</div>
              </div>
            </div>
            <button class="primary-btn" onclick="WordScramble.start()">Play Again</button>
            <button class="secondary-btn" onclick="Games.renderMenu()">Back to Games</button>
          </div>
        </div>
      </div>
    `;
  },
};

/* ========== MEMORY MATCH — Already has 3D flip, enhanced ========== */
const MemoryMatch = {
  cards: [],
  flipped: [],
  matched: [],
  moves: 0,
  locked: false,
  startTime: 0,

  start() {
    Audio.gameStart();
    const pairs = Games.shuffle([...DATA.memoryPairs]).slice(0, 8);
    const cards = [];
    pairs.forEach((p, i) => {
      cards.push({ id: i * 2, pairId: i, text: p.icon, type: 'icon' });
      cards.push({ id: i * 2 + 1, pairId: i, text: p.icon, type: 'icon' });
    });
    this.cards = Games.shuffle(cards);
    this.flipped = [];
    this.matched = [];
    this.moves = 0;
    this.locked = false;
    this.startTime = Date.now();
    this.renderGame();
  },

  renderGame() {
    const app = document.getElementById('app');
    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
    app.innerHTML = `
      <div class="page">
        <div class="activity-header-row">
          <button class="section-quit-btn" onclick="if(confirm('Quit game?')){clearInterval(MemoryMatch._timerUpdate);Games.renderMenu();App.renderBottomNav('games')}">✕ Quit</button>
          <button class="section-pause-btn" onclick="App.pauseActivity()">⏸ Pause</button>
        </div>
        <div class="section-header">
          <div class="section-icon">🃏</div>
          <h2>Memory Match</h2>
        </div>

        <div class="memory-stats">
          <div class="stat">
            <div class="stat-val">${this.matched.length / 2}</div>
            <div class="stat-label">Pairs</div>
          </div>
          <div class="stat">
            <div class="stat-val">${this.moves}</div>
            <div class="stat-label">Moves</div>
          </div>
          <div class="stat">
            <div class="stat-val" id="memoryTime">${elapsed}s</div>
            <div class="stat-label">Time</div>
          </div>
        </div>

        <div class="memory-grid">
          ${this.cards.map((card, i) => {
            const isFlipped = this.flipped.includes(i) || this.matched.includes(card.pairId);
            const isMatched = this.matched.includes(card.pairId);
            return `
              <div class="memory-card ${isFlipped ? 'flipped' : ''} ${isMatched ? 'matched' : ''}"
                   onclick="MemoryMatch.flipCard(${i})">
                <div class="memory-card-inner">
                  <div class="memory-card-front">${App._brickSvg}</div>
                  <div class="memory-card-back icon-card">${card.text}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    if (this.matched.length < this.cards.length) {
      this._timerUpdate = setInterval(() => {
        const el = document.getElementById('memoryTime');
        if (el) {
          el.textContent = Math.floor((Date.now() - this.startTime) / 1000) + 's';
        } else {
          clearInterval(this._timerUpdate);
        }
      }, 1000);
    }
  },

  flipCard(idx) {
    if (this.locked) return;
    if (this.flipped.includes(idx)) return;
    if (this.matched.includes(this.cards[idx].pairId)) return;

    Audio.buttonTap();
    this.flipped.push(idx);

    const cardEl = document.querySelectorAll('.memory-card')[idx];
    if (cardEl) cardEl.classList.add('flipped');

    if (this.flipped.length === 2) {
      this.moves++;
      this.locked = true;
      const [a, b] = this.flipped;
      const cardA = this.cards[a];
      const cardB = this.cards[b];

      if (cardA.pairId === cardB.pairId) {
        this.matched.push(cardA.pairId);
        this.flipped = [];
        this.locked = false;

        const allCards = document.querySelectorAll('.memory-card');
        if (allCards[a]) allCards[a].classList.add('matched');
        if (allCards[b]) allCards[b].classList.add('matched');

        Audio.correct();
        App.showToast('Match found! 🎉');

        const moveStat = document.querySelectorAll('.stat .stat-val')[1];
        if (moveStat) moveStat.textContent = this.moves;
        const pairStat = document.querySelectorAll('.stat .stat-val')[0];
        if (pairStat) pairStat.textContent = this.matched.length / 2;

        if (this.matched.length === this.cards.length / 2) {
          clearInterval(this._timerUpdate);
          setTimeout(() => this.finish(), 500);
        }
      } else {
        setTimeout(() => {
          const allCards = document.querySelectorAll('.memory-card');
          if (allCards[a]) allCards[a].classList.remove('flipped');
          if (allCards[b]) allCards[b].classList.remove('flipped');
          this.flipped = [];
          this.locked = false;

          const moveStat = document.querySelectorAll('.stat .stat-val')[1];
          if (moveStat) moveStat.textContent = this.moves;
        }, 800);
      }
    }
  },

  finish() {
    clearInterval(this._timerUpdate);
    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
    const pairs = this.cards.length / 2;
    const score = Math.max(1, pairs * 3 - this.moves);
    const bricksEarned = Math.max(10, Math.floor(score / 2) * 10);
    App.addBricks(bricksEarned, 'castle');
    const isNew = Games.saveBestScore('memoryMatch', score);
    App.showConfetti();

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="Games.renderMenu()">← Games</button>
        <div class="result-overlay" style="position:relative; background:none;">
          <div class="result-card">
            <div class="result-icon">🏆</div>
            <h3>${isNew ? 'New Best Score!' : 'Well Done!'}</h3>
            <p>Matched all ${pairs} pairs in ${this.moves} moves (${elapsed}s)</p>
            <div class="result-stats">
              <div class="r-stat">
                <div class="r-stat-val">${score}</div>
                <div class="r-stat-label">Score</div>
              </div>
              <div class="r-stat">
                <div class="r-stat-val">+${bricksEarned}</div>
                <div class="r-stat-label">Bricks</div>
              </div>
            </div>
            <button class="primary-btn" onclick="MemoryMatch.start()">Play Again</button>
            <button class="secondary-btn" onclick="Games.renderMenu()">Back to Games</button>
          </div>
        </div>
      </div>
    `;
  },
};
