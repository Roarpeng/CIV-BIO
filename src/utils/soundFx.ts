import { CIV_AUDIO_PROFILES, type CivAudioProfileSpec } from './civAudioProfile';

/**
 * 100% Procedural Civilization-Matched Web Audio Soundscape & Foley Engine.
 * Zero external audio assets — synthesizes distinct musical scales, harmonic drones,
 * material-matched UI foley, civilization-switch signature phrases, and gentle
 * museum-refined generative ambient beds tailored to each civilization's identity.
 */
class CivilizationSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneLfo: OscillatorNode | null = null;
  private droneLfoGain: GainNode | null = null;
  private ecoSource: AudioBufferSourceNode | null = null;
  private ecoFilter: BiquadFilterNode | null = null;
  private ecoGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private pulseTimer: number | null = null;
  private unlockListenersBound = false;
  private userUnlocked = false;
  private lastSignatureAt = 0;
  private accentStep = 0;
  private tensionLevel = 0;

  private _enabled = true;
  private _ambientActive = false;
  private profile: CivAudioProfileSpec = CIV_AUDIO_PROFILES.quantum_cyber;

  public get enabled(): boolean {
    return this._enabled;
  }

  public set enabled(val: boolean) {
    this.setEnabled(val);
  }

  public get activeProfile(): CivAudioProfileSpec {
    return this.profile;
  }

  constructor() {
    this.bindUnlockListeners();
  }

  private bindUnlockListeners() {
    if (this.unlockListenersBound || typeof window === 'undefined') return;
    this.unlockListenersBound = true;
    const onGesture = () => {
      this.userUnlocked = true;
      if (this._enabled) {
        this.ensureContext(true);
        if (this._ambientActive) {
          this.startAmbientBed();
        }
      }
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('keydown', onGesture, { passive: true });
  }

  private ensureContext(fromUserGesture = false): AudioContext | null {
    if (!this._enabled || typeof window === 'undefined') return null;
    if (fromUserGesture) {
      this.userUnlocked = true;
    }
    if (!this.userUnlocked) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.008, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.22, this.ctx.currentTime);

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.88;
        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.ctx.destination);

        // Algorithmic Stereo Spatial Reverb Bus (warm cathedral / gallery decay)
        this.reverbNode = this.ctx.createConvolver();
        this.reverbNode.buffer = this.createReverbImpulse(this.ctx, 2.1, 2.6);
        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.28;
        this.reverbSend.connect(this.reverbNode);
        this.reverbNode.connect(this.masterGain);

        this.noiseBuffer = this.createNoiseBuffer(this.ctx);
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 2.4);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Gentle pink-tinted noise so ecological wind/sea/steam beds sound warm and organic
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.1848) * 0.22));
    }
    return buffer;
  }

  private createReverbImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * seconds);
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.55;
      }
    }
    return impulse;
  }

  private getEcoBedSpec(profileId: CivAudioProfileSpec['id']): { freq: number; q: number; gain: number } {
    switch (profileId) {
      case 'maritime_guild':
      case 'canal_astral':
        return { freq: 380, q: 0.75, gain: 0.018 }; // gentle tide / river breeze
      case 'steam_foundry':
      case 'cold_steel_hive':
      case 'iron_curtain':
        return { freq: 920, q: 1.4, gain: 0.014 }; // industrial furnace & distant steam air
      case 'supercond_utopia':
      case 'quantum_cyber':
        return { freq: 1450, q: 2.2, gain: 0.009 }; // crisp magnetic resonance shimmer
      case 'moral_theocracy':
      case 'bronze_acoustic':
      case 'megalith_chant':
        return { freq: 520, q: 1.2, gain: 0.013 }; // cathedral stone chamber air
      case 'neolithic_kiln':
      case 'steppe_nomad':
      case 'eco_mycelium':
      case 'zen_pagoda':
      default:
        return { freq: 640, q: 0.95, gain: 0.015 }; // highland wind & hearth air
    }
  }

  /** Dynamically shifts ambient harmonic tension as civilization entropy / divergence rises (0..1) */
  public setTensionLevel(level: number) {
    this.tensionLevel = Math.max(0, Math.min(1, level));
    if (!this.ctx || !this.droneOsc2 || !this.ambientFilter) return;
    const now = this.ctx.currentTime;
    // Slight unsettling detune & filter tightening as crisis approaches
    this.droneOsc2.detune.setTargetAtTime(4 + this.tensionLevel * 22, now, 0.45);
    const baseCut = Math.min(920, this.profile.filterHz * 0.62);
    const targetCut = Math.max(240, baseCut * (1 - this.tensionLevel * 0.32));
    this.ambientFilter.frequency.setTargetAtTime(targetCut, now, 0.45);
  }

  public setEnabled(enabled: boolean) {
    this._enabled = enabled;
    if (!enabled) {
      this.stopAmbientBed();
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    } else if (this.userUnlocked) {
      const ctx = this.ensureContext();
      if (ctx && this._ambientActive) {
        this.startAmbientBed();
      }
    }
  }

  public setAmbientActive(active: boolean) {
    this._ambientActive = active;
    if (!active || !this._enabled) {
      this.stopAmbientBed();
      return;
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.startAmbientBed();
    }
  }

  public setProfile(nextProfile: CivAudioProfileSpec) {
    const changed = this.profile.id !== nextProfile.id;
    this.profile = nextProfile;
    if (!changed) return;

    if (this.ctx && this.droneOsc1 && this.droneOsc2 && this.ambientFilter && this.ambientGain) {
      const now = this.ctx.currentTime;
      const droneWave: OscillatorType =
        nextProfile.wave === 'sawtooth' || nextProfile.wave === 'square' ? 'triangle' : 'sine';
      this.droneOsc1.type = droneWave;
      this.droneOsc2.type = 'sine';
      this.droneOsc1.frequency.cancelScheduledValues(now);
      this.droneOsc2.frequency.cancelScheduledValues(now);
      this.droneOsc1.frequency.setTargetAtTime(nextProfile.droneHz, now, 0.32);
      this.droneOsc2.frequency.setTargetAtTime(
        nextProfile.droneHz * nextProfile.droneInterval,
        now,
        0.36,
      );
      this.ambientFilter.frequency.cancelScheduledValues(now);
      this.ambientFilter.frequency.setTargetAtTime(
        Math.min(900, nextProfile.filterHz * 0.6),
        now,
        0.35,
      );

      // Smoothly retune continuous ecological ambient texture bed
      if (this.ecoFilter && this.ecoGain) {
        const ecoSpec = this.getEcoBedSpec(nextProfile.id);
        this.ecoFilter.frequency.setTargetAtTime(ecoSpec.freq, now, 0.4);
        this.ecoFilter.Q.setTargetAtTime(ecoSpec.q, now, 0.4);
        this.ecoGain.gain.setTargetAtTime(ecoSpec.gain, now, 0.4);
      }

      // Gentle crossfade dip to keep profile transitions velvet-smooth
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setTargetAtTime(0.012, now, 0.08);
      this.ambientGain.gain.setTargetAtTime(0.028, now + 0.16, 0.4);

      this.rescheduleAmbientPulse();
    }
  }

  private startAmbientBed() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this._enabled || !this._ambientActive) return;

    if (!this.droneOsc1) {
      const now = ctx.currentTime;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(900, this.profile.filterHz * 0.6), now);
      filter.Q.value = 0.8;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.028, now + 1.4);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const droneWave: OscillatorType =
        this.profile.wave === 'sawtooth' || this.profile.wave === 'square' ? 'triangle' : 'sine';
      osc1.type = droneWave;
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(this.profile.droneHz, now);
      osc2.frequency.setValueAtTime(this.profile.droneHz * this.profile.droneInterval, now);
      osc2.detune.setValueAtTime(4, now);

      // Slow organic breathing LFO on filter cutoff
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.11, now);
      lfoGain.gain.setValueAtTime(110, now);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const osc2Gain = ctx.createGain();
      osc2Gain.gain.value = 0.55;

      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      lfo.start(now);

      this.ambientFilter = filter;
      this.ambientGain = gain;
      this.droneOsc1 = osc1;
      this.droneOsc2 = osc2;
      this.droneLfo = lfo;
      this.droneLfoGain = lfoGain;

      // Continuous Ecological Ambient Layer (wind / tide / hearth / foundry / chamber air)
      if (this.noiseBuffer) {
        const ecoSrc = ctx.createBufferSource();
        ecoSrc.buffer = this.noiseBuffer;
        ecoSrc.loop = true;
        const ecoFlt = ctx.createBiquadFilter();
        const ecoSpec = this.getEcoBedSpec(this.profile.id);
        ecoFlt.type = 'bandpass';
        ecoFlt.frequency.setValueAtTime(ecoSpec.freq, now);
        ecoFlt.Q.setValueAtTime(ecoSpec.q, now);

        const ecoG = ctx.createGain();
        ecoG.gain.setValueAtTime(0.0001, now);
        ecoG.gain.linearRampToValueAtTime(ecoSpec.gain, now + 1.8);

        ecoSrc.connect(ecoFlt);
        ecoFlt.connect(ecoG);
        ecoG.connect(this.masterGain);
        if (this.reverbSend) ecoG.connect(this.reverbSend);
        ecoSrc.start(now);

        this.ecoSource = ecoSrc;
        this.ecoFilter = ecoFlt;
        this.ecoGain = ecoG;
      }
    }

    this.rescheduleAmbientPulse();
  }

  private stopAmbientBed() {
    if (this.pulseTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.pulseTimer);
      this.pulseTimer = null;
    }
    if (this.ctx && this.ambientGain) {
      const now = this.ctx.currentTime;
      try {
        this.ambientGain.gain.cancelScheduledValues(now);
        this.ambientGain.gain.setTargetAtTime(0.0001, now, 0.08);
        if (this.ecoGain) {
          this.ecoGain.gain.cancelScheduledValues(now);
          this.ecoGain.gain.setTargetAtTime(0.0001, now, 0.08);
        }
      } catch {
        // Ignore already-closed context
      }
    }
    const osc1 = this.droneOsc1;
    const osc2 = this.droneOsc2;
    const lfo = this.droneLfo;
    const ecoSrc = this.ecoSource;
    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.droneLfo = null;
    this.droneLfoGain = null;
    this.ambientFilter = null;
    this.ambientGain = null;
    this.ecoSource = null;
    this.ecoFilter = null;
    this.ecoGain = null;
    if (osc1 || osc2 || lfo || ecoSrc) {
      window.setTimeout(() => {
        try {
          osc1?.stop();
          osc2?.stop();
          lfo?.stop();
          ecoSrc?.stop();
          osc1?.disconnect();
          osc2?.disconnect();
          lfo?.disconnect();
          ecoSrc?.disconnect();
        } catch {
          // Ignore double-stop
        }
      }, 220);
    }
  }

  private rescheduleAmbientPulse() {
    if (typeof window === 'undefined') return;
    if (this.pulseTimer !== null) {
      window.clearTimeout(this.pulseTimer);
      this.pulseTimer = null;
    }
    if (!this._enabled || !this._ambientActive) return;

    const jitter = 0.8 + Math.random() * 0.45;
    const waitMs = Math.max(1500, Math.round(this.profile.pulseMs * jitter));
    this.pulseTimer = window.setTimeout(() => {
      if (this._enabled && this._ambientActive && this.ctx?.state === 'running') {
        this.triggerAmbientAccent(this.profile);
      }
      this.rescheduleAmbientPulse();
    }, waitMs);
  }

  // =========================================================================
  // LOW-LEVEL PROCEDURAL SYNTHESIS VOICES
  // =========================================================================

  private playFilteredVoice(opts: {
    freq: number;
    endFreq?: number;
    duration: number;
    attack?: number;
    type?: OscillatorType;
    gainPeak?: number;
    filterHz?: number;
    filterQ?: number;
    delay?: number;
  }) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const attack = opts.attack ?? 0.014;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = opts.type ?? 'triangle';
    osc.frequency.setValueAtTime(opts.freq, now);
    if (opts.endFreq && opts.endFreq !== opts.freq) {
      osc.frequency.exponentialRampToValueAtTime(opts.endFreq, now + opts.duration);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(opts.filterHz ?? this.profile.filterHz, now);
    filter.Q.value = opts.filterQ ?? 1.2;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gainPeak ?? 0.045, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(attack + 0.02, opts.duration));

    osc.connect(filter);
    filter.connect(gain);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime((Math.random() - 0.5) * 0.52, now);
      gain.connect(panner);
      panner.connect(this.masterGain);
      if (this.reverbSend) panner.connect(this.reverbSend);
    } else {
      gain.connect(this.masterGain);
      if (this.reverbSend) gain.connect(this.reverbSend);
    }

    osc.start(now);
    osc.stop(now + opts.duration + 0.04);
  }

  private playNoiseBurst(opts: {
    duration: number;
    filterType: BiquadFilterType;
    filterHz: number;
    filterQ?: number;
    gainPeak: number;
    attack?: number;
    delay?: number;
  }) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType;
    filter.frequency.setValueAtTime(opts.filterHz, now);
    filter.Q.value = opts.filterQ ?? 2.0;

    const gain = ctx.createGain();
    const attack = opts.attack ?? 0.006;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gainPeak, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(attack + 0.015, opts.duration));

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start(now, Math.random() * 0.4, opts.duration + 0.04);
  }

  /** Metallic bell / singing-bowl / bronze chime using inharmonic partials */
  private playBellPartials(
    baseHz: number,
    partials: [number, number][],
    duration: number,
    gainScale: number,
    delay = 0,
  ) {
    for (const [ratio, weight] of partials) {
      this.playFilteredVoice({
        freq: baseHz * ratio,
        duration: duration / Math.pow(ratio, 0.35),
        attack: 0.005,
        type: 'sine',
        gainPeak: gainScale * weight,
        filterHz: Math.min(4800, baseHz * ratio * 2.2),
        delay,
      });
    }
  }

  /** FM crystalline chime for quantum / superconductor civilizations */
  private playFmCrystal(freq: number, duration: number, gainPeak: number, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime + delay;

    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const outGain = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, now);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * 2.0, now);
    modGain.gain.setValueAtTime(freq * 0.65, now);
    modGain.gain.exponentialRampToValueAtTime(1, now + duration * 0.7);

    outGain.gain.setValueAtTime(0.0001, now);
    outGain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    outGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(outGain);
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime((Math.random() - 0.5) * 0.65, now);
      outGain.connect(panner);
      panner.connect(this.masterGain);
      if (this.reverbSend) panner.connect(this.reverbSend);
    } else {
      outGain.connect(this.masterGain);
      if (this.reverbSend) outGain.connect(this.reverbSend);
    }

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + duration + 0.04);
    mod.stop(now + duration + 0.04);
  }

  // =========================================================================
  // GENERATIVE CIVILIZATION AMBIENT ACCENTS
  // =========================================================================

  private triggerAmbientAccent(p: CivAudioProfileSpec) {
    const scale = p.scaleHz;
    const note = scale[(this.accentStep * 3 + Math.floor(Math.random() * 2)) % scale.length];
    this.accentStep += 1;

    switch (p.id) {
      case 'zen_pagoda':
        // Singing bowl chime + occasional muted wooden mokugyo tap
        this.playBellPartials(note, [[1, 1], [2.76, 0.35], [5.4, 0.14]], 2.1, 0.024);
        if (this.accentStep % 2 === 0) {
          this.playFilteredVoice({
            freq: 620,
            endFreq: 490,
            duration: 0.08,
            attack: 0.003,
            type: 'sine',
            gainPeak: 0.022,
            filterHz: 1100,
            delay: 0.65,
          });
        }
        break;

      case 'bronze_acoustic':
        // Deep bronze bell resonance with quiet chamber echo
        this.playBellPartials(note, [[1, 1], [2.03, 0.42], [3.16, 0.18]], 1.9, 0.028);
        this.playBellPartials(note, [[1, 0.45], [2.03, 0.18]], 1.2, 0.014, 0.34);
        break;

      case 'cold_steel_hive':
        // Orthogonal mechanical relay double-click + clipped pulse
        this.playNoiseBurst({
          duration: 0.032,
          filterType: 'bandpass',
          filterHz: 2100,
          filterQ: 5.5,
          gainPeak: 0.022,
        });
        this.playFilteredVoice({
          freq: note,
          duration: 0.12,
          attack: 0.004,
          type: 'square',
          gainPeak: 0.016,
          filterHz: 620,
          delay: 0.09,
        });
        break;

      case 'clockwork_guild':
        // Brass escapement tick-tock + delicate clock-tower chime
        this.playNoiseBurst({
          duration: 0.024,
          filterType: 'bandpass',
          filterHz: 3400,
          filterQ: 8,
          gainPeak: 0.02,
        });
        this.playNoiseBurst({
          duration: 0.024,
          filterType: 'bandpass',
          filterHz: 2700,
          filterQ: 8,
          gainPeak: 0.017,
          delay: 0.28,
        });
        if (this.accentStep % 2 === 0) {
          this.playBellPartials(note * 2, [[1, 1], [2.5, 0.25]], 0.9, 0.018, 0.14);
        }
        break;

      case 'steam_foundry':
        // Soft steam vent hiss + low brass boiler fifth
        this.playNoiseBurst({
          duration: 0.42,
          filterType: 'bandpass',
          filterHz: 1400,
          filterQ: 1.6,
          gainPeak: 0.016,
          attack: 0.06,
        });
        this.playFilteredVoice({
          freq: note * 0.5,
          duration: 0.85,
          attack: 0.12,
          type: 'sawtooth',
          gainPeak: 0.018,
          filterHz: 440,
          delay: 0.08,
        });
        break;

      case 'iron_curtain':
        // Solemn sub-bass brass swell + muted steel pulse
        this.playFilteredVoice({
          freq: p.droneHz * 2,
          duration: 1.4,
          attack: 0.28,
          type: 'sawtooth',
          gainPeak: 0.02,
          filterHz: 340,
        });
        break;

      case 'supercond_utopia':
        // Airy Lydian glass-harp 2-note shimmer
        this.playFmCrystal(note * 2, 1.8, 0.022, 0);
        this.playFmCrystal(scale[(this.accentStep + 2) % scale.length] * 2, 1.5, 0.016, 0.24);
        break;

      case 'moral_theocracy':
        // Pipe organ reverent fifth chord swell
        this.playFilteredVoice({
          freq: note,
          duration: 1.8,
          attack: 0.35,
          type: 'triangle',
          gainPeak: 0.022,
          filterHz: 920,
        });
        this.playFilteredVoice({
          freq: note * 1.5,
          duration: 1.7,
          attack: 0.4,
          type: 'sine',
          gainPeak: 0.016,
          filterHz: 1100,
        });
        break;

      case 'predator_usurper':
        // Tense metallic tritone gleam
        this.playBellPartials(note, [[1, 0.8], [1.414, 0.65], [2.83, 0.22]], 1.1, 0.02);
        break;

      case 'canal_astral':
        // Guqin-inspired sliding harmonic pluck
        this.playFilteredVoice({
          freq: note * 0.96,
          endFreq: note,
          duration: 1.3,
          attack: 0.01,
          type: 'sine',
          gainPeak: 0.024,
          filterHz: 1600,
        });
        this.playFilteredVoice({
          freq: note * 2,
          duration: 0.9,
          attack: 0.012,
          type: 'sine',
          gainPeak: 0.012,
          filterHz: 2400,
          delay: 0.02,
        });
        break;

      case 'eco_mycelium':
        // Wooden marimba pentatonic pair
        this.playFilteredVoice({
          freq: note,
          duration: 0.45,
          attack: 0.008,
          type: 'sine',
          gainPeak: 0.024,
          filterHz: 1200,
        });
        this.playFilteredVoice({
          freq: scale[(this.accentStep + 1) % scale.length],
          duration: 0.55,
          attack: 0.01,
          type: 'sine',
          gainPeak: 0.018,
          filterHz: 1400,
          delay: 0.22,
        });
        break;

      case 'neolithic_kiln':
        // Breathy clay xun (ocarina) note + hearth crackle
        this.playFilteredVoice({
          freq: note,
          duration: 1.1,
          attack: 0.18,
          type: 'sine',
          gainPeak: 0.024,
          filterHz: 680,
        });
        this.playNoiseBurst({
          duration: 0.035,
          filterType: 'highpass',
          filterHz: 2800,
          gainPeak: 0.012,
          delay: 0.3,
        });
        break;

      case 'maritime_guild':
        // Plucked lute fifth
        this.playFilteredVoice({
          freq: note,
          duration: 0.55,
          attack: 0.005,
          type: 'triangle',
          gainPeak: 0.024,
          filterHz: 1350,
        });
        break;

      case 'steppe_nomad':
        // Morin-khuur bowed fifth glide + soft frame-drum thump
        this.playFilteredVoice({
          freq: note * 0.94,
          endFreq: note,
          duration: 1.25,
          attack: 0.22,
          type: 'triangle',
          gainPeak: 0.024,
          filterHz: 960,
        });
        this.playFilteredVoice({
          freq: 112,
          endFreq: 68,
          duration: 0.14,
          attack: 0.004,
          type: 'sine',
          gainPeak: 0.026,
          filterHz: 320,
          delay: 0.42,
        });
        break;

      case 'megalith_chant':
        // Resonant stone-chamber vocal fifth + bronze standing chime
        this.playFilteredVoice({
          freq: note * 0.5,
          duration: 1.7,
          attack: 0.34,
          type: 'sine',
          gainPeak: 0.024,
          filterHz: 720,
        });
        this.playBellPartials(note, [[1, 0.85], [2.01, 0.32]], 1.4, 0.018, 0.18);
        break;

      case 'quantum_cyber':
      default:
        // Clean coherent FM crystal ping
        this.playFmCrystal(note * 1.5, 1.1, 0.02, 0);
        break;
    }
  }

  // =========================================================================
  // INTERACTIVE CIVILIZATION-THEMED STINGERS & FOLEY
  // =========================================================================

  /** Plays a distinctive 0.7-1.0s musical/foley motif representing the entered civilization */
  public playCivSignature(profileOverride?: CivAudioProfileSpec) {
    const p = profileOverride ?? this.profile;
    const nowMs = Date.now();
    if (nowMs - this.lastSignatureAt < 260) return;
    this.lastSignatureAt = nowMs;

    if (!this.ensureContext()) return;
    if (this._ambientActive) {
      this.startAmbientBed();
    }

    const s = p.scaleHz;
    const n0 = s[0] ?? 261.63;
    const n2 = s[Math.min(2, s.length - 1)] ?? n0 * 1.25;
    const n4 = s[Math.min(4, s.length - 1)] ?? n0 * 1.5;
    const nLast = s[s.length - 1] ?? n0 * 2;

    switch (p.id) {
      case 'zen_pagoda':
        // Wooden mokugyo knock followed by radiant singing-bowl bell
        this.playFilteredVoice({
          freq: 660,
          endFreq: 510,
          duration: 0.08,
          attack: 0.003,
          type: 'sine',
          gainPeak: 0.048,
          filterHz: 1200,
        });
        this.playBellPartials(n2, [[1, 1], [2.76, 0.42], [5.4, 0.16]], 1.45, 0.042, 0.09);
        break;

      case 'bronze_acoustic':
        // Resonant low bronze gong + fifth harmonic response
        this.playBellPartials(n0, [[1, 1], [2.03, 0.48], [3.16, 0.22]], 1.35, 0.048, 0);
        this.playBellPartials(n4, [[1, 0.8], [2.02, 0.3]], 0.95, 0.032, 0.18);
        break;

      case 'cold_steel_hive':
        // Triple orthogonal steel relay pulse
        [0, 0.085, 0.17].forEach((d, idx) => {
          this.playNoiseBurst({
            duration: 0.03,
            filterType: 'bandpass',
            filterHz: 2200 + idx * 350,
            filterQ: 6,
            gainPeak: 0.038,
            delay: d,
          });
          this.playFilteredVoice({
            freq: s[idx % s.length],
            duration: 0.12,
            attack: 0.003,
            type: 'square',
            gainPeak: 0.028,
            filterHz: 780,
            delay: d,
          });
        });
        break;

      case 'clockwork_guild':
        // Crisp brass escapement ticks + 3-note clock-tower carillon
        this.playNoiseBurst({
          duration: 0.02,
          filterType: 'bandpass',
          filterHz: 3500,
          filterQ: 7,
          gainPeak: 0.032,
        });
        this.playBellPartials(n0 * 2, [[1, 1], [2.4, 0.25]], 0.5, 0.036, 0.05);
        this.playBellPartials(n2 * 2, [[1, 1], [2.4, 0.25]], 0.55, 0.036, 0.17);
        this.playBellPartials(n4 * 2, [[1, 1], [2.4, 0.25]], 0.85, 0.04, 0.29);
        break;

      case 'steam_foundry':
        // Pressurized steam puff + warm industrial brass whistle fifth
        this.playNoiseBurst({
          duration: 0.32,
          filterType: 'bandpass',
          filterHz: 1500,
          filterQ: 1.8,
          gainPeak: 0.036,
          attack: 0.03,
        });
        this.playFilteredVoice({
          freq: n0,
          duration: 0.55,
          attack: 0.06,
          type: 'sawtooth',
          gainPeak: 0.036,
          filterHz: 620,
          delay: 0.04,
        });
        this.playFilteredVoice({
          freq: n0 * 1.5,
          duration: 0.62,
          attack: 0.08,
          type: 'triangle',
          gainPeak: 0.032,
          filterHz: 800,
          delay: 0.1,
        });
        break;

      case 'iron_curtain':
        // Heavy anvil strike + stern low brass horn
        this.playNoiseBurst({
          duration: 0.06,
          filterType: 'bandpass',
          filterHz: 950,
          filterQ: 3.5,
          gainPeak: 0.05,
        });
        this.playFilteredVoice({
          freq: p.droneHz * 2,
          duration: 0.9,
          attack: 0.08,
          type: 'sawtooth',
          gainPeak: 0.042,
          filterHz: 460,
          delay: 0.04,
        });
        this.playFilteredVoice({
          freq: p.droneHz * 2 * 1.414,
          duration: 0.8,
          attack: 0.12,
          type: 'sawtooth',
          gainPeak: 0.028,
          filterHz: 420,
          delay: 0.12,
        });
        break;

      case 'supercond_utopia':
        // Luminous ascending Lydian crystal arpeggio
        [n0, n2, n4, nLast].forEach((freq, i) => {
          this.playFmCrystal(freq * 1.5, 0.95, 0.034, i * 0.075);
        });
        break;

      case 'moral_theocracy':
        // Majestic ivory cathedral organ chord
        [n0, n2, n4, n0 * 2].forEach((freq, i) => {
          this.playFilteredVoice({
            freq,
            duration: 1.15,
            attack: 0.14 + i * 0.03,
            type: i % 2 === 0 ? 'triangle' : 'sine',
            gainPeak: 0.032,
            filterHz: 1150,
          });
        });
        break;

      case 'predator_usurper':
        // Sharp metallic slash + tritone warning chord
        this.playNoiseBurst({
          duration: 0.11,
          filterType: 'highpass',
          filterHz: 3200,
          gainPeak: 0.04,
        });
        this.playBellPartials(n0, [[1, 1], [1.414, 0.78], [2.83, 0.3]], 0.95, 0.038, 0.05);
        break;

      case 'canal_astral':
        // Flowing pentatonic guqin harmonic cascade
        [n0, n2, n4].forEach((freq, i) => {
          this.playFilteredVoice({
            freq: freq * 0.97,
            endFreq: freq,
            duration: 0.75,
            attack: 0.012,
            type: 'sine',
            gainPeak: 0.038,
            filterHz: 1650,
            delay: i * 0.11,
          });
        });
        break;

      case 'eco_mycelium':
        // Organic warm wooden marimba arpeggio
        [n0, n2, n4, nLast].forEach((freq, i) => {
          this.playFilteredVoice({
            freq,
            duration: 0.42,
            attack: 0.008,
            type: 'sine',
            gainPeak: 0.036,
            filterHz: 1350,
            delay: i * 0.08,
          });
        });
        break;

      case 'neolithic_kiln':
        // Warm clay ocarina (xun) two-note breath
        this.playFilteredVoice({
          freq: n0,
          duration: 0.48,
          attack: 0.09,
          type: 'sine',
          gainPeak: 0.044,
          filterHz: 760,
        });
        this.playFilteredVoice({
          freq: n4,
          duration: 0.65,
          attack: 0.09,
          type: 'sine',
          gainPeak: 0.04,
          filterHz: 820,
          delay: 0.18,
        });
        break;

      case 'maritime_guild':
        // Plucked wooden lute cadence
        [n0, n2, n4].forEach((freq, i) => {
          this.playFilteredVoice({
            freq,
            duration: 0.45,
            attack: 0.006,
            type: 'triangle',
            gainPeak: 0.038,
            filterHz: 1500,
            delay: i * 0.09,
          });
        });
        break;

      case 'steppe_nomad':
        // Frame-drum double beat + open-steppe bowed fifth glide
        this.playFilteredVoice({
          freq: 120,
          endFreq: 72,
          duration: 0.14,
          attack: 0.004,
          type: 'sine',
          gainPeak: 0.048,
          filterHz: 340,
        });
        this.playFilteredVoice({
          freq: n0 * 0.94,
          endFreq: n0,
          duration: 0.85,
          attack: 0.14,
          type: 'triangle',
          gainPeak: 0.04,
          filterHz: 1050,
          delay: 0.08,
        });
        this.playFilteredVoice({
          freq: n4,
          duration: 0.9,
          attack: 0.16,
          type: 'sine',
          gainPeak: 0.032,
          filterHz: 1200,
          delay: 0.2,
        });
        break;

      case 'megalith_chant':
        // Deep stone-ring resonant fifth + bronze stele strike
        this.playFilteredVoice({
          freq: n0 * 0.5,
          duration: 1.1,
          attack: 0.18,
          type: 'sine',
          gainPeak: 0.042,
          filterHz: 780,
        });
        this.playBellPartials(n2, [[1, 1], [2.02, 0.36], [3.01, 0.16]], 1.2, 0.038, 0.12);
        break;

      case 'quantum_cyber':
      default:
        // Coherent quantum harmonic shimmer
        this.playFmCrystal(n0 * 1.5, 0.7, 0.032, 0);
        this.playFmCrystal(n4 * 1.5, 0.85, 0.034, 0.09);
        this.playFmCrystal(nLast * 1.5, 0.95, 0.028, 0.18);
        break;
    }
  }

  /** Material-matched toggle foley for plucking or restoring historical inventions */
  public playToggle(active: boolean, profileOverride?: CivAudioProfileSpec) {
    const p = profileOverride ?? this.profile;
    if (!this.ensureContext()) return;
    if (this._ambientActive) {
      this.startAmbientBed();
    }

    const s = p.scaleHz;
    const low = s[0] ?? 240;
    const high = s[Math.min(3, s.length - 1)] ?? 440;
    const f1 = active ? low : high;
    const f2 = active ? high : low;

    switch (p.foleyKind) {
      case 'clay':
        // Hollow ceramic knock
        this.playFilteredVoice({
          freq: active ? 420 : 320,
          endFreq: active ? 520 : 220,
          duration: 0.09,
          attack: 0.004,
          type: 'sine',
          gainPeak: 0.055,
          filterHz: 840,
        });
        break;

      case 'wood':
        // Crisp wooden mokugyo knock
        this.playFilteredVoice({
          freq: active ? 760 : 540,
          endFreq: active ? 620 : 410,
          duration: 0.075,
          attack: 0.003,
          type: 'sine',
          gainPeak: 0.052,
          filterHz: 1300,
        });
        break;

      case 'bronze':
        // Small struck bronze chime
        this.playBellPartials(f2, [[1, 1], [2.04, 0.45]], 0.34, 0.04);
        break;

      case 'steel':
        // Crisp metallic relay clank
        this.playNoiseBurst({
          duration: 0.038,
          filterType: 'bandpass',
          filterHz: active ? 2600 : 1500,
          filterQ: 5,
          gainPeak: 0.045,
        });
        this.playFilteredVoice({
          freq: f2,
          duration: 0.09,
          attack: 0.003,
          type: 'square',
          gainPeak: 0.028,
          filterHz: 900,
          delay: 0.015,
        });
        break;

      case 'brass':
        // Clockwork brass ratchet double-tick
        this.playNoiseBurst({
          duration: 0.022,
          filterType: 'bandpass',
          filterHz: 3600,
          filterQ: 7,
          gainPeak: 0.04,
        });
        this.playFilteredVoice({
          freq: f2 * 1.5,
          duration: 0.12,
          attack: 0.004,
          type: 'triangle',
          gainPeak: 0.038,
          filterHz: 2100,
          delay: 0.035,
        });
        break;

      case 'steam':
        // Short pneumatic steam valve puff + brass click
        this.playNoiseBurst({
          duration: 0.14,
          filterType: 'bandpass',
          filterHz: active ? 1900 : 1100,
          filterQ: 2,
          gainPeak: 0.038,
        });
        this.playFilteredVoice({
          freq: f2,
          duration: 0.14,
          attack: 0.01,
          type: 'sawtooth',
          gainPeak: 0.026,
          filterHz: 680,
          delay: 0.02,
        });
        break;

      case 'crystal':
        // Glass-harp crystalline tap
        this.playFmCrystal(f2 * 1.5, 0.36, 0.042);
        break;

      case 'organ':
        // Soft pipe-organ fifth puff
        this.playFilteredVoice({
          freq: f1,
          duration: 0.24,
          attack: 0.025,
          type: 'triangle',
          gainPeak: 0.038,
          filterHz: 1100,
        });
        this.playFilteredVoice({
          freq: f2,
          duration: 0.28,
          attack: 0.03,
          type: 'sine',
          gainPeak: 0.032,
          filterHz: 1200,
          delay: 0.03,
        });
        break;

      case 'synth':
      default:
        this.playFmCrystal(f1 * 1.25, 0.14, 0.032, 0);
        this.playFmCrystal(f2 * 1.5, 0.22, 0.036, 0.045);
        break;
    }
  }

  /** Plays an epoch transition phrase in the active civilization's scale & era pitch */
  public playEpochAdvance(epoch = 3, profileOverride?: CivAudioProfileSpec) {
    const p = profileOverride ?? this.profile;
    if (!this.ensureContext()) return;
    if (this._ambientActive) {
      this.startAmbientBed();
    }

    const s = p.scaleHz;
    const idx = Math.max(0, Math.min(s.length - 2, epoch - 1));
    const fA = s[idx] ?? 329.63;
    const fB = s[Math.min(s.length - 1, idx + 1)] ?? fA * 1.25;

    if (p.foleyKind === 'crystal' || p.foleyKind === 'synth') {
      this.playFmCrystal(fA * 1.25, 0.34, 0.038, 0);
      this.playFmCrystal(fB * 1.5, 0.48, 0.04, 0.075);
    } else if (p.foleyKind === 'bronze') {
      this.playBellPartials(fA, [[1, 1], [2.03, 0.35]], 0.45, 0.036, 0);
      this.playBellPartials(fB, [[1, 1], [2.03, 0.35]], 0.65, 0.04, 0.08);
    } else {
      this.playFilteredVoice({
        freq: fA,
        duration: 0.22,
        attack: 0.012,
        type: p.wave,
        gainPeak: 0.042,
        filterHz: p.filterHz,
      });
      this.playFilteredVoice({
        freq: fB,
        duration: 0.34,
        attack: 0.014,
        type: p.wave === 'square' ? 'triangle' : p.wave,
        gainPeak: 0.045,
        filterHz: p.filterHz * 1.15,
        delay: 0.075,
      });
    }
  }

  public playEnzymeFlip(profileOverride?: CivAudioProfileSpec) {
    const p = profileOverride ?? this.profile;
    if (!this.ensureContext()) return;
    const root = p.droneHz * 2;
    this.playFilteredVoice({
      freq: root,
      duration: 0.24,
      type: 'sawtooth',
      gainPeak: 0.038,
      filterHz: 620,
    });
    this.playFilteredVoice({
      freq: root * 1.414,
      duration: 0.28,
      type: 'triangle',
      gainPeak: 0.042,
      filterHz: 950,
      delay: 0.09,
    });
    this.playFilteredVoice({
      freq: root * 2,
      duration: 0.36,
      type: 'sine',
      gainPeak: 0.044,
      filterHz: 1400,
      delay: 0.18,
    });
  }

  public playMutation(profileOverride?: CivAudioProfileSpec) {
    const p = profileOverride ?? this.profile;
    if (!this.ensureContext()) return;
    if (this._ambientActive) {
      this.startAmbientBed();
    }
    const s = p.scaleHz;
    [0, 2, s.length - 1].forEach((idx, i) => {
      const freq = s[Math.min(idx, s.length - 1)] ?? 440;
      if (p.foleyKind === 'crystal' || p.foleyKind === 'synth') {
        this.playFmCrystal(freq * 1.33, 0.35, 0.036, i * 0.06);
      } else {
        this.playFilteredVoice({
          freq,
          duration: 0.24 + i * 0.06,
          type: p.wave === 'square' ? 'triangle' : p.wave,
          gainPeak: 0.04,
          filterHz: p.filterHz * 1.1,
          delay: i * 0.06,
        });
      }
    });
  }

  public playReset(profileOverride?: CivAudioProfileSpec) {
    const p = profileOverride ?? this.profile;
    if (!this.ensureContext()) return;
    const s = p.scaleHz;
    const fHigh = s[Math.min(3, s.length - 1)] ?? 392;
    const fLow = s[0] ?? 261.63;
    this.playFilteredVoice({
      freq: fHigh,
      duration: 0.14,
      type: 'triangle',
      gainPeak: 0.038,
      filterHz: 1100,
    });
    this.playFilteredVoice({
      freq: fLow,
      duration: 0.22,
      type: 'sine',
      gainPeak: 0.04,
      filterHz: 900,
      delay: 0.07,
    });
  }

  /** Cinematic sub-bass impact + resonant bronze/obsidian shock for Crossroads crises & mutations */
  public playCrisisImpact() {
    if (!this.ensureContext()) return;
    // Deep sub-bass drop 62Hz -> 27Hz
    this.playFilteredVoice({
      freq: 62,
      endFreq: 27,
      duration: 1.15,
      attack: 0.012,
      type: 'sine',
      gainPeak: 0.12,
      filterHz: 220,
    });
    // Resonant low metallic tension chord
    this.playBellPartials(110, [[1, 0.85], [1.414, 0.6], [2.76, 0.25]], 1.8, 0.045, 0.03);
    this.playNoiseBurst({
      duration: 0.36,
      filterType: 'bandpass',
      filterHz: 480,
      filterQ: 1.5,
      gainPeak: 0.042,
      attack: 0.01,
    });
  }

  private lastScaleNoteAt = 0;

  /**
   * Musical Scale Toy Foley: hovering or clicking buildings on the 3D island plays a
   * delicate note locked to the active civilization's scale, turning the world into a living instrument.
   */
  public playScaleNote(normalizedPitch: number, mode: 'hover' | 'click' = 'click') {
    if (!this.ensureContext()) return;
    const nowMs = performance.now();
    const cooldown = mode === 'hover' ? 115 : 40;
    if (nowMs - this.lastScaleNoteAt < cooldown) return;
    this.lastScaleNoteAt = nowMs;

    const p = this.profile;
    const scale = p.scaleHz.length > 0 ? p.scaleHz : [261.63, 293.66, 329.63, 392.0, 440.0];
    const clamped = Math.max(0, Math.min(0.999, normalizedPitch));
    const idx = Math.floor(clamped * scale.length);
    const octaveMul = clamped > 0.72 ? 2 : 1;
    const freq = (scale[idx] ?? 329.63) * octaveMul;

    if (mode === 'hover') {
      this.playFilteredVoice({
        freq,
        duration: 0.16,
        attack: 0.008,
        type: 'sine',
        gainPeak: 0.014,
        filterHz: Math.min(1800, p.filterHz * 1.1),
      });
      return;
    }

    if (p.foleyKind === 'brass' || p.foleyKind === 'organ') {
      this.playBellPartials(freq, [[1, 0.9], [2.01, 0.36], [2.98, 0.16]], 0.75, 0.036, 0);
    } else if (p.foleyKind === 'crystal' || p.foleyKind === 'synth') {
      this.playFmCrystal(freq * 1.5, 0.42, 0.032, 0);
    } else {
      this.playFilteredVoice({
        freq,
        duration: 0.34,
        attack: 0.008,
        type: p.wave === 'sawtooth' ? 'triangle' : p.wave,
        gainPeak: 0.04,
        filterHz: Math.min(2200, p.filterHz * 1.25),
      });
    }
  }

  /** God-Hand Meteor Strike: whistling sky descent -> tectonic sub-bass boom -> scattering debris */
  public playMeteorImpact() {
    if (!this.ensureContext()) return;
    // 1. Brief whistling sky streak
    this.playFilteredVoice({
      freq: 980,
      endFreq: 165,
      duration: 0.24,
      attack: 0.01,
      type: 'sine',
      gainPeak: 0.036,
      filterHz: 1400,
    });
    // 2. Sub-bass seismic slam at impact moment (0.18s)
    this.playFilteredVoice({
      freq: 86,
      endFreq: 26,
      duration: 0.95,
      attack: 0.008,
      type: 'sine',
      gainPeak: 0.145,
      filterHz: 240,
      delay: 0.17,
    });
    // 3. Fiery shockwave crackle & stone debris scatter
    this.playNoiseBurst({
      duration: 0.45,
      filterType: 'lowpass',
      filterHz: 780,
      filterQ: 1.1,
      gainPeak: 0.072,
      attack: 0.008,
      delay: 0.17,
    });
    this.playBellPartials(124, [[1, 0.8], [1.41, 0.52], [2.62, 0.22]], 1.35, 0.04, 0.19);
  }

  /** God-Hand Blessing Spark: shimmering 4-note ascending civilization-scale arpeggio */
  public playBlessingSpark() {
    if (!this.ensureContext()) return;
    const s = this.profile.scaleHz.length >= 4 ? this.profile.scaleHz : [261.63, 329.63, 392.0, 523.25];
    const indices = [0, 1, 2, Math.min(4, s.length - 1)];
    indices.forEach((idx, i) => {
      const f = (s[idx % s.length] ?? 329.63) * (i === 3 ? 2 : 1);
      this.playFmCrystal(f, 0.58 + i * 0.1, 0.028, i * 0.065);
      this.playFilteredVoice({
        freq: f * 0.5,
        duration: 0.65,
        attack: 0.02,
        type: 'sine',
        gainPeak: 0.022,
        filterHz: 1600,
        delay: i * 0.065,
      });
    });
  }

  /** God-Hand Whisper Sonar: resonant acoustic ping sweeping across the city */
  public playWhisperSonar() {
    if (!this.ensureContext()) return;
    const root = (this.profile.scaleHz[2] ?? 392) * 1.5;
    this.playBellPartials(root, [[1, 1.0], [2.0, 0.25]], 1.25, 0.036, 0);
    this.playFilteredVoice({
      freq: root * 0.5,
      endFreq: root * 0.75,
      duration: 0.75,
      attack: 0.04,
      type: 'sine',
      gainPeak: 0.025,
      filterHz: 1200,
      delay: 0.06,
    });
    this.playNoiseBurst({
      duration: 0.5,
      filterType: 'bandpass',
      filterHz: 1450,
      filterQ: 3.2,
      gainPeak: 0.018,
      attack: 0.08,
      delay: 0.04,
    });
  }

  /** Subtle herald chime when a live interactive Omen surfaces on the 3D island */
  public playOmenChime(isCrisis: boolean) {
    if (!this.ensureContext()) return;
    const s = this.profile.scaleHz;
    const f1 = s[0] ?? 261.63;
    const f2 = isCrisis ? f1 * 1.414 : (s[Math.min(2, s.length - 1)] ?? 392);
    this.playBellPartials(f1 * 1.5, [[1, 0.9], [2.0, 0.3]], 0.85, 0.028, 0);
    this.playBellPartials(f2 * 1.5, [[1, 0.85], [2.0, 0.25]], 0.95, 0.026, 0.14);
  }

  /** Dramatic courtroom gavel strike when entering the final Mirror Verdict */
  public playGavelStrike() {
    if (!this.ensureContext()) return;
    this.playFilteredVoice({
      freq: 145,
      endFreq: 48,
      duration: 0.28,
      attack: 0.004,
      type: 'triangle',
      gainPeak: 0.18,
      filterHz: 420,
    });
    this.playNoiseBurst({
      duration: 0.14,
      filterType: 'bandpass',
      filterHz: 620,
      filterQ: 2.2,
      gainPeak: 0.09,
      attack: 0.003,
    });
    this.playBellPartials(196, [[1, 0.7], [1.5, 0.35], [2.4, 0.15]], 1.4, 0.036, 0.02);
  }

  /** Crisp typewriter double-tick when the Mirror Narrator exposes the player */
  public playMirrorQuip() {
    if (!this.ensureContext()) return;
    this.playFilteredVoice({
      freq: 780,
      endFreq: 660,
      duration: 0.055,
      attack: 0.003,
      type: 'square',
      gainPeak: 0.018,
      filterHz: 1800,
    });
    this.playFilteredVoice({
      freq: 520,
      endFreq: 410,
      duration: 0.07,
      attack: 0.003,
      type: 'triangle',
      gainPeak: 0.024,
      filterHz: 1400,
      delay: 0.065,
    });
  }

  /** Reigns-style card swipe + wax stamp thud */
  public playCardSwipe(dir: 'left' | 'right') {
    if (!this.ensureContext()) return;
    this.playNoiseBurst({
      duration: 0.11,
      filterType: 'highpass',
      filterHz: dir === 'left' ? 1100 : 1600,
      filterQ: 1.4,
      gainPeak: 0.045,
      attack: 0.008,
    });
    this.playFilteredVoice({
      freq: dir === 'left' ? 175 : 220,
      endFreq: 72,
      duration: 0.16,
      attack: 0.004,
      type: 'sine',
      gainPeak: 0.085,
      filterHz: 480,
      delay: 0.06,
    });
  }

  /** Grand verdict fanfare chord scaled to ending rarity */
  public playEndingFanfare(rarity: 'EX' | 'UR' | 'SSR' | 'R') {
    if (!this.ensureContext()) return;
    const notes =
      rarity === 'EX'
        ? [220, 329.63, 415.3, 493.88, 659.25]
        : rarity === 'UR'
          ? [233.08, 293.66, 349.23, 466.16]
          : [196, 233.08, 293.66, 392];
    notes.forEach((hz, idx) => {
      this.playBellPartials(hz, [[1, 0.85], [2.0, 0.22]], 2.1, 0.032, idx * 0.09);
    });
  }
}

export const soundFx = new CivilizationSoundEngine();
