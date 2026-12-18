import React from 'react';
import { Play, Square, Plus, Volume2 } from 'lucide-react';
import { Clip, Scene, Track } from '../types';
import { Knob } from './Knob';

interface SessionViewProps {
  tracks: Track[];
  scenes: Scene[];
  activeTrackId: string;
  selectedClipId: string | null;
  meterLevels: Record<string, number>;
  currentStep: number;
  onSelectTrack: (trackId: string) => void;
  onSelectClip: (clip: Clip) => void;
  onLaunchClip: (trackId: string, sceneIndex: number) => void;
  onStopClip: (trackId: string) => void;
  onLaunchScene: (sceneIndex: number) => void;
  onStopAllClips: () => void;
  onCreateClip: (trackId: string, sceneIndex: number) => void;
  onUpdateTrackVolume: (trackId: string, vol: number) => void;
  onUpdateTrackPan: (trackId: string, pan: number) => void;
  onUpdateTrackSendA: (trackId: string, val: number) => void;
  onUpdateTrackSendB: (trackId: string, val: number) => void;
  onToggleTrackMute: (trackId: string) => void;
  onToggleTrackSolo: (trackId: string) => void;
  onToggleTrackArm: (trackId: string) => void;
}

export const SessionView: React.FC<SessionViewProps> = ({
  tracks,
  scenes,
  activeTrackId,
  selectedClipId,
  meterLevels,
  currentStep,
  onSelectTrack,
  onSelectClip,
  onLaunchClip,
  onStopClip,
  onLaunchScene,
  onStopAllClips,
  onCreateClip,
  onUpdateTrackVolume,
  onUpdateTrackPan,
  onUpdateTrackSendA,
  onUpdateTrackSendB,
  onToggleTrackMute,
  onToggleTrackSolo,
  onToggleTrackArm,
}) => {
  return (
    <div
      id="session-view-container"
      className="flex-1 overflow-x-auto overflow-y-auto bg-[#1b1b1b] flex select-none text-xs"
    >
      {/* Track Columns */}
      <div className="flex divide-x divide-[#141414] min-w-max">
        {tracks.map((track) => {
          const isSelected = track.id === activeTrackId;
          const peakLevel = meterLevels[track.id] || 0;

          return (
            <div
              key={track.id}
              onClick={() => onSelectTrack(track.id)}
              className={`w-36 flex flex-col bg-[#212121] transition-colors ${
                isSelected ? 'ring-1 ring-[#ff764d]/60' : ''
              }`}
            >
              {/* Track Header */}
              <div
                className="p-1.5 border-b border-[#141414] flex flex-col justify-between h-14 relative"
                style={{ backgroundColor: `${track.color}15` }}
              >
                {/* Color Banner */}
                <div
                  className="h-1.5 w-full rounded-xs absolute top-0 left-0"
                  style={{ backgroundColor: track.color }}
                />

                <div className="flex items-center justify-between mt-1">
                  <span className="font-bold text-white text-[11px] truncate" title={track.name}>
                    {track.name}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[9px] text-[#888]">
                  <span className="uppercase font-mono-ableton">{track.type}</span>
                  <span className="text-[#666]">In/Auto</span>
                </div>
              </div>

              {/* Clip Slots Matrix (aligned with scenes) */}
              <div className="flex flex-col p-1 gap-1 border-b border-[#141414]">
                {scenes.map((scene, sceneIdx) => {
                  const clip = track.clips[sceneIdx];
                  const isClipSelected = clip && clip.id === selectedClipId;
                  const isPlaying = clip && clip.isPlaying;
                  const isQueued = clip && clip.isQueued;

                  if (clip) {
                    return (
                      <div
                        key={scene.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectClip(clip);
                          onSelectTrack(track.id);
                        }}
                        className={`h-11 rounded flex items-center px-1.5 py-1 justify-between cursor-pointer border transition-all relative overflow-hidden group ${
                          isClipSelected
                            ? 'ring-1 ring-white border-white'
                            : 'border-[#333] hover:border-[#555]'
                        }`}
                        style={{
                          backgroundColor: `${clip.color}35`,
                        }}
                      >
                        {/* Playing loop progress bar indicator */}
                        {isPlaying && (
                          <div
                            className="absolute bottom-0 left-0 h-1 bg-[#38ef7d] transition-all duration-75"
                            style={{
                              width: `${((currentStep % 16) / 15) * 100}%`,
                            }}
                          />
                        )}

                        <div className="flex items-center gap-1.5 overflow-hidden z-10">
                          {/* Play / Queue indicator */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onLaunchClip(track.id, sceneIdx);
                            }}
                            title="Launch Clip (Quantized)"
                            className={`w-5 h-5 rounded flex items-center justify-center shrink-0 transition-transform ${
                              isPlaying
                                ? 'bg-[#38ef7d] text-black shadow-sm'
                                : isQueued
                                ? 'bg-[#ffe853] text-black animate-pulse'
                                : 'bg-[#1e1e1e] text-[#ccc] group-hover:text-white group-hover:scale-105'
                            }`}
                          >
                            <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                          </button>

                          <span
                            className="font-medium text-[11px] truncate text-white"
                            title={clip.name}
                          >
                            {clip.name}
                          </span>
                        </div>

                        {/* Note count indicator */}
                        <span className="text-[9px] font-mono-ableton text-[#888] z-10">
                          {clip.notes.length}n
                        </span>
                      </div>
                    );
                  }

                  // Empty Slot
                  return (
                    <div
                      key={scene.id}
                      className="h-11 rounded border border-dashed border-[#2d2d2d] bg-[#1a1a1a]/50 flex items-center justify-center gap-1.5 group hover:border-[#444] transition-colors"
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onCreateClip(track.id, sceneIdx);
                        }}
                        title="New MIDI Clip"
                        className="p-1 rounded text-[#555] hover:text-white hover:bg-[#282828] transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Plus className="w-3 h-3" />
                      </button>

                      {/* Ableton stop button for empty slot */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onStopClip(track.id);
                        }}
                        title="Stop slot"
                        className="w-4 h-4 rounded-xs bg-[#242424] hover:bg-[#ff4d4d] hover:text-black flex items-center justify-center text-[#555] transition-colors"
                      >
                        <Square className="w-2 h-2 fill-current" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Stop Track Row */}
              <div className="p-1 border-b border-[#141414] flex justify-center bg-[#1e1e1e]">
                <button
                  onClick={() => onStopClip(track.id)}
                  title="Stop Track Clips"
                  className="w-full py-1 bg-[#282828] hover:bg-[#333] active:bg-[#ff4d4d] active:text-black rounded border border-[#333] text-[9px] font-bold text-[#888] flex items-center justify-center gap-1"
                >
                  <Square className="w-2.5 h-2.5 fill-current" />
                  <span>STOP</span>
                </button>
              </div>

              {/* Channel Strip Mixer Section */}
              <div className="p-2 flex flex-col gap-2 bg-[#202020] flex-1">
                {/* Send Knobs: A (Reverb), B (Delay) */}
                <div className="grid grid-cols-2 gap-1 justify-items-center bg-[#191919] p-1.5 rounded border border-[#2c2c2c]">
                  <Knob
                    label="Send A"
                    value={track.sendA}
                    min={0}
                    max={1}
                    step={0.01}
                    size="sm"
                    color="#38ef7d"
                    displayFn={(v) => `${Math.round(v * 100)}%`}
                    onChange={(v) => onUpdateTrackSendA(track.id, v)}
                  />
                  <Knob
                    label="Send B"
                    value={track.sendB}
                    min={0}
                    max={1}
                    step={0.01}
                    size="sm"
                    color="#20d3d3"
                    displayFn={(v) => `${Math.round(v * 100)}%`}
                    onChange={(v) => onUpdateTrackSendB(track.id, v)}
                  />
                </div>

                {/* Pan Knob */}
                <div className="flex justify-center py-0.5">
                  <Knob
                    label="Pan"
                    value={track.pan}
                    min={-1}
                    max={1}
                    step={0.02}
                    bipolar
                    size="sm"
                    color="#ff764d"
                    defaultValue={0}
                    displayFn={(v) =>
                      v === 0 ? 'C' : v < 0 ? `${Math.round(Math.abs(v) * 50)}L` : `${Math.round(v * 50)}R`
                    }
                    onChange={(v) => onUpdateTrackPan(track.id, v)}
                  />
                </div>

                {/* Volume Fader & Peak LED Meter */}
                <div className="flex items-center justify-center gap-2 bg-[#171717] p-2 rounded border border-[#2c2c2c]">
                  {/* Vertical Volume Slider */}
                  <div className="flex flex-col items-center">
                    <input
                      type="range"
                      min="0"
                      max="1.2"
                      step="0.01"
                      value={track.volume}
                      onChange={(e) => onUpdateTrackVolume(track.id, parseFloat(e.target.value))}
                      className="h-28 w-4 appearance-none [writing-mode:vertical-lr] [direction:rtl] cursor-pointer accent-[#ff764d] bg-[#2a2a2a] rounded"
                      title={`Volume: ${(track.volume * 100).toFixed(0)}%`}
                    />
                    <span className="text-[9px] font-mono-ableton text-[#888] mt-1">
                      {(track.volume * 100).toFixed(0)}%
                    </span>
                  </div>

                  {/* Segmented LED VU Meter */}
                  <div className="w-4 h-28 bg-[#111] rounded-xs flex flex-col-reverse p-[1px] gap-[1px] border border-[#262626]">
                    {Array.from({ length: 18 }).map((_, i) => {
                      const active = peakLevel > i / 18;
                      const color =
                        i < 13
                          ? active ? 'bg-[#38ef7d]' : 'bg-[#173020]'
                          : i < 16
                          ? active ? 'bg-[#f4d03f]' : 'bg-[#362f15]'
                          : active ? 'bg-[#ff4d4d]' : 'bg-[#3b1717]';
                      return <div key={i} className={`w-full flex-1 rounded-[1px] ${color}`} />;
                    })}
                  </div>
                </div>

                {/* Mute [1], Solo [S], Record Arm [R] Buttons */}
                <div className="grid grid-cols-3 gap-1 pt-1">
                  {/* Track Activator / Mute toggle */}
                  <button
                    onClick={() => onToggleTrackMute(track.id)}
                    title="Track Activator (Mute / Unmute)"
                    className={`py-1 rounded font-bold text-[10px] transition-colors border ${
                      !track.mute
                        ? 'bg-[#ffe853] text-black border-[#ffd700]'
                        : 'bg-[#252525] text-[#555] border-[#333]'
                    }`}
                  >
                    1
                  </button>

                  {/* Solo Button */}
                  <button
                    onClick={() => onToggleTrackSolo(track.id)}
                    title="Solo Track"
                    className={`py-1 rounded font-bold text-[10px] transition-colors border ${
                      track.solo
                        ? 'bg-[#3f80ff] text-white border-[#3f80ff]'
                        : 'bg-[#252525] text-[#777] border-[#333] hover:text-white'
                    }`}
                  >
                    S
                  </button>

                  {/* Record Arm Button */}
                  <button
                    onClick={() => onToggleTrackArm(track.id)}
                    title="Arm Recording"
                    className={`py-1 rounded font-bold text-[10px] transition-colors border ${
                      track.arm
                        ? 'bg-[#ff4d4d] text-white border-[#ff4d4d]'
                        : 'bg-[#252525] text-[#777] border-[#333] hover:text-white'
                    }`}
                  >
                    R
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Master Scene Launch Column (Right side of Session View) */}
        <div className="w-32 flex flex-col bg-[#191919] text-[#aaa]">
          {/* Master Header */}
          <div className="p-1.5 border-b border-[#141414] h-14 flex flex-col justify-between bg-[#151515]">
            <span className="font-bold text-[#ff764d] text-[11px]">MASTER</span>
            <span className="text-[9px] text-[#666] font-mono-ableton">SCENES</span>
          </div>

          {/* Scene Launch Buttons */}
          <div className="flex flex-col p-1 gap-1 border-b border-[#141414]">
            {scenes.map((scene, sceneIdx) => (
              <button
                key={scene.id}
                onClick={() => onLaunchScene(sceneIdx)}
                title={`Launch Scene ${sceneIdx + 1} (${scene.name})`}
                className="h-11 rounded bg-[#272727] hover:bg-[#333] active:bg-[#38ef7d] active:text-black border border-[#333] flex items-center justify-between px-2 text-left group transition-all"
              >
                <div className="flex flex-col truncate pr-1">
                  <span className="font-semibold text-white text-[10px] truncate group-hover:text-[#ff764d]">
                    {scene.name}
                  </span>
                  <span className="text-[8px] font-mono-ableton text-[#777]">
                    {scene.tempo || 124} BPM
                  </span>
                </div>
                <Play className="w-3 h-3 fill-current text-[#38ef7d] shrink-0" />
              </button>
            ))}
          </div>

          {/* Stop All Clips Button */}
          <div className="p-1 border-b border-[#141414]">
            <button
              onClick={onStopAllClips}
              title="Stop all playing clips"
              className="w-full py-1.5 bg-[#252525] hover:bg-[#ff4d4d] hover:text-black border border-[#383838] rounded text-[10px] font-bold text-[#ccc] flex items-center justify-center gap-1 transition-colors"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>STOP ALL</span>
            </button>
          </div>

          {/* Master Bus Info */}
          <div className="p-2 flex-1 flex flex-col items-center justify-end text-[#666] text-[10px]">
            <span className="font-mono-ableton text-[9px]">Cue Out: 1/2</span>
            <span className="font-mono-ableton text-[9px]">Master Out: 1/2</span>
          </div>
        </div>
      </div>
    </div>
  );
};
