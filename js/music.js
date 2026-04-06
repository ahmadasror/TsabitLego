/* Lets Bobble — Procedural Background Music Engine */

const Music = {
  ctx: null,
  masterGain: null,
  currentTheme: null,
  _schedulerTimer: null,
  _scheduledUntil: 0,
  _loopNodes: [],     // active oscillator/source nodes
  _fadeGain: null,
  VOLUME: 0.17,
  FADE_MS: 500,
  SCHEDULE_AHEAD: 0.3, // seconds to schedule ahead
  SCHEDULE_INTERVAL: 100, // ms between scheduler ticks
  _barDuration: 0,
  _loopStart: 0,
  _themeFunc: null,

  // --- INIT ---
  _getContext() {
    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = Audio.ctx || new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();

    if (!this.masterGain) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.VOLUME;
      this.masterGain.connect(this.ctx.destination);
    }
    if (!this._fadeGain) {
      this._fadeGain = this.ctx.createGain();
      this._fadeGain.gain.value = 0;
      this._fadeGain.connect(this.masterGain);
    }
    return this.ctx;
  },

  // --- MAIN API ---
  switchTo(section) {
    if (!App.isSoundEnabled()) {
      this.stop();
      return;
    }
    // Map section to theme
    const themeMap = {
      home: 'home',
      math: 'math',
      reading: 'reading',
      quiz: 'quiz',
      games: 'games',
      parent: null, // silent
    };
    const theme = themeMap[section] !== undefined ? themeMap[section] : null;
    if (theme === this.currentTheme) return;

    this.stop(() => {
      if (theme) this._startTheme(theme);
    });
  },

  stop(cb) {
    if (!this.ctx || !this._fadeGain) {
      if (cb) cb();
      return;
    }
    const fg = this._fadeGain;
    const now = this.ctx.currentTime;
    fg.gain.cancelScheduledValues(now);
    fg.gain.setValueAtTime(fg.gain.value, now);
    fg.gain.linearRampToValueAtTime(0, now + this.FADE_MS / 1000);

    clearInterval(this._schedulerTimer);
    this._schedulerTimer = null;

    setTimeout(() => {
      this._cleanup();
      this.currentTheme = null;
      if (cb) cb();
    }, this.FADE_MS + 50);
  },

  _cleanup() {
    this._loopNodes.forEach(n => {
      try { n.stop(); } catch(e) {}
      try { n.disconnect(); } catch(e) {}
    });
    this._loopNodes = [];
  },

  _startTheme(theme) {
    const ctx = this._getContext();
    this._cleanup();
    this.currentTheme = theme;

    const themes = {
      home: () => this._themeHome(ctx),
      math: () => this._themeMath(ctx),
      reading: () => this._themeReading(ctx),
      quiz: () => this._themeQuiz(ctx),
      games: () => this._themeGames(ctx),
    };

    this._themeFunc = themes[theme];
    if (!this._themeFunc) return;

    // Fade in
    const now = ctx.currentTime;
    this._fadeGain.gain.cancelScheduledValues(now);
    this._fadeGain.gain.setValueAtTime(0, now);
    this._fadeGain.gain.linearRampToValueAtTime(1, now + this.FADE_MS / 1000);

    this._loopStart = now;
    this._scheduledUntil = now;

    // Run scheduler
    this._scheduleLoop();
    this._schedulerTimer = setInterval(() => this._scheduleLoop(), this.SCHEDULE_INTERVAL);
  },

  _scheduleLoop() {
    if (!this.ctx || !this._themeFunc) return;
    const now = this.ctx.currentTime;
    // Schedule next chunk if needed
    while (this._scheduledUntil < now + 2) {
      this._themeFunc();
    }
  },

  // --- HELPERS ---
  _osc(ctx, type, freq, startTime, duration, gainVal, dest) {
    const osc = ctx.createOscillator();
    osc.type = type;
    if (typeof freq === 'number') {
      osc.frequency.value = freq;
    } else {
      // freq is a function that sets up frequency automation
      freq(osc.frequency, startTime);
    }
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, startTime);
    g.gain.linearRampToValueAtTime(gainVal, startTime + 0.01);
    g.gain.setValueAtTime(gainVal, startTime + duration * 0.7);
    g.gain.linearRampToValueAtTime(0, startTime + duration);
    osc.connect(g);
    g.connect(dest || this._fadeGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
    this._loopNodes.push(osc);
    return osc;
  },

  _drum(ctx, startTime, type, dest) {
    if (type === 'kick') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, startTime);
      osc.frequency.exponentialRampToValueAtTime(40, startTime + 0.12);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.35, startTime);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
      osc.connect(g);
      g.connect(dest || this._fadeGain);
      osc.start(startTime);
      osc.stop(startTime + 0.2);
      this._loopNodes.push(osc);
    } else if (type === 'snare') {
      const buf = Audio._noiseBuffer(ctx, 0.08);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2000;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.2, startTime);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + 0.08);
      src.connect(hp);
      hp.connect(g);
      g.connect(dest || this._fadeGain);
      src.start(startTime);
      src.stop(startTime + 0.1);
      this._loopNodes.push(src);
    } else if (type === 'hat') {
      const buf = Audio._noiseBuffer(ctx, 0.04);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6000;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.12, startTime);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + 0.04);
      src.connect(hp);
      hp.connect(g);
      g.connect(dest || this._fadeGain);
      src.start(startTime);
      src.stop(startTime + 0.06);
      this._loopNodes.push(src);
    }
  },

  // =============================================
  // THEME: HOME — "Lego Workshop" (C major, ~120 BPM)
  // Cheerful, bouncy, playful
  // =============================================
  _themeHome(ctx) {
    const bpm = 120;
    const beat = 60 / bpm;
    const barLen = beat * 4;
    const bars = 8;
    const loopLen = barLen * bars;
    const t = this._scheduledUntil;

    // Melody (square wave) — cheerful, bouncy C major tune
    const melody = [
      // Bar 1
      { n: 523.25, s: 0, d: 0.5 },    // C5
      { n: 587.33, s: 0.5, d: 0.5 },   // D5
      { n: 659.25, s: 1, d: 0.5 },     // E5
      { n: 523.25, s: 1.5, d: 0.5 },   // C5
      // Bar 2
      { n: 659.25, s: 2, d: 0.5 },     // E5
      { n: 698.46, s: 2.5, d: 0.5 },   // F5
      { n: 783.99, s: 3, d: 1 },       // G5
      // Bar 3
      { n: 783.99, s: 4, d: 0.5 },     // G5
      { n: 698.46, s: 4.5, d: 0.5 },   // F5
      { n: 659.25, s: 5, d: 0.5 },     // E5
      { n: 587.33, s: 5.5, d: 0.5 },   // D5
      // Bar 4
      { n: 523.25, s: 6, d: 1 },       // C5
      { n: 392.00, s: 7, d: 0.5 },     // G4
      { n: 523.25, s: 7.5, d: 0.5 },   // C5
      // Bar 5
      { n: 440.00, s: 8, d: 0.5 },     // A4
      { n: 523.25, s: 8.5, d: 0.5 },   // C5
      { n: 587.33, s: 9, d: 0.5 },     // D5
      { n: 659.25, s: 9.5, d: 0.5 },   // E5
      // Bar 6
      { n: 698.46, s: 10, d: 0.5 },    // F5
      { n: 659.25, s: 10.5, d: 0.5 },  // E5
      { n: 587.33, s: 11, d: 1 },      // D5
      // Bar 7
      { n: 659.25, s: 12, d: 0.5 },    // E5
      { n: 523.25, s: 12.5, d: 0.5 },  // C5
      { n: 587.33, s: 13, d: 0.5 },    // D5
      { n: 493.88, s: 13.5, d: 0.5 },  // B4
      // Bar 8
      { n: 523.25, s: 14, d: 1.5 },    // C5 (held)
      { n: 783.99, s: 15.5, d: 0.5 },  // G5
    ];

    // Bass line (triangle wave)
    const bass = [
      { n: 130.81, s: 0, d: 1 }, { n: 130.81, s: 1.5, d: 0.5 },
      { n: 146.83, s: 2, d: 1 }, { n: 130.81, s: 3.5, d: 0.5 },
      { n: 130.81, s: 4, d: 1 }, { n: 164.81, s: 5, d: 1 },
      { n: 130.81, s: 6, d: 1 }, { n: 146.83, s: 7, d: 0.5 }, { n: 130.81, s: 7.5, d: 0.5 },
      { n: 174.61, s: 8, d: 1 }, { n: 174.61, s: 9.5, d: 0.5 },
      { n: 164.81, s: 10, d: 1 }, { n: 146.83, s: 11, d: 1 },
      { n: 130.81, s: 12, d: 1 }, { n: 146.83, s: 13, d: 0.5 }, { n: 164.81, s: 13.5, d: 0.5 },
      { n: 130.81, s: 14, d: 2 },
    ];

    melody.forEach(({ n, s, d }) => {
      this._osc(ctx, 'square', n, t + s * beat, d * beat * 0.9, 0.08);
    });

    bass.forEach(({ n, s, d }) => {
      this._osc(ctx, 'triangle', n, t + s * beat, d * beat * 0.85, 0.12);
    });

    // Percussion pattern — kick on 1 & 3, snare-ish on 2 & 4, hats on 8ths
    for (let bar = 0; bar < bars; bar++) {
      const bt = t + bar * barLen;
      this._drum(ctx, bt, 'kick');
      this._drum(ctx, bt + beat * 2, 'kick');
      this._drum(ctx, bt + beat, 'snare');
      this._drum(ctx, bt + beat * 3, 'snare');
      for (let i = 0; i < 8; i++) {
        this._drum(ctx, bt + i * beat * 0.5, 'hat');
      }
    }

    this._scheduledUntil = t + loopLen;
  },

  // =============================================
  // THEME: MATH — "Brain Power" (~130 BPM)
  // Focused, upbeat, synth arpeggios
  // =============================================
  _themeMath(ctx) {
    const bpm = 130;
    const beat = 60 / bpm;
    const barLen = beat * 4;
    const bars = 8;
    const loopLen = barLen * bars;
    const t = this._scheduledUntil;

    // Arpeggiated chord progressions (C - Am - F - G pattern, 2 bars each)
    const chords = [
      [261.63, 329.63, 392.00, 523.25],  // C major
      [220.00, 261.63, 329.63, 440.00],  // A minor
      [174.61, 220.00, 261.63, 349.23],  // F major
      [196.00, 246.94, 293.66, 392.00],  // G major
    ];

    // Synth arpeggio — 16th notes cycling through chord tones
    chords.forEach((chord, ci) => {
      const chordStart = ci * barLen * 2;
      for (let i = 0; i < 32; i++) {
        const noteTime = t + chordStart + i * (beat * 0.25);
        const note = chord[i % 4];
        // Alternate octave for variety
        const octaveNote = (i % 8 >= 4) ? note * 2 : note;
        this._osc(ctx, 'sawtooth', octaveNote, noteTime, beat * 0.2, 0.05);
      }
    });

    // Pad / held chords (soft square wave)
    chords.forEach((chord, ci) => {
      const chordStart = ci * barLen * 2;
      chord.slice(0, 3).forEach(note => {
        this._osc(ctx, 'sine', note, t + chordStart, barLen * 1.9, 0.04);
      });
    });

    // Bass line (triangle)
    const bassNotes = [
      { n: 65.41, s: 0 }, { n: 65.41, s: 2 }, { n: 65.41, s: 4 }, { n: 65.41, s: 6 },  // C2
      { n: 55.00, s: 8 }, { n: 55.00, s: 10 }, { n: 55.00, s: 12 }, { n: 55.00, s: 14 }, // A1
      { n: 43.65, s: 16 }, { n: 43.65, s: 18 }, { n: 43.65, s: 20 }, { n: 43.65, s: 22 }, // F1
      { n: 49.00, s: 24 }, { n: 49.00, s: 26 }, { n: 49.00, s: 28 }, { n: 49.00, s: 30 }, // G1
    ];
    bassNotes.forEach(({ n, s }) => {
      this._osc(ctx, 'triangle', n * 2, t + s * beat, beat * 1.8, 0.12);
    });

    // Drums — steady kick, offbeat hats, snare on 2 & 4
    for (let bar = 0; bar < bars; bar++) {
      const bt = t + bar * barLen;
      this._drum(ctx, bt, 'kick');
      this._drum(ctx, bt + beat, 'snare');
      this._drum(ctx, bt + beat * 2, 'kick');
      this._drum(ctx, bt + beat * 3, 'snare');
      // 16th note hats
      for (let i = 0; i < 16; i++) {
        this._drum(ctx, bt + i * beat * 0.25, 'hat');
      }
    }

    this._scheduledUntil = t + loopLen;
  },

  // =============================================
  // THEME: READING — "Story Time" (~90 BPM)
  // Calm, gentle, piano-like, warm
  // =============================================
  _themeReading(ctx) {
    const bpm = 90;
    const beat = 60 / bpm;
    const barLen = beat * 4;
    const bars = 8;
    const loopLen = barLen * bars;
    const t = this._scheduledUntil;

    // Piano-like melody using sine waves with gentle envelope
    const pianoNote = (freq, startTime, dur) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      // Add slight detune for warmth
      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = freq * 1.002;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0, startTime);
      g.gain.linearRampToValueAtTime(0.09, startTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.04, startTime + dur * 0.3);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0, startTime);
      g2.gain.linearRampToValueAtTime(0.04, startTime + 0.02);
      g2.gain.exponentialRampToValueAtTime(0.02, startTime + dur * 0.3);
      g2.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

      osc.connect(g); g.connect(this._fadeGain);
      osc2.connect(g2); g2.connect(this._fadeGain);
      osc.start(startTime); osc.stop(startTime + dur + 0.05);
      osc2.start(startTime); osc2.stop(startTime + dur + 0.05);
      this._loopNodes.push(osc, osc2);
    };

    // Gentle melody in C major / A minor
    const melody = [
      // Bar 1-2: gentle ascending
      { n: 523.25, s: 0, d: 2 },      // C5
      { n: 587.33, s: 2, d: 1 },      // D5
      { n: 659.25, s: 3, d: 1 },      // E5
      { n: 783.99, s: 4, d: 2 },      // G5
      { n: 659.25, s: 6, d: 2 },      // E5
      // Bar 3-4
      { n: 698.46, s: 8, d: 1.5 },    // F5
      { n: 659.25, s: 9.5, d: 1 },    // E5
      { n: 587.33, s: 10.5, d: 1.5 }, // D5
      { n: 523.25, s: 12, d: 4 },     // C5 (held)
      // Bar 5-6
      { n: 440.00, s: 16, d: 2 },     // A4
      { n: 523.25, s: 18, d: 1 },     // C5
      { n: 587.33, s: 19, d: 1 },     // D5
      { n: 659.25, s: 20, d: 3 },     // E5 (held)
      { n: 587.33, s: 23, d: 1 },     // D5
      // Bar 7-8
      { n: 523.25, s: 24, d: 1.5 },   // C5
      { n: 493.88, s: 25.5, d: 1 },   // B4
      { n: 440.00, s: 26.5, d: 1.5 }, // A4
      { n: 523.25, s: 28, d: 4 },     // C5 (resolve)
    ];

    melody.forEach(({ n, s, d }) => {
      pianoNote(n, t + s * beat, d * beat);
    });

    // Soft pad chords (low sine waves)
    const padChords = [
      { notes: [130.81, 164.81, 196.00], s: 0, d: 8 },    // C major
      { notes: [146.83, 174.61, 220.00], s: 8, d: 8 },    // Dm
      { notes: [110.00, 130.81, 164.81], s: 16, d: 8 },   // Am
      { notes: [130.81, 164.81, 196.00], s: 24, d: 8 },   // C major
    ];

    padChords.forEach(({ notes, s, d }) => {
      notes.forEach(freq => {
        this._osc(ctx, 'sine', freq, t + s * beat, d * beat, 0.05);
      });
    });

    // No drums — just occasional gentle low tone for rhythm
    for (let bar = 0; bar < bars; bar++) {
      const bt = t + bar * barLen;
      // Very soft rhythmic pulse
      this._osc(ctx, 'sine', 65.41, bt, beat * 0.5, 0.04);
      this._osc(ctx, 'sine', 65.41, bt + beat * 2, beat * 0.5, 0.03);
    }

    this._scheduledUntil = t + loopLen;
  },

  // =============================================
  // THEME: QUIZ — "Race Against Time" (~140 BPM)
  // Intense, driving, urgent but fun
  // =============================================
  _themeQuiz(ctx) {
    const bpm = 140;
    const beat = 60 / bpm;
    const barLen = beat * 4;
    const bars = 8;
    const loopLen = barLen * bars;
    const t = this._scheduledUntil;

    // Driving bass (square wave, octave jumps)
    const bassPattern = [
      // Em - C - D - B pattern (minor key for tension)
      { n: 82.41, bars: [0, 1] },  // E2
      { n: 65.41, bars: [2, 3] },  // C2
      { n: 73.42, bars: [4, 5] },  // D2
      { n: 61.74, bars: [6, 7] },  // B1
    ];

    bassPattern.forEach(({ n, bars: barNums }) => {
      barNums.forEach(bar => {
        const bt = t + bar * barLen;
        // 8th note pulsing bass
        for (let i = 0; i < 8; i++) {
          const note = (i % 2 === 0) ? n : n * 2;
          this._osc(ctx, 'square', note, bt + i * beat * 0.5, beat * 0.4, 0.08);
        }
      });
    });

    // Lead melody — urgent, minor key riff
    const lead = [
      // Bar 1-2
      { n: 659.25, s: 0, d: 0.5 },    // E5
      { n: 622.25, s: 0.5, d: 0.5 },  // Eb5
      { n: 587.33, s: 1, d: 0.5 },    // D5
      { n: 523.25, s: 1.5, d: 0.5 },  // C5
      { n: 493.88, s: 2, d: 1 },      // B4
      { n: 523.25, s: 3, d: 0.5 },    // C5
      { n: 587.33, s: 3.5, d: 0.5 },  // D5
      { n: 659.25, s: 4, d: 1.5 },    // E5
      { n: 587.33, s: 5.5, d: 0.5 },  // D5
      { n: 523.25, s: 6, d: 1 },      // C5
      { n: 587.33, s: 7, d: 1 },      // D5
      // Bar 3-4
      { n: 523.25, s: 8, d: 0.5 },    // C5
      { n: 587.33, s: 8.5, d: 0.5 },  // D5
      { n: 659.25, s: 9, d: 0.5 },    // E5
      { n: 783.99, s: 9.5, d: 0.5 },  // G5
      { n: 698.46, s: 10, d: 1 },     // F5
      { n: 659.25, s: 11, d: 1 },     // E5
      { n: 587.33, s: 12, d: 0.5 },   // D5
      { n: 523.25, s: 12.5, d: 0.5 }, // C5
      { n: 493.88, s: 13, d: 1 },     // B4
      { n: 659.25, s: 14, d: 2 },     // E5
    ];

    lead.forEach(({ n, s, d }) => {
      this._osc(ctx, 'sawtooth', n, t + s * beat, d * beat * 0.85, 0.06);
    });

    // Intense drums — four-on-the-floor kick, offbeat hats, snare on 2&4
    for (let bar = 0; bar < bars; bar++) {
      const bt = t + bar * barLen;
      // Four-on-the-floor kick
      for (let i = 0; i < 4; i++) {
        this._drum(ctx, bt + i * beat, 'kick');
      }
      // Snare on 2 & 4
      this._drum(ctx, bt + beat, 'snare');
      this._drum(ctx, bt + beat * 3, 'snare');
      // 16th note hats
      for (let i = 0; i < 16; i++) {
        this._drum(ctx, bt + i * beat * 0.25, 'hat');
      }
    }

    this._scheduledUntil = t + loopLen;
  },

  // =============================================
  // THEME: GAMES — "Arcade Mode" (~135 BPM)
  // Chiptune, 8-bit, catchy
  // =============================================
  _themeGames(ctx) {
    const bpm = 135;
    const beat = 60 / bpm;
    const barLen = beat * 4;
    const bars = 8;
    const loopLen = barLen * bars;
    const t = this._scheduledUntil;

    // Catchy 8-bit melody (square wave, C major with chromatic flair)
    const melody = [
      // Bar 1-2: Catchy hook
      { n: 523.25, s: 0, d: 0.25 },    // C5
      { n: 523.25, s: 0.5, d: 0.25 },  // C5
      { n: 783.99, s: 1, d: 0.5 },     // G5
      { n: 659.25, s: 2, d: 0.5 },     // E5
      { n: 698.46, s: 2.5, d: 0.25 },  // F5
      { n: 783.99, s: 3, d: 0.5 },     // G5
      { n: 880.00, s: 3.5, d: 0.5 },   // A5
      { n: 783.99, s: 4, d: 0.5 },     // G5
      { n: 659.25, s: 4.5, d: 0.5 },   // E5
      { n: 523.25, s: 5, d: 0.5 },     // C5
      { n: 587.33, s: 5.5, d: 0.25 },  // D5
      { n: 659.25, s: 6, d: 1 },       // E5
      { n: 587.33, s: 7, d: 0.5 },     // D5
      { n: 523.25, s: 7.5, d: 0.5 },   // C5
      // Bar 3-4: Response
      { n: 440.00, s: 8, d: 0.5 },     // A4
      { n: 523.25, s: 8.5, d: 0.25 },  // C5
      { n: 587.33, s: 9, d: 0.5 },     // D5
      { n: 659.25, s: 9.5, d: 0.5 },   // E5
      { n: 783.99, s: 10, d: 0.25 },   // G5
      { n: 880.00, s: 10.5, d: 0.5 },  // A5
      { n: 1046.50, s: 11, d: 1 },     // C6
      { n: 880.00, s: 12, d: 0.5 },    // A5
      { n: 783.99, s: 12.5, d: 0.5 },  // G5
      { n: 659.25, s: 13, d: 0.5 },    // E5
      { n: 587.33, s: 13.5, d: 0.5 },  // D5
      { n: 523.25, s: 14, d: 1 },      // C5
      { n: 659.25, s: 15, d: 0.5 },    // E5
      { n: 783.99, s: 15.5, d: 0.5 },  // G5
    ];

    melody.forEach(({ n, s, d }) => {
      this._osc(ctx, 'square', n, t + s * beat, d * beat * 0.8, 0.07);
    });

    // Chunky 8-bit bass (square wave, lower octave)
    const bass = [
      // I - V - vi - IV (pop progression)
      { n: 130.81, bars: [0, 1] },  // C
      { n: 196.00, bars: [2, 3] },  // G
      { n: 220.00, bars: [4, 5] },  // Am
      { n: 174.61, bars: [6, 7] },  // F
    ];

    bass.forEach(({ n, bars: barNums }) => {
      barNums.forEach(bar => {
        const bt = t + bar * barLen;
        // Bouncy 8th note bass
        for (let i = 0; i < 8; i++) {
          const accent = (i === 0 || i === 4) ? 0.12 : 0.07;
          this._osc(ctx, 'square', n, bt + i * beat * 0.5, beat * 0.35, accent);
        }
      });
    });

    // Arpeggio accompaniment (pulse wave via square + duty-cycle hack)
    const chords = [
      [261.63, 329.63, 392.00],  // C
      [196.00, 246.94, 293.66],  // G (low)
      [220.00, 261.63, 329.63],  // Am
      [174.61, 220.00, 261.63],  // F
    ];

    chords.forEach((chord, ci) => {
      const chordStart = ci * barLen * 2;
      for (let i = 0; i < 16; i++) {
        const noteIdx = i % 3;
        const noteTime = t + chordStart + i * beat * 0.5;
        this._osc(ctx, 'triangle', chord[noteIdx] * 2, noteTime, beat * 0.35, 0.04);
      }
    });

    // Energetic drums — driving beat
    for (let bar = 0; bar < bars; bar++) {
      const bt = t + bar * barLen;
      // Kick on every beat
      for (let i = 0; i < 4; i++) {
        this._drum(ctx, bt + i * beat, 'kick');
      }
      // Snare on 2 & 4
      this._drum(ctx, bt + beat, 'snare');
      this._drum(ctx, bt + beat * 3, 'snare');
      // Fast hats
      for (let i = 0; i < 16; i++) {
        this._drum(ctx, bt + i * beat * 0.25, 'hat');
      }
    }

    this._scheduledUntil = t + loopLen;
  },

  // --- VISIBILITY CHANGE ---
  _setupVisibility() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.currentTheme && this._fadeGain) {
          this._fadeGain.gain.setValueAtTime(0, this.ctx.currentTime);
          clearInterval(this._schedulerTimer);
          this._schedulerTimer = null;
        }
      } else {
        if (this.currentTheme && this.ctx) {
          // Resume — restart the theme fresh
          const theme = this.currentTheme;
          this._cleanup();
          this.currentTheme = null;
          this.switchTo(this._sectionForTheme(theme));
        }
      }
    });
  },

  _sectionForTheme(theme) {
    return theme; // theme names match section names
  },

  // --- MUTE SYNC ---
  onMuteToggle(enabled) {
    if (!enabled) {
      this.stop();
    } else {
      // Resume music for current section
      const hash = location.hash.slice(1) || 'home';
      this.switchTo(hash);
    }
  },
};

// Init visibility handler
Music._setupVisibility();
