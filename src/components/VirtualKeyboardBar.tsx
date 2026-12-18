import React from 'react';
import { ChevronLeft, ChevronRight, Volume2, Info } from 'lucide-react';
import { Track } from '../types';

interface VirtualKeyboardBarProps {
  activeTrack: Track;
  octave: number;
  velocity: number;
  activeNotes: Set<number>;
  onOctaveDown: () => void;
  onOctaveUp: () => void;
  onNoteOn: (midiNote: number) => void;
  onNoteOff: (midiNote: number) => void;
}

interface KeyDef {
  midiOffset: number; // 0 for C, 1 for C#, etc.
  noteName: string;
  charKey: string;
  isBlack: boolean;
}

const KEYBOARD_KEYS: KeyDef[] = [
  { midiOffset: 0, noteName: 'C', charKey: 'A', isBlack: false },
  { midiOffset: 1, noteName: 'C#', charKey: 'W', isBlack: true },
  { midiOffset: 2, noteName: 'D', charKey: 'S', isBlack: false },
  { midiOffset: 3, noteName: 'D#', charKey: 'E', isBlack: true },
  { midiOffset: 4, noteName: 'E', charKey: 'D', isBlack: false },
  { midiOffset: 5, noteName: 'F', charKey: 'F', isBlack: false },
  { midiOffset: 6, noteName: 'F#', charKey: 'T', isBlack: true },
  { midiOffset: 7, noteName: 'G', charKey: 'G', isBlack: false },
  { midiOffset: 8, noteName: 'G#', charKey: 'Y', isBlack: true },
  { midiOffset: 9, noteName: 'A', charKey: 'H', isBlack: false },
  { midiOffset: 10, noteName: 'A#', charKey: 'U', isBlack: true },
  { midiOffset: 11, noteName: 'B', charKey: 'J', isBlack: false },
  { midiOffset: 12, noteName: 'C', charKey: 'K', isBlack: false },
  { midiOffset: 13, noteName: 'C#', charKey: 'O', isBlack: true },
  { midiOffset: 14, noteName: 'D', charKey: 'L', isBlack: false },
];

export const VirtualKeyboardBar: React.FC<VirtualKeyboardBarProps> = ({
  activeTrack,
  octave,
  velocity,
  activeNotes,
  onOctaveDown,
  onOctaveUp,
  onNoteOn,
  onNoteOff,
}) => {
  const baseMidi = (octave + 1) * 12; // octave 3 -> C3 = 48, octave 4 -> C4 = 60

  return (
    <div
      id="virtual-keyboard-strip"
      className="h-9 bg-[#191919] border-t border-[#141414] px-3 flex items-center justify-between text-xs select-none z-10 shrink-0"
    >
      {/* Left Octave and Info */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 bg-[#242424] border border-[#333] px-2 py-0.5 rounded text-[10px]">
          <span className="text-[#888]">OCTAVE:</span>
          <button
            onClick={onOctaveDown}
            title="Octave Down (Z key)"
            className="px-1 hover:text-white font-bold"
          >
            -
          </button>
          <span className="font-bold text-[#ff764d] font-mono-ableton">C{octave}</span>
          <button
            onClick={onOctaveUp}
            title="Octave Up (X key)"
            className="px-1 hover:text-white font-bold"
          >
            +
          </button>
        </div>

        <span className="text-[10px] text-[#777] hidden md:inline">
          Use computer keys <strong className="text-white">A-K</strong> or click piano keys below
        </span>
      </div>

      {/* Mini Visual Piano Keys */}
      <div className="flex items-center h-7 relative bg-[#111] p-0.5 rounded border border-[#2c2c2c]">
        {KEYBOARD_KEYS.map((k) => {
          const currentMidi = baseMidi + k.midiOffset;
          const isActive = activeNotes.has(currentMidi);

          return (
            <button
              key={`${k.midiOffset}-${k.charKey}`}
              onMouseDown={() => onNoteOn(currentMidi)}
              onMouseUp={() => onNoteOff(currentMidi)}
              onMouseLeave={() => isActive && onNoteOff(currentMidi)}
              title={`${k.noteName}${octave} (Key: ${k.charKey})`}
              className={`h-6 flex flex-col justify-end items-center px-1 rounded-[1px] transition-all text-[8px] font-bold ${
                k.isBlack
                  ? isActive
                    ? 'bg-[#38ef7d] text-black scale-95 shadow-sm'
                    : 'bg-[#222] text-[#888] hover:bg-[#333] w-4 z-10 -mx-1.5'
                  : isActive
                  ? 'bg-[#ff764d] text-black scale-95 shadow-sm'
                  : 'bg-[#d8d8d8] text-[#333] hover:bg-white w-5'
              }`}
            >
              <span className="text-[7px] leading-none mb-0.5">{k.charKey}</span>
            </button>
          );
        })}
      </div>

      {/* Right Target Instrument readout */}
      <div className="flex items-center gap-1.5 text-[10px]">
        <span className="text-[#666]">Routing:</span>
        <div
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: activeTrack.color }}
        />
        <span className="font-semibold text-white truncate max-w-[120px]">
          {activeTrack.name}
        </span>
      </div>
    </div>
  );
};
