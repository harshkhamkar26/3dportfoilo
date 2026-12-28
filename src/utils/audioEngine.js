// Procedural Web Audio API Adaptive Music & Tactile SFX Engine
// 100% original synthesized audio — zero copyrighted MP3s, zero extra bundle weight!

class StudioAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.enabled = false;
    this.mode = 'space'; // 'space' | 'studio'
    this.loopTimer = null;
    this.step = 0;
    this.activeOscs = [];
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.28;
      this.master.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.0;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1150;
      this.musicGain.connect(lp);
      lp.connect(this.master);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  toggle() {
    if (this.enabled) {
      this.enabled = false;
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
      }
      if (this.loopTimer) {
        clearInterval(this.loopTimer);
        this.loopTimer = null;
      }
      return false;
    }
    if (!this.ensureContext()) return false;
    this.enabled = true;
    this.musicGain.gain.setTargetAtTime(0.32, this.ctx.currentTime, 0.5);
    this.startLoop();
    this.playChime();
    return true;
  }

  setMode(nextMode) {
    if (this.mode === nextMode) return;
    this.mode = nextMode;
    if (this.enabled) {
      this.step = 0;
      this.triggerChord();
    }
  }

  startLoop() {
    if (this.loopTimer) clearInterval(this.loopTimer);
    this.triggerChord();
    this.loopTimer = setInterval(() => {
      if (this.enabled) this.triggerChord();
    }, 3400);
  }

  triggerChord() {
    if (!this.ctx || !this.musicGain || !this.enabled) return;
    const now = this.ctx.currentTime;

    // Deep ethereal space chords vs warm cozy lo-fi Rhodes chords inside the studio!
    const spaceChords = [
      [130.81, 196.0, 233.08, 311.13], // Cm7
      [116.54, 174.61, 207.65, 293.66], // Bbm7/Ab
      [103.83, 155.56, 196.0, 246.94], // Abmaj7
      [98.0, 146.83, 196.0, 233.08], // Gm7
    ];
    const studioChords = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [146.83, 220.0, 261.63, 329.63], // Dm9
      [116.54, 174.61, 220.0, 293.66], // Bbmaj7
      [130.81, 196.0, 233.08, 293.66], // C9sus4
    ];
    const bank = this.mode === 'studio' ? studioChords : spaceChords;
    const notes = bank[this.step % bank.length];
    this.step++;

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.mode === 'studio' ? (idx === 0 ? 'sine' : 'triangle') : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (this.mode === 'space') {
        osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 6, now);
      }

      const peak = this.mode === 'studio' ? 0.095 : 0.11;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now + idx * (this.mode === 'studio' ? 0.08 : 0.02));
      osc.stop(now + 3.7);
    });

    // Subtle twinkling high harmonic overtone in studio mode
    if (this.mode === 'studio') {
      const bell = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(notes[notes.length - 1] * 2, now + 0.9);
      bg.gain.setValueAtTime(0.0001, now + 0.9);
      bg.gain.exponentialRampToValueAtTime(0.04, now + 0.95);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      bell.connect(bg);
      bg.connect(this.musicGain);
      bell.start(now + 0.9);
      bell.stop(now + 2.5);
    }
  }

  // Tactile SFX — Brass Reception Bell "DING!" (04 BUSINESS)
  playBell() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [1318.5, 2637.0, 3951.0].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const amp = 0.22 / (i + 1.2);
      g.gain.setValueAtTime(amp, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.65 - i * 0.3);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 1.7);
    });
  }

  // Crisp mechanical vintage typewriter "CLACK!" (07 CONTACT)
  playTypeClick() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(340 + Math.random() * 140, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.03);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  // Soft page turn / card flip whoosh
  playFlip() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.14);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  // Soft starlight chime (intro / tab click)
  playChime() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, idx) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, now + idx * 0.06);
      g.gain.setValueAtTime(0.0001, now + idx * 0.06);
      g.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.06 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.7);
      o.connect(g);
      g.connect(this.master);
      o.start(now + idx * 0.06);
      o.stop(now + idx * 0.06 + 0.75);
    });
  }
}

export const audioEngine = new StudioAudioEngine();
