/* Reading & Vocabulary Module — Enhanced with Karaoke TTS, Fun Facts, Difficulty Stars */

const Reading = {
  currentTab: 'stories',
  currentStory: null,
  currentPage: 0,
  quizIdx: 0,
  quizCorrect: 0,
  ttsUtterance: null,
  karaokeWords: [],
  karaokeIndex: -1,

  // Difficulty ratings for stories (1-3 stars)
  storyDifficulty: {
    'monster-race': 1,
    'lego-adventure': 2,
    'hotwheels': 2,
    'lego-city-builder': 2,
    'hotwheels-championship': 3,
  },

  grade5FunFacts: {
    'science-fair': 'Did you know? The largest wind turbine in the world has blades longer than a football field — each blade is over 107 meters!',
    'cultural-exchange': 'Did you know? Indonesia has over 17,000 islands and more than 700 languages spoken across the archipelago!',
    'lego-bridge': 'Did you know? The longest Lego bridge ever built was over 13 meters and could support a real person walking across it!',
    'eco-city': 'Did you know? Copenhagen, Denmark aims to be the world\'s first carbon-neutral capital city by 2025!',
    'math-detective': 'Did you know? The ancient Egyptians used a form of algebra over 3,600 years ago to solve everyday problems!',
  },

  // Fun facts unlocked after completing story quiz
  funFacts: {
    'monster-race': 'Did you know? The biggest monster truck in the world is called Bigfoot and weighs over 15,000 pounds — that\'s heavier than 3 real trucks!',
    'lego-adventure': 'Did you know? If you stacked all the Lego bricks ever made, they would reach the Moon — 10 times over!',
    'hotwheels': 'Did you know? Hot Wheels cars are made at 1:64 scale. That means a real car is 64 times bigger than the toy!',
    'lego-city-builder': 'Did you know? The largest Lego city ever built used over 1 million bricks and took 5 years to complete!',
    'hotwheels-championship': 'Did you know? The fastest Hot Wheels car ever recorded went over 100 miles per hour on a special track!',
  },

  render() {
    App.markPlayed();
    this.currentStory = null;
    this.currentPage = 0;
    this.stopTTS();
    this.renderMain();
  },

  renderMain() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="location.hash='home'">← Home</button>
        <div class="section-header">
          <div class="section-icon">📖</div>
          <h2>Reading</h2>
          <p>Read stories and learn new words!</p>
        </div>

        <div class="tab-bar">
          <button class="tab-btn ${this.currentTab === 'stories' ? 'active' : ''}" onclick="Reading.switchTab('stories')">📚 Stories</button>
          <button class="tab-btn ${this.currentTab === 'vocabulary' ? 'active' : ''}" onclick="Reading.switchTab('vocabulary')">📝 Vocabulary</button>
        </div>

        <div id="readingContent"></div>
      </div>
    `;
    this.renderTab();
  },

  switchTab(tab) {
    this.currentTab = tab;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
    this.renderTab();
  },

  renderTab() {
    const content = document.getElementById('readingContent');
    if (this.currentTab === 'stories') {
      this.renderStoryList(content);
    } else {
      this.renderVocabulary(content);
    }
  },

  grade5StoryDifficulty: {
    'science-fair': 2,
    'cultural-exchange': 2,
    'lego-bridge': 3,
    'eco-city': 3,
    'math-detective': 3,
  },

  getDifficultyStars(storyId) {
    const diffMap = App.getGrade() === 5 ? this.grade5StoryDifficulty : this.storyDifficulty;
    const level = diffMap[storyId] || (this.storyDifficulty[storyId]) || 1;
    return '⭐'.repeat(level) + '<span style="opacity:0.3">' + '⭐'.repeat(3 - level) + '</span>';
  },

  _getStories() {
    return App.getGrade() === 5 ? (DATA.grade5Stories || DATA.stories) : DATA.stories;
  },

  _getVocabulary() {
    return App.getGrade() === 5 ? (DATA.grade5Vocabulary || DATA.vocabulary) : DATA.vocabulary;
  },

  renderStoryList(container) {
    const stories = this._getStories();
    container.innerHTML = `
      <div class="story-list">
        ${stories.map((s, i) => {
          const completed = App.state.readingCompleted.includes(s.id);
          return `
            <div class="story-card" onclick="Reading.openStory(${i})" style="animation: slideUp ${0.4 + i * 0.12}s ease-out">
              <div class="story-emoji">${s.emoji}</div>
              <div class="story-info">
                <h3>${s.title}</h3>
                <p>${completed ? '✅ Completed' : s.pages ? s.pages.length + ' pages' : 'Tap to read'}</p>
                <div class="story-difficulty">${this.getDifficultyStars(s.id)}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  renderVocabulary(container) {
    const vocabulary = this._getVocabulary();
    container.innerHTML = `
      <div class="vocab-section">
        ${vocabulary.map((v, i) => `
          <div class="vocab-card" style="animation: slideUp ${0.3 + i * 0.06}s ease-out">
            <div class="vocab-word">${v.word}</div>
            <div class="vocab-meaning">${v.meaning}</div>
            <div class="vocab-example">"${v.example}"</div>
            <button class="tts-mini-btn" onclick="Reading.speak('${v.word}. ${v.meaning.replace(/'/g, "\\'")}')">🔊</button>
          </div>
        `).join('')}
      </div>
    `;
  },

  openStory(idx) {
    this.currentStory = this._getStories()[idx];
    this.currentPage = 0;
    this.quizIdx = 0;
    this.quizCorrect = 0;
    this.stopTTS();
    this.renderStoryPage();
  },

  renderStoryPage() {
    const s = this.currentStory;
    const pages = s.pages || [s.text];
    const page = pages[this.currentPage];
    const totalPages = pages.length;
    const isLast = this.currentPage >= totalPages - 1;
    const isFirst = this.currentPage === 0;

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="Reading.render()">← Stories</button>
        <div class="section-header">
          <div class="section-icon">${s.emoji}</div>
          <h2>${s.title}</h2>
          <p>Page ${this.currentPage + 1} of ${totalPages}</p>
        </div>

        <div class="story-page-indicator">
          ${pages.map((_, i) => `<div class="page-dot ${i === this.currentPage ? 'active' : i < this.currentPage ? 'done' : ''}"></div>`).join('')}
        </div>

        <div class="story-text" id="storyText">
          ${this.wrapWordsForKaraoke(page)}
        </div>

        <div class="story-controls">
          <button class="tts-btn" onclick="Reading.readAloudKaraoke()">🔊 Read Aloud</button>
        </div>

        <div class="story-nav">
          ${!isFirst ? '<button class="secondary-btn" onclick="Reading.prevPage()">← Back</button>' : '<div></div>'}
          ${isLast
            ? '<button class="primary-btn" onclick="Reading.startQuiz()">Start Quiz →</button>'
            : '<button class="primary-btn" onclick="Reading.nextPage()">Next →</button>'}
        </div>
      </div>
    `;

    this.wireVocabHighlights();
  },

  // Wrap plain text words in spans for karaoke highlighting
  wrapWordsForKaraoke(html) {
    // We wrap text nodes but preserve HTML tags (vocab-highlight spans, etc.)
    // Split by tags, process text parts
    let wordIdx = 0;
    return html.replace(/(<[^>]+>)|([^<]+)/g, (match, tag, text) => {
      if (tag) return tag; // preserve HTML tags
      // Wrap each word in a span
      return text.replace(/(\S+)/g, (word) => {
        return `<span class="tts-word" data-word-idx="${wordIdx++}">${word}</span>`;
      });
    });
  },

  wireVocabHighlights() {
    document.querySelectorAll('.vocab-highlight').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const word = el.getAttribute('data-word');
        const vocabMap = DATA.getVocabMap();
        const entry = vocabMap[word.toLowerCase()];
        this.showVocabPopup(el, entry || { word: word, meaning: 'A word from the story', example: '' });
      });
    });
  },

  showVocabPopup(anchor, entry) {
    const existing = document.querySelector('.vocab-popup');
    if (existing) existing.remove();

    const popup = document.createElement('div');
    popup.className = 'vocab-popup';
    popup.innerHTML = `
      <div class="vocab-popup-word">${entry.word}</div>
      <div class="vocab-popup-meaning">${entry.meaning}</div>
      ${entry.example ? `<div class="vocab-popup-example">"${entry.example}"</div>` : ''}
      <button class="vocab-popup-tts" onclick="Reading.speak('${entry.word.replace(/'/g, "\\'")}. ${entry.meaning.replace(/'/g, "\\'")}')">🔊</button>
    `;
    document.body.appendChild(popup);

    const rect = anchor.getBoundingClientRect();
    popup.style.top = (rect.bottom + window.scrollY + 8) + 'px';
    popup.style.left = Math.max(16, Math.min(rect.left, window.innerWidth - 280)) + 'px';

    const close = (e) => {
      if (!popup.contains(e.target) && e.target !== anchor) {
        popup.remove();
        document.removeEventListener('click', close);
      }
    };
    setTimeout(() => document.addEventListener('click', close), 50);
  },

  nextPage() {
    this.stopTTS();
    this.currentPage++;
    this.renderStoryPage();
  },

  prevPage() {
    this.stopTTS();
    this.currentPage--;
    this.renderStoryPage();
  },

  // --- KARAOKE TTS ---
  readAloudKaraoke() {
    this.stopTTS();
    if (!App.isSoundEnabled()) return;
    const textEl = document.getElementById('storyText');
    if (!textEl || !('speechSynthesis' in window)) return;
    const text = textEl.innerText;

    this.ttsUtterance = new SpeechSynthesisUtterance(text);
    this.ttsUtterance.rate = 0.85;
    this.ttsUtterance.pitch = 1.1;
    this.ttsUtterance.lang = 'en-US';

    const btn = document.querySelector('.tts-btn');
    if (btn) {
      btn.textContent = '⏹ Stop Reading';
      btn.classList.add('tts-active');
      btn.onclick = () => this.stopTTS();
    }

    // Karaoke: highlight words on boundary events
    const wordSpans = document.querySelectorAll('.tts-word');
    let currentWordIdx = 0;

    this.ttsUtterance.onboundary = (event) => {
      if (event.name === 'word') {
        // Clear previous highlights
        wordSpans.forEach(s => s.classList.remove('tts-active-word'));
        // Find the matching word span
        if (currentWordIdx < wordSpans.length) {
          wordSpans[currentWordIdx].classList.add('tts-active-word');
          // Scroll into view if needed
          wordSpans[currentWordIdx].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          currentWordIdx++;
        }
      }
    };

    this.ttsUtterance.onend = () => {
      wordSpans.forEach(s => s.classList.remove('tts-active-word'));
      if (btn) {
        btn.textContent = '🔊 Read Aloud';
        btn.classList.remove('tts-active');
        btn.onclick = () => Reading.readAloudKaraoke();
      }
    };

    speechSynthesis.speak(this.ttsUtterance);
  },

  speak(text) {
    if (!App.isSoundEnabled()) return;
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.85;
    u.pitch = 1.1;
    u.lang = 'en-US';
    speechSynthesis.speak(u);
  },

  stopTTS() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    this.ttsUtterance = null;
    // Clear karaoke highlights
    document.querySelectorAll('.tts-active-word').forEach(s => s.classList.remove('tts-active-word'));
    const btn = document.querySelector('.tts-btn');
    if (btn) {
      btn.textContent = '🔊 Read Aloud';
      btn.classList.remove('tts-active');
      btn.onclick = () => Reading.readAloudKaraoke();
    }
  },

  // --- QUIZ ---
  _shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },

  startQuiz() {
    this.stopTTS();
    this.quizIdx = 0;
    this.quizCorrect = 0;
    // Shuffle question order & choices for each question
    this._shuffledQuestions = this._shuffleArray(this.currentStory.questions).slice(0, 4).map(q => ({
      ...q,
      choices: this._shuffleArray(q.choices),
    }));
    this.renderQuizQuestion();
  },

  renderQuizQuestion() {
    const s = this.currentStory;
    const q = this._shuffledQuestions[this.quizIdx];
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <div class="activity-header-row">
          <button class="section-quit-btn" onclick="if(confirm('Quit quiz?')) Reading.render()">✕ Quit</button>
          <button class="section-pause-btn" onclick="Reading.showStoryReview()">📖 Story</button>
          <button class="section-pause-btn" onclick="App.pauseActivity()">⏸ Pause</button>
        </div>
        <div class="section-header">
          <div class="section-icon">${s.emoji}</div>
          <h2>${s.title}</h2>
          <p>Question ${this.quizIdx + 1} of ${this._shuffledQuestions.length}</p>
        </div>

        <div class="question-card">
          <div class="q-text">${q.q}</div>
        </div>

        <div class="answers">
          ${q.choices.map((c, i) => `
            <button class="answer-btn" onclick="Reading.answerQuiz(${i})">${c}</button>
          `).join('')}
        </div>

      </div>
    `;
  },

  showStoryReview() {
    const s = this.currentStory;
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <div class="activity-header-row">
          <button class="section-quit-btn" onclick="Reading.renderQuizQuestion()">← Back to Question</button>
        </div>
        <div class="section-header">
          <div class="section-icon">${s.emoji}</div>
          <h2>${s.title}</h2>
          <p style="color:var(--text-secondary);font-size:12px;">Review the story, then go back to answer</p>
        </div>
        <div class="story-text glass-card" style="margin:0 16px 16px;padding:20px;font-size:15px;line-height:1.8;max-height:60vh;overflow-y:auto;">
          ${s.text.replace(/\\n/g, '<br><br>')}
        </div>
        <button class="primary-btn" style="margin:0 auto 20px;display:block;" onclick="Reading.renderQuizQuestion()">
          ← Back to Question
        </button>
      </div>
    `;
    App.initIcons();
  },

  answerQuiz(idx) {
    const q = this._shuffledQuestions[this.quizIdx];
    const chosen = q.choices[idx];
    const correct = chosen === q.a;
    const btns = document.querySelectorAll('.answer-btn');

    btns.forEach((btn, i) => {
      if (q.choices[i] === q.a) btn.classList.add('correct');
      else if (i === idx && !correct) btn.classList.add('wrong');
      btn.style.pointerEvents = 'none';
    });

    if (correct) {
      this.quizCorrect++;
      Audio.correct();
      App.addBricks(10, 'racecar');
    } else {
      Audio.wrong();
    }

    this.quizIdx++;
    setTimeout(() => {
      if (this.quizIdx < this._shuffledQuestions.length) {
        this.renderQuizQuestion();
      } else {
        this.showResult();
      }
    }, 1000);
  },

  showResult() {
    const s = this.currentStory;
    const total = s.questions.length;

    if (!App.state.readingCompleted.includes(s.id)) {
      App.state.readingCompleted.push(s.id);
      App.saveState();
    }

    if (this.quizCorrect === total) App.showConfetti();

    // Get fun fact for this story
    const funFactMap = App.getGrade() === 5 ? this.grade5FunFacts : this.funFacts;
    const funFact = funFactMap[s.id] || this.funFacts[s.id] || '';

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <button class="section-back-btn" onclick="Reading.render()">← Stories</button>
        <div class="result-overlay" style="position:relative; background:none;">
          <div class="result-card">
            <div class="result-icon">${this.quizCorrect === total ? '🏆' : '📖'}</div>
            <h3>${this.quizCorrect === total ? 'Perfect!' : 'Good Job!'}</h3>
            <p>You answered ${this.quizCorrect} out of ${total} correctly!</p>
            <div class="result-stats">
              <div class="r-stat">
                <div class="r-stat-val">${this.quizCorrect}</div>
                <div class="r-stat-label">Correct</div>
              </div>
              <div class="r-stat">
                <div class="r-stat-val">+${this.quizCorrect * 10}</div>
                <div class="r-stat-label">Bricks</div>
              </div>
            </div>
            ${funFact ? `
              <div class="fun-fact-card">
                <div class="fact-icon">💡</div>
                <div class="fact-label">Fun Fact Unlocked!</div>
                <div class="fact-text">${funFact}</div>
              </div>
            ` : ''}
            <button class="primary-btn" onclick="Reading.render()">Back to Stories</button>
            <button class="secondary-btn" onclick="location.hash='home'">Home</button>
          </div>
        </div>
      </div>
    `;
  },
};
