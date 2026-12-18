import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Square,
  Circle,
  Repeat,
  Volume2,
  SlidersHorizontal,
  LayoutGrid,
  Menu,
  Activity,
  Music,
  Keyboard as KeyboardIcon,
} from 'lucide-react';
import { QuantizeSetting, TransportState, ViewMode } from '../types';

interface TopBarProps {
  transport: TransportState;
  viewMode: ViewMode;
  masterVolume: number;
  masterMeter: number;
  keyboardMidiActive: boolean;
  onTogglePlay: () => void;
  onStop: () => void;
  onToggleRecord: () => void;
  onToggleMetronome: () => void;
  onToggleLoop: () => void;
  onSetBpm: (bpm: number) => void;
  onSetQuantize: (q: QuantizeSetting) => void;
  onSetViewMode: (mode: ViewMode) => void;
  onSetMasterVolume: (vol: number) => void;
  onToggleKeyboardMidi: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  transport,
  viewMode,
  masterVolume,
  masterMeter,
  keyboardMidiActive,
  onTogglePlay,
  onStop,
  onToggleRecord,
  onToggleMetronome,
  onToggleLoop,
  onSetBpm,
  onSetQuantize,
  onSetViewMode,
  onSetMasterVolume,
  onToggleKeyboardMidi,
}) => {
  const [tapTimes, setTapTimes] = useState<number[]>([]);
  const [isEditingBpm, setIsEditingBpm] = useState(false);
  const [bpmInput, setBpmInput] = useState(transport.bpm.toString());

  // Tap Tempo
  const handleTapTempo = () => {
    const now = performance.now();
    const recentTaps = [...tapTimes.filter((t) => now - t < 2500), now];
    setTapTimes(recentTaps);

    if (recentTaps.length >= 2) {
      const intervals = [];
      for (let i = 1; i < recentTaps.length; i++) {
        intervals.push(recentTaps[i] - recentTaps[i - 1]);
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const calculatedBpm = Math.round(60000 / avgInterval);
      if (calculatedBpm >= 40 && calculatedBpm <= 280) {
        onSetBpm(calculatedBpm);
      }
    }
  };

  const handleBpmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(bpmInput);
    if (!isNaN(parsed) && parsed >= 40 && parsed <= 300) {
      onSetBpm(parsed);
    } else {
      setBpmInput(transport.bpm.toString());
    }
    setIsEditingBpm(false);
  };

  return (
    <header
      id="ableton-top-bar"
      className="h-11 bg-[#252525] border-b border-[#141414] px-2 flex items-center justify-between text-xs select-none z-30 shadow-md"
    >
      {/* LEFT: Logo, Tempo, Time Sig, Metronome */}
      <div className="flex items-center gap-2">
        {/* Ableton Iconic Logo */}
        <div className="flex items-center gap-1.5 px-2 py-1 bg-[#1e1e1e] border border-[#333333] rounded text-[#d6ec37] font-semibold tracking-wider">
          <div className="flex gap-[2px] items-center">
            <div className="w-[3px] h-3.5 bg-[#d6ec37] rounded-xs" />
            <div className="w-[3px] h-3.5 bg-[#d6ec37] rounded-xs" />
            <div className="w-[3px] h-3.5 bg-[#d6ec37] rounded-xs" />
            <div className="w-[3px] h-3.5 bg-[#d6ec37] rounded-xs" />
          </div>
          <span className="font-bold text-[11px] text-white tracking-widest ml-1">LIVE</span>
        </div>

        {/* Tap Tempo Button */}
        <button
          id="btn-tap-tempo"
          onClick={handleTapTempo}
          title="Tap Tempo (Click repeatedly at desired rhythm)"
          className="px-2 py-1 bg-[#2e2e2e] hover:bg-[#3d3d3d] active:bg-[#ff764d] active:text-black border border-[#181818] rounded text-[10px] font-bold text-[#b0b0b0] transition-colors"
        >
          TAP
        </button>

        {/* BPM Display / Adjuster */}
        <div className="flex items-center bg-[#181818] border border-[#303030] rounded px-1.5 py-0.5 font-mono-ableton">
          {isEditingBpm ? (
            <form onSubmit={handleBpmSubmit} className="inline">
              <input
                type="number"
                value={bpmInput}
                autoFocus
                onBlur={handleBpmSubmit}
                onChange={(e) => setBpmInput(e.target.value)}
                className="w-12 bg-transparent text-[#ff764d] text-center outline-none font-bold text-xs"
              />
            </form>
          ) : (
            <div
              onClick={() => {
                setBpmInput(transport.bpm.toString());
                setIsEditingBpm(true);
              }}
              title="Click to edit BPM, or use +/-"
              className="cursor-pointer text-[#ff764d] font-bold text-xs px-1 hover:text-white"
            >
              {transport.bpm.toFixed(2)}
            </div>
          )}
          <span className="text-[9px] text-[#707070] ml-1">BPM</span>
          <div className="flex flex-col ml-1">
            <button
              onClick={() => onSetBpm(Math.min(300, transport.bpm + 1))}
              className="text-[8px] text-[#888] hover:text-white px-0.5 leading-none"
            >
              ▲
            </button>
            <button
              onClick={() => onSetBpm(Math.max(40, transport.bpm - 1))}
              className="text-[8px] text-[#888] hover:text-white px-0.5 leading-none"
            >
              ▼
            </button>
          </div>
        </div>

        {/* Time Signature */}
        <div className="bg-[#181818] border border-[#303030] px-2 py-1 rounded font-mono-ableton text-[11px] text-[#b0b0b0]">
          {transport.timeSignature[0]}/{transport.timeSignature[1]}
        </div>

        {/* Metronome */}
        <button
          id="btn-metronome"
          onClick={onToggleMetronome}
          title="Metronome (Audible beat click)"
          className={`flex items-center gap-1 px-2 py-1 border rounded transition-colors ${
            transport.metronome
              ? 'bg-[#ffe853] text-black border-[#d6ec37] font-bold'
              : 'bg-[#2a2a2a] text-[#8e8e8e] border-[#181818] hover:bg-[#383838]'
          }`}
        >
          <div
            className={`w-2 h-2 rounded-full ${
              transport.metronome && transport.isPlaying && transport.currentSubBeat === 0
                ? 'bg-red-500 scale-125'
                : transport.metronome
                ? 'bg-black'
                : 'bg-[#666]'
            } transition-transform`}
          />
          <span className="text-[10px] font-semibold">TICK</span>
        </button>

        {/* Quantize Setting */}
        <div className="flex items-center bg-[#181818] border border-[#303030] rounded px-1.5 py-0.5">
          <span className="text-[9px] text-[#707070] mr-1 font-mono-ableton">Q:</span>
          <select
            value={transport.quantization}
            onChange={(e) => onSetQuantize(e.target.value as QuantizeSetting)}
            className="bg-transparent text-[10px] text-[#d6ec37] font-semibold outline-none cursor-pointer"
          >
            <option value="1 Bar" className="bg-[#222] text-white">1 Bar</option>
            <option value="1/2" className="bg-[#222] text-white">1/2</option>
            <option value="1/4" className="bg-[#222] text-white">1/4</option>
            <option value="1/8" className="bg-[#222] text-white">1/8</option>
            <option value="None" className="bg-[#222] text-white">None</option>
          </select>
        </div>
      </div>

      {/* CENTER: Transport Controls (Position Counter, Play, Stop, Rec, Loop) */}
      <div className="flex items-center gap-2">
        {/* Time / Position Counter: Bar . Beat . 16th */}
        <div
          id="transport-counter"
          className="bg-[#141414] border border-[#333333] px-3 py-1 rounded font-mono-ableton text-sm font-bold flex items-center gap-1.5 shadow-inner"
        >
          <span className="text-[#38ef7d] min-w-[20px] text-right">
            {transport.currentBar + 1}
          </span>
          <span className="text-[#555] font-normal">.</span>
          <span className="text-[#38ef7d] min-w-[14px] text-center">
            {transport.currentBeat + 1}
          </span>
          <span className="text-[#555] font-normal">.</span>
          <span className="text-[#38ef7d] min-w-[14px] text-center">
            {transport.currentSubBeat + 1}
          </span>
        </div>

        {/* Play Button */}
        <button
          id="btn-transport-play"
          onClick={onTogglePlay}
          title="Play / Pause (Spacebar)"
          className={`w-9 h-7 rounded flex items-center justify-center transition-all ${
            transport.isPlaying
              ? 'bg-[#38ef7d] text-black shadow-[0_0_10px_rgba(56,239,125,0.4)]'
              : 'bg-[#2a2a2a] text-[#38ef7d] hover:bg-[#383838] border border-[#181818]'
          }`}
        >
          <Play className="w-4 h-4 fill-current ml-0.5" />
        </button>

        {/* Stop Button */}
        <button
          id="btn-transport-stop"
          onClick={onStop}
          title="Stop (Double click to rewind)"
          className="w-8 h-7 bg-[#2a2a2a] hover:bg-[#383838] active:bg-[#ff4d4d] border border-[#181818] rounded flex items-center justify-center text-[#ccc] hover:text-white transition-colors"
        >
          <Square className="w-3.5 h-3.5 fill-current" />
        </button>

        {/* Record Button */}
        <button
          id="btn-transport-record"
          onClick={onToggleRecord}
          title="Arrangement Record (F9)"
          className={`w-8 h-7 rounded flex items-center justify-center transition-all ${
            transport.isRecording
              ? 'bg-[#ff4d4d] text-white shadow-[0_0_10px_rgba(255,77,77,0.5)]'
              : 'bg-[#2a2a2a] text-[#ff6666] hover:bg-[#383838] border border-[#181818]'
          }`}
        >
          <Circle className="w-3.5 h-3.5 fill-current" />
        </button>

        {/* Loop Toggle */}
        <button
          id="btn-transport-loop"
          onClick={onToggleLoop}
          title="Toggle Loop"
          className={`px-2 h-7 rounded flex items-center gap-1 border transition-colors ${
            transport.loop
              ? 'bg-[#ffe853] text-black border-[#ffd700] font-bold'
              : 'bg-[#2a2a2a] text-[#888] border-[#181818] hover:bg-[#383838]'
          }`}
        >
          <Repeat className="w-3 h-3" />
          <span className="text-[10px]">LOOP</span>
        </button>
      </div>

      {/* RIGHT: Master Volume, MIDI Key, View Toggles (Session vs Arrangement) */}
      <div className="flex items-center gap-3">
        {/* Computer Keyboard as MIDI toggle */}
        <button
          id="btn-keyboard-midi"
          onClick={onToggleKeyboardMidi}
          title="Computer Keyboard MIDI Controller (A-S-D-F keys play notes)"
          className={`flex items-center gap-1 px-2 py-1 rounded border text-[10px] font-semibold transition-colors ${
            keyboardMidiActive
              ? 'bg-[#ff764d] text-black border-[#ff764d]'
              : 'bg-[#2a2a2a] text-[#888] border-[#181818] hover:bg-[#383838]'
          }`}
        >
          <KeyboardIcon className="w-3.5 h-3.5" />
          <span>KEY</span>
        </button>

        {/* Master Output Volume & Peak Meter */}
        <div className="flex items-center gap-1.5 bg-[#181818] border border-[#303030] px-2 py-1 rounded">
          <Volume2 className="w-3.5 h-3.5 text-[#888]" />
          <input
            type="range"
            min="0"
            max="1.2"
            step="0.01"
            value={masterVolume}
            onChange={(e) => onSetMasterVolume(parseFloat(e.target.value))}
            title={`Master Volume: ${(masterVolume * 100).toFixed(0)}%`}
            className="w-16 h-1.5 bg-[#2e2e2e] rounded-lg appearance-none cursor-pointer accent-[#ff764d]"
          />
          {/* Real Peak Meter LED */}
          <div className="w-14 h-2.5 bg-[#111] rounded-xs overflow-hidden flex p-[1px] gap-[1px]">
            {Array.from({ length: 12 }).map((_, i) => {
              const active = masterMeter > i / 12;
              const color =
                i < 8
                  ? active ? 'bg-[#38ef7d]' : 'bg-[#193a26]'
                  : i < 10
                  ? active ? 'bg-[#f4d03f]' : 'bg-[#3d3416]'
                  : active ? 'bg-[#ff4d4d]' : 'bg-[#3b1717]';
              return <div key={i} className={`flex-1 rounded-[1px] ${color}`} />;
            })}
          </div>
        </div>

        {/* Ableton View Switcher Buttons (Session ||| vs Arrangement ≡) */}
        <div className="flex items-center bg-[#181818] border border-[#303030] p-0.5 rounded">
          <button
            id="btn-view-session"
            onClick={() => onSetViewMode('session')}
            title="Session View (Clip Launcher / Tab Key)"
            className={`px-2 py-1 rounded flex items-center gap-1 font-bold text-[10px] transition-colors ${
              viewMode === 'session'
                ? 'bg-[#ff764d] text-black shadow-sm'
                : 'text-[#888] hover:text-white'
            }`}
          >
            {/* Session View 3 vertical bars icon */}
            <div className="flex gap-[2px] items-center">
              <div className="w-[3px] h-3 bg-current rounded-xs" />
              <div className="w-[3px] h-3 bg-current rounded-xs" />
              <div className="w-[3px] h-3 bg-current rounded-xs" />
            </div>
            <span>SESSION</span>
          </button>

          <button
            id="btn-view-arrangement"
            onClick={() => onSetViewMode('arrangement')}
            title="Arrangement View (Timeline / Tab Key)"
            className={`px-2 py-1 rounded flex items-center gap-1 font-bold text-[10px] transition-colors ${
              viewMode === 'arrangement'
                ? 'bg-[#ff764d] text-black shadow-sm'
                : 'text-[#888] hover:text-white'
            }`}
          >
            {/* Arrangement View 3 horizontal bars icon */}
            <div className="flex flex-col gap-[2px] justify-center">
              <div className="w-3 h-[2px] bg-current rounded-xs" />
              <div className="w-3 h-[2px] bg-current rounded-xs" />
              <div className="w-3 h-[2px] bg-current rounded-xs" />
            </div>
            <span>ARRANGE</span>
          </button>
        </div>
      </div>
    </header>
  );
};
