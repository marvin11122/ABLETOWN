import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  AudioEffectConfig,
  Clip,
  DetailTab,
  DrumPadConfig,
  DrumRackConfig,
  NoteEvent,
  QuantizeSetting,
  Scene,
  SynthConfig,
  Track,
  TrackType,
  TransportState,
  ViewMode,
} from './types';
import { initialScenes, initialTracks } from './data/demoProject';
import { audioEngine } from './audio/engine';
import { TopBar } from './components/TopBar';
import { BrowserSidebar } from './components/BrowserSidebar';
import { SessionView } from './components/SessionView';
import { ArrangementView } from './components/ArrangementView';
import { BottomDetailPanel } from './components/BottomDetailPanel';
import { VirtualKeyboardBar } from './components/VirtualKeyboardBar';

export default function App() {
  // Main DAW state
  const [tracks, setTracks] = useState<Track[]>(initialTracks);
  const [scenes, setScenes] = useState<Scene[]>(initialScenes);
  const [viewMode, setViewMode] = useState<ViewMode>('session');
  const [activeTrackId, setActiveTrackId] = useState<string>('track-1');
  const [selectedClipId, setSelectedClipId] = useState<string | null>('clip-d-1');
  const [activeBottomTab, setActiveBottomTab] = useState<DetailTab>('clip');
  const [browserCollapsed, setBrowserCollapsed] = useState<boolean>(false);

  // Transport State
  const [transport, setTransport] = useState<TransportState>({
    isPlaying: false,
    isRecording: false,
    bpm: 124,
    timeSignature: [4, 4],
    currentStep: 0,
    currentBar: 0,
    currentBeat: 0,
    currentSubBeat: 0,
    metronome: false,
    quantization: '1 Bar',
    loop: true,
    loopStartBar: 0,
    loopLengthBars: 8,
    arrangementPlayheadBar: 0,
  });

  // Master & Meter Levels
  const [masterVolume, setMasterVolume] = useState<number>(0.85);
  const [masterMeter, setMasterMeter] = useState<number>(0);
  const [meterLevels, setMeterLevels] = useState<Record<string, number>>({});

  // Virtual MIDI Keyboard state
  const [keyboardMidiActive, setKeyboardMidiActive] = useState<boolean>(true);
  const [keyboardOctave, setKeyboardOctave] = useState<number>(3);
  const [activePressedNotes, setActivePressedNotes] = useState<Set<number>>(new Set());

  // Pending queued clips for next bar boundary
  const queuedClipsRef = useRef<{ trackId: string; sceneIndex: number }[]>([]);

  // Keep AudioEngine synced with tracks
  useEffect(() => {
    audioEngine.syncTracks(tracks);
  }, [tracks]);

  // Setup Step Tick callback from AudioEngine
  useEffect(() => {
    audioEngine.setOnStepTick((step, bar, beat, subBeat) => {
      setTransport((prev) => ({
        ...prev,
        currentStep: step,
        currentBar: bar,
        currentBeat: beat,
        currentSubBeat: subBeat,
      }));

      // If at bar boundary (16th step 0), execute any queued clip launches
      if (subBeat === 0 && beat === 0 && queuedClipsRef.current.length > 0) {
        const queued = [...queuedClipsRef.current];
        queuedClipsRef.current = [];

        setTracks((prevTracks) =>
          prevTracks.map((t) => {
            const queueItem = queued.find((q) => q.trackId === t.id);
            if (!queueItem) return t;

            const updatedClips = t.clips.map((c, sIdx) => {
              if (!c) return null;
              if (sIdx === queueItem.sceneIndex) {
                return { ...c, isPlaying: true, isQueued: false };
              }
              return { ...c, isPlaying: false, isQueued: false };
            });

            return { ...t, clips: updatedClips };
          })
        );
      }
    });
  }, []);

  // Meter polling loop for real-time LED meters
  useEffect(() => {
    let animId: number;
    const updateMeters = () => {
      const levels: Record<string, number> = {};
      for (const t of tracks) {
        levels[t.id] = audioEngine.getTrackMeterLevel(t.id);
      }
      setMeterLevels(levels);
      setMasterMeter(audioEngine.getMasterMeterLevel());
      animId = requestAnimationFrame(updateMeters);
    };
    animId = requestAnimationFrame(updateMeters);
    return () => cancelAnimationFrame(animId);
  }, [tracks]);

  // Active track and selected clip objects
  const activeTrack = tracks.find((t) => t.id === activeTrackId) || tracks[0];
  const selectedClip =
    activeTrack?.clips.find((c) => c && c.id === selectedClipId) ||
    tracks.flatMap((t) => t.clips).find((c) => c && c.id === selectedClipId) ||
    null;

  // Transport Controls
  const handleTogglePlay = useCallback(() => {
    audioEngine.resume();
    if (transport.isPlaying) {
      audioEngine.stop();
      setTransport((prev) => ({ ...prev, isPlaying: false }));
    } else {
      audioEngine.start(transport.bpm, transport.currentStep);
      setTransport((prev) => ({ ...prev, isPlaying: true }));
    }
  }, [transport.isPlaying, transport.bpm, transport.currentStep]);

  const handleStop = useCallback(() => {
    audioEngine.stop();
    setTransport((prev) => ({
      ...prev,
      isPlaying: false,
      currentStep: 0,
      currentBar: 0,
      currentBeat: 0,
      currentSubBeat: 0,
    }));
  }, []);

  const handleToggleRecord = () => {
    setTransport((prev) => ({ ...prev, isRecording: !prev.isRecording }));
  };

  const handleToggleMetronome = () => {
    const nextVal = !transport.metronome;
    audioEngine.setMetronome(nextVal);
    setTransport((prev) => ({ ...prev, metronome: nextVal }));
  };

  const handleToggleLoop = () => {
    setTransport((prev) => ({ ...prev, loop: !prev.loop }));
  };

  const handleSetBpm = (newBpm: number) => {
    audioEngine.setBpm(newBpm);
    setTransport((prev) => ({ ...prev, bpm: newBpm }));
  };

  const handleSetMasterVolume = (vol: number) => {
    audioEngine.setMasterVolume(vol);
    setMasterVolume(vol);
  };

  // Launch single clip
  const handleLaunchClip = (trackId: string, sceneIndex: number) => {
    audioEngine.resume();
    if (!transport.isPlaying) {
      // Start transport directly
      setTracks((prevTracks) =>
        prevTracks.map((t) => {
          if (t.id !== trackId) return t;
          return {
            ...t,
            clips: t.clips.map((c, idx) => {
              if (!c) return null;
              return { ...c, isPlaying: idx === sceneIndex, isQueued: false };
            }),
          };
        })
      );
      audioEngine.start(transport.bpm, 0);
      setTransport((prev) => ({ ...prev, isPlaying: true, currentStep: 0 }));
    } else {
      // Queue clip for next bar
      queuedClipsRef.current.push({ trackId, sceneIndex });
      setTracks((prevTracks) =>
        prevTracks.map((t) => {
          if (t.id !== trackId) return t;
          return {
            ...t,
            clips: t.clips.map((c, idx) => {
              if (!c) return null;
              if (idx === sceneIndex) return { ...c, isQueued: true };
              return c;
            }),
          };
        })
      );
    }
  };

  // Stop track clip
  const handleStopClip = (trackId: string) => {
    setTracks((prevTracks) =>
      prevTracks.map((t) => {
        if (t.id !== trackId) return t;
        return {
          ...t,
          clips: t.clips.map((c) => (c ? { ...c, isPlaying: false, isQueued: false } : null)),
        };
      })
    );
  };

  // Launch entire Scene
  const handleLaunchScene = (sceneIndex: number) => {
    audioEngine.resume();
    if (!transport.isPlaying) {
      setTracks((prevTracks) =>
        prevTracks.map((t) => ({
          ...t,
          clips: t.clips.map((c, idx) => {
            if (!c) return null;
            return { ...c, isPlaying: idx === sceneIndex, isQueued: false };
          }),
        }))
      );
      audioEngine.start(transport.bpm, 0);
      setTransport((prev) => ({ ...prev, isPlaying: true, currentStep: 0 }));
    } else {
      // Queue all tracks for next bar
      tracks.forEach((t) => {
        if (t.clips[sceneIndex]) {
          queuedClipsRef.current.push({ trackId: t.id, sceneIndex });
        }
      });
      setTracks((prevTracks) =>
        prevTracks.map((t) => ({
          ...t,
          clips: t.clips.map((c, idx) => {
            if (!c) return null;
            if (idx === sceneIndex) return { ...c, isQueued: true };
            return c;
          }),
        }))
      );
    }
  };

  // Stop all clips
  const handleStopAllClips = () => {
    setTracks((prevTracks) =>
      prevTracks.map((t) => ({
        ...t,
        clips: t.clips.map((c) => (c ? { ...c, isPlaying: false, isQueued: false } : null)),
      }))
    );
  };

  // Create new blank clip in empty slot
  const handleCreateClip = (trackId: string, sceneIndex: number) => {
    const track = tracks.find((t) => t.id === trackId);
    if (!track) return;

    const newClip: Clip = {
      id: `clip-${Date.now()}`,
      name: `${track.name.split(' ')[1] || 'Clip'} ${sceneIndex + 1}`,
      trackId: track.id,
      sceneIndex,
      lengthBars: 1,
      color: track.color,
      notes: [],
      isPlaying: false,
      isQueued: false,
    };

    setTracks((prevTracks) =>
      prevTracks.map((t) => {
        if (t.id !== trackId) return t;
        const newClips = [...t.clips];
        newClips[sceneIndex] = newClip;
        return { ...t, clips: newClips };
      })
    );
    setSelectedClipId(newClip.id);
    setActiveTrackId(trackId);
    setActiveBottomTab('clip');
  };

  // Update clip notes in Piano Roll
  const handleUpdateClipNotes = (clipId: string, notes: NoteEvent[]) => {
    setTracks((prevTracks) =>
      prevTracks.map((t) => ({
        ...t,
        clips: t.clips.map((c) => (c && c.id === clipId ? { ...c, notes } : c)),
      }))
    );
  };

  // Track Mixer Controls
  const handleUpdateTrackVolume = (trackId: string, vol: number) => {
    setTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, volume: vol } : t)));
  };

  const handleUpdateTrackPan = (trackId: string, pan: number) => {
    setTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, pan } : t)));
  };

  const handleUpdateTrackSendA = (trackId: string, val: number) => {
    setTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, sendA: val } : t)));
  };

  const handleUpdateTrackSendB = (trackId: string, val: number) => {
    setTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, sendB: val } : t)));
  };

  const handleToggleTrackMute = (trackId: string) => {
    setTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, mute: !t.mute } : t)));
  };

  const handleToggleTrackSolo = (trackId: string) => {
    setTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, solo: !t.solo } : t)));
  };

  const handleToggleTrackArm = (trackId: string) => {
    setTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, arm: !t.arm } : t)));
  };

  // Device Parameter Controls
  const handleUpdateSynthConfig = (trackId: string, configUpdates: Partial<SynthConfig>) => {
    setTracks((prev) =>
      prev.map((t) => {
        if (t.id !== trackId || t.type === 'drums') return t;
        return {
          ...t,
          instrument: { ...(t.instrument as SynthConfig), ...configUpdates },
        };
      })
    );
  };

  const handleUpdateDrumPad = (
    trackId: string,
    padId: string,
    updates: Partial<DrumPadConfig>
  ) => {
    setTracks((prev) =>
      prev.map((t) => {
        if (t.id !== trackId || t.type !== 'drums') return t;
        const rack = t.instrument as DrumRackConfig;
        const newPads = rack.pads.map((p) => (p.id === padId ? { ...p, ...updates } : p));
        return {
          ...t,
          instrument: { ...rack, pads: newPads },
        };
      })
    );
  };

  // Add new track from browser
  const handleAddTrack = (type: TrackType, name: string) => {
    const trackColors = ['#ff764d', '#20d3d3', '#a388ee', '#5ae381', '#f4d03f', '#ff4da6'];
    const newColor = trackColors[tracks.length % trackColors.length];
    const newTrackId = `track-${Date.now()}`;

    const newTrack: Track = {
      id: newTrackId,
      name: `${tracks.length + 1} ${name}`,
      type,
      color: newColor,
      volume: 0.8,
      pan: 0,
      mute: false,
      solo: false,
      arm: false,
      sendA: 0.2,
      sendB: 0.2,
      instrument:
        type === 'drums'
          ? {
              id: `drum-${Date.now()}`,
              name: 'Drum Kit',
              pads: (initialTracks[0].instrument as DrumRackConfig).pads,
            }
          : {
              id: `synth-${Date.now()}`,
              name: 'Synth',
              osc1Wave: 'sawtooth',
              osc1Octave: 0,
              osc1Detune: 0,
              osc2Wave: 'square',
              osc2Octave: 0,
              osc2Detune: 5,
              osc2Mix: 0.4,
              subOscMix: 0.2,
              filterType: 'lowpass',
              filterCutoff: 3000,
              filterResonance: 2,
              filterEnvMod: 0.4,
              attack: 0.01,
              decay: 0.25,
              sustain: 0.5,
              release: 0.3,
              glide: 0,
            },
      effects: [],
      clips: [null, null, null, null],
      arrangementClips: [],
    };

    setTracks((prev) => [...prev, newTrack]);
    setActiveTrackId(newTrackId);
  };

  // Keyboard note trigger helper
  const triggerNoteOn = useCallback(
    (midiNote: number) => {
      audioEngine.resume();
      setActivePressedNotes((prev) => new Set([...prev, midiNote]));

      if (activeTrack.type === 'drums') {
        const drumRack = activeTrack.instrument as DrumRackConfig;
        const pad = drumRack.pads?.find((p) => p.midiNote === midiNote) || drumRack.pads?.[0];
        if (pad) {
          audioEngine.triggerDrumSound(pad, activeTrack.id, 110);
        }
      } else {
        const synth = activeTrack.instrument as SynthConfig;
        audioEngine.triggerSynthNote(synth, midiNote, 110, 0.4, activeTrack.id);
      }
    },
    [activeTrack]
  );

  const triggerNoteOff = useCallback((midiNote: number) => {
    setActivePressedNotes((prev) => {
      const next = new Set(prev);
      next.delete(midiNote);
      return next;
    });
  }, []);

  // Global Keyboard Event Listeners (Spacebar, Tab, A-K keys)
  useEffect(() => {
    const keyMap: Record<string, number> = {
      a: 0,  // C
      w: 1,  // C#
      s: 2,  // D
      e: 3,  // D#
      d: 4,  // E
      f: 5,  // F
      t: 6,  // F#
      g: 7,  // G
      y: 8,  // G#
      h: 9,  // A
      u: 10, // A#
      j: 11, // B
      k: 12, // C+1
      o: 13, // C#+1
      l: 14, // D+1
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore when user is typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      // Spacebar: Play / Stop
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
        return;
      }

      // Tab: Switch Session / Arrangement View
      if (e.code === 'Tab') {
        e.preventDefault();
        setViewMode((prev) => (prev === 'session' ? 'arrangement' : 'session'));
        return;
      }

      // Octave Shift (Z / X)
      if (e.key === 'z' || e.key === 'Z') {
        setKeyboardOctave((prev) => Math.max(1, prev - 1));
        return;
      }
      if (e.key === 'x' || e.key === 'X') {
        setKeyboardOctave((prev) => Math.min(6, prev + 1));
        return;
      }

      // Playable Keyboard Notes
      if (keyboardMidiActive) {
        const offset = keyMap[e.key.toLowerCase()];
        if (offset !== undefined) {
          const baseMidi = (keyboardOctave + 1) * 12;
          const midiNote = baseMidi + offset;
          if (!activePressedNotes.has(midiNote)) {
            triggerNoteOn(midiNote);
          }
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (keyboardMidiActive) {
        const offset = keyMap[e.key.toLowerCase()];
        if (offset !== undefined) {
          const baseMidi = (keyboardOctave + 1) * 12;
          const midiNote = baseMidi + offset;
          triggerNoteOff(midiNote);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [
    handleTogglePlay,
    keyboardMidiActive,
    keyboardOctave,
    activePressedNotes,
    triggerNoteOn,
    triggerNoteOff,
  ]);

  return (
    <div className="flex flex-col h-screen w-screen bg-[#1c1c1c] text-[#e0e0e0] overflow-hidden select-none">
      {/* 1. ABLETON TOP TRANSPORT BAR */}
      <TopBar
        transport={transport}
        viewMode={viewMode}
        masterVolume={masterVolume}
        masterMeter={masterMeter}
        keyboardMidiActive={keyboardMidiActive}
        onTogglePlay={handleTogglePlay}
        onStop={handleStop}
        onToggleRecord={handleToggleRecord}
        onToggleMetronome={handleToggleMetronome}
        onToggleLoop={handleToggleLoop}
        onSetBpm={handleSetBpm}
        onSetQuantize={(q) => setTransport((prev) => ({ ...prev, quantization: q }))}
        onSetViewMode={setViewMode}
        onSetMasterVolume={handleSetMasterVolume}
        onToggleKeyboardMidi={() => setKeyboardMidiActive((prev) => !prev)}
      />

      {/* 2. MAIN CENTER WORKSPACE: Browser + Session/Arrangement View */}
      <div className="flex-1 flex overflow-hidden">
        {/* Ableton Left Browser Sidebar */}
        <BrowserSidebar
          collapsed={browserCollapsed}
          onToggleCollapse={() => setBrowserCollapsed((prev) => !prev)}
          onAddTrack={handleAddTrack}
        />

        {/* Dynamic Center View: Session View vs Arrangement View */}
        {viewMode === 'session' ? (
          <SessionView
            tracks={tracks}
            scenes={scenes}
            activeTrackId={activeTrackId}
            selectedClipId={selectedClipId}
            meterLevels={meterLevels}
            currentStep={transport.currentStep}
            onSelectTrack={(tId) => {
              setActiveTrackId(tId);
              const trk = tracks.find((t) => t.id === tId);
              const firstClip = trk?.clips.find((c) => c !== null);
              if (firstClip) setSelectedClipId(firstClip.id);
            }}
            onSelectClip={(clip) => {
              setSelectedClipId(clip.id);
              setActiveTrackId(clip.trackId);
              setActiveBottomTab('clip');
            }}
            onLaunchClip={handleLaunchClip}
            onStopClip={handleStopClip}
            onLaunchScene={handleLaunchScene}
            onStopAllClips={handleStopAllClips}
            onCreateClip={handleCreateClip}
            onUpdateTrackVolume={handleUpdateTrackVolume}
            onUpdateTrackPan={handleUpdateTrackPan}
            onUpdateTrackSendA={handleUpdateTrackSendA}
            onUpdateTrackSendB={handleUpdateTrackSendB}
            onToggleTrackMute={handleToggleTrackMute}
            onToggleTrackSolo={handleToggleTrackSolo}
            onToggleTrackArm={handleToggleTrackArm}
          />
        ) : (
          <ArrangementView
            tracks={tracks}
            transport={transport}
            activeTrackId={activeTrackId}
            onSelectTrack={setActiveTrackId}
            onScrubPlayhead={(bar) => {
              const newStep = bar * 16;
              setTransport((prev) => ({
                ...prev,
                currentStep: newStep,
                currentBar: bar,
                currentBeat: 0,
                currentSubBeat: 0,
              }));
              if (transport.isPlaying) {
                audioEngine.start(transport.bpm, newStep);
              }
            }}
            onToggleTrackMute={handleToggleTrackMute}
            onToggleTrackSolo={handleToggleTrackSolo}
            onToggleTrackArm={handleToggleTrackArm}
          />
        )}
      </div>

      {/* 3. VIRTUAL PIANO / COMPUTER KEYBOARD STRIP */}
      {keyboardMidiActive && (
        <VirtualKeyboardBar
          activeTrack={activeTrack}
          octave={keyboardOctave}
          velocity={100}
          activeNotes={activePressedNotes}
          onOctaveDown={() => setKeyboardOctave((prev) => Math.max(1, prev - 1))}
          onOctaveUp={() => setKeyboardOctave((prev) => Math.min(6, prev + 1))}
          onNoteOn={triggerNoteOn}
          onNoteOff={triggerNoteOff}
        />
      )}

      {/* 4. ABLETON BOTTOM DETAIL PANEL (Clip Piano Roll / Device Rack) */}
      <BottomDetailPanel
        activeTab={activeBottomTab}
        activeTrack={activeTrack}
        selectedClip={selectedClip}
        currentStep={transport.currentStep}
        onSelectTab={setActiveBottomTab}
        onUpdateClipNotes={handleUpdateClipNotes}
        onUpdateSynthConfig={handleUpdateSynthConfig}
        onUpdateDrumPad={handleUpdateDrumPad}
        onUpdateTrackSendA={handleUpdateTrackSendA}
        onUpdateTrackSendB={handleUpdateTrackSendB}
      />
    </div>
  );
}
