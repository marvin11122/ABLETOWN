import React, { useState } from 'react';
import {
  Search,
  Folder,
  Sliders,
  Sparkles,
  Headphones,
  Plus,
  ChevronRight,
  ChevronDown,
  Volume2,
  Disc,
  Layers,
  Wand2,
  Minimize2,
  Maximize2,
} from 'lucide-react';
import { audioEngine } from '../audio/engine';
import { TrackType } from '../types';

interface BrowserSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onAddTrack: (type: TrackType, name: string) => void;
}

interface BrowserItem {
  id: string;
  name: string;
  type: 'synth' | 'drums' | 'fx';
  presetKey: string;
  details: string;
}

export const BrowserSidebar: React.FC<BrowserSidebarProps> = ({
  collapsed,
  onToggleCollapse,
  onAddTrack,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('drums');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [auditionEnabled, setAuditionEnabled] = useState<boolean>(true);

  const categories = [
    { id: 'drums', label: 'Drums', icon: Disc },
    { id: 'instruments', label: 'Instruments', icon: Sliders },
    { id: 'effects', label: 'Audio Effects', icon: Sparkles },
    { id: 'sounds', label: 'Sounds & Keys', icon: Layers },
  ];

  const itemsMap: Record<string, BrowserItem[]> = {
    drums: [
      { id: 'd1', name: '909 Classic Kit', type: 'drums', presetKey: 'kick', details: 'Punchy analog techno kick & hats' },
      { id: 'd2', name: '808 Sub Boom', type: 'drums', presetKey: 'kick', details: 'Deep tuned 808 sub kick' },
      { id: 'd3', name: 'Crisp Studio Snare', type: 'drums', presetKey: 'snare', details: 'Tight snappy rim & noise' },
      { id: 'd4', name: 'Electro Clap Room', type: 'drums', presetKey: 'clap', details: 'Stereo multi-burst clap' },
      { id: 'd5', name: 'Open 909 Hat Sizzle', type: 'drums', presetKey: 'hihat_o', details: 'Long resonant metallic hat' },
      { id: 'd6', name: 'Tight Closed Hat', type: 'drums', presetKey: 'hihat_c', details: '60ms short crisp tick' },
      { id: 'd7', name: 'Low Techno Tom', type: 'drums', presetKey: 'tom', details: 'Tuned resonant low boom' },
    ],
    instruments: [
      { id: 'i1', name: 'Analog 303 Bass', type: 'synth', presetKey: 'sawtooth', details: 'Squelchy resonant lowpass bass' },
      { id: 'i2', name: 'Deep Sub Sine', type: 'synth', presetKey: 'sine', details: 'Pure fundamental sub frequency' },
      { id: 'i3', name: 'Poly Chords Juno', type: 'synth', presetKey: 'square', details: 'Dual detuned lush pads' },
      { id: 'i4', name: 'Acid Pluck Lead', type: 'synth', presetKey: 'triangle', details: 'Fast decay arpeggio lead' },
      { id: 'i5', name: 'Wavetable Pad', type: 'synth', presetKey: 'sawtooth', details: 'Slow sweeping atmospheric pad' },
    ],
    effects: [
      { id: 'e1', name: 'Auto Filter (Moog 24dB)', type: 'fx', presetKey: 'lowpass', details: 'Resonant sweep & envelope' },
      { id: 'e2', name: 'Echo / Ping-Pong Delay', type: 'fx', presetKey: 'delay', details: 'Synced dotted 8th stereo delay' },
      { id: 'e3', name: 'Space Reverb Chamber', type: 'fx', presetKey: 'reverb', details: 'Deep lush algorithmic tail' },
      { id: 'e4', name: 'Analog Saturator', type: 'fx', presetKey: 'drive', details: 'Warm harmonic tape drive' },
    ],
    sounds: [
      { id: 's1', name: 'Dark Techno Stabs', type: 'synth', presetKey: 'sawtooth', details: 'Minor 9th chord stabs' },
      { id: 's2', name: 'Acid Resonance Sweep', type: 'synth', presetKey: 'sawtooth', details: 'High Q filter scream' },
      { id: 's3', name: 'Chill Ambient Chords', type: 'synth', presetKey: 'triangle', details: 'Warm lo-fi electric keys' },
    ],
  };

  const currentItems = (itemsMap[activeCategory] || []).filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.details.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAudition = (item: BrowserItem) => {
    if (!auditionEnabled) return;
    audioEngine.resume();

    if (item.type === 'drums') {
      audioEngine.triggerDrumSound(
        {
          id: 'audition-pad',
          midiNote: 36,
          name: item.name,
          type: item.presetKey as any,
          pitch: 0,
          decay: 1,
          volume: 1,
          pan: 0,
        },
        undefined,
        110
      );
    } else if (item.type === 'synth') {
      audioEngine.triggerSynthNote(
        {
          id: 'audition-synth',
          name: item.name,
          osc1Wave: (item.presetKey as any) || 'sawtooth',
          osc1Octave: 0,
          osc1Detune: 0,
          osc2Wave: 'square',
          osc2Octave: 0,
          osc2Detune: 7,
          osc2Mix: 0.5,
          subOscMix: 0.3,
          filterType: 'lowpass',
          filterCutoff: 2400,
          filterResonance: 3,
          filterEnvMod: 0.5,
          attack: 0.01,
          decay: 0.3,
          sustain: 0.4,
          release: 0.3,
          glide: 0,
        },
        60, // C4
        110,
        0.5
      );
    }
  };

  if (collapsed) {
    return (
      <div
        id="browser-collapsed-bar"
        className="w-7 bg-[#212121] border-r border-[#141414] flex flex-col items-center py-2 text-[#777] hover:text-white cursor-pointer select-none"
        onClick={onToggleCollapse}
        title="Expand Live Browser"
      >
        <button className="p-1 hover:bg-[#333] rounded mb-3">
          <ChevronRight className="w-4 h-4" />
        </button>
        <span
          className="text-[10px] font-bold tracking-widest uppercase text-[#999] [writing-mode:vertical-lr] rotate-180"
        >
          BROWSER
        </span>
      </div>
    );
  }

  return (
    <aside
      id="ableton-browser"
      className="w-64 bg-[#212121] border-r border-[#141414] flex flex-col select-none text-xs z-20 shrink-0"
    >
      {/* Top Search Bar & Header */}
      <div className="p-2 border-b border-[#181818] bg-[#262626]">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5 font-bold text-[11px] text-[#ccc]">
            <Folder className="w-3.5 h-3.5 text-[#ff764d]" />
            <span>CATEGORIES</span>
          </div>
          <button
            onClick={onToggleCollapse}
            title="Collapse Browser"
            className="p-1 text-[#777] hover:text-white hover:bg-[#333] rounded"
          >
            <ChevronRight className="w-3.5 h-3.5 rotate-180" />
          </button>
        </div>

        {/* Search Input */}
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 absolute left-2 text-[#666]" />
          <input
            type="text"
            placeholder="Search sounds & devices..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#181818] border border-[#333] rounded pl-7 pr-2 py-1 text-xs text-white placeholder-[#555] outline-none focus:border-[#ff764d]"
          />
        </div>
      </div>

      {/* Categories Horizontal Tabs */}
      <div className="flex border-b border-[#181818] bg-[#1d1d1d] overflow-x-auto">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex-1 py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 border-b-2 transition-colors ${
                isActive
                  ? 'border-[#ff764d] bg-[#292929] text-white font-bold'
                  : 'border-transparent text-[#777] hover:text-[#bbb] hover:bg-[#242424]'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span className="text-[9px] truncate">{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Item List */}
      <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
        <div className="text-[10px] text-[#666] px-1.5 py-0.5 font-semibold uppercase tracking-wider flex items-center justify-between">
          <span>{activeCategory.toUpperCase()} PRESETS</span>
          <span className="text-[9px]">{currentItems.length} items</span>
        </div>

        {currentItems.map((item) => (
          <div
            key={item.id}
            onClick={() => handleAudition(item)}
            className="group flex flex-col p-1.5 rounded bg-[#272727] hover:bg-[#343434] active:bg-[#3f3f3f] cursor-pointer border border-transparent hover:border-[#444] transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#ff764d]" />
                <span className="font-semibold text-white text-[11px] group-hover:text-[#ff764d]">
                  {item.name}
                </span>
              </div>
              <Volume2 className="w-3 h-3 text-[#666] opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <span className="text-[10px] text-[#888] ml-3 truncate mt-0.5">
              {item.details}
            </span>
          </div>
        ))}
      </div>

      {/* Bottom Audition & Quick Track Creation Controls */}
      <div className="p-2 border-t border-[#181818] bg-[#1a1a1a] flex flex-col gap-2">
        {/* Ableton Headphone Audition Toggle */}
        <div className="flex items-center justify-between bg-[#242424] px-2 py-1 rounded border border-[#333]">
          <div className="flex items-center gap-1.5 text-[10px] text-[#aaa]">
            <Headphones
              className={`w-3.5 h-3.5 ${
                auditionEnabled ? 'text-[#38ef7d]' : 'text-[#666]'
              }`}
            />
            <span>Audition Preview</span>
          </div>
          <button
            onClick={() => setAuditionEnabled(!auditionEnabled)}
            className={`w-4 h-4 rounded text-[9px] font-bold flex items-center justify-center ${
              auditionEnabled
                ? 'bg-[#38ef7d] text-black'
                : 'bg-[#383838] text-[#777]'
            }`}
          >
            {auditionEnabled ? '✓' : ''}
          </button>
        </div>

        {/* Add Track Action Buttons */}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => onAddTrack('midi', `Synth Track`)}
            className="flex items-center justify-center gap-1 py-1.5 bg-[#2c2c2c] hover:bg-[#3a3a3a] border border-[#3f3f3f] rounded text-[10px] font-semibold text-[#20d3d3] transition-colors"
          >
            <Plus className="w-3 h-3" />
            <span>+ MIDI Synth</span>
          </button>

          <button
            onClick={() => onAddTrack('drums', `Drum Rack`)}
            className="flex items-center justify-center gap-1 py-1.5 bg-[#2c2c2c] hover:bg-[#3a3a3a] border border-[#3f3f3f] rounded text-[10px] font-semibold text-[#ff764d] transition-colors"
          >
            <Plus className="w-3 h-3" />
            <span>+ Drum Kit</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
