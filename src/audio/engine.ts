import {
  AudioEffectConfig,
  Clip,
  DrumPadConfig,
  DrumRackConfig,
  NoteEvent,
  SynthConfig,
  Track,
} from '../types';

// Helper to create synthetic reverb impulse response
function createReverbImpulseResponse(
  ctx: AudioContext,
  durationSeconds: number,
  decay: number
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * Math.max(0.2, durationSeconds));
  const impulse = ctx.createBuffer(2, length, sampleRate);
  const left = impulse.getChannelData(0);
  const right = impulse.getChannelData(1);

  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const factor = Math.exp(-t * (10 / Math.max(0.1, decay)));
    left[i] = (Math.random() * 2 - 1) * factor;
    right[i] = (Math.random() * 2 - 1) * factor;
  }
  return impulse;
}

// Helper to create distortion curve for Saturator
function makeDistortionCurve(amount: number): Float32Array {
  const k = Math.max(0.1, amount * 50);
  const n = 44100;
  const curve = new Float32Array(n);
  const deg = Math.PI / 180;
  for (let i = 0; i < n; ++i) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
  }
  return curve;
}

// Track audio routing nodes
interface TrackAudioNodes {
  inputGain: GainNode;
  fxNodes: {
    filter?: BiquadFilterNode;
    delay?: DelayNode;
    delayFeedback?: GainNode;
    delayWet?: GainNode;
    reverbConvolver?: ConvolverNode;
    reverbWet?: GainNode;
    saturatorShaper?: WaveShaperNode;
    saturatorWet?: GainNode;
  };
  volumeGain: GainNode;
  panner: StereoPannerNode;
  muteGain: GainNode;
  sendAGain: GainNode;
  sendBGain: GainNode;
  analyser: AnalyserNode;
}

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterLimiter: DynamicsCompressorNode | null = null;
  private masterAnalyser: AnalyserNode | null = null;

  // Sends
  private returnAGain: GainNode | null = null; // Reverb Return
  private returnBGain: GainNode | null = null; // Delay Return
  private returnAReverb: ConvolverNode | null = null;
  private returnBDelay: DelayNode | null = null;
  private returnBDelayFeedback: GainNode | null = null;

  // Tracks
  private trackNodes: Map<string, TrackAudioNodes> = new Map();

  // Active voices map (for MIDI note-offs if needed)
  private activeVoices: Map<string, { stop: (time: number) => void }> = new Map();

  // Scheduler state
  private isRunning: boolean = false;
  private bpm: number = 124;
  private schedulerTimerId: number | null = null;
  private nextNoteTime: number = 0;
  private current16thStep: number = 0;
  private scheduleAheadTime: number = 0.1; // 100ms
  private lookaheadInterval: number = 25; // 25ms

  // Transport callback
  private onStepTick?: (step: number, bar: number, beat: number, subBeat: number) => void;
  private metronomeEnabled: boolean = false;

  // Cached project tracks for scheduled playback
  private tracksSnapshot: Track[] = [];

  constructor() {
    // AudioContext will be created / resumed on first user action
  }

  private initContextIfNeeded(): AudioContext {
    if (!this.ctx) {
      const AudioContextClass =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();

      // Master bus
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);

      this.masterLimiter = this.ctx.createDynamicsCompressor();
      this.masterLimiter.threshold.setValueAtTime(-1.0, this.ctx.currentTime);
      this.masterLimiter.knee.setValueAtTime(6.0, this.ctx.currentTime);
      this.masterLimiter.ratio.setValueAtTime(12.0, this.ctx.currentTime);
      this.masterLimiter.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.masterLimiter.release.setValueAtTime(0.1, this.ctx.currentTime);

      this.masterAnalyser = this.ctx.createAnalyser();
      this.masterAnalyser.fftSize = 256;
      this.masterAnalyser.smoothingTimeConstant = 0.6;

      this.masterGain.connect(this.masterLimiter);
      this.masterLimiter.connect(this.masterAnalyser);
      this.masterAnalyser.connect(this.ctx.destination);

      // Return Bus A: Master Reverb
      this.returnAGain = this.ctx.createGain();
      this.returnAReverb = this.ctx.createConvolver();
      this.returnAReverb.buffer = createReverbImpulseResponse(this.ctx, 2.5, 2.0);
      this.returnAGain.connect(this.returnAReverb);
      this.returnAReverb.connect(this.masterGain);

      // Return Bus B: Master Ping-Pong / Stereo Delay
      this.returnBGain = this.ctx.createGain();
      this.returnBDelay = this.ctx.createDelay(1.5);
      this.returnBDelay.delayTime.setValueAtTime(0.32, this.ctx.currentTime);
      this.returnBDelayFeedback = this.ctx.createGain();
      this.returnBDelayFeedback.gain.setValueAtTime(0.45, this.ctx.currentTime);

      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.setValueAtTime(3200, this.ctx.currentTime);

      this.returnBGain.connect(this.returnBDelay);
      this.returnBDelay.connect(delayFilter);
      delayFilter.connect(this.returnBDelayFeedback);
      this.returnBDelayFeedback.connect(this.returnBDelay);
      delayFilter.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    return this.ctx;
  }

  public resume(): void {
    this.initContextIfNeeded();
  }

  public setMetronome(enabled: boolean): void {
    this.metronomeEnabled = enabled;
  }

  public setMasterVolume(vol: number): void {
    const ctx = this.initContextIfNeeded();
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1.2, vol)), ctx.currentTime);
    }
  }

  public setBpm(newBpm: number): void {
    this.bpm = Math.max(40, Math.min(300, newBpm));
  }

  public setOnStepTick(callback: (step: number, bar: number, beat: number, subBeat: number) => void): void {
    this.onStepTick = callback;
  }

  public syncTracks(tracks: Track[]): void {
    const ctx = this.initContextIfNeeded();
    this.tracksSnapshot = tracks;

    // Build or update audio nodes for each track
    for (const track of tracks) {
      let nodes = this.trackNodes.get(track.id);
      if (!nodes) {
        // Create routing nodes for this track
        const inputGain = ctx.createGain();
        const volumeGain = ctx.createGain();
        const panner = ctx.createStereoPanner();
        const muteGain = ctx.createGain();
        const sendAGain = ctx.createGain();
        const sendBGain = ctx.createGain();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.5;

        // Build FX chain or direct connection
        inputGain.connect(volumeGain);
        volumeGain.connect(panner);
        panner.connect(muteGain);

        // Mute gain feeds master and analyser
        muteGain.connect(this.masterGain!);
        muteGain.connect(analyser);

        // Sends
        muteGain.connect(sendAGain);
        sendAGain.connect(this.returnAGain!);

        muteGain.connect(sendBGain);
        sendBGain.connect(this.returnBGain!);

        nodes = {
          inputGain,
          fxNodes: {},
          volumeGain,
          panner,
          muteGain,
          sendAGain,
          sendBGain,
          analyser,
        };
        this.trackNodes.set(track.id, nodes);
      }

      // Update parameters
      const effectiveVol = track.volume;
      nodes.volumeGain.gain.setValueAtTime(effectiveVol, ctx.currentTime);
      nodes.panner.pan.setValueAtTime(Math.max(-1, Math.min(1, track.pan)), ctx.currentTime);

      const isMuted = track.mute || (tracks.some((t) => t.solo) && !track.solo);
      nodes.muteGain.gain.setValueAtTime(isMuted ? 0 : 1, ctx.currentTime);

      nodes.sendAGain.gain.setValueAtTime(track.sendA, ctx.currentTime);
      nodes.sendBGain.gain.setValueAtTime(track.sendB, ctx.currentTime);
    }
  }

  // Real-time Peak Meter retrieval for LED display
  public getTrackMeterLevel(trackId: string): number {
    const nodes = this.trackNodes.get(trackId);
    if (!nodes) return 0;
    const buffer = new Float32Array(nodes.analyser.fftSize);
    nodes.analyser.getFloatTimeDomainData(buffer);
    let peak = 0;
    for (let i = 0; i < buffer.length; i++) {
      const val = Math.abs(buffer[i]);
      if (val > peak) peak = val;
    }
    return peak;
  }

  public getMasterMeterLevel(): number {
    if (!this.masterAnalyser) return 0;
    const buffer = new Float32Array(this.masterAnalyser.fftSize);
    this.masterAnalyser.getFloatTimeDomainData(buffer);
    let peak = 0;
    for (let i = 0; i < buffer.length; i++) {
      const val = Math.abs(buffer[i]);
      if (val > peak) peak = val;
    }
    return peak;
  }

  // Trigger synthesized drum sound
  public triggerDrumSound(
    pad: DrumPadConfig,
    trackId?: string,
    velocity: number = 100,
    timeOffset: number = 0
  ): void {
    const ctx = this.initContextIfNeeded();
    const time = ctx.currentTime + timeOffset;
    const dest = trackId && this.trackNodes.has(trackId)
      ? this.trackNodes.get(trackId)!.inputGain
      : this.masterGain!;

    const velScale = (velocity / 127) * (pad.volume ?? 1);

    switch (pad.type) {
      case 'kick': {
        // Deep punchy 808/909 kick
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const pitchBend = Math.pow(2, (pad.pitch || 0) / 12);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(140 * pitchBend, time);
        osc.frequency.exponentialRampToValueAtTime(45 * pitchBend, time + 0.08);
        osc.frequency.exponentialRampToValueAtTime(30 * pitchBend, time + 0.3 * (pad.decay || 1));

        gain.gain.setValueAtTime(1.1 * velScale, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.4 * (pad.decay || 1));

        // Click transient
        const clickOsc = ctx.createOscillator();
        const clickGain = ctx.createGain();
        clickOsc.type = 'triangle';
        clickOsc.frequency.setValueAtTime(450, time);
        clickGain.gain.setValueAtTime(0.5 * velScale, time);
        clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.02);

        clickOsc.connect(clickGain);
        clickGain.connect(dest);
        clickOsc.start(time);
        clickOsc.stop(time + 0.025);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(time);
        osc.stop(time + 0.45 * (pad.decay || 1));
        break;
      }

      case 'snare': {
        // Body tone
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        const pitchBend = Math.pow(2, (pad.pitch || 0) / 12);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220 * pitchBend, time);
        osc.frequency.exponentialRampToValueAtTime(120 * pitchBend, time + 0.1);
        oscGain.gain.setValueAtTime(0.7 * velScale, time);
        oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
        osc.connect(oscGain);
        oscGain.connect(dest);
        osc.start(time);
        osc.stop(time + 0.2);

        // Noise snap
        const noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
        const noiseData = noiseBuffer.getChannelData(0);
        for (let i = 0; i < noiseData.length; i++) {
          noiseData[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1800, time);
        filter.Q.setValueAtTime(1.2, time);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.9 * velScale, time);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.22 * (pad.decay || 1));

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(dest);
        noise.start(time);
        noise.stop(time + 0.25 * (pad.decay || 1));
        break;
      }

      case 'hihat_c':
      case 'hihat_o': {
        // Metallic cluster / filtered noise
        const isOpen = pad.type === 'hihat_o';
        const decayTime = isOpen ? 0.35 * (pad.decay || 1) : 0.06 * (pad.decay || 1);

        const noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.4), ctx.sampleRate);
        const noiseData = noiseBuffer.getChannelData(0);
        for (let i = 0; i < noiseData.length; i++) {
          noiseData[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;

        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(7500, time);

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(10500, time);
        bp.Q.setValueAtTime(3.0, time);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime((isOpen ? 0.7 : 0.8) * velScale, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + decayTime);

        noise.connect(hp);
        hp.connect(bp);
        bp.connect(gain);
        gain.connect(dest);
        noise.start(time);
        noise.stop(time + decayTime + 0.02);
        break;
      }

      case 'clap': {
        // Multi-burst handclap
        const burstTimes = [0, 0.012, 0.024];
        burstTimes.forEach((bTime) => {
          const noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.02), ctx.sampleRate);
          const data = noiseBuffer.getChannelData(0);
          for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
          const noise = ctx.createBufferSource();
          noise.buffer = noiseBuffer;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(1400, time + bTime);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.7 * velScale, time + bTime);
          g.gain.exponentialRampToValueAtTime(0.001, time + bTime + 0.018);
          noise.connect(filter);
          filter.connect(g);
          g.connect(dest);
          noise.start(time + bTime);
          noise.stop(time + bTime + 0.02);
        });

        // Main tail
        const tailBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
        const tailData = tailBuffer.getChannelData(0);
        for (let i = 0; i < tailData.length; i++) tailData[i] = Math.random() * 2 - 1;
        const tail = ctx.createBufferSource();
        tail.buffer = tailBuffer;
        const tailFilter = ctx.createBiquadFilter();
        tailFilter.type = 'bandpass';
        tailFilter.frequency.setValueAtTime(1200, time + 0.035);
        const tailGain = ctx.createGain();
        tailGain.gain.setValueAtTime(0.85 * velScale, time + 0.035);
        tailGain.gain.exponentialRampToValueAtTime(0.001, time + 0.22 * (pad.decay || 1));
        tail.connect(tailFilter);
        tailFilter.connect(tailGain);
        tailGain.connect(dest);
        tail.start(time + 0.035);
        tail.stop(time + 0.25 * (pad.decay || 1));
        break;
      }

      case 'tom': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const baseFreq = 95 * Math.pow(2, (pad.pitch || 0) / 12);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * 1.8, time);
        osc.frequency.exponentialRampToValueAtTime(baseFreq, time + 0.12);
        gain.gain.setValueAtTime(0.9 * velScale, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35 * (pad.decay || 1));
        osc.connect(gain);
        gain.connect(dest);
        osc.start(time);
        osc.stop(time + 0.38 * (pad.decay || 1));
        break;
      }

      case 'rim':
      case 'perc': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800 * Math.pow(2, (pad.pitch || 0) / 12), time);
        gain.gain.setValueAtTime(0.7 * velScale, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05 * (pad.decay || 1));
        osc.connect(gain);
        gain.connect(dest);
        osc.start(time);
        osc.stop(time + 0.06 * (pad.decay || 1));
        break;
      }
    }
  }

  // Convert MIDI note number to frequency in Hz (60 = C4 = 261.63Hz)
  private midiToFreq(midiNote: number): number {
    return 440 * Math.pow(2, (midiNote - 69) / 12);
  }

  // Trigger a synth note
  public triggerSynthNote(
    synth: SynthConfig,
    midiNote: number,
    velocity: number = 100,
    durationSeconds: number = 0.4,
    trackId?: string,
    timeOffset: number = 0
  ): void {
    const ctx = this.initContextIfNeeded();
    const startTime = ctx.currentTime + timeOffset;
    const dest = trackId && this.trackNodes.has(trackId)
      ? this.trackNodes.get(trackId)!.inputGain
      : this.masterGain!;

    const baseFreq = this.midiToFreq(midiNote);
    const velScale = (velocity / 127) * 0.45;

    // Voice Gain Envelope
    const envGain = ctx.createGain();
    const attackTime = Math.max(0.003, synth.attack || 0.01);
    const decayTime = Math.max(0.01, synth.decay || 0.2);
    const sustainLevel = Math.max(0.001, Math.min(1.0, (synth.sustain ?? 0.7) * velScale));
    const releaseTime = Math.max(0.02, synth.release || 0.25);

    // Filter Node
    const filter = ctx.createBiquadFilter();
    filter.type = synth.filterType || 'lowpass';
    const baseCutoff = Math.max(40, Math.min(18000, synth.filterCutoff || 2500));
    filter.frequency.setValueAtTime(baseCutoff, startTime);
    filter.Q.setValueAtTime(Math.max(0.1, Math.min(18, synth.filterResonance || 1.5)), startTime);

    // Filter Envelope modulation
    const envMod = synth.filterEnvMod ?? 0.5;
    if (envMod > 0) {
      const peakFreq = Math.min(18000, baseCutoff + envMod * 8000);
      filter.frequency.exponentialRampToValueAtTime(peakFreq, startTime + attackTime);
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, baseCutoff + envMod * 1500),
        startTime + attackTime + decayTime
      );
    }

    // Connect voice: Oscillators -> Filter -> Envelope Gain -> Track Output
    filter.connect(envGain);
    envGain.connect(dest);

    // Envelope stage
    envGain.gain.setValueAtTime(0.0001, startTime);
    envGain.gain.linearRampToValueAtTime(velScale, startTime + attackTime);
    envGain.gain.exponentialRampToValueAtTime(sustainLevel, startTime + attackTime + decayTime);

    const noteOffTime = startTime + Math.max(0.08, durationSeconds);
    envGain.gain.setValueAtTime(sustainLevel, noteOffTime);
    envGain.gain.exponentialRampToValueAtTime(0.0001, noteOffTime + releaseTime);

    // Osc 1
    const osc1 = ctx.createOscillator();
    osc1.type = synth.osc1Wave || 'sawtooth';
    const osc1Freq = baseFreq * Math.pow(2, synth.osc1Octave || 0);
    osc1.frequency.setValueAtTime(osc1Freq, startTime);
    osc1.detune.setValueAtTime(synth.osc1Detune || 0, startTime);
    osc1.connect(filter);
    osc1.start(startTime);
    osc1.stop(noteOffTime + releaseTime + 0.05);

    // Osc 2
    if ((synth.osc2Mix ?? 0.5) > 0.02) {
      const osc2 = ctx.createOscillator();
      const osc2Gain = ctx.createGain();
      osc2.type = synth.osc2Wave || 'square';
      const osc2Freq = baseFreq * Math.pow(2, synth.osc2Octave || 0);
      osc2.frequency.setValueAtTime(osc2Freq, startTime);
      osc2.detune.setValueAtTime(synth.osc2Detune || 7, startTime);
      osc2Gain.gain.setValueAtTime(synth.osc2Mix ?? 0.5, startTime);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      osc2.start(startTime);
      osc2.stop(noteOffTime + releaseTime + 0.05);
    }

    // Sub Oscillator
    if ((synth.subOscMix ?? 0.3) > 0.02) {
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(baseFreq * 0.5, startTime);
      subGain.gain.setValueAtTime(synth.subOscMix ?? 0.3, startTime);
      subOsc.connect(subGain);
      subGain.connect(filter);
      subOsc.start(startTime);
      subOsc.stop(noteOffTime + releaseTime + 0.05);
    }
  }

  // Metronome Beep
  private playMetronomeClick(time: number, isDownbeat: boolean): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(isDownbeat ? 1600 : 900, time);
    gain.gain.setValueAtTime(0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.05);
  }

  // Lookahead Scheduler
  public start(bpm: number, startStep: number = 0): void {
    const ctx = this.initContextIfNeeded();
    this.bpm = bpm;
    this.isRunning = true;
    this.current16thStep = startStep;
    this.nextNoteTime = ctx.currentTime + 0.05;

    if (this.schedulerTimerId) {
      clearInterval(this.schedulerTimerId);
    }

    this.schedulerTimerId = window.setInterval(() => {
      this.schedulerLoop();
    }, this.lookaheadInterval);
  }

  public stop(): void {
    this.isRunning = false;
    if (this.schedulerTimerId) {
      clearInterval(this.schedulerTimerId);
      this.schedulerTimerId = null;
    }
    // Stop all active voices
    this.activeVoices.forEach((voice) => voice.stop(0));
    this.activeVoices.clear();
  }

  private schedulerLoop(): void {
    if (!this.ctx || !this.isRunning) return;

    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      this.scheduleStep(this.current16thStep, this.nextNoteTime);
      this.advanceStep();
    }
  }

  private advanceStep(): void {
    const secondsPerBeat = 60.0 / this.bpm;
    const secondsPer16th = secondsPerBeat / 4.0;
    this.nextNoteTime += secondsPer16th;
    this.current16thStep++;
  }

  private scheduleStep(step: number, time: number): void {
    const stepInBar = step % 16;
    const bar = Math.floor(step / 16);
    const beat = Math.floor(stepInBar / 4);
    const subBeat = stepInBar % 4;

    // Metronome tick
    if (this.metronomeEnabled && subBeat === 0) {
      this.playMetronomeClick(time, beat === 0);
    }

    // Schedule active clips across all tracks
    for (const track of this.tracksSnapshot) {
      // Find currently playing clip on this track
      const activeClip = track.clips.find((c) => c && c.isPlaying);
      if (!activeClip) continue;

      const clipTotalSteps = Math.max(16, (activeClip.lengthBars || 1) * 16);
      const clipStep = step % clipTotalSteps;

      // Find any notes at this step
      const notesAtStep = activeClip.notes.filter((n) => n.time === clipStep);
      for (const note of notesAtStep) {
        const secondsPer16th = 60.0 / this.bpm / 4.0;
        const durationSec = Math.max(0.08, note.duration * secondsPer16th);
        const timeOffset = Math.max(0, time - this.ctx!.currentTime);

        if (track.type === 'drums') {
          const drumRack = track.instrument as DrumRackConfig;
          const pad = drumRack.pads?.find((p) => p.midiNote === note.note) || drumRack.pads?.[0];
          if (pad) {
            this.triggerDrumSound(pad, track.id, note.velocity, timeOffset);
          }
        } else {
          const synth = track.instrument as SynthConfig;
          this.triggerSynthNote(synth, note.note, note.velocity, durationSec, track.id, timeOffset);
        }
      }
    }

    // Fire UI callback safely
    if (this.onStepTick) {
      // Schedule visual update slightly aligned with current time
      const delayMs = Math.max(0, (time - this.ctx!.currentTime) * 1000);
      setTimeout(() => {
        if (this.isRunning && this.onStepTick) {
          this.onStepTick(step, bar, beat, subBeat);
        }
      }, delayMs);
    }
  }
}

// Global AudioEngine singleton
export const audioEngine = new AudioEngine();
