/* Lets Bobble — Procedural Audio via Web Audio API */

const Audio = {
  ctx: null,
  _cooldowns: {},
  COOLDOWN_MS: 80,

  getContext() {
    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  },

  // Prevent overlapping/spammy sounds
  _canPlay(name) {
    const now = Date.now();
    if (this._cooldowns[name] && now - this._cooldowns[name] < this.COOLDOWN_MS) return false;
    this._cooldowns[name] = now;
    return true;
  },

  // Check global mute
  _enabled() {
    return App.isSoundEnabled();
  },

  // --- UTILITY: create gain with envelope ---
  _makeGain(ctx, t, attack, hold, decay, volume) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + attack);
    g.gain.setValueAtTime(volume, t + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.001, t + attack + hold + decay);
    return g;
  },

  // --- UTILITY: noise buffer ---
  _noiseBuffer(ctx, duration) {
    const size = ctx.sampleRate * duration;
    const buf = ctx.createBuffer(1, size, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  },

  // ==========================================
  // SOUND: correct — bright ascending ding
  // ==========================================
  correct() {
    if (!this._enabled() || !this._canPlay('correct')) return;
    const ctx = this.getContext();
    const t = ctx.currentTime;

    // Two quick ascending tones
    [523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t + i * 0.08);
      const g = this._makeGain(ctx, t + i * 0.08, 0.01, 0.06, 0.15, 0.18);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t + i * 0.08);
      osc.stop(t + i * 0.08 + 0.25);
    });
  },

  // ==========================================
  // SOUND: wrong — gentle descending bonk
  // ==========================================
  wrong() {
    if (!this._enabled() || !this._canPlay('wrong')) return;
    const ctx = this.getContext();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, t);
    osc.frequency.exponentialRampToValueAtTime(150, t + 0.25);
    const g = this._makeGain(ctx, t, 0.01, 0.05, 0.25, 0.2);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.35);
  },

  // ==========================================
  // SOUND: brickSnap — click/snap
  // ==========================================
  brickSnap() {
    if (!this._enabled() || !this._canPlay('brickSnap')) return;
    const ctx = this.getContext();
    const t = ctx.currentTime;

    // Short noise burst for snap
    const buf = this._noiseBuffer(ctx, 0.05);
    const src = ctx.createBufferSource();
    src.buffer = buf;

    // Bandpass to shape the click
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3000;
    bp.Q.value = 2;

    const g = this._makeGain(ctx, t, 0.001, 0.01, 0.04, 0.25);
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start(t);
    src.stop(t + 0.06);

    // Add a short tonal click
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1200, t);
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.03);
    const g2 = this._makeGain(ctx, t, 0.001, 0.005, 0.03, 0.12);
    osc.connect(g2);
    g2.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.05);
  },

  // ==========================================
  // SOUND: combo — exciting power-up arpeggio
  // ==========================================
  combo() {
    if (!this._enabled() || !this._canPlay('combo')) return;
    const ctx = this.getContext();
    const t = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = freq;
      const g = this._makeGain(ctx, t + i * 0.06, 0.005, 0.04, 0.12, 0.15);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t + i * 0.06);
      osc.stop(t + i * 0.06 + 0.2);
    });
  },

  // ==========================================
  // SOUND: levelUp — short celebration fanfare
  // ==========================================
  levelUp() {
    if (!this._enabled() || !this._canPlay('levelUp')) return;
    const ctx = this.getContext();
    const t = ctx.currentTime;

    // Fanfare: C E G C(high) with longer sustain
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    const timing = [0, 0.12, 0.24, 0.36, 0.48, 0.6];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i < 4 ? 'square' : 'sawtooth';
      osc.frequency.value = freq;
      const g = this._makeGain(ctx, t + timing[i], 0.01, 0.08, 0.3, 0.13);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t + timing[i]);
      osc.stop(t + timing[i] + 0.5);
    });

    // Final chord
    [523.25, 659.25, 783.99].forEach(freq => {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = freq;
      const g = this._makeGain(ctx, t + 0.75, 0.02, 0.3, 0.8, 0.1);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t + 0.75);
      osc.stop(t + 2.0);
    });
  },

  // ==========================================
  // SOUND: countdown — tick for quiz timer
  // ==========================================
  countdown() {
    if (!this._enabled() || !this._canPlay('countdown')) return;
    const ctx = this.getContext();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(440, t + 0.06);
    const g = this._makeGain(ctx, t, 0.001, 0.02, 0.06, 0.12);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  },

  // ==========================================
  // SOUND: gameStart — energetic rising sweep
  // ==========================================
  gameStart() {
    if (!this._enabled() || !this._canPlay('gameStart')) return;
    const ctx = this.getContext();
    const t = ctx.currentTime;

    // Rising sweep
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(800, t + 0.3);
    const g = this._makeGain(ctx, t, 0.01, 0.15, 0.2, 0.12);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.4);

    // Punchy hit at end
    const osc2 = ctx.createOscillator();
    osc2.type = 'square';
    osc2.frequency.value = 523.25;
    const g2 = this._makeGain(ctx, t + 0.3, 0.005, 0.08, 0.2, 0.18);
    osc2.connect(g2);
    g2.connect(ctx.destination);
    osc2.start(t + 0.3);
    osc2.stop(t + 0.6);

    // Second hit
    const osc3 = ctx.createOscillator();
    osc3.type = 'square';
    osc3.frequency.value = 783.99;
    const g3 = this._makeGain(ctx, t + 0.38, 0.005, 0.1, 0.25, 0.15);
    osc3.connect(g3);
    g3.connect(ctx.destination);
    osc3.start(t + 0.38);
    osc3.stop(t + 0.7);
  },

  // ==========================================
  // SOUND: confetti — party pop burst
  // ==========================================
  confetti() {
    if (!this._enabled() || !this._canPlay('confetti')) return;
    const ctx = this.getContext();
    const t = ctx.currentTime;

    // Noise burst for "pop"
    const buf = this._noiseBuffer(ctx, 0.15);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2000;
    const g = this._makeGain(ctx, t, 0.001, 0.02, 0.12, 0.2);
    src.connect(hp);
    hp.connect(g);
    g.connect(ctx.destination);
    src.start(t);
    src.stop(t + 0.15);

    // Sparkle tones
    [1200, 1500, 1800, 2200].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g2 = this._makeGain(ctx, t + 0.05 + i * 0.04, 0.005, 0.03, 0.1, 0.08);
      osc.connect(g2);
      g2.connect(ctx.destination);
      osc.start(t + 0.05 + i * 0.04);
      osc.stop(t + 0.3 + i * 0.04);
    });
  },

  // ==========================================
  // SOUND: buttonTap — subtle UI feedback
  // ==========================================
  buttonTap() {
    if (!this._enabled() || !this._canPlay('buttonTap')) return;
    const ctx = this.getContext();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, t);
    osc.frequency.exponentialRampToValueAtTime(400, t + 0.04);
    const g = this._makeGain(ctx, t, 0.001, 0.01, 0.04, 0.1);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.06);
  },

  // ==========================================
  // SOUND: streak — fire whoosh
  // ==========================================
  streak() {
    if (!this._enabled() || !this._canPlay('streak')) return;
    const ctx = this.getContext();
    const t = ctx.currentTime;

    // Filtered noise sweep for "whoosh"
    const buf = this._noiseBuffer(ctx, 0.5);
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(300, t);
    bp.frequency.exponentialRampToValueAtTime(3000, t + 0.2);
    bp.frequency.exponentialRampToValueAtTime(800, t + 0.45);
    bp.Q.value = 1.5;

    const g = this._makeGain(ctx, t, 0.02, 0.15, 0.3, 0.15);
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start(t);
    src.stop(t + 0.5);

    // Rising tone underneath
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.25);
    const g2 = this._makeGain(ctx, t, 0.01, 0.1, 0.2, 0.08);
    osc.connect(g2);
    g2.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.4);
  },

  // ==========================================
  // Unlock AudioContext on first user gesture
  // ==========================================
  _unlocked: false,
  unlock() {
    if (this._unlocked && this.ctx && this.ctx.state === 'running') return;
    const ctx = this.getContext();
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        console.log('[Audio] context resumed:', ctx.state);
      });
    }
    if (!this._unlocked) {
      this._unlocked = true;
      // Create a silent buffer to unlock on iOS/mobile
      const buf = ctx.createBuffer(1, 1, ctx.sampleRate);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      console.log('[Audio] unlocked, state:', ctx.state);
    }
  },
};

// Unlock audio context on first user interaction
['touchstart', 'touchend', 'mousedown', 'click', 'keydown'].forEach(evt => {
  document.addEventListener(evt, () => Audio.unlock(), { once: false, passive: true });
});
