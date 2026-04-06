/* Daily Quiz Module — Enhanced with Lifelines, Countdown, Visual Timer */

const Quiz = {
  questions: [],
  currentIdx: 0,
  correct: 0,
  timeLeft: 0,
  timerInterval: null,
  answered: false,
  startTime: 0,
  QUESTION_TIME: 15,
  TOTAL_QUESTIONS: 10,
  fiftyFiftyUsed: false,

  render() {
    App.markPlayed();
    this.startQuiz();
  },

  generateMathQuestion() {
    const grade = App.getGrade();
    if (grade === 5) return this._generateG5MathQuestion();
    return this._generateG2MathQuestion();
  },

  _generateG2MathQuestion() {
    const ops = ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a, b, answer, qText;

    if (op === '+') {
      a = Math.floor(Math.random() * 60) + 5;
      b = Math.floor(Math.random() * 40) + 5;
      answer = a + b;
      qText = `What is ${a} + ${b}?`;
    } else if (op === '-') {
      a = Math.floor(Math.random() * 70) + 20;
      b = Math.floor(Math.random() * 30) + 5;
      if (b > a) [a, b] = [b, a];
      answer = a - b;
      qText = `What is ${a} - ${b}?`;
    } else {
      a = Math.floor(Math.random() * 5) + 1;
      b = Math.floor(Math.random() * 10) + 1;
      answer = a * b;
      qText = `What is ${a} × ${b}?`;
    }

    const choices = new Set([answer]);
    while (choices.size < 4) {
      const offset = Math.floor(Math.random() * 5) + 1;
      const wrong = answer + (Math.random() > 0.5 ? offset : -offset);
      if (wrong >= 0 && wrong !== answer) choices.add(wrong);
    }

    return { type: 'math', q: qText, a: answer, choices: this.shuffle([...choices]) };
  },

  _generateG5MathQuestion() {
    const r = Math.random();
    let a, b, answer, qText;

    if (r < 0.3) {
      a = Math.floor(Math.random() * 12) + 2;
      b = Math.floor(Math.random() * 12) + 2;
      answer = a * b;
      qText = `What is ${a} × ${b}?`;
    } else if (r < 0.5) {
      b = Math.floor(Math.random() * 12) + 2;
      answer = Math.floor(Math.random() * 12) + 2;
      a = b * answer;
      qText = `What is ${a} ÷ ${b}?`;
    } else if (r < 0.7) {
      a = Math.floor(Math.random() * 500) + 100;
      b = Math.floor(Math.random() * 300) + 50;
      answer = a + b;
      qText = `What is ${a} + ${b}?`;
    } else {
      a = +(Math.random() * 10 + 2).toFixed(1);
      b = +(Math.random() * 5 + 0.5).toFixed(1);
      answer = +(a + b).toFixed(1);
      qText = `What is ${a} + ${b}?`;
    }

    const choices = new Set([answer]);
    const isDecimal = !Number.isInteger(answer);
    const decimals = isDecimal ? (String(answer).split('.')[1] || '').length : 0;
    while (choices.size < 4) {
      let offset = isDecimal ? +((Math.random() * 2 + 0.1).toFixed(decimals)) : Math.floor(Math.random() * 5) + 1;
      let wrong = answer + (Math.random() > 0.5 ? offset : -offset);
      if (isDecimal) wrong = +wrong.toFixed(decimals);
      if (wrong >= 0 && wrong !== answer) choices.add(wrong);
    }

    return { type: 'math', q: qText, a: answer, choices: this.shuffle([...choices]) };
  },

  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },

  startQuiz() {
    const grade = App.getGrade();
    const questionSource = grade === 5 ? DATA.grade5QuizQuestions : DATA.quizQuestions;
    const staticPool = this.shuffle([...questionSource]);
    const staticPick = staticPool.slice(0, 5);
    const dynamic = [];
    for (let i = 0; i < 5; i++) {
      dynamic.push(this.generateMathQuestion());
    }
    this.questions = this.shuffle([...staticPick, ...dynamic]).slice(0, this.TOTAL_QUESTIONS);
    this.currentIdx = 0;
    this.correct = 0;
    this.fiftyFiftyUsed = false;
    this.startTime = Date.now();
    this.showCountdown();
  },

  // "Get Ready!" countdown before quiz starts
  showCountdown(onDone) {
    let count = 3;
    const overlay = document.createElement('div');
    overlay.className = 'countdown-overlay';
    overlay.innerHTML = `
      <div style="text-align:center;">
        <div class="countdown-number" id="countdownNum">${count}</div>
        <div class="countdown-label">Get Ready!</div>
      </div>
    `;
    document.body.appendChild(overlay);

    Audio.countdown();
    const interval = setInterval(() => {
      count--;
      const numEl = document.getElementById('countdownNum');
      if (count > 0) {
        Audio.countdown();
        if (numEl) {
          numEl.textContent = count;
          numEl.style.animation = 'none';
          numEl.offsetHeight; // trigger reflow
          numEl.style.animation = 'countdownPop 0.8s ease-out';
        }
      } else {
        clearInterval(interval);
        if (numEl) {
          numEl.textContent = 'GO!';
          numEl.style.color = '#ffd700';
          numEl.style.animation = 'none';
          numEl.offsetHeight;
          numEl.style.animation = 'countdownPop 0.8s ease-out';
        }
        Audio.gameStart();
        setTimeout(() => {
          overlay.remove();
          if (onDone) {
            onDone();
          } else {
            this.renderQuestion();
          }
        }, 500);
      }
    }, 800);
  },

  // Show brief countdown between questions
  showBetweenCountdown() {
    this.showCountdown(() => this.renderQuestion());
  },

  renderQuestion() {
    this.answered = false;
    const q = this.questions[this.currentIdx];
    const progressPct = (this.currentIdx / this.TOTAL_QUESTIONS) * 100;
    const app = document.getElementById('app');

    app.innerHTML = `
      <div class="page">
        <div class="activity-header-row">
          <button class="section-quit-btn" onclick="if(confirm('Quit quiz?')){clearInterval(Quiz.timerInterval);location.hash='home'}">✕ Quit</button>
          <button class="section-pause-btn" onclick="App.pauseActivity()">⏸ Pause</button>
        </div>
        <div class="section-header" style="padding-bottom:8px">
          <div class="section-icon">⚡</div>
          <h2>Daily Quiz</h2>
        </div>

        <div class="math-progress-container">
          <div class="math-progress-text">Question ${this.currentIdx + 1} of ${this.TOTAL_QUESTIONS}</div>
          <div class="math-progress-bar"><div class="math-progress-fill" id="quizProgressFill"></div></div>
        </div>

        <div class="timer-ring-container" id="timerContainer">
          <svg class="timer-ring" viewBox="0 0 60 60">
            <circle class="timer-ring-bg" cx="30" cy="30" r="26" />
            <circle class="timer-ring-fg" id="timerRing" cx="30" cy="30" r="26"
              stroke-dasharray="163.36" stroke-dashoffset="0" />
          </svg>
          <div class="timer-ring-text" id="timerDisplay">${this.QUESTION_TIME}</div>
        </div>

        <div class="stats-bar">
          <div class="stat">
            <div class="stat-val">${this.correct}</div>
            <div class="stat-label">Score</div>
          </div>
          <div class="stat">
            <div class="stat-val quiz-type-${q.type}">${q.type.toUpperCase()}</div>
            <div class="stat-label">Type</div>
          </div>
        </div>

        <div class="lifeline-bar">
          <button class="lifeline-btn ${this.fiftyFiftyUsed ? 'used' : ''}" onclick="Quiz.useFiftyFifty()">
            5️⃣0️⃣ / 5️⃣0️⃣ ${this.fiftyFiftyUsed ? '(Used)' : ''}
          </button>
        </div>

        <div class="question-card" id="questionCard">
          <div class="q-text">${q.q}</div>
        </div>

        <div class="answers" id="answersGrid">
          ${q.choices.map((c, i) => `
            <button class="answer-btn" onclick="Quiz.answer(${i})" data-idx="${i}">${c}</button>
          `).join('')}
        </div>
      </div>
    `;

    requestAnimationFrame(() => {
      const fill = document.getElementById('quizProgressFill');
      if (fill) fill.style.width = progressPct + '%';
    });

    this.startTimer();
  },

  // 50/50 lifeline: remove 2 wrong answers
  useFiftyFifty() {
    if (this.fiftyFiftyUsed || this.answered) return;
    this.fiftyFiftyUsed = true;

    const q = this.questions[this.currentIdx];
    const btns = document.querySelectorAll('.answer-btn');
    const wrongIndices = [];
    q.choices.forEach((c, i) => {
      if (c !== q.a) wrongIndices.push(i);
    });

    // Shuffle and remove 2
    for (let i = wrongIndices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
    }
    const toRemove = wrongIndices.slice(0, 2);
    toRemove.forEach(idx => {
      if (btns[idx]) btns[idx].classList.add('eliminated');
    });

    // Update lifeline button
    const lifelineBtn = document.querySelector('.lifeline-btn');
    if (lifelineBtn) lifelineBtn.classList.add('used');

    App.showToast('50/50: Two wrong answers removed!');
  },

  startTimer() {
    this.timeLeft = this.QUESTION_TIME;
    clearInterval(this.timerInterval);
    const circumference = 2 * Math.PI * 26;

    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      const display = document.getElementById('timerDisplay');
      const ring = document.getElementById('timerRing');
      const container = document.getElementById('timerContainer');

      if (display) {
        display.textContent = this.timeLeft;
        if (this.timeLeft <= 5) {
          display.classList.add('timer-danger');
          Audio.countdown();
        }
      }
      if (ring) {
        const offset = circumference * (1 - this.timeLeft / this.QUESTION_TIME);
        ring.style.strokeDashoffset = offset;
        if (this.timeLeft <= 5) ring.style.stroke = '#e3000b';
      }
      // Pulsing red glow when < 5 seconds
      if (container && this.timeLeft <= 5) {
        container.classList.add('timer-critical');
      }

      if (this.timeLeft <= 0) {
        clearInterval(this.timerInterval);
        if (!this.answered) this.answer(-1);
      }
    }, 1000);
  },

  answer(idx) {
    if (this.answered) return;
    this.answered = true;
    clearInterval(this.timerInterval);

    const q = this.questions[this.currentIdx];
    const chosen = idx >= 0 ? q.choices[idx] : null;
    const isCorrect = chosen === q.a;
    const btns = document.querySelectorAll('.answer-btn');
    const questionCard = document.getElementById('questionCard');

    btns.forEach((btn, i) => {
      if (q.choices[i] === q.a) btn.classList.add('correct');
      else if (i === idx && !isCorrect) btn.classList.add('wrong');
      btn.style.pointerEvents = 'none';
    });

    if (isCorrect) {
      this.correct++;
      Audio.correct();
      App.addBricks(10, 'spaceship');
      if (questionCard) questionCard.classList.add('brick-snap');
    } else {
      Audio.wrong();
      if (questionCard) questionCard.classList.add('card-shake');
      // Show correct answer with green highlight (already done above)
      // Also show text hint
      const hint = document.createElement('div');
      hint.className = 'correct-hint';
      hint.textContent = idx === -1 ? `Time's up! The answer is ${q.a}` : `The answer is ${q.a}`;
      const answersGrid = document.getElementById('answersGrid');
      if (answersGrid) answersGrid.after(hint);
    }

    this.currentIdx++;
    const delay = isCorrect ? 1000 : 1800;
    setTimeout(() => {
      if (this.currentIdx < this.questions.length) {
        this.renderQuestion();
      } else {
        this.showResult();
      }
    }, delay);
  },

  showResult() {
    clearInterval(this.timerInterval);
    const total = this.TOTAL_QUESTIONS;
    const pct = Math.round(this.correct / total * 100);
    const elapsed = Math.round((Date.now() - this.startTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    const timeStr = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;

    App.state.quizHistory.push({
      date: new Date().toISOString(),
      score: this.correct,
      total: total,
      time: elapsed,
    });
    App.saveState();

    if (this.correct >= 8) App.showConfetti();

    const streak = App.state.streak;

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="location.hash='home'">← Home</button>
        <div class="result-overlay" style="position:relative; background:none;">
          <div class="result-card">
            <div class="result-icon">${this.correct >= 8 ? '🏆' : this.correct >= 5 ? '⭐' : '💪'}</div>
            <h3>${this.correct >= 8 ? 'Amazing!' : this.correct >= 5 ? 'Good Job!' : 'Keep Trying!'}</h3>
            <p>You scored ${this.correct} out of ${total} (${pct}%)</p>
            <div class="result-stats">
              <div class="r-stat">
                <div class="r-stat-val">${this.correct}</div>
                <div class="r-stat-label">Correct</div>
              </div>
              <div class="r-stat">
                <div class="r-stat-val">+${this.correct * 10}</div>
                <div class="r-stat-label">Bricks</div>
              </div>
              <div class="r-stat">
                <div class="r-stat-val">${timeStr}</div>
                <div class="r-stat-label">Time</div>
              </div>
              <div class="r-stat">
                <div class="r-stat-val">${streak}🔥</div>
                <div class="r-stat-label">Streak</div>
              </div>
            </div>
            <button class="primary-btn" onclick="Quiz.render()">Play Again</button>
            <button class="secondary-btn" onclick="location.hash='home'">Home</button>
          </div>
        </div>
      </div>
    `;
  },
};
