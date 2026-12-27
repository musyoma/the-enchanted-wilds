// AudioManager: Web Audio API procedural synth with dynamic BGM crossfade & cozy SFX

const NOTE_FREQ = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77, C6: 1046.5
};

const TRACKS = {
  title: {
    tempo: 0.48,
    pad: [['F3', 'A3', 'C4'], ['C3', 'G3', 'E4'], ['D3', 'F3', 'A3'], ['Bb3', 'D4', 'F4']],
    melody: ['C5', 'E5', 'G5', 'F5', 'E5', null, 'D5', 'C5', 'A4', 'C5', 'F5', null, 'E5', 'D5', 'C5', null]
  },
  exploration: {
    tempo: 0.42,
    pad: [['C3', 'G3', 'E4'], ['A3', 'E4', 'C4'], ['F3', 'C4', 'A3'], ['G3', 'D4', 'B3']],
    melody: ['E5', 'G5', 'A5', 'G5', 'E5', 'C5', 'D5', null, 'F5', 'E5', 'D5', 'C5', 'D5', 'E5', 'G5', null]
  },
  village: {
    tempo: 0.46,
    pad: [['G3', 'B3', 'D4'], ['C3', 'G3', 'E4'], ['E3', 'G3', 'B3'], ['D3', 'A3', 'F4']],
    melody: ['G4', 'B4', 'D5', 'B4', 'C5', 'E5', 'G5', 'E5', 'F5', 'E5', 'D5', 'B4', 'A4', 'G4', null, null]
  },
  boss: {
    tempo: 0.34,
    pad: [['D3', 'F3', 'A3'], ['C3', 'E3', 'G3'], ['Bb3', 'D4', 'F4'], ['A3', 'E4', 'C4']],
    melody: ['A4', 'D5', 'F5', 'E5', 'D5', 'C5', 'A4', null, 'Bb4', 'D5', 'F5', 'G5', 'E5', 'D5', 'C5', null]
  },
  resolution: {
    tempo: 0.52,
    pad: [['C3', 'G3', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4'], ['C3', 'G3', 'E4']],
    melody: ['G5', 'E5', 'C5', 'G5', 'A5', 'F5', 'C5', null, 'B4', 'D5', 'G5', 'F5', 'E5', 'C5', null, null]
  },
  // === ARC 2: CRYSTAL LAKE (calm shimmering water & glass-harp arpeggios) ===
  crystal_lake: {
    tempo: 0.46,
    pad: [['F3', 'C4', 'A4'], ['D3', 'A3', 'F4'], ['Bb3', 'F4', 'D4'], ['C3', 'G3', 'E4']],
    melody: ['A5', 'F5', 'C5', 'E5', 'G5', null, 'F5', 'D5', 'A4', 'C5', 'F5', 'G5', 'E5', 'C5', null, null]
  },
  crystal_boss: {
    tempo: 0.36,
    pad: [['E3', 'B3', 'G4'], ['C3', 'G3', 'E4'], ['D3', 'A3', 'F4'], ['B3', 'F4', 'D4']],
    melody: ['B4', 'E5', 'G5', 'F5', 'E5', 'D5', 'B4', null, 'C5', 'E5', 'G5', 'A5', 'F5', 'D5', 'E5', null]
  },
  // === ARC 3: RIVER OF LOST TIME (mysterious harp & gentle crystal clock chimes) ===
  time_river: {
    tempo: 0.44,
    pad: [['A3', 'E4', 'C4'], ['F3', 'C4', 'A3'], ['D3', 'A3', 'F4'], ['E3', 'B3', 'G4']],
    melody: ['E5', 'C5', 'A4', 'E5', 'F5', 'C5', 'D5', null, 'G5', 'E5', 'C5', 'B4', 'A4', 'E5', 'C5', null]
  },
  time_boss: {
    tempo: 0.35,
    pad: [['D3', 'A3', 'F4'], ['Bb3', 'F4', 'D4'], ['C3', 'G3', 'E4'], ['A3', 'E4', 'C4']],
    melody: ['F5', 'E5', 'D5', 'A4', 'Bb4', 'D5', 'F5', 'E5', 'G5', 'F5', 'E5', 'C5', 'D5', 'A4', null, null]
  },
  // === ARC 4: THE WHISPERING CAVES (warm echoing crystal bells & gentle marimba) ===
  cave_crystal: {
    tempo: 0.48,
    pad: [['E3', 'G3', 'B3'], ['C3', 'G3', 'E4'], ['A3', 'E4', 'C4'], ['B3', 'F4', 'D4']],
    melody: ['B4', 'E5', 'G5', null, 'C5', 'G5', 'E5', null, 'A4', 'C5', 'E5', 'G5', 'F5', 'D5', null, null]
  },
  cave_boss: {
    tempo: 0.37,
    pad: [['C3', 'G3', 'Eb4'], ['Ab3', 'Eb4', 'C4'], ['Bb3', 'F4', 'D4'], ['G3', 'D4', 'B3']],
    melody: ['G5', 'E5', 'C5', 'E5', 'F5', 'D5', 'B4', null, 'A4', 'C5', 'E5', 'G5', 'F5', 'E5', 'D5', null]
  },
  // === ARC 5: KINGDOM OF FORGOTTEN CREATURES (bright royal harp, flute & bells) ===
  kingdom_fairy: {
    tempo: 0.43,
    pad: [['G3', 'B3', 'D4'], ['E3', 'G3', 'B3'], ['C3', 'G3', 'E4'], ['D3', 'A3', 'F4']],
    melody: ['D5', 'G5', 'B5', 'A5', 'G5', 'E5', 'G5', null, 'C5', 'E5', 'G5', 'A5', 'B5', 'G5', 'D5', null]
  },
  kingdom_boss: {
    tempo: 0.35,
    pad: [['C3', 'G3', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4'], ['A3', 'E4', 'C4']],
    melody: ['G5', 'E5', 'G5', 'A5', 'B5', 'G5', 'E5', 'C5', 'F5', 'A5', 'C6', 'B5', 'A5', 'G5', 'E5', null]
  },
  // === ARC 6: THE DARK FOREST OF SHADOWS (gentle mysterious minor piano & harp) ===
  dark_forest: {
    tempo: 0.56,
    pad: [['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['D3', 'F3', 'A3'], ['E3', 'G3', 'B3']],
    melody: ['E5', null, 'C5', 'A4', 'D5', null, 'B4', null, 'C5', 'A4', 'E4', 'A4', 'B4', null, null, null]
  },
  shadow_boss: {
    tempo: 0.42,
    pad: [['D3', 'F3', 'A3'], ['Bb3', 'D4', 'F4'], ['G3', 'Bb3', 'D4'], ['A3', 'C4', 'E4']],
    melody: ['A4', 'D5', 'F5', 'E5', 'D5', null, 'Bb4', 'D5', 'G5', 'F5', 'E5', 'D5', 'E5', 'C5', 'A4', null]
  },
  // === ARC 7: CELESTIAL SANCTUARY (bright ethereal sky harp & golden bells) ===
  celestial_sky: {
    tempo: 0.47,
    pad: [['C3', 'G3', 'E4'], ['F3', 'C4', 'A4'], ['G3', 'D4', 'B4'], ['C3', 'G3', 'E4']],
    melody: ['G5', 'C6', 'B5', 'G5', 'A5', 'F5', 'C5', 'E5', 'G5', 'B5', 'D5', 'G5', 'E5', null, null, null]
  },
  celestial_boss: {
    tempo: 0.36,
    pad: [['F3', 'A3', 'C4'], ['G3', 'B3', 'D4'], ['A3', 'C4', 'E4'], ['G3', 'B3', 'D4']],
    melody: ['C6', 'B5', 'A5', 'G5', 'F5', 'A5', 'G5', 'E5', 'D5', 'G5', 'B5', 'A5', 'G5', 'E5', 'C5', null]
  },
  // === ARC 8: GRAND FINALE (heroic kid-friendly climax & warm touching victory epilogue) ===
  finale_climax: {
    tempo: 0.34,
    pad: [['C3', 'G3', 'E4'], ['G3', 'B3', 'D4'], ['A3', 'E4', 'C4'], ['F3', 'A3', 'C4']],
    melody: ['G5', 'E5', 'C5', 'G5', 'B5', 'G5', 'D5', 'B5', 'C6', 'A5', 'E5', 'A5', 'A5', 'F5', 'C5', 'G5']
  },
  finale_victory: {
    tempo: 0.48,
    pad: [['C3', 'G3', 'E4'], ['F3', 'A3', 'C4'], ['C3', 'G3', 'E4'], ['G3', 'B3', 'D4']],
    melody: ['C5', 'E5', 'G5', 'C6', 'B5', 'A5', 'G5', null, 'F5', 'A5', 'G5', 'E5', 'D5', 'E5', 'C5', null]
  }
};

export class AudioManager {
  constructor(initialSettings = {}) {
    this.ctx = null;
    this.masterGain = null;
    this.bgmMaster = null;
    this.sfxMaster = null;
    this.unlocked = false;

    this.bgmVolume = initialSettings.bgmVolume ?? 0.45;
    this.sfxVolume = initialSettings.sfxVolume ?? 0.72;
    this.muted = Boolean(initialSettings.muted);

    this.currentTrack = null;
    this.activeBus = null;
    this.stepTimer = null;
    this.stepIndex = 0;
    this.lastFootstepTime = 0;
    this.lastDialogueBlip = 0;
    this.suspendedByVisibility = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.bgmMaster = this.ctx.createGain();
      this.sfxMaster = this.ctx.createGain();
      this.bgmMaster.connect(this.masterGain);
      this.sfxMaster.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this._applyVolumes();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    this.unlocked = true;
    if (this.currentTrack && !this.stepTimer) this._startSequencer(this.currentTrack);
    return true;
  }

  setVisibilityPaused(paused) {
    if (!this.ctx) return;
    if (paused) {
      this.suspendedByVisibility = true;
      this.ctx.suspend().catch(() => {});
    } else if (this.suspendedByVisibility) {
      this.suspendedByVisibility = false;
      if (this.unlocked) this.ctx.resume().catch(() => {});
    }
  }

  setBGMVolume(vol) {
    this.bgmVolume = Math.max(0, Math.min(1, Number(vol) || 0));
    this._applyVolumes();
  }

  setSFXVolume(vol) {
    this.sfxVolume = Math.max(0, Math.min(1, Number(vol) || 0));
    this._applyVolumes();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this._applyVolumes();
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  _applyVolumes() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.04);
    this.bgmMaster.gain.setTargetAtTime(this.bgmVolume * 0.45, now, 0.06);
    this.sfxMaster.gain.setTargetAtTime(this.sfxVolume * 0.7, now, 0.04);
  }

  playBGM(trackName) {
    if (!TRACKS[trackName]) return;
    if (this.currentTrack === trackName && this.activeBus) return;
    this.currentTrack = trackName;
    if (!this.ctx || !this.unlocked) return;
    this._startSequencer(trackName);
  }

  _startSequencer(trackName) {
    const track = TRACKS[trackName];
    if (!track || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.activeBus) {
      const oldBus = this.activeBus;
      oldBus.gain.cancelScheduledValues(now);
      oldBus.gain.setValueAtTime(oldBus.gain.value, now);
      oldBus.gain.linearRampToValueAtTime(0.0001, now + 1.2);
      setTimeout(() => { try { oldBus.disconnect(); } catch {} }, 1350);
    }
    if (this.stepTimer) {
      clearInterval(this.stepTimer);
      this.stepTimer = null;
    }

    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(1.0, now + 1.2);
    bus.connect(this.bgmMaster);
    this.activeBus = bus;
    this.stepIndex = 0;

    const playStep = () => {
      if (!this.ctx || this.ctx.state !== 'running' || this.activeBus !== bus) return;
      const t = this.ctx.currentTime;
      const idx = this.stepIndex;
      if (idx % 4 === 0) {
        const chordIdx = Math.floor(idx / 4) % track.pad.length;
        track.pad[chordIdx].forEach((n) => this._playPadNote(bus, NOTE_FREQ[n], t, track.tempo * 3.8));
      }
      const noteName = track.melody[idx % track.melody.length];
      if (noteName && NOTE_FREQ[noteName]) {
        this._playMelodyNote(bus, NOTE_FREQ[noteName], t, track.tempo * 1.15);
      }
      this.stepIndex = (idx + 1) % track.melody.length;
    };

    playStep();
    this.stepTimer = setInterval(playStep, Math.round(track.tempo * 1000));
  }

  _playPadNote(bus, freq, startTime, duration) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(560, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.11, startTime + 0.35);
    gain.gain.linearRampToValueAtTime(0.06, startTime + duration * 0.7);
    gain.gain.linearRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(filter); filter.connect(gain); gain.connect(bus);
    osc.start(startTime); osc.stop(startTime + duration + 0.05);
  }

  _playMelodyNote(bus, freq, startTime, duration) {
    const osc = this.ctx.createOscillator();
    const over = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overGain = this.ctx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(freq, startTime);
    over.type = 'triangle'; over.frequency.setValueAtTime(freq * 2, startTime);
    overGain.gain.setValueAtTime(0.18, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.18, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);
    osc.connect(gain); over.connect(overGain); overGain.connect(gain); gain.connect(bus);
    osc.start(startTime); over.start(startTime);
    osc.stop(startTime + duration + 0.04); over.stop(startTime + duration + 0.04);
  }

  _tone(freq, endFreq, dur, type = 'sine', vol = 0.25, delay = 0) {
    if (!this.ctx || !this.unlocked || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    osc.connect(g); g.connect(this.sfxMaster);
    osc.start(t); osc.stop(t + dur + 0.03);
  }

  playSFX(name) {
    if (!this.ctx || !this.unlocked || this.muted) return;
    const now = performance.now();

    switch (name) {
      case 'button': this._tone(520, 680, 0.09, 'sine', 0.18); break;
      case 'switch':
        this._tone(523, 784, 0.14, 'triangle', 0.24);
        this._tone(784, 1046, 0.18, 'sine', 0.18, 0.06);
        break;
      case 'footstep':
        if (now - this.lastFootstepTime < 210) return;
        this.lastFootstepTime = now;
        this._tone(160 + Math.random() * 40, 90, 0.06, 'triangle', 0.065);
        break;
      case 'dialogue':
        if (now - this.lastDialogueBlip < 75) return;
        this.lastDialogueBlip = now;
        this._tone(540 + Math.random() * 140, 600, 0.05, 'sine', 0.075);
        break;
      case 'sketch':
        this._tone(1200, 820, 0.07, 'triangle', 0.08);
        this._tone(1100, 1400, 0.07, 'triangle', 0.08, 0.08);
        [523, 659, 784, 1046].forEach((f, i) => this._tone(f, f, 0.34, 'sine', 0.2, 0.16 + i * 0.06));
        break;
      case 'chapter':
        [392, 523, 659, 784].forEach((f, i) => this._tone(f, f, 0.55, 'triangle', 0.16, i * 0.09));
        break;
      case 'power_aisy':
        this._tone(587, 587, 0.25, 'sine', 0.22);
        this._tone(880, 880, 0.3, 'triangle', 0.2, 0.08);
        this._tone(1174, 1318, 0.35, 'sine', 0.18, 0.16);
        break;
      case 'power_salma':
        this._tone(262, 392, 0.22, 'triangle', 0.26);
        this._tone(523, 523, 0.36, 'sine', 0.22, 0.06);
        break;
      case 'power_mikayla':
        [523, 659, 784, 1046].forEach((f, i) => this._tone(f, f * 1.02, 0.28, 'sine', 0.18, i * 0.06));
        break;
      case 'power_fatima':
        this._tone(1046, 1046, 0.42, 'sine', 0.24);
        this._tone(1568, 1568, 0.36, 'triangle', 0.14, 0.02);
        this._tone(1318, 1318, 0.36, 'sine', 0.2, 0.14);
        break;
      case 'power_kana':
        [392, 523, 659, 784, 1046].forEach((f, i) => this._tone(f, f, 0.55, 'sine', 0.18, i * 0.045));
        break;
      case 'sticker':
        [523, 659, 784, 1046, 1318].forEach((f, i) => this._tone(f, f, 0.3, 'triangle', 0.22, i * 0.075));
        break;
      case 'puzzle_solve':
        [440, 554, 659, 880].forEach((f, i) => this._tone(f, f, 0.34, 'sine', 0.22, i * 0.09));
        break;
      case 'bounce':
        this._tone(340, 580, 0.16, 'sine', 0.22);
        this._tone(580, 260, 0.2, 'triangle', 0.18, 0.14);
        break;
      case 'heal':
        [523, 659, 784].forEach((f, i) => this._tone(f, f, 0.25, 'sine', 0.16, i * 0.08));
        break;
      case 'door':
        this._tone(140, 220, 0.55, 'triangle', 0.24);
        this._tone(392, 523, 0.5, 'sine', 0.18, 0.2);
        break;
      case 'wind':
        this._tone(240, 140, 0.32, 'sawtooth', 0.07);
        break;
      case 'shatter':
        [987, 784, 1174, 1568].forEach((f, i) => this._tone(f, f * 1.12, 0.45, 'triangle', 0.2, i * 0.06));
        break;
      case 'relic_upgrade':
        [523, 659, 784, 987, 1046, 1318, 1568].forEach((f, i) => {
          this._tone(f, f * 1.01, 0.48, 'triangle', 0.22, i * 0.075);
          this._tone(f * 0.5, f * 0.5, 0.4, 'sine', 0.14, i * 0.075);
        });
        break;
      case 'shutter':
        this._tone(880, 1320, 0.045, 'square', 0.14);
        this._tone(1320, 660, 0.06, 'triangle', 0.18, 0.045);
        this._tone(1760, 1046, 0.05, 'sine', 0.12, 0.08);
        break;
      case 'place':
        this._tone(392, 523.25, 0.1, 'triangle', 0.2);
        this._tone(659.25, 783.99, 0.08, 'sine', 0.12, 0.04);
        break;
      case 'magic_touch': {
        const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
        const f = notes[Math.floor(Math.random() * notes.length)];
        this._tone(f, f * 1.02, 0.22, 'sine', 0.11);
        this._tone(f * 1.5, f * 1.52, 0.18, 'triangle', 0.055, 0.04);
        break;
      }
      default:
        this._tone(440, 520, 0.12, 'sine', 0.15);
        break;
    }
  }
}
