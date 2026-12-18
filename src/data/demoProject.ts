import {
  DrumRackConfig,
  Scene,
  SynthConfig,
  Track,
} from '../types';

export const initialDrumRack: DrumRackConfig = {
  id: 'drum-rack-909',
  name: '909 Core Kit',
  pads: [
    { id: 'p-36', midiNote: 36, name: 'Kick 909', type: 'kick', pitch: 0, decay: 1.0, volume: 1.0, pan: 0 },
    { id: 'p-37', midiNote: 37, name: 'Rimshot', type: 'rim', pitch: 2, decay: 0.9, volume: 0.85, pan: -0.2 },
    { id: 'p-38', midiNote: 38, name: 'Snare 909', type: 'snare', pitch: 0, decay: 1.0, volume: 0.95, pan: 0.1 },
    { id: 'p-39', midiNote: 39, name: 'Clap Crisp', type: 'clap', pitch: 0, decay: 1.1, volume: 0.9, pan: -0.1 },
    { id: 'p-41', midiNote: 41, name: 'Low Tom', type: 'tom', pitch: -2, decay: 1.0, volume: 0.8, pan: -0.4 },
    { id: 'p-42', midiNote: 42, name: 'Closed Hat', type: 'hihat_c', pitch: 0, decay: 0.85, volume: 0.8, pan: 0.2 },
    { id: 'p-46', midiNote: 46, name: 'Open Hat', type: 'hihat_o', pitch: 0, decay: 1.2, volume: 0.85, pan: 0.25 },
    { id: 'p-47', midiNote: 47, name: 'Mid Tom', type: 'tom', pitch: 3, decay: 1.0, volume: 0.8, pan: 0.4 },
  ],
};

export const initialBassSynth: SynthConfig = {
  id: 'synth-bass-303',
  name: 'Acid Bass 303',
  osc1Wave: 'sawtooth',
  osc1Octave: -1,
  osc1Detune: 0,
  osc2Wave: 'square',
  osc2Octave: -1,
  osc2Detune: 7,
  osc2Mix: 0.4,
  subOscMix: 0.45,
  filterType: 'lowpass',
  filterCutoff: 1100,
  filterResonance: 5.5,
  filterEnvMod: 0.7,
  attack: 0.005,
  decay: 0.22,
  sustain: 0.2,
  release: 0.18,
  glide: 0.04,
};

export const initialChordsSynth: SynthConfig = {
  id: 'synth-poly-chords',
  name: 'Analog Poly Keys',
  osc1Wave: 'sawtooth',
  osc1Octave: 0,
  osc1Detune: -6,
  osc2Wave: 'square',
  osc2Octave: 0,
  osc2Detune: 6,
  osc2Mix: 0.65,
  subOscMix: 0.2,
  filterType: 'lowpass',
  filterCutoff: 2600,
  filterResonance: 2.0,
  filterEnvMod: 0.4,
  attack: 0.02,
  decay: 0.45,
  sustain: 0.55,
  release: 0.4,
  glide: 0.0,
};

export const initialLeadSynth: SynthConfig = {
  id: 'synth-lead-arp',
  name: 'Pluck Arp',
  osc1Wave: 'triangle',
  osc1Octave: 1,
  osc1Detune: 0,
  osc2Wave: 'sawtooth',
  osc2Octave: 1,
  osc2Detune: 9,
  osc2Mix: 0.5,
  subOscMix: 0.0,
  filterType: 'lowpass',
  filterCutoff: 3800,
  filterResonance: 3.5,
  filterEnvMod: 0.6,
  attack: 0.005,
  decay: 0.18,
  sustain: 0.1,
  release: 0.25,
  glide: 0.02,
};

export const initialScenes: Scene[] = [
  { id: 'scene-1', name: '1 - Intro Beat', tempo: 124 },
  { id: 'scene-2', name: '2 - Main Groove', tempo: 124 },
  { id: 'scene-3', name: '3 - Peak Drop', tempo: 124 },
  { id: 'scene-4', name: '4 - Breakdown', tempo: 124 },
];

export const initialTracks: Track[] = [
  // 1. DRUMS TRACK
  {
    id: 'track-1',
    name: '1 Drums 909',
    type: 'drums',
    color: '#ff764d',
    volume: 0.85,
    pan: 0,
    mute: false,
    solo: false,
    arm: false,
    sendA: 0.15,
    sendB: 0.1,
    instrument: initialDrumRack,
    effects: [
      {
        id: 'fx-filter-1',
        name: 'Auto Filter',
        enabled: true,
        type: 'lowpass',
        cutoff: 16000,
        resonance: 1.0,
        lfoRate: 1,
        lfoAmount: 0,
      },
    ],
    clips: [
      // Scene 1: Intro kick + hat
      {
        id: 'clip-d-1',
        name: '909 Intro',
        trackId: 'track-1',
        sceneIndex: 0,
        lengthBars: 1,
        color: '#ff764d',
        isPlaying: true, // starts playing on Scene 1
        isQueued: false,
        notes: [
          // Kick on 0, 4, 8, 12
          { id: 'n-1', note: 36, time: 0, duration: 1, velocity: 115 },
          { id: 'n-2', note: 36, time: 4, duration: 1, velocity: 110 },
          { id: 'n-3', note: 36, time: 8, duration: 1, velocity: 115 },
          { id: 'n-4', note: 36, time: 12, duration: 1, velocity: 110 },
          // Offbeat Closed Hat on 2, 6, 10, 14
          { id: 'n-5', note: 42, time: 2, duration: 1, velocity: 90 },
          { id: 'n-6', note: 42, time: 6, duration: 1, velocity: 95 },
          { id: 'n-7', note: 42, time: 10, duration: 1, velocity: 90 },
          { id: 'n-8', note: 42, time: 14, duration: 1, velocity: 95 },
        ],
      },
      // Scene 2: Main Groove
      {
        id: 'clip-d-2',
        name: '909 Groove',
        trackId: 'track-1',
        sceneIndex: 1,
        lengthBars: 1,
        color: '#ff764d',
        isPlaying: false,
        isQueued: false,
        notes: [
          // Kick
          { id: 'n-21', note: 36, time: 0, duration: 1, velocity: 120 },
          { id: 'n-22', note: 36, time: 4, duration: 1, velocity: 115 },
          { id: 'n-23', note: 36, time: 8, duration: 1, velocity: 120 },
          { id: 'n-24', note: 36, time: 12, duration: 1, velocity: 115 },
          // Clap on 4, 12
          { id: 'n-25', note: 39, time: 4, duration: 1, velocity: 110 },
          { id: 'n-26', note: 39, time: 12, duration: 1, velocity: 115 },
          // 16th hats
          { id: 'n-27', note: 42, time: 0, duration: 1, velocity: 70 },
          { id: 'n-28', note: 42, time: 1, duration: 1, velocity: 60 },
          { id: 'n-29', note: 46, time: 2, duration: 1, velocity: 100 }, // Open hat
          { id: 'n-30', note: 42, time: 3, duration: 1, velocity: 65 },
          { id: 'n-31', note: 42, time: 4, duration: 1, velocity: 70 },
          { id: 'n-32', note: 42, time: 5, duration: 1, velocity: 60 },
          { id: 'n-33', note: 46, time: 6, duration: 1, velocity: 100 }, // Open hat
          { id: 'n-34', note: 42, time: 7, duration: 1, velocity: 65 },
          { id: 'n-35', note: 42, time: 8, duration: 1, velocity: 70 },
          { id: 'n-36', note: 42, time: 9, duration: 1, velocity: 60 },
          { id: 'n-37', note: 46, time: 10, duration: 1, velocity: 100 }, // Open hat
          { id: 'n-38', note: 42, time: 11, duration: 1, velocity: 65 },
          { id: 'n-39', note: 42, time: 12, duration: 1, velocity: 70 },
          { id: 'n-40', note: 42, time: 13, duration: 1, velocity: 60 },
          { id: 'n-41', note: 46, time: 14, duration: 1, velocity: 105 }, // Open hat
          { id: 'n-42', note: 37, time: 15, duration: 1, velocity: 85 }, // Rim
        ],
      },
      // Scene 3: Peak Drop
      {
        id: 'clip-d-3',
        name: '909 Peak Drop',
        trackId: 'track-1',
        sceneIndex: 2,
        lengthBars: 1,
        color: '#ff764d',
        isPlaying: false,
        isQueued: false,
        notes: [
          // Kick + Snare + Toms
          { id: 'n-50', note: 36, time: 0, duration: 1, velocity: 125 },
          { id: 'n-51', note: 36, time: 4, duration: 1, velocity: 120 },
          { id: 'n-52', note: 36, time: 8, duration: 1, velocity: 125 },
          { id: 'n-53', note: 36, time: 12, duration: 1, velocity: 120 },
          { id: 'n-54', note: 38, time: 4, duration: 1, velocity: 115 },
          { id: 'n-55', note: 38, time: 12, duration: 1, velocity: 120 },
          { id: 'n-56', note: 39, time: 4, duration: 1, velocity: 90 },
          { id: 'n-57', note: 39, time: 12, duration: 1, velocity: 95 },
          // Ghost snares
          { id: 'n-58', note: 38, time: 7, duration: 1, velocity: 75 },
          { id: 'n-59', note: 38, time: 15, duration: 1, velocity: 85 },
          // Open hats
          { id: 'n-60', note: 46, time: 2, duration: 1, velocity: 105 },
          { id: 'n-61', note: 46, time: 6, duration: 1, velocity: 105 },
          { id: 'n-62', note: 46, time: 10, duration: 1, velocity: 105 },
          { id: 'n-63', note: 46, time: 14, duration: 1, velocity: 110 },
          // Toms roll fill
          { id: 'n-64', note: 47, time: 13, duration: 1, velocity: 90 },
          { id: 'n-65', note: 41, time: 14, duration: 1, velocity: 95 },
        ],
      },
      // Scene 4: Breakdown
      {
        id: 'clip-d-4',
        name: '909 Breakdown',
        trackId: 'track-1',
        sceneIndex: 3,
        lengthBars: 1,
        color: '#ff764d',
        isPlaying: false,
        isQueued: false,
        notes: [
          { id: 'n-70', note: 42, time: 2, duration: 1, velocity: 75 },
          { id: 'n-71', note: 39, time: 4, duration: 1, velocity: 80 },
          { id: 'n-72', note: 42, time: 6, duration: 1, velocity: 80 },
          { id: 'n-73', note: 37, time: 8, duration: 1, velocity: 70 },
          { id: 'n-74', note: 42, time: 10, duration: 1, velocity: 75 },
          { id: 'n-75', note: 39, time: 12, duration: 1, velocity: 85 },
          { id: 'n-76', note: 46, time: 14, duration: 1, velocity: 90 },
        ],
      },
    ],
    arrangementClips: [
      {
        id: 'ac-1',
        clipId: 'clip-d-1',
        name: '909 Intro',
        trackId: 'track-1',
        color: '#ff764d',
        startBar: 0,
        durationBars: 8,
        notes: [],
      },
      {
        id: 'ac-2',
        clipId: 'clip-d-2',
        name: '909 Groove',
        trackId: 'track-1',
        color: '#ff764d',
        startBar: 8,
        durationBars: 8,
        notes: [],
      },
      {
        id: 'ac-3',
        clipId: 'clip-d-3',
        name: '909 Peak Drop',
        trackId: 'track-1',
        color: '#ff764d',
        startBar: 16,
        durationBars: 8,
        notes: [],
      },
      {
        id: 'ac-4',
        clipId: 'clip-d-4',
        name: '909 Breakdown',
        trackId: 'track-1',
        color: '#ff764d',
        startBar: 24,
        durationBars: 8,
        notes: [],
      },
    ],
  },

  // 2. ACID BASS TRACK
  {
    id: 'track-2',
    name: '2 Acid Bass',
    type: 'midi',
    color: '#20d3d3',
    volume: 0.82,
    pan: 0,
    mute: false,
    solo: false,
    arm: false,
    sendA: 0.1,
    sendB: 0.25,
    instrument: initialBassSynth,
    effects: [],
    clips: [
      // Scene 1: Root Pulses
      {
        id: 'clip-b-1',
        name: 'Sub Pulse',
        trackId: 'track-2',
        sceneIndex: 0,
        lengthBars: 1,
        color: '#20d3d3',
        isPlaying: true, // starts playing
        isQueued: false,
        notes: [
          { id: 'nb-1', note: 36, time: 0, duration: 2, velocity: 100 }, // C2
          { id: 'nb-2', note: 36, time: 6, duration: 2, velocity: 95 },
          { id: 'nb-3', note: 36, time: 8, duration: 2, velocity: 100 },
          { id: 'nb-4', note: 36, time: 14, duration: 2, velocity: 90 },
        ],
      },
      // Scene 2: Rolling Acid Groove
      {
        id: 'clip-b-2',
        name: 'Acid 303 Roll',
        trackId: 'track-2',
        sceneIndex: 1,
        lengthBars: 1,
        color: '#20d3d3',
        isPlaying: false,
        isQueued: false,
        notes: [
          { id: 'nb-11', note: 36, time: 0, duration: 1, velocity: 105 }, // C2
          { id: 'nb-12', note: 36, time: 1, duration: 1, velocity: 85 },
          { id: 'nb-13', note: 48, time: 2, duration: 1, velocity: 115 }, // C3
          { id: 'nb-14', note: 36, time: 3, duration: 1, velocity: 80 },
          { id: 'nb-15', note: 39, time: 4, duration: 1, velocity: 100 }, // Eb2
          { id: 'nb-16', note: 36, time: 5, duration: 1, velocity: 85 },
          { id: 'nb-17', note: 41, time: 6, duration: 1, velocity: 110 }, // F2
          { id: 'nb-18', note: 42, time: 7, duration: 1, velocity: 95 },  // F#2
          { id: 'nb-19', note: 43, time: 8, duration: 1, velocity: 110 }, // G2
          { id: 'nb-20', note: 36, time: 9, duration: 1, velocity: 85 },
          { id: 'nb-21', note: 46, time: 10, duration: 1, velocity: 105 },// Bb2
          { id: 'nb-22', note: 48, time: 11, duration: 1, velocity: 120 },// C3
          { id: 'nb-23', note: 36, time: 12, duration: 1, velocity: 90 },
          { id: 'nb-24', note: 39, time: 13, duration: 1, velocity: 95 },
          { id: 'nb-25', note: 41, time: 14, duration: 1, velocity: 105 },
          { id: 'nb-26', note: 38, time: 15, duration: 1, velocity: 90 },
        ],
      },
      // Scene 3: Peak Drop Acid
      {
        id: 'clip-b-3',
        name: 'Peak Acid High',
        trackId: 'track-2',
        sceneIndex: 2,
        lengthBars: 1,
        color: '#20d3d3',
        isPlaying: false,
        isQueued: false,
        notes: [
          { id: 'nb-31', note: 36, time: 0, duration: 1, velocity: 120 },
          { id: 'nb-32', note: 48, time: 1, duration: 1, velocity: 115 },
          { id: 'nb-33', note: 51, time: 2, duration: 1, velocity: 125 }, // Eb3
          { id: 'nb-34', note: 48, time: 3, duration: 1, velocity: 95 },
          { id: 'nb-35', note: 46, time: 4, duration: 1, velocity: 110 },
          { id: 'nb-36', note: 43, time: 6, duration: 1, velocity: 115 },
          { id: 'nb-37', note: 36, time: 8, duration: 1, velocity: 120 },
          { id: 'nb-38', note: 48, time: 9, duration: 1, velocity: 110 },
          { id: 'nb-39', note: 53, time: 10, duration: 1, velocity: 125 },// F3
          { id: 'nb-40', note: 51, time: 12, duration: 1, velocity: 115 },
          { id: 'nb-41', note: 46, time: 14, duration: 1, velocity: 110 },
        ],
      },
      // Scene 4: Sub Drone
      {
        id: 'clip-b-4',
        name: 'Sub Drone Low',
        trackId: 'track-2',
        sceneIndex: 3,
        lengthBars: 1,
        color: '#20d3d3',
        isPlaying: false,
        isQueued: false,
        notes: [
          { id: 'nb-50', note: 36, time: 0, duration: 8, velocity: 95 },
          { id: 'nb-51', note: 39, time: 8, duration: 8, velocity: 90 },
        ],
      },
    ],
    arrangementClips: [
      {
        id: 'ac-b1',
        clipId: 'clip-b-1',
        name: 'Sub Pulse',
        trackId: 'track-2',
        color: '#20d3d3',
        startBar: 0,
        durationBars: 8,
        notes: [],
      },
      {
        id: 'ac-b2',
        clipId: 'clip-b-2',
        name: 'Acid 303 Roll',
        trackId: 'track-2',
        color: '#20d3d3',
        startBar: 8,
        durationBars: 8,
        notes: [],
      },
      {
        id: 'ac-b3',
        clipId: 'clip-b-3',
        name: 'Peak Acid High',
        trackId: 'track-2',
        color: '#20d3d3',
        startBar: 16,
        durationBars: 8,
        notes: [],
      },
      {
        id: 'ac-b4',
        clipId: 'clip-b-4',
        name: 'Sub Drone Low',
        trackId: 'track-2',
        color: '#20d3d3',
        startBar: 24,
        durationBars: 8,
        notes: [],
      },
    ],
  },

  // 3. POLY CHORDS TRACK
  {
    id: 'track-3',
    name: '3 Poly Chords',
    type: 'midi',
    color: '#a388ee',
    volume: 0.76,
    pan: -0.15,
    mute: false,
    solo: false,
    arm: false,
    sendA: 0.4,
    sendB: 0.25,
    instrument: initialChordsSynth,
    effects: [],
    clips: [
      // Scene 1: Ambient Intro Pad
      {
        id: 'clip-c-1',
        name: 'Am Ambient Pad',
        trackId: 'track-3',
        sceneIndex: 0,
        lengthBars: 1,
        color: '#a388ee',
        isPlaying: true, // starts playing
        isQueued: false,
        notes: [
          { id: 'nc-1', note: 57, time: 0, duration: 15, velocity: 85 }, // A3
          { id: 'nc-2', note: 60, time: 0, duration: 15, velocity: 85 }, // C4
          { id: 'nc-3', note: 64, time: 0, duration: 15, velocity: 85 }, // E4
          { id: 'nc-4', note: 71, time: 0, duration: 15, velocity: 80 }, // B4 (Am9)
        ],
      },
      // Scene 2: Rhythmic House / Techno Stabs
      {
        id: 'clip-c-2',
        name: 'Stab Groove',
        trackId: 'track-3',
        sceneIndex: 1,
        lengthBars: 1,
        color: '#a388ee',
        isPlaying: false,
        isQueued: false,
        notes: [
          // Beat 1 stab (Am)
          { id: 'nc-11', note: 57, time: 0, duration: 2, velocity: 100 },
          { id: 'nc-12', note: 60, time: 0, duration: 2, velocity: 100 },
          { id: 'nc-13', note: 64, time: 0, duration: 2, velocity: 100 },
          // Syncopated stab on 6
          { id: 'nc-14', note: 57, time: 6, duration: 2, velocity: 95 },
          { id: 'nc-15', note: 60, time: 6, duration: 2, velocity: 95 },
          { id: 'nc-16', note: 64, time: 6, duration: 2, velocity: 95 },
          // Beat 3 stab on 10 (Fmaj7)
          { id: 'nc-17', note: 53, time: 10, duration: 2, velocity: 105 }, // F3
          { id: 'nc-18', note: 60, time: 10, duration: 2, velocity: 105 }, // C4
          { id: 'nc-19', note: 64, time: 10, duration: 2, velocity: 105 }, // E4
          { id: 'nc-20', note: 69, time: 10, duration: 2, velocity: 100 }, // A4
          // Passing stab on 14
          { id: 'nc-21', note: 55, time: 14, duration: 2, velocity: 90 },  // G3
          { id: 'nc-22', note: 59, time: 14, duration: 2, velocity: 90 },  // B3
          { id: 'nc-23', note: 62, time: 14, duration: 2, velocity: 90 },  // D4
        ],
      },
      // Scene 3: Peak Drop Chords
      {
        id: 'clip-c-3',
        name: 'Euphoric Chords',
        trackId: 'track-3',
        sceneIndex: 2,
        lengthBars: 1,
        color: '#a388ee',
        isPlaying: false,
        isQueued: false,
        notes: [
          { id: 'nc-31', note: 60, time: 0, duration: 3, velocity: 110 },
          { id: 'nc-32', note: 64, time: 0, duration: 3, velocity: 110 },
          { id: 'nc-33', note: 67, time: 0, duration: 3, velocity: 110 },
          { id: 'nc-34', note: 71, time: 0, duration: 3, velocity: 105 },

          { id: 'nc-35', note: 60, time: 4, duration: 3, velocity: 105 },
          { id: 'nc-36', note: 64, time: 4, duration: 3, velocity: 105 },
          { id: 'nc-37', note: 67, time: 4, duration: 3, velocity: 105 },

          { id: 'nc-38', note: 57, time: 8, duration: 3, velocity: 115 },
          { id: 'nc-39', note: 62, time: 8, duration: 3, velocity: 115 },
          { id: 'nc-40', note: 65, time: 8, duration: 3, velocity: 115 },

          { id: 'nc-41', note: 59, time: 12, duration: 3, velocity: 110 },
          { id: 'nc-42', note: 62, time: 12, duration: 3, velocity: 110 },
          { id: 'nc-43', note: 67, time: 12, duration: 3, velocity: 110 },
        ],
      },
      // Scene 4: Breakdown Long Pad
      {
        id: 'clip-c-4',
        name: 'Deep Wash Pad',
        trackId: 'track-3',
        sceneIndex: 3,
        lengthBars: 1,
        color: '#a388ee',
        isPlaying: false,
        isQueued: false,
        notes: [
          { id: 'nc-51', note: 53, time: 0, duration: 8, velocity: 80 },
          { id: 'nc-52', note: 57, time: 0, duration: 8, velocity: 80 },
          { id: 'nc-53', note: 60, time: 0, duration: 8, velocity: 80 },
          { id: 'nc-54', note: 55, time: 8, duration: 8, velocity: 80 },
          { id: 'nc-55', note: 59, time: 8, duration: 8, velocity: 80 },
          { id: 'nc-56', note: 62, time: 8, duration: 8, velocity: 80 },
        ],
      },
    ],
    arrangementClips: [
      {
        id: 'ac-c1',
        clipId: 'clip-c-1',
        name: 'Am Ambient Pad',
        trackId: 'track-3',
        color: '#a388ee',
        startBar: 0,
        durationBars: 8,
        notes: [],
      },
      {
        id: 'ac-c2',
        clipId: 'clip-c-2',
        name: 'Stab Groove',
        trackId: 'track-3',
        color: '#a388ee',
        startBar: 8,
        durationBars: 8,
        notes: [],
      },
      {
        id: 'ac-c3',
        clipId: 'clip-c-3',
        name: 'Euphoric Chords',
        trackId: 'track-3',
        color: '#a388ee',
        startBar: 16,
        durationBars: 8,
        notes: [],
      },
      {
        id: 'ac-c4',
        clipId: 'clip-c-4',
        name: 'Deep Wash Pad',
        trackId: 'track-3',
        color: '#a388ee',
        startBar: 24,
        durationBars: 8,
        notes: [],
      },
    ],
  },

  // 4. LEAD / ARP TRACK
  {
    id: 'track-4',
    name: '4 Pluck Arp',
    type: 'midi',
    color: '#5ae381',
    volume: 0.72,
    pan: 0.2,
    mute: false,
    solo: false,
    arm: false,
    sendA: 0.5,
    sendB: 0.55,
    instrument: initialLeadSynth,
    effects: [],
    clips: [
      // Scene 1: Empty / Waiting
      null,
      // Scene 2: Melodic motif
      {
        id: 'clip-l-2',
        name: 'Motif Call',
        trackId: 'track-4',
        sceneIndex: 1,
        lengthBars: 1,
        color: '#5ae381',
        isPlaying: false,
        isQueued: false,
        notes: [
          { id: 'nl-1', note: 69, time: 2, duration: 2, velocity: 95 },  // A4
          { id: 'nl-2', note: 72, time: 6, duration: 2, velocity: 100 }, // C5
          { id: 'nl-3', note: 76, time: 10, duration: 2, velocity: 105 },// E5
          { id: 'nl-4', note: 74, time: 14, duration: 2, velocity: 90 }, // D5
        ],
      },
      // Scene 3: Fast 16th Arpeggiator
      {
        id: 'clip-l-3',
        name: '16th Fast Arp',
        trackId: 'track-4',
        sceneIndex: 2,
        lengthBars: 1,
        color: '#5ae381',
        isPlaying: false,
        isQueued: false,
        notes: [
          { id: 'nl-11', note: 69, time: 0, duration: 1, velocity: 100 }, // A4
          { id: 'nl-12', note: 72, time: 1, duration: 1, velocity: 90 },  // C5
          { id: 'nl-13', note: 76, time: 2, duration: 1, velocity: 105 }, // E5
          { id: 'nl-14', note: 79, time: 3, duration: 1, velocity: 95 },  // G5
          { id: 'nl-15', note: 81, time: 4, duration: 1, velocity: 110 }, // A5
          { id: 'nl-16', note: 79, time: 5, duration: 1, velocity: 90 },
          { id: 'nl-17', note: 76, time: 6, duration: 1, velocity: 100 },
          { id: 'nl-18', note: 72, time: 7, duration: 1, velocity: 85 },
          { id: 'nl-19', note: 69, time: 8, duration: 1, velocity: 100 },
          { id: 'nl-20', note: 74, time: 9, duration: 1, velocity: 90 },  // D5
          { id: 'nl-21', note: 77, time: 10, duration: 1, velocity: 105 },// F5
          { id: 'nl-22', note: 81, time: 11, duration: 1, velocity: 110 },// A5
          { id: 'nl-23', note: 84, time: 12, duration: 1, velocity: 115 },// C6
          { id: 'nl-24', note: 81, time: 13, duration: 1, velocity: 95 },
          { id: 'nl-25', note: 77, time: 14, duration: 1, velocity: 90 },
          { id: 'nl-26', note: 74, time: 15, duration: 1, velocity: 85 },
        ],
      },
      // Scene 4: Soft Outro Call
      {
        id: 'clip-l-4',
        name: 'Echo Pluck Outro',
        trackId: 'track-4',
        sceneIndex: 3,
        lengthBars: 1,
        color: '#5ae381',
        isPlaying: false,
        isQueued: false,
        notes: [
          { id: 'nl-31', note: 81, time: 0, duration: 4, velocity: 85 },
          { id: 'nl-32', note: 76, time: 8, duration: 4, velocity: 80 },
        ],
      },
    ],
    arrangementClips: [
      {
        id: 'ac-l1',
        clipId: 'clip-l-2',
        name: 'Motif Call',
        trackId: 'track-4',
        color: '#5ae381',
        startBar: 8,
        durationBars: 8,
        notes: [],
      },
      {
        id: 'ac-l2',
        clipId: 'clip-l-3',
        name: '16th Fast Arp',
        trackId: 'track-4',
        color: '#5ae381',
        startBar: 16,
        durationBars: 8,
        notes: [],
      },
      {
        id: 'ac-l3',
        clipId: 'clip-l-4',
        name: 'Echo Pluck Outro',
        trackId: 'track-4',
        color: '#5ae381',
        startBar: 24,
        durationBars: 8,
        notes: [],
      },
    ],
  },
];
