export type TrackType = 'midi' | 'drums' | 'audio';

export type SynthWaveform = 'sawtooth' | 'square' | 'sine' | 'triangle';

export type FilterType = 'lowpass' | 'highpass' | 'bandpass';

export interface SynthConfig {
  id: string;
  name: string;
  osc1Wave: SynthWaveform;
  osc1Octave: number; // -2 to +2
  osc1Detune: number; // -50 to +50 cents
  osc2Wave: SynthWaveform;
  osc2Octave: number;
  osc2Detune: number;
  osc2Mix: number; // 0 to 1
  subOscMix: number; // 0 to 1
  filterType: FilterType;
  filterCutoff: number; // 20 to 20000 Hz
  filterResonance: number; // 0.1 to 20 Q
  filterEnvMod: number; // 0 to 1
  attack: number; // 0.001 to 2s
  decay: number; // 0.01 to 3s
  sustain: number; // 0 to 1
  release: number; // 0.01 to 4s
  glide: number; // 0 to 0.5s
}

export interface DrumPadConfig {
  id: string;
  midiNote: number; // e.g. 36 (C1), 38 (D1), 42 (F#1), etc.
  name: string;
  type: 'kick' | 'snare' | 'hihat_c' | 'hihat_o' | 'clap' | 'tom' | 'perc' | 'rim';
  pitch: number; // pitch offset in semitones
  decay: number; // decay multiplier
  volume: number; // 0 to 1
  pan: number; // -1 to 1
}

export interface DrumRackConfig {
  id: string;
  name: string;
  pads: DrumPadConfig[];
}

export interface AutoFilterConfig {
  id: string;
  name: 'Auto Filter';
  enabled: boolean;
  type: FilterType;
  cutoff: number; // 50 to 18000
  resonance: number; // 0.5 to 15
  lfoRate: number; // 0.1 to 10 Hz
  lfoAmount: number; // 0 to 1
}

export interface DelayConfig {
  id: string;
  name: 'Echo Delay';
  enabled: boolean;
  timeMs: number; // 50 to 800 ms
  feedback: number; // 0 to 0.95
  wet: number; // 0 to 1
  pingPong: boolean;
}

export interface ReverbConfig {
  id: string;
  name: 'Space Reverb';
  enabled: boolean;
  decay: number; // 0.5 to 8s
  size: number; // 0 to 1
  wet: number; // 0 to 1
}

export interface SaturatorConfig {
  id: string;
  name: 'Saturator';
  enabled: boolean;
  drive: number; // 0 to 1
  wet: number; // 0 to 1
}

export type AudioEffectConfig =
  | AutoFilterConfig
  | DelayConfig
  | ReverbConfig
  | SaturatorConfig;

export interface NoteEvent {
  id: string;
  note: number; // MIDI number (e.g. 36 = C1, 60 = C3, etc.)
  time: number; // in 16th steps (0, 1, 2, ... up to clipLengthInSteps - 1)
  duration: number; // in 16th steps (e.g. 1, 2, 4)
  velocity: number; // 1 to 127
}

export interface Clip {
  id: string;
  name: string;
  trackId: string;
  sceneIndex: number;
  lengthBars: number; // 1, 2, or 4
  color: string;
  notes: NoteEvent[];
  audioSample?: string;
  isPlaying: boolean;
  isQueued: boolean;
}

export interface ArrangementClip {
  id: string;
  clipId: string;
  name: string;
  trackId: string;
  color: string;
  startBar: number;
  durationBars: number;
  notes: NoteEvent[];
}

export interface Track {
  id: string;
  name: string;
  type: TrackType;
  color: string;
  volume: number; // 0 to 1 (linear, 0.75 ≈ 0dB)
  pan: number; // -1 to 1
  mute: boolean;
  solo: boolean;
  arm: boolean;
  sendA: number; // Reverb send (0 to 1)
  sendB: number; // Delay send (0 to 1)
  instrument: SynthConfig | DrumRackConfig;
  effects: AudioEffectConfig[];
  clips: (Clip | null)[]; // One slot per scene
  arrangementClips: ArrangementClip[];
}

export interface Scene {
  id: string;
  name: string;
  tempo?: number;
}

export type QuantizeSetting = '1 Bar' | '1/2' | '1/4' | '1/8' | 'None';

export interface TransportState {
  isPlaying: boolean;
  isRecording: boolean;
  bpm: number;
  timeSignature: [number, number];
  currentStep: number; // total 16ths since playback started
  currentBar: number;
  currentBeat: number;
  currentSubBeat: number;
  metronome: boolean;
  quantization: QuantizeSetting;
  loop: boolean;
  loopStartBar: number;
  loopLengthBars: number;
  arrangementPlayheadBar: number;
}

export type ViewMode = 'session' | 'arrangement';
export type DetailTab = 'clip' | 'device';
