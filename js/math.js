/* Math Challenge Module — M2 Enhanced + Gameplay Iteration 1 */

const MathChallenge = {
  current: null,
  sessionCorrect: 0,
  sessionTotal: 0,
  sessionWrongStreak: 0,
  comboCount: 0,
  comboBricks: 0,
  answered: false,
  SESSION_LENGTH: 10,
  startTime: 0,
  usedWordProblems: [],

  render() {
    App.markPlayed();
    this.sessionCorrect = 0;
    this.sessionTotal = 0;
    this.sessionWrongStreak = 0;
    this.comboCount = 0;
    this.comboBricks = 0;
    this.usedWordProblems = [];
    this.startTime = Date.now();
    this.nextQuestion();
  },

  getDifficulty() {
    return App.state.mathDifficulty;
  },

  // Adaptive: promote after 3 correct in a row, demote after 2 wrong in a row
  updateDifficulty(correct) {
    if (correct) {
      this.sessionWrongStreak = 0;
      if (this.sessionCorrect > 0 && this.sessionCorrect % 3 === 0) {
        if (App.state.mathDifficulty === 'easy') App.state.mathDifficulty = 'medium';
        else if (App.state.mathDifficulty === 'medium') App.state.mathDifficulty = 'hard';
      }
    } else {
      this.sessionWrongStreak++;
      if (this.sessionWrongStreak >= 2) {
        if (App.state.mathDifficulty === 'hard') App.state.mathDifficulty = 'medium';
        else if (App.state.mathDifficulty === 'medium') App.state.mathDifficulty = 'easy';
        this.sessionWrongStreak = 0;
      }
    }
    App.saveState();
  },

  generateArithmeticQuestion(difficulty) {
    const grade = App.getGrade();
    if (grade === 5) return this._generateGrade5Arithmetic(difficulty);
    return this._generateGrade2Arithmetic(difficulty);
  },

  _generateGrade2Arithmetic(difficulty) {
    let a, b, op, answer, qText;

    if (difficulty === 'easy') {
      op = Math.random() > 0.5 ? '+' : '-';
      a = Math.floor(Math.random() * 15) + 1;
      b = Math.floor(Math.random() * 9) + 1;
      if (op === '-' && b > a) [a, b] = [b, a];
      answer = op === '+' ? a + b : a - b;
      qText = `What is ${a} ${op} ${b}?`;
    } else if (difficulty === 'medium') {
      const r = Math.random();
      if (r < 0.35) {
        a = Math.floor(Math.random() * 50) + 10;
        b = Math.floor(Math.random() * 40) + 10;
        answer = a + b;
        qText = `What is ${a} + ${b}?`;
        op = '+';
      } else if (r < 0.65) {
        a = Math.floor(Math.random() * 60) + 20;
        b = Math.floor(Math.random() * 30) + 5;
        if (b > a) [a, b] = [b, a];
        answer = a - b;
        qText = `What is ${a} - ${b}?`;
        op = '-';
      } else {
        a = Math.floor(Math.random() * 5) + 1;
        b = Math.floor(Math.random() * 10) + 1;
        answer = a * b;
        qText = `What is ${a} × ${b}?`;
        op = '×';
      }
    } else {
      const r = Math.random();
      if (r < 0.25) {
        a = Math.floor(Math.random() * 80) + 20;
        b = Math.floor(Math.random() * 60) + 20;
        answer = a + b;
        qText = `What is ${a} + ${b}?`;
        op = '+';
      } else if (r < 0.5) {
        a = Math.floor(Math.random() * 80) + 30;
        b = Math.floor(Math.random() * 40) + 10;
        if (b > a) [a, b] = [b, a];
        answer = a - b;
        qText = `What is ${a} - ${b}?`;
        op = '-';
      } else {
        a = Math.floor(Math.random() * 5) + 2;
        b = Math.floor(Math.random() * 10) + 2;
        answer = a * b;
        qText = `What is ${a} × ${b}?`;
        op = '×';
      }
    }

    const choices = this.generateChoices(answer);
    return { q: qText, a: answer, choices, type: 'arithmetic', opA: a, opB: b, op: op || '+' };
  },

  _generateGrade5Arithmetic(difficulty) {
    let a, b, op, answer, qText;

    if (difficulty === 'easy') {
      const r = Math.random();
      if (r < 0.3) {
        a = Math.floor(Math.random() * 200) + 50;
        b = Math.floor(Math.random() * 150) + 20;
        answer = a + b; op = '+';
        qText = `What is ${a} + ${b}?`;
      } else if (r < 0.6) {
        a = Math.floor(Math.random() * 300) + 100;
        b = Math.floor(Math.random() * 150) + 10;
        if (b > a) [a, b] = [b, a];
        answer = a - b; op = '-';
        qText = `What is ${a} - ${b}?`;
      } else {
        a = Math.floor(Math.random() * 12) + 2;
        b = Math.floor(Math.random() * 12) + 2;
        answer = a * b; op = '×';
        qText = `What is ${a} × ${b}?`;
      }
    } else if (difficulty === 'medium') {
      const r = Math.random();
      if (r < 0.25) {
        a = Math.floor(Math.random() * 500) + 100;
        b = Math.floor(Math.random() * 400) + 100;
        answer = a + b; op = '+';
        qText = `What is ${a} + ${b}?`;
      } else if (r < 0.5) {
        a = Math.floor(Math.random() * 12) + 2;
        b = Math.floor(Math.random() * 12) + 2;
        answer = a * b; op = '×';
        qText = `What is ${a} × ${b}?`;
      } else if (r < 0.75) {
        // Division (clean)
        b = Math.floor(Math.random() * 12) + 2;
        answer = Math.floor(Math.random() * 12) + 2;
        a = b * answer; op = '÷';
        qText = `What is ${a} ÷ ${b}?`;
      } else {
        // Decimals
        a = +(Math.random() * 10 + 1).toFixed(1);
        b = +(Math.random() * 5 + 0.5).toFixed(1);
        answer = +(a + b).toFixed(1); op = '+';
        qText = `What is ${a} + ${b}?`;
      }
    } else {
      const r = Math.random();
      if (r < 0.3) {
        a = Math.floor(Math.random() * 500) + 200;
        b = Math.floor(Math.random() * 300) + 100;
        answer = a + b; op = '+';
        qText = `What is ${a} + ${b}?`;
      } else if (r < 0.5) {
        // Multi-step style
        a = Math.floor(Math.random() * 12) + 2;
        b = Math.floor(Math.random() * 12) + 2;
        answer = a * b; op = '×';
        qText = `What is ${a} × ${b}?`;
      } else if (r < 0.7) {
        b = Math.floor(Math.random() * 12) + 2;
        answer = Math.floor(Math.random() * 12) + 2;
        a = b * answer; op = '÷';
        qText = `What is ${a} ÷ ${b}?`;
      } else {
        // Decimal subtraction
        a = +(Math.random() * 20 + 5).toFixed(2);
        b = +(Math.random() * 5 + 0.5).toFixed(2);
        if (b > a) [a, b] = [b, a];
        answer = +(a - b).toFixed(2); op = '-';
        qText = `What is ${a} - ${b}?`;
      }
    }

    const choices = this.generateChoices(answer);
    return { q: qText, a: answer, choices, type: 'arithmetic', opA: a, opB: b, op: op || '+' };
  },

  generateChoices(correct) {
    const choices = new Set([correct]);
    const isDecimal = !Number.isInteger(correct);
    const decimals = isDecimal ? (String(correct).split('.')[1] || '').length : 0;
    while (choices.size < 4) {
      let offset;
      if (isDecimal) {
        offset = +((Math.random() * 2 + 0.1).toFixed(decimals));
      } else {
        offset = Math.floor(Math.random() * 5) + 1;
      }
      let wrong = correct + (Math.random() > 0.5 ? offset : -offset);
      if (isDecimal) wrong = +wrong.toFixed(decimals);
      if (wrong >= 0 && wrong !== correct) choices.add(wrong);
    }
    return this.shuffle([...choices]);
  },

  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },

  nextQuestion() {
    if (this.sessionTotal >= this.SESSION_LENGTH) {
      this.showResult();
      return;
    }

    this.answered = false;
    const difficulty = this.getDifficulty();

    // 40% word problems, 60% arithmetic
    if (Math.random() < 0.4) {
      const grade = App.getGrade();
      const problemBank = grade === 5 ? DATA.grade5MathWordProblems : DATA.mathWordProblems;
      const pool = problemBank[difficulty] || problemBank.easy;
      const available = pool.filter((_, i) => !this.usedWordProblems.includes(difficulty + '_' + i));
      if (available.length > 0) {
        const pick = Math.floor(Math.random() * available.length);
        const origIdx = pool.indexOf(available[pick]);
        this.usedWordProblems.push(difficulty + '_' + origIdx);
        this.current = { ...available[pick], type: 'word', difficulty };
      } else {
        this.current = { ...this.generateArithmeticQuestion(difficulty), difficulty };
      }
    } else {
      this.current = { ...this.generateArithmeticQuestion(difficulty), difficulty };
    }

    this.renderQuestion();
  },

  speakQuestion() {
    if ('speechSynthesis' in window && App.isSoundEnabled()) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(this.current.q);
      utterance.rate = 0.85;
      utterance.pitch = 1.1;
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  },

  // Generate visual counting aids for easy difficulty
  renderCountingAids() {
    const q = this.current;
    if (q.difficulty !== 'easy' || q.type === 'word') return '';
    if (!q.opA || !q.opB) return '';
    // Only show for small numbers (a,b <= 15)
    if (q.opA > 15 || q.opB > 15) return '';

    const emoji = '🔴';
    const dotsA = Array(q.opA).fill(`<span class="counting-dot" style="animation-delay:${0}s">${emoji}</span>`).join('');
    const dotsB = Array(q.opB).fill(`<span class="counting-dot" style="animation-delay:${0.1}s">${emoji}</span>`).join('');
    const opSymbol = q.op === '+' ? '+' : q.op === '-' ? '−' : '×';

    return `
      <div class="counting-aids">
        <div class="counting-group">${dotsA}</div>
        <div class="counting-op">${opSymbol}</div>
        <div class="counting-group">${dotsB}</div>
      </div>
    `;
  },

  renderQuestion() {
    const q = this.current;
    const questionNum = this.sessionTotal + 1;
    const progressPct = (this.sessionTotal / this.SESSION_LENGTH) * 100;
    const isWordProblem = q.type === 'word';
    const app = document.getElementById('app');

    // Combo display
    const comboHtml = this.comboCount >= 2 ? `
      <div class="combo-display">
        <span class="combo-text ${this.comboCount >= 5 ? 'combo-big' : ''}">
          🔥 COMBO x${this.comboCount}!
        </span>
      </div>
    ` : '';

    app.innerHTML = `
      <div class="page">
        <div class="activity-header-row">
          <button class="section-quit-btn" onclick="if(confirm('Quit math challenge?')) location.hash='home'">✕ Quit</button>
          <button class="section-pause-btn" onclick="App.pauseActivity()">⏸ Pause</button>
        </div>
        <div class="section-header" style="padding-bottom:8px">
          <div class="section-icon">🔢</div>
          <h2>Math Challenge</h2>
        </div>

        <div class="math-progress-container">
          <div class="math-progress-text">Question ${questionNum} of ${this.SESSION_LENGTH}</div>
          <div class="math-progress-bar"><div class="math-progress-fill" id="mathProgressFill"></div></div>
        </div>

        ${comboHtml}

        <div class="stats-bar">
          <div class="stat">
            <div class="stat-val">${this.sessionCorrect}</div>
            <div class="stat-label">Correct</div>
          </div>
          <div class="stat">
            <div class="stat-val">${this.sessionTotal}</div>
            <div class="stat-label">Total</div>
          </div>
          <div class="stat">
            <div class="stat-val difficulty-${q.difficulty}">${q.difficulty.toUpperCase()}</div>
            <div class="stat-label">Level</div>
          </div>
        </div>

        <div class="question-card" id="questionCard">
          <div class="q-header">
            <span class="q-difficulty ${q.difficulty}">${q.difficulty.toUpperCase()}</span>
            ${isWordProblem ? `<button class="speak-btn" onclick="MathChallenge.speakQuestion()" title="Read aloud">🔊</button>` : ''}
          </div>
          <div class="q-text">${q.q}</div>
        </div>

        ${this.renderCountingAids()}

        <div class="answers" id="answersGrid">
          ${q.choices.map((c, i) => `
            <button class="answer-btn" onclick="MathChallenge.answer(${i})" data-idx="${i}">${c}</button>
          `).join('')}
        </div>
      </div>
    `;

    // Animate progress bar
    requestAnimationFrame(() => {
      const fill = document.getElementById('mathProgressFill');
      if (fill) fill.style.width = progressPct + '%';
    });
  },

  answer(idx) {
    if (this.answered) return;
    this.answered = true;
    this.sessionTotal++;
    App.state.mathTotal++;

    const chosen = this.current.choices[idx];
    const correct = chosen === this.current.a;
    const btns = document.querySelectorAll('.answer-btn');
    const questionCard = document.getElementById('questionCard');

    btns.forEach((btn, i) => {
      if (this.current.choices[i] === this.current.a) {
        btn.classList.add('correct');
      } else if (i === idx && !correct) {
        btn.classList.add('wrong');
      }
      btn.style.pointerEvents = 'none';
    });

    if (correct) {
      this.sessionCorrect++;
      App.state.mathCorrect++;
      this.comboCount++;
      Audio.correct();

      // Combo bonus: every 3 in a row = bonus bricks
      let bricksEarned = 10;
      if (this.comboCount >= 3 && this.comboCount % 3 === 0) {
        bricksEarned = this.comboCount * 10;
        this.comboBricks += bricksEarned;
        Audio.combo();
        App.showToast(`🔥 COMBO x${this.comboCount}! +${bricksEarned} bricks!`);
      } else {
        App.showToast('Bricks earned! +10');
      }

      App.addBricks(bricksEarned, 'truck');
      if (questionCard) questionCard.classList.add('brick-snap');
    } else {
      this.comboCount = 0;
      Audio.wrong();
      // Shake + show correct working
      if (questionCard) questionCard.classList.add('card-shake');

      // Show the correct working (full equation)
      const q = this.current;
      const working = document.createElement('div');
      working.className = 'correct-working';
      if (q.opA !== undefined && q.op) {
        working.innerHTML = `
          <div>The correct answer is:</div>
          <div class="working-equation">${q.opA} ${q.op} ${q.opB} = ${q.a}</div>
        `;
      } else {
        working.innerHTML = `
          <div>The correct answer is:</div>
          <div class="working-equation">${q.a}</div>
        `;
      }
      const answersGrid = document.getElementById('answersGrid');
      if (answersGrid) answersGrid.after(working);
    }

    this.updateDifficulty(correct);
    App.saveState();

    const delay = correct ? 1000 : 2000;
    setTimeout(() => this.nextQuestion(), delay);
  },

  showResult() {
    const total = this.SESSION_LENGTH;
    const pct = Math.round(this.sessionCorrect / total * 100);
    const elapsed = Math.round((Date.now() - this.startTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    const timeStr = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
    const totalBricks = this.sessionCorrect * 10 + this.comboBricks;

    if (this.sessionCorrect >= 8) App.showConfetti();

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="location.hash='home'">← Home</button>
        <div class="result-overlay" style="position:relative; background:none;">
          <div class="result-card" style="position:relative; overflow:hidden;">
            <div class="result-brick-rain" id="brickRain"></div>
            <div class="result-icon">${this.sessionCorrect >= 8 ? '🏆' : this.sessionCorrect >= 5 ? '⭐' : '💪'}</div>
            <h3>${this.sessionCorrect >= 8 ? 'Amazing!' : this.sessionCorrect >= 5 ? 'Good Job!' : 'Keep Trying!'}</h3>
            <p>You scored ${this.sessionCorrect} out of ${total} (${pct}%)</p>
            <div class="result-stats">
              <div class="r-stat">
                <div class="r-stat-val">${this.sessionCorrect}</div>
                <div class="r-stat-label">Correct</div>
              </div>
              <div class="r-stat">
                <div class="r-stat-val">+${totalBricks}</div>
                <div class="r-stat-label">Bricks</div>
              </div>
              <div class="r-stat">
                <div class="r-stat-val">${timeStr}</div>
                <div class="r-stat-label">Time</div>
              </div>
            </div>
            ${this.comboBricks > 0 ? `<p style="font-size:13px;color:#ff6b35;font-weight:800;margin-top:4px">🔥 Combo bonus: +${this.comboBricks} extra bricks!</p>` : ''}
            <p style="font-size:13px;color:#888;margin-top:8px">Difficulty: ${App.state.mathDifficulty.toUpperCase()}</p>
            <button class="primary-btn" onclick="MathChallenge.render()">Play Again</button>
            <button class="secondary-btn" onclick="location.hash='home'">Home</button>
          </div>
        </div>
      </div>
    `;

    // Animated bricks raining down on result card
    this.animateResultBricks();
  },

  animateResultBricks() {
    const container = document.getElementById('brickRain');
    if (!container) return;
    const brickEmojis = ['🟥', '🟦', '🟨', '🟩', '🟧'];
    for (let i = 0; i < 12; i++) {
      const brick = document.createElement('div');
      brick.className = 'rain-brick';
      brick.textContent = brickEmojis[Math.floor(Math.random() * brickEmojis.length)];
      brick.style.left = (Math.random() * 90 + 5) + '%';
      brick.style.animationDelay = (Math.random() * 1.5) + 's';
      brick.style.animationDuration = (1.5 + Math.random() * 1) + 's';
      container.appendChild(brick);
    }
  },

  // --- PAUSE/RESUME ---
  getPauseState() {
    if (this.sessionTotal >= this.SESSION_LENGTH) return null; // already done
    return {
      sessionCorrect: this.sessionCorrect,
      sessionTotal: this.sessionTotal,
      comboCount: this.comboCount,
      comboBricks: this.comboBricks,
      startTime: this.startTime,
      sessionWrongStreak: this.sessionWrongStreak,
    };
  },

  restorePauseState(s) {
    if (!s) return;
    this.sessionCorrect = s.sessionCorrect || 0;
    this.sessionTotal = s.sessionTotal || 0;
    this.comboCount = s.comboCount || 0;
    this.comboBricks = s.comboBricks || 0;
    this.startTime = s.startTime || Date.now();
    this.sessionWrongStreak = s.sessionWrongStreak || 0;
    this.answered = false;
    // Re-render from current position
    this.nextQuestion();
  },
};
