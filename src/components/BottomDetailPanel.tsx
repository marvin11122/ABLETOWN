import React, { useState } from 'react';
import {
  Sliders,
  Music,
  Trash2,
  Sparkles,
  Play,
  Volume2,
  Activity,
  Disc,
} from 'lucide-react';
import {
  Clip,
  DetailTab,
  DrumPadConfig,
  DrumRackConfig,
  NoteEvent,
  SynthConfig,
  Track,
} from '../types';
import { Knob } from './Knob';
import { audioEngine } from '../audio/engine';

interface BottomDetailPanelProps {
  activeTab: DetailTab;
  activeTrack: Track;
  selectedClip: Clip | null;
  currentStep: number;
  onSelectTab: (tab: DetailTab) => void;
  onUpdateClipNotes: (clipId: string, notes: NoteEvent[]) => void;
  onUpdateSynthConfig: (trackId: string, config: Partial<SynthConfig>) => void;
  onUpdateDrumPad: (trackId: string, padId: string, updates: Partial<DrumPadConfig>) => void;
  onUpdateTrackSendA: (trackId: string, val: number) => void;
  onUpdateTrackSendB: (trackId: string, val: number) => void;
}

export const BottomDetailPanel: React.FC<BottomDetailPanelProps> = ({
  activeTab,
  activeTrack,
  selectedClip,
  currentStep,
  onSelectTab,
  onUpdateClipNotes,
  onUpdateSynthConfig,
  onUpdateDrumPad,
  onUpdateTrackSendA,
  onUpdateTrackSendB,
}) => {
  const [selectedPadId, setSelectedPadId] = useState<string | null>(null);

  // Piano Roll Pitch definitions
  const drumPitches = [
    { note: 47, label: 'Mid Tom' },
    { note: 46, label: 'Open Hat' },
    { note: 42, label: 'Closed Hat' },
    { note: 41, label: 'Low Tom' },
    { note: 39, label: 'Clap' },
    { note: 38, label: 'Snare' },
    { note: 37, label: 'Rimshot' },
    { note: 36, label: 'Kick 909' },
  ];

  const synthPitches = [
    { note: 72, label: 'C5' },
    { note: 71, label: 'B4' },
    { note: 69, label: 'A4' },
    { note: 67, label: 'G4' },
    { note: 65, label: 'F4' },
    { note: 64, label: 'E4' },
    { note: 62, label: 'D4' },
    { note: 60, label: 'C4' },
    { note: 59, label: 'B3' },
    { note: 57, label: 'A3' },
    { note: 55, label: 'G3' },
    { note: 53, label: 'F3' },
    { note: 48, label: 'C3' },
    { note: 41, label: 'F2' },
    { note: 39, label: 'Eb2' },
    { note: 36, label: 'C2' },
  ];

  const pitches = activeTrack.type === 'drums' ? drumPitches : synthPitches;

  // Toggle cell note
  const handleToggleCell = (noteVal: number, stepIdx: number) => {
    if (!selectedClip) return;
    const existingIdx = selectedClip.notes.findIndex(
      (n) => n.note === noteVal && n.time === stepIdx
    );

    let newNotes = [...selectedClip.notes];
    if (existingIdx >= 0) {
      newNotes.splice(existingIdx, 1);
    } else {
      newNotes.push({
        id: `note-${Date.now()}-${Math.random()}`,
        note: noteVal,
        time: stepIdx,
        duration: 1,
        velocity: 105,
      });

      // Audition note immediately
      audioEngine.resume();
      if (activeTrack.type === 'drums') {
        const drumRack = activeTrack.instrument as DrumRackConfig;
        const pad = drumRack.pads?.find((p) => p.midiNote === noteVal);
        if (pad) audioEngine.triggerDrumSound(pad, activeTrack.id, 105);
      } else {
        const synth = activeTrack.instrument as SynthConfig;
        audioEngine.triggerSynthNote(synth, noteVal, 105, 0.25, activeTrack.id);
      }
    }
    onUpdateClipNotes(selectedClip.id, newNotes);
  };

  // Clear Clip
  const handleClearClip = () => {
    if (!selectedClip) return;
    onUpdateClipNotes(selectedClip.id, []);
  };

  // Randomize pattern
  const handleRandomizeClip = () => {
    if (!selectedClip) return;
    const newNotes: NoteEvent[] = [];
    if (activeTrack.type === 'drums') {
      // Generate driving beat
      for (let s = 0; s < 16; s++) {
        if (s % 4 === 0) newNotes.push({ id: `rn-${s}-k`, note: 36, time: s, duration: 1, velocity: 115 });
        if (s === 4 || s === 12) newNotes.push({ id: `rn-${s}-s`, note: 39, time: s, duration: 1, velocity: 105 });
        if (s % 2 === 0) newNotes.push({ id: `rn-${s}-h`, note: 42, time: s, duration: 1, velocity: 85 });
        if (s % 4 === 2 && Math.random() > 0.4) newNotes.push({ id: `rn-${s}-oh`, note: 46, time: s, duration: 1, velocity: 95 });
      }
    } else {
      // Generate melodic bass/lead riff
      const scale = [36, 39, 41, 43, 46, 48]; // Minor Pentatonic
      for (let s = 0; s < 16; s++) {
        if (Math.random() > 0.45) {
          const randPitch = scale[Math.floor(Math.random() * scale.length)];
          newNotes.push({
            id: `rn-${s}`,
            note: randPitch,
            time: s,
            duration: 1,
            velocity: Math.floor(80 + Math.random() * 40),
          });
        }
      }
    }
    onUpdateClipNotes(selectedClip.id, newNotes);
  };

  return (
    <footer
      id="ableton-bottom-panel"
      className="h-64 bg-[#232323] border-t-2 border-[#141414] flex flex-col select-none text-xs z-20 shrink-0 shadow-lg"
    >
      {/* Bottom Tabs Header */}
      <div className="h-7 bg-[#1c1c1c] border-b border-[#141414] px-2 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {/* Clip View Tab */}
          <button
            id="tab-clip-view"
            onClick={() => onSelectTab('clip')}
            className={`px-3 py-1 rounded-t flex items-center gap-1.5 font-bold text-[10px] transition-colors ${
              activeTab === 'clip'
                ? 'bg-[#232323] text-[#ff764d] border-t-2 border-[#ff764d]'
                : 'text-[#888] hover:text-white'
            }`}
          >
            <Music className="w-3 h-3" />
            <span>CLIP: {selectedClip ? selectedClip.name : 'No Clip Selected'}</span>
          </button>

          {/* Device Rack Tab */}
          <button
            id="tab-device-rack"
            onClick={() => onSelectTab('device')}
            className={`px-3 py-1 rounded-t flex items-center gap-1.5 font-bold text-[10px] transition-colors ${
              activeTab === 'device'
                ? 'bg-[#232323] text-[#ff764d] border-t-2 border-[#ff764d]'
                : 'text-[#888] hover:text-white'
            }`}
          >
            <Sliders className="w-3 h-3" />
            <span>DEVICE: {activeTrack.instrument.name}</span>
          </button>
        </div>

        {/* Track Title Indicator */}
        <div className="flex items-center gap-2">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: activeTrack.color }}
          />
          <span className="font-bold text-[11px] text-white">{activeTrack.name}</span>
        </div>
      </div>

      {/* TAB 1: CLIP VIEW (Piano Roll / Step Sequencer) */}
      {activeTab === 'clip' && (
        <div className="flex-1 flex overflow-hidden">
          {selectedClip ? (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Clip Controls Toolbar */}
              <div className="h-7 bg-[#282828] border-b border-[#1a1a1a] px-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[#999] font-mono-ableton">
                    Length: {selectedClip.lengthBars} Bar (16 Steps)
                  </span>
                  <span className="text-[#555]">|</span>
                  <span className="text-[10px] text-[#999] font-mono-ableton">
                    Notes: {selectedClip.notes.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleRandomizeClip}
                    title="Generate intelligent random pattern"
                    className="flex items-center gap-1 px-2 py-0.5 bg-[#333] hover:bg-[#444] rounded text-[10px] font-semibold text-[#38ef7d] border border-[#444]"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Randomize</span>
                  </button>
                  <button
                    onClick={handleClearClip}
                    title="Clear all notes in this clip"
                    className="flex items-center gap-1 px-2 py-0.5 bg-[#333] hover:bg-[#ff4d4d] hover:text-white rounded text-[10px] font-semibold text-[#aaa] border border-[#444]"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              {/* Piano Roll Grid */}
              <div className="flex-1 flex overflow-y-auto overflow-x-auto bg-[#1a1a1a]">
                {/* Left Pitch Labels / Piano Keys */}
                <div className="w-24 shrink-0 bg-[#222] border-r border-[#141414] divide-y divide-[#2a2a2a] sticky left-0 z-10">
                  {pitches.map((p) => (
                    <div
                      key={p.note}
                      onClick={() => {
                        audioEngine.resume();
                        if (activeTrack.type === 'drums') {
                          const drumRack = activeTrack.instrument as DrumRackConfig;
                          const pad = drumRack.pads?.find((pd) => pd.midiNote === p.note);
                          if (pad) audioEngine.triggerDrumSound(pad, activeTrack.id, 105);
                        } else {
                          const synth = activeTrack.instrument as SynthConfig;
                          audioEngine.triggerSynthNote(synth, p.note, 105, 0.3, activeTrack.id);
                        }
                      }}
                      className="h-6 px-2 flex items-center justify-between cursor-pointer hover:bg-[#333] active:bg-[#ff764d] active:text-black group transition-colors"
                    >
                      <span className="font-semibold text-[10px] text-white truncate">
                        {p.label}
                      </span>
                      <span className="text-[8px] font-mono-ableton text-[#666] group-hover:text-white">
                        {p.note}
                      </span>
                    </div>
                  ))}
                </div>

                {/* 16-Step Grid Columns */}
                <div className="flex-1 flex flex-col relative divide-y divide-[#2a2a2a] min-w-[500px]">
                  {pitches.map((p) => (
                    <div key={p.note} className="h-6 flex divide-x divide-[#262626]">
                      {Array.from({ length: 16 }).map((_, stepIdx) => {
                        const hasNote = selectedClip.notes.some(
                          (n) => n.note === p.note && n.time === stepIdx
                        );
                        const isCurrentStep = selectedClip.isPlaying && (currentStep % 16) === stepIdx;
                        const isQuarterBeat = stepIdx % 4 === 0;

                        return (
                          <div
                            key={stepIdx}
                            onClick={() => handleToggleCell(p.note, stepIdx)}
                            className={`flex-1 flex items-center justify-center cursor-pointer transition-colors relative ${
                              isQuarterBeat ? 'bg-[#202020]' : 'bg-[#1a1a1a]'
                            } hover:bg-[#303030] ${isCurrentStep ? 'ring-1 ring-white/50' : ''}`}
                          >
                            {hasNote && (
                              <div
                                className="h-4 w-full mx-0.5 rounded-xs shadow-sm"
                                style={{
                                  backgroundColor: selectedClip.color || '#ff764d',
                                }}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}

                  {/* Real-time scanning step playhead */}
                  {selectedClip.isPlaying && (
                    <div
                      className="absolute top-0 bottom-0 w-[2px] bg-[#38ef7d] pointer-events-none transition-all duration-75 shadow-[0_0_6px_#38ef7d]"
                      style={{
                        left: `${((currentStep % 16) / 16) * 100}%`,
                      }}
                    />
                  )}
                </div>
              </div>

              {/* Step numbers footer */}
              <div className="h-5 bg-[#171717] border-t border-[#262626] flex pl-24">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div
                    key={i}
                    className={`flex-1 text-center font-mono-ableton text-[8px] flex items-center justify-center ${
                      i % 4 === 0 ? 'text-[#ff764d] font-bold' : 'text-[#666]'
                    }`}
                  >
                    {Math.floor(i / 4) + 1}.{(i % 4) + 1}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-[#777] font-medium">
              Click a clip in Session View to edit notes in the Piano Roll.
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DEVICE VIEW (Synthesizer / Drum Rack & Audio Effects) */}
      {activeTab === 'device' && (
        <div className="flex-1 overflow-x-auto p-2 flex gap-2 items-stretch bg-[#1a1a1a]">
          {/* 1. INSTRUMENT MODULE */}
          {activeTrack.type === 'drums' ? (
            /* DRUM RACK MODULE */
            <div className="w-[420px] bg-[#222222] border border-[#333] rounded p-2 flex flex-col shrink-0">
              <div className="flex items-center justify-between border-b border-[#2e2e2e] pb-1.5 mb-2">
                <div className="flex items-center gap-1.5">
                  <Disc className="w-4 h-4 text-[#ff764d]" />
                  <span className="font-bold text-white text-[11px]">
                    {activeTrack.instrument.name}
                  </span>
                </div>
                <span className="text-[9px] font-mono-ableton text-[#777]">16 PADS</span>
              </div>

              <div className="flex gap-3 flex-1">
                {/* 4x4 Pads Grid */}
                <div className="grid grid-cols-4 gap-1 w-52 h-44">
                  {(activeTrack.instrument as DrumRackConfig).pads.map((pad) => {
                    const isPadSelected = pad.id === selectedPadId;
                    return (
                      <button
                        key={pad.id}
                        onClick={() => {
                          setSelectedPadId(pad.id);
                          audioEngine.resume();
                          audioEngine.triggerDrumSound(pad, activeTrack.id, 115);
                        }}
                        className={`rounded border flex flex-col items-center justify-center p-1 transition-all ${
                          isPadSelected
                            ? 'bg-[#ff764d] text-black border-white'
                            : 'bg-[#2b2b2b] hover:bg-[#383838] border-[#383838] text-white active:scale-95'
                        }`}
                      >
                        <span className="font-bold text-[9px] truncate max-w-full leading-tight">
                          {pad.name}
                        </span>
                        <span className="text-[8px] font-mono-ableton opacity-70">
                          {pad.midiNote}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Pad Sound Adjuster */}
                {selectedPadId ? (
                  (() => {
                    const rack = activeTrack.instrument as DrumRackConfig;
                    const pad = rack.pads.find((p) => p.id === selectedPadId);
                    if (!pad) return null;
                    return (
                      <div className="flex-1 bg-[#191919] p-2 rounded border border-[#303030] flex flex-col justify-between">
                        <span className="font-bold text-[#ff764d] text-[11px] truncate">
                          {pad.name}
                        </span>
                        <div className="grid grid-cols-2 gap-2 justify-items-center">
                          <Knob
                            label="Pitch"
                            value={pad.pitch || 0}
                            min={-12}
                            max={12}
                            step={1}
                            bipolar
                            size="sm"
                            displayFn={(v) => `${v > 0 ? '+' : ''}${v}st`}
                            onChange={(v) => onUpdateDrumPad(activeTrack.id, pad.id, { pitch: v })}
                          />
                          <Knob
                            label="Decay"
                            value={pad.decay || 1}
                            min={0.2}
                            max={3.0}
                            step={0.05}
                            size="sm"
                            displayFn={(v) => `${(v * 100).toFixed(0)}%`}
                            onChange={(v) => onUpdateDrumPad(activeTrack.id, pad.id, { decay: v })}
                          />
                        </div>
                        <button
                          onClick={() => {
                            audioEngine.resume();
                            audioEngine.triggerDrumSound(pad, activeTrack.id, 120);
                          }}
                          className="w-full py-1 bg-[#333] hover:bg-[#ff764d] hover:text-black rounded text-[9px] font-bold text-white transition-colors flex items-center justify-center gap-1"
                        >
                          <Play className="w-2.5 h-2.5 fill-current" />
                          <span>HIT PAD</span>
                        </button>
                      </div>
                    );
                  })()
                ) : (
                  <div className="flex-1 flex items-center justify-center text-[#666] text-[10px] text-center p-2">
                    Click any drum pad to adjust pitch and decay.
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* ANALOG SYNTHESIZER MODULE */
            <div className="w-[500px] bg-[#222222] border border-[#333] rounded p-2 flex flex-col shrink-0">
              {(() => {
                const synth = activeTrack.instrument as SynthConfig;
                return (
                  <>
                    <div className="flex items-center justify-between border-b border-[#2e2e2e] pb-1.5 mb-2">
                      <div className="flex items-center gap-1.5">
                        <Activity className="w-4 h-4 text-[#20d3d3]" />
                        <span className="font-bold text-white text-[11px]">{synth.name}</span>
                      </div>
                      <span className="text-[9px] font-mono-ableton text-[#20d3d3]">
                        ANALOG DUAL-OSC SYNTH
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 flex-1">
                      {/* Section 1: Osc 1 */}
                      <div className="bg-[#1a1a1a] p-1.5 rounded border border-[#2e2e2e] flex flex-col justify-between">
                        <span className="font-bold text-[9px] text-[#20d3d3]">OSC 1</span>
                        <select
                          value={synth.osc1Wave}
                          onChange={(e) =>
                            onUpdateSynthConfig(activeTrack.id, {
                              osc1Wave: e.target.value as any,
                            })
                          }
                          className="bg-[#2a2a2a] text-white text-[9px] rounded p-1 outline-none font-semibold"
                        >
                          <option value="sawtooth">Sawtooth</option>
                          <option value="square">Square</option>
                          <option value="triangle">Triangle</option>
                          <option value="sine">Sine</option>
                        </select>
                        <div className="flex justify-center my-1">
                          <Knob
                            label="Octave"
                            value={synth.osc1Octave}
                            min={-2}
                            max={2}
                            step={1}
                            bipolar
                            size="sm"
                            displayFn={(v) => `${v > 0 ? '+' : ''}${v} Oct`}
                            onChange={(v) =>
                              onUpdateSynthConfig(activeTrack.id, { osc1Octave: v })
                            }
                          />
                        </div>
                      </div>

                      {/* Section 2: Osc 2 & Sub */}
                      <div className="bg-[#1a1a1a] p-1.5 rounded border border-[#2e2e2e] flex flex-col justify-between">
                        <span className="font-bold text-[9px] text-[#20d3d3]">OSC 2 & SUB</span>
                        <select
                          value={synth.osc2Wave}
                          onChange={(e) =>
                            onUpdateSynthConfig(activeTrack.id, {
                              osc2Wave: e.target.value as any,
                            })
                          }
                          className="bg-[#2a2a2a] text-white text-[9px] rounded p-1 outline-none font-semibold"
                        >
                          <option value="square">Square</option>
                          <option value="sawtooth">Sawtooth</option>
                          <option value="triangle">Triangle</option>
                          <option value="sine">Sine</option>
                        </select>
                        <div className="grid grid-cols-2 gap-1 justify-items-center my-1">
                          <Knob
                            label="Mix"
                            value={synth.osc2Mix}
                            min={0}
                            max={1}
                            step={0.05}
                            size="sm"
                            onChange={(v) =>
                              onUpdateSynthConfig(activeTrack.id, { osc2Mix: v })
                            }
                          />
                          <Knob
                            label="Sub"
                            value={synth.subOscMix}
                            min={0}
                            max={1}
                            step={0.05}
                            size="sm"
                            onChange={(v) =>
                              onUpdateSynthConfig(activeTrack.id, { subOscMix: v })
                            }
                          />
                        </div>
                      </div>

                      {/* Section 3: Resonant Filter */}
                      <div className="bg-[#1a1a1a] p-1.5 rounded border border-[#2e2e2e] flex flex-col justify-between">
                        <span className="font-bold text-[9px] text-[#38ef7d]">FILTER</span>
                        <div className="grid grid-cols-2 gap-1 justify-items-center my-1">
                          <Knob
                            label="Cutoff"
                            value={synth.filterCutoff}
                            min={50}
                            max={16000}
                            step={50}
                            size="sm"
                            color="#38ef7d"
                            displayFn={(v) =>
                              v > 1000 ? `${(v / 1000).toFixed(1)}k` : `${Math.round(v)}Hz`
                            }
                            onChange={(v) =>
                              onUpdateSynthConfig(activeTrack.id, { filterCutoff: v })
                            }
                          />
                          <Knob
                            label="Res (Q)"
                            value={synth.filterResonance}
                            min={0.5}
                            max={15}
                            step={0.2}
                            size="sm"
                            color="#38ef7d"
                            onChange={(v) =>
                              onUpdateSynthConfig(activeTrack.id, { filterResonance: v })
                            }
                          />
                        </div>
                        <Knob
                          label="Env Mod"
                          value={synth.filterEnvMod}
                          min={0}
                          max={1}
                          step={0.05}
                          size="sm"
                          color="#38ef7d"
                          onChange={(v) =>
                            onUpdateSynthConfig(activeTrack.id, { filterEnvMod: v })
                          }
                        />
                      </div>

                      {/* Section 4: ADSR Envelope */}
                      <div className="bg-[#1a1a1a] p-1.5 rounded border border-[#2e2e2e] flex flex-col justify-between">
                        <span className="font-bold text-[9px] text-[#ff764d]">ENVELOPE</span>
                        <div className="grid grid-cols-2 gap-1 justify-items-center">
                          <Knob
                            label="Attack"
                            value={synth.attack}
                            min={0.002}
                            max={1.5}
                            step={0.01}
                            size="sm"
                            displayFn={(v) => `${(v * 1000).toFixed(0)}ms`}
                            onChange={(v) =>
                              onUpdateSynthConfig(activeTrack.id, { attack: v })
                            }
                          />
                          <Knob
                            label="Decay"
                            value={synth.decay}
                            min={0.02}
                            max={2.0}
                            step={0.02}
                            size="sm"
                            displayFn={(v) => `${(v * 1000).toFixed(0)}ms`}
                            onChange={(v) =>
                              onUpdateSynthConfig(activeTrack.id, { decay: v })
                            }
                          />
                          <Knob
                            label="Sustain"
                            value={synth.sustain}
                            min={0}
                            max={1}
                            step={0.05}
                            size="sm"
                            onChange={(v) =>
                              onUpdateSynthConfig(activeTrack.id, { sustain: v })
                            }
                          />
                          <Knob
                            label="Release"
                            value={synth.release}
                            min={0.02}
                            max={3.0}
                            step={0.02}
                            size="sm"
                            displayFn={(v) => `${(v * 1000).toFixed(0)}ms`}
                            onChange={(v) =>
                              onUpdateSynthConfig(activeTrack.id, { release: v })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* 2. AUDIO EFFECT: SPACE REVERB (SEND A) */}
          <div className="w-48 bg-[#222222] border border-[#333] rounded p-2 flex flex-col justify-between shrink-0">
            <div className="flex items-center justify-between border-b border-[#2e2e2e] pb-1">
              <span className="font-bold text-white text-[11px]">Space Reverb</span>
              <span className="text-[8px] font-mono-ableton text-[#38ef7d]">SEND A</span>
            </div>
            <div className="flex justify-around my-2">
              <Knob
                label="Send Level"
                value={activeTrack.sendA}
                min={0}
                max={1}
                step={0.01}
                size="md"
                color="#38ef7d"
                displayFn={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => onUpdateTrackSendA(activeTrack.id, v)}
              />
            </div>
            <div className="text-[9px] text-[#777] text-center font-mono-ableton">
              Algorithmic Chamber
            </div>
          </div>

          {/* 3. AUDIO EFFECT: ECHO DELAY (SEND B) */}
          <div className="w-48 bg-[#222222] border border-[#333] rounded p-2 flex flex-col justify-between shrink-0">
            <div className="flex items-center justify-between border-b border-[#2e2e2e] pb-1">
              <span className="font-bold text-white text-[11px]">Echo Delay</span>
              <span className="text-[8px] font-mono-ableton text-[#20d3d3]">SEND B</span>
            </div>
            <div className="flex justify-around my-2">
              <Knob
                label="Send Level"
                value={activeTrack.sendB}
                min={0}
                max={1}
                step={0.01}
                size="md"
                color="#20d3d3"
                displayFn={(v) => `${Math.round(v * 100)}%`}
                onChange={(v) => onUpdateTrackSendB(activeTrack.id, v)}
              />
            </div>
            <div className="text-[9px] text-[#777] text-center font-mono-ableton">
              Stereo Ping-Pong
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
