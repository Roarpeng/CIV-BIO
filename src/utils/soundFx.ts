class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'triangle', gainPeak = 0.06, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playToggle(active: boolean) {
    this.playTone(active ? 520 : 310, 0.08, 'square', 0.035);
    this.playTone(active ? 680 : 240, 0.09, 'triangle', 0.04, 0.04);
  }

  playEpochAdvance() {
    this.playTone(392, 0.09, 'triangle', 0.05);
    this.playTone(523.25, 0.14, 'triangle', 0.055, 0.06);
  }

  playEnzymeFlip() {
    this.playTone(220, 0.18, 'sawtooth', 0.04);
    this.playTone(330, 0.16, 'triangle', 0.05, 0.08);
    this.playTone(440, 0.24, 'triangle', 0.05, 0.16);
  }

  playMutation() {
    this.playTone(440, 0.08, 'sine', 0.05);
    this.playTone(660, 0.12, 'sine', 0.05, 0.05);
    this.playTone(880, 0.16, 'triangle', 0.045, 0.1);
  }

  playReset() {
    this.playTone(349, 0.08, 'triangle', 0.04);
    this.playTone(293, 0.11, 'triangle', 0.04, 0.05);
  }
}

export const soundFx = new SoundSynthesizer();
