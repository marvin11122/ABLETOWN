import React, { useRef } from 'react';
import { Volume2, Play } from 'lucide-react';
import { Track, TransportState } from '../types';

interface ArrangementViewProps {
  tracks: Track[];
  transport: TransportState;
  activeTrackId: string;
  onSelectTrack: (trackId: string) => void;
  onScrubPlayhead: (bar: number) => void;
  onToggleTrackMute: (trackId: string) => void;
  onToggleTrackSolo: (trackId: string) => void;
  onToggleTrackArm: (trackId: string) => void;
}

export const ArrangementView: React.FC<ArrangementViewProps> = ({
  tracks,
  transport,
  activeTrackId,
  onSelectTrack,
  onScrubPlayhead,
  onToggleTrackMute,
  onToggleTrackSolo,
  onToggleTrackArm,
}) => {
  const rulerRef = useRef<HTMLDivElement>(null);

  const totalBars = 32;
  const barWidthPx = 48; // px per bar
  const totalTimelineWidth = totalBars * barWidthPx;

  // Playhead position in pixels
  const playheadBar = transport.currentBar + transport.currentBeat / 4 + transport.currentSubBeat / 16;
  const playheadPx = Math.min(totalTimelineWidth, playheadBar * barWidthPx);

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!rulerRef.current) return;
    const rect = rulerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickedBar = Math.max(0, Math.floor(clickX / barWidthPx));
    onScrubPlayhead(clickedBar);
  };

  return (
    <div
      id="arrangement-view-container"
      className="flex-1 overflow-auto bg-[#1b1b1b] flex flex-col select-none text-xs"
    >
      <div className="flex min-w-max">
        {/* Track Headers Column (Left side of timeline) */}
        <div className="w-56 shrink-0 bg-[#222222] border-r border-[#141414] divide-y divide-[#181818] z-10 sticky left-0">
          {/* Top Ruler Header Blank */}
          <div className="h-8 bg-[#1a1a1a] border-b border-[#141414] px-3 flex items-center justify-between font-bold text-[10px] text-[#888]">
            <span>TRACKS</span>
            <span className="text-[#555] font-mono-ableton">ARRANGE</span>
          </div>

          {/* Track Headers */}
          {tracks.map((track) => {
            const isSelected = track.id === activeTrackId;
            return (
              <div
                key={track.id}
                onClick={() => onSelectTrack(track.id)}
                className={`h-24 p-2 flex flex-col justify-between cursor-pointer border-l-4 transition-colors ${
                  isSelected ? 'bg-[#292929]' : 'bg-[#212121] hover:bg-[#252525]'
                }`}
                style={{ borderLeftColor: track.color }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-[11px] truncate">
                    {track.name}
                  </span>
                  <span className="text-[9px] uppercase font-mono-ableton text-[#777]">
                    {track.type}
                  </span>
                </div>

                {/* Track Controls */}
                <div className="flex items-center justify-between mt-1">
                  {/* Mute, Solo, Arm */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleTrackMute(track.id);
                      }}
                      className={`w-5 h-5 rounded text-[9px] font-bold border transition-colors ${
                        !track.mute
                          ? 'bg-[#ffe853] text-black border-[#ffd700]'
                          : 'bg-[#1e1e1e] text-[#555] border-[#333]'
                      }`}
                    >
                      1
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleTrackSolo(track.id);
                      }}
                      className={`w-5 h-5 rounded text-[9px] font-bold border transition-colors ${
                        track.solo
                          ? 'bg-[#3f80ff] text-white border-[#3f80ff]'
                          : 'bg-[#1e1e1e] text-[#666] border-[#333]'
                      }`}
                    >
                      S
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleTrackArm(track.id);
                      }}
                      className={`w-5 h-5 rounded text-[9px] font-bold border transition-colors ${
                        track.arm
                          ? 'bg-[#ff4d4d] text-white border-[#ff4d4d]'
                          : 'bg-[#1e1e1e] text-[#666] border-[#333]'
                      }`}
                    >
                      R
                    </button>
                  </div>

                  <span className="text-[9px] font-mono-ableton text-[#888]">
                    {(track.volume * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Timeline Area (Ruler + Multitrack Lanes) */}
        <div className="flex-1 flex flex-col relative" style={{ width: totalTimelineWidth }}>
          {/* Top Time Ruler */}
          <div
            ref={rulerRef}
            onClick={handleRulerClick}
            className="h-8 bg-[#181818] border-b border-[#252525] relative cursor-pointer hover:bg-[#202020] transition-colors"
          >
            {/* Bar Tick Marks */}
            {Array.from({ length: totalBars }).map((_, barIdx) => (
              <div
                key={barIdx}
                className="absolute top-0 h-full border-l border-[#2e2e2e] flex flex-col justify-between pl-1"
                style={{ left: barIdx * barWidthPx, width: barWidthPx }}
              >
                <span className="text-[10px] font-mono-ableton text-[#888] font-bold">
                  {barIdx + 1}
                </span>
                {/* Quarter beat ticks */}
                <div className="flex justify-between pr-1 pb-0.5">
                  <div className="w-[1px] h-1.5 bg-[#333]" />
                  <div className="w-[1px] h-1 bg-[#282828]" />
                  <div className="w-[1px] h-1.5 bg-[#333]" />
                  <div className="w-[1px] h-1 bg-[#282828]" />
                </div>
              </div>
            ))}

            {/* Loop Bracket (Yellow loop indicator) */}
            {transport.loop && (
              <div
                className="absolute top-0 h-2 bg-[#ffe853]/80 border-b border-[#ffd700] rounded-xs"
                style={{
                  left: transport.loopStartBar * barWidthPx,
                  width: transport.loopLengthBars * barWidthPx,
                }}
              />
            )}
          </div>

          {/* Multitrack Lanes */}
          <div className="flex flex-col divide-y divide-[#141414] relative ableton-grid-bg">
            {tracks.map((track) => (
              <div
                key={track.id}
                className="h-24 relative bg-[#181818]/60 overflow-hidden"
              >
                {/* Bar Grid Lines */}
                {Array.from({ length: totalBars }).map((_, barIdx) => (
                  <div
                    key={barIdx}
                    className="absolute top-0 bottom-0 border-l border-[#222222]"
                    style={{ left: barIdx * barWidthPx }}
                  />
                ))}

                {/* Arrangement Clips on this track */}
                {track.arrangementClips.map((ac) => {
                  const leftPx = ac.startBar * barWidthPx;
                  const widthPx = ac.durationBars * barWidthPx;

                  return (
                    <div
                      key={ac.id}
                      className="absolute top-1 bottom-1 rounded border shadow-sm flex flex-col p-1 overflow-hidden group cursor-pointer"
                      style={{
                        left: leftPx,
                        width: widthPx,
                        backgroundColor: `${track.color}35`,
                        borderColor: track.color,
                      }}
                    >
                      {/* Clip Title */}
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[10px] text-white truncate drop-shadow">
                          {ac.name}
                        </span>
                        <span className="text-[8px] font-mono-ableton text-white/70">
                          {ac.durationBars} BARS
                        </span>
                      </div>

                      {/* Mini Note Preview Ticks */}
                      <div className="flex-1 mt-1 rounded bg-black/20 relative p-0.5 overflow-hidden flex items-center">
                        {Array.from({ length: 16 }).map((_, i) => (
                          <div
                            key={i}
                            className="h-1 rounded-xs bg-white/40 mr-1"
                            style={{
                              width: `${(widthPx / 16) - 2}px`,
                              opacity: (i % 2 === 0 || i % 3 === 0) ? 0.8 : 0.2,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}

            {/* Real-time Playhead Vertical Line */}
            <div
              className="absolute top-0 bottom-0 w-[2px] bg-[#38ef7d] z-30 pointer-events-none transition-all duration-75 shadow-[0_0_8px_rgba(56,239,125,0.7)]"
              style={{ left: playheadPx }}
            >
              {/* Playhead arrow at top */}
              <div className="w-0 h-0 border-x-4 border-x-transparent border-t-6 border-t-[#38ef7d] -ml-[3px]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
