const AudioManager = {
  ctx: null,
  bgmEnabled: true,
  sfxEnabled: true,
  bgmOscillators: [],

  init() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported');
    }
  },

  // Ensure context is resumed (needed for mobile)
  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  playTone(freq, duration, type = 'sine', volume = 0.15) {
    if (!this.ctx || !this.sfxEnabled) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  },

  playEat() { this.playTone(600, 0.1, 'sine', 0.12); },
  playStarEat() {
    this.playTone(800, 0.08, 'sine', 0.12);
    setTimeout(() => this.playTone(1200, 0.1, 'sine', 0.12), 80);
  },
  playShield() { this.playTone(400, 0.15, 'triangle', 0.1); },
  playGameOver() {
    this.playTone(400, 0.15, 'sawtooth', 0.1);
    setTimeout(() => this.playTone(300, 0.15, 'sawtooth', 0.1), 150);
    setTimeout(() => this.playTone(200, 0.3, 'sawtooth', 0.1), 300);
  },
  playAchievement() {
    this.playTone(523, 0.1, 'sine', 0.12);
    setTimeout(() => this.playTone(659, 0.1, 'sine', 0.12), 100);
    setTimeout(() => this.playTone(784, 0.15, 'sine', 0.12), 200);
  },
  playMove() { this.playTone(200, 0.02, 'sine', 0.02); },

  toggleBGM() { this.bgmEnabled = !this.bgmEnabled; },
  toggleSFX() { this.sfxEnabled = !this.sfxEnabled; }
};
