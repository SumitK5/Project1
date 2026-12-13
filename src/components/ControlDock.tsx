import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  DoorOpen,
  Film,
  Layers,
  Palette,
  Pause,
  Play,
  Sparkles,
  Sun,
  Video,
} from 'lucide-react';
import {
  FINISH_PALETTES,
  FLOORS,
  LIGHTING_PRESETS,
} from '../architecture/blueprints';
import { TOURS } from '../architecture/tours';
import {
  FinishPaletteId,
  LightingPresetId,
  ViewFloorSelection,
} from '../architecture/types';

export type DockTab = 'floors' | 'tours' | 'lighting' | 'finishes';

interface ControlDockProps {
  activeTab: DockTab;
  onTabChange: (tab: DockTab) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  viewFloor: ViewFloorSelection;
  onSelectFloor: (sel: ViewFloorSelection) => void;
  exploded: number;
  onExplodedChange: (v: number) => void;
  showCeilings: boolean;
  onToggleCeilings: () => void;
  autoOpenDoors: boolean;
  onToggleAutoOpenDoors: () => void;
  onOpenAllDoors: (open: boolean) => void;
  activeTourId: string;
  tourPlaying: boolean;
  tourProgress: number;
  tourSpeed: number;
  isRecording: boolean;
  recordedVideo: { url: string; filename: string } | null;
  onSelectTour: (tourId: string) => void;
  onToggleTourPlay: () => void;
  onScrubTour: (p: number) => void;
  onTourSpeedChange: (s: number) => void;
  onToggleRecording: () => void;
  lightingPreset: LightingPresetId;
  onSelectLighting: (id: LightingPresetId) => void;
  interiorLeds: boolean;
  onToggleInteriorLeds: () => void;
  rayReflections: boolean;
  onToggleRayReflections: () => void;
  finishPalette: FinishPaletteId;
  onSelectFinish: (id: FinishPaletteId) => void;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  activeTab: tab,
  onTabChange: setTab,
  collapsed,
  onToggleCollapsed,
  viewFloor,
  onSelectFloor,
  exploded,
  onExplodedChange,
  showCeilings,
  onToggleCeilings,
  autoOpenDoors,
  onToggleAutoOpenDoors,
  onOpenAllDoors,
  activeTourId,
  tourPlaying,
  tourProgress,
  tourSpeed,
  isRecording,
  recordedVideo,
  onSelectTour,
  onToggleTourPlay,
  onScrubTour,
  onTourSpeedChange,
  onToggleRecording,
  lightingPreset,
  onSelectLighting,
  interiorLeds,
  onToggleInteriorLeds,
  rayReflections,
  onToggleRayReflections,
  finishPalette,
  onSelectFinish,
}) => {
  const [tourCategory, setTourCategory] = useState<'building' | 'floor' | 'room'>('building');

  const filteredTours = TOURS.filter((t) => t.category === tourCategory);
  const activeTour = TOURS.find((t) => t.id === activeTourId) ?? TOURS[0];
  const currentSec = Math.round(tourProgress * activeTour.durationSec);

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[min(920px,95vw)] flex flex-col items-center pointer-events-none">
      {/* Collapse / Expand Handle */}
      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-expanded={!collapsed}
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 px-3 py-1 rounded-t-lg rounded-b-md bg-[#16171A]/92 border border-white/14 text-[11px] font-medium text-white/80 hover:text-white transition-colors"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5 text-[#D4A65A]" />
            <span>Show Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5 text-[#D4A65A]" />
            <span>Hide Controls</span>
          </>
        )}
      </button>

      {!collapsed && (
        <div className="pointer-events-auto w-full rounded-xl bg-[#16171A]/94 border border-white/14 shadow-2xl overflow-hidden">
          {/* Tab Switcher Row */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-white/10 bg-[#121316]/95 overflow-x-auto">
            <div className="flex items-center gap-1" role="tablist" aria-label="Workspace controls">
              {(
                [
                  { id: 'floors', label: 'Floors & Doors', icon: Layers },
                  { id: 'tours', label: 'Vlog Video Tours', icon: Film },
                  { id: 'lighting', label: 'Sun & Lighting', icon: Sun },
                  { id: 'finishes', label: 'Paint & Wood', icon: Palette },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    tab === id
                      ? 'bg-[#D4A65A] text-[#141518] font-semibold'
                      : 'text-white/70 hover:text-white hover:bg-white/8'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <span className="hidden md:inline text-[11px] text-white/45 whitespace-nowrap shrink-0 pr-1">
              Click any door in 3D to swing · Press H to toggle dock
            </span>
          </div>

          {/* Active Tab Panel */}
          <div className="px-4 py-3">
            {tab === 'floors' && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Segregated Floor Selector */}
                  <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg overflow-x-auto">
                    <button
                      type="button"
                      onClick={() => onSelectFloor('all')}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        viewFloor === 'all'
                          ? 'bg-[#D4A65A] text-[#141518] font-semibold'
                          : 'text-white/75 hover:text-white hover:bg-white/8'
                      }`}
                    >
                      Full Building
                    </button>
                    {FLOORS.map((fl) => (
                      <button
                        key={fl.id}
                        type="button"
                        onClick={() => onSelectFloor(fl.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                          viewFloor === fl.id
                            ? 'bg-[#D4A65A] text-[#141518] font-semibold'
                            : 'text-white/75 hover:text-white hover:bg-white/8'
                        }`}
                      >
                        {fl.shortName}
                      </button>
                    ))}
                  </div>

                  {/* Exploded Architectural Stack Slider */}
                  <div className="flex items-center gap-2.5 min-w-[190px]">
                    <label
                      htmlFor="exploded-slider"
                      className="text-xs text-white/70 whitespace-nowrap"
                    >
                      Explode Stack
                    </label>
                    <input
                      id="exploded-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(exploded * 100)}
                      onChange={(e) => onExplodedChange(Number(e.target.value) / 100)}
                      className="arch-slider w-28"
                    />
                    <span className="font-mono-num text-[11px] text-[#D4A65A] w-8 text-right">
                      {Math.round(exploded * 100)}%
                    </span>
                  </div>
                </div>

                {/* Door & Cutaway Controls Row */}
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/8 text-xs">
                  <button
                    type="button"
                    onClick={() => onOpenAllDoors(true)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/8 hover:bg-white/14 text-white/85 whitespace-nowrap transition-colors"
                  >
                    <DoorOpen className="w-3.5 h-3.5 text-[#D4A65A]" />
                    <span>Open All Doors</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAllDoors(false)}
                    className="px-2.5 py-1.5 rounded-md bg-white/8 hover:bg-white/14 text-white/85 whitespace-nowrap transition-colors"
                  >
                    Close All Doors
                  </button>
                  <button
                    type="button"
                    onClick={onToggleAutoOpenDoors}
                    className={`px-2.5 py-1.5 rounded-md whitespace-nowrap transition-colors ${
                      autoOpenDoors
                        ? 'bg-[#D4A65A]/25 text-[#F0CB85] border border-[#D4A65A]/50'
                        : 'bg-white/8 text-white/70 hover:text-white'
                    }`}
                  >
                    Auto-Open Sensor: {autoOpenDoors ? 'On' : 'Off'}
                  </button>
                  {viewFloor === 'all' && (
                    <button
                      type="button"
                      onClick={onToggleCeilings}
                      className={`px-2.5 py-1.5 rounded-md whitespace-nowrap transition-colors ${
                        !showCeilings
                          ? 'bg-[#D4A65A]/25 text-[#F0CB85] border border-[#D4A65A]/50'
                          : 'bg-white/8 text-white/70 hover:text-white'
                      }`}
                    >
                      Slabs: {showCeilings ? 'Closed' : 'Cutaway'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {tab === 'tours' && (
              <div className="flex flex-col gap-2.5">
                {/* Tour Scope Filter + Video Player Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg">
                    {(
                      [
                        { id: 'building', label: 'Full Building' },
                        { id: 'floor', label: 'By Floor' },
                        { id: 'room', label: 'By Room' },
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setTourCategory(cat.id)}
                        className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                          tourCategory === cat.id
                            ? 'bg-white/15 text-white'
                            : 'text-white/60 hover:text-white'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Playback & WebM Video Recording Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onToggleTourPlay}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#D4A65A] hover:bg-[#E0B76F] text-[#141518] text-xs font-semibold whitespace-nowrap transition-colors"
                    >
                      {tourPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{tourPlaying ? 'Pause' : 'Play Vlog'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onTourSpeedChange(tourSpeed === 1 ? 1.5 : tourSpeed === 1.5 ? 0.75 : 1)
                      }
                      className="font-mono-num px-2 py-1.5 rounded-md bg-white/8 hover:bg-white/14 text-xs text-white/85 whitespace-nowrap"
                      title="Playback Speed"
                    >
                      {tourSpeed}x
                    </button>

                    <button
                      type="button"
                      onClick={onToggleRecording}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                        isRecording
                          ? 'bg-[#B9382C] text-white'
                          : 'bg-white/10 hover:bg-white/15 text-white/90'
                      }`}
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>{isRecording ? 'Stop & Save' : 'Record Video'}</span>
                    </button>

                    {recordedVideo && (
                      <a
                        href={recordedVideo.url}
                        download={recordedVideo.filename}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-medium whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download .webm</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Scrubber Timeline */}
                <div className="flex items-center gap-3">
                  <span className="font-mono-num text-[11px] text-white/65 w-10">
                    0:{String(currentSec).padStart(2, '0')}
                  </span>
                  <input
                    type="range"
                    aria-label="Walkthrough video timeline"
                    min={0}
                    max={1000}
                    value={Math.round(tourProgress * 1000)}
                    onChange={(e) => onScrubTour(Number(e.target.value) / 1000)}
                    className="arch-slider flex-1"
                  />
                  <span className="font-mono-num text-[11px] text-white/50 w-10 text-right">
                    0:{String(activeTour.durationSec).padStart(2, '0')}
                  </span>
                </div>

                {/* Tour Selection Strip */}
                <div className="flex items-center gap-1.5 overflow-x-auto arch-scroll pb-0.5">
                  {filteredTours.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSelectTour(t.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                        t.id === activeTourId
                          ? 'bg-[#D4A65A]/20 border-[#D4A65A] text-[#F5D9A0]'
                          : 'bg-white/5 border-white/8 text-white/75 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {t.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tab === 'lighting' && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {Object.values(LIGHTING_PRESETS).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSelectLighting(preset.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors border ${
                          lightingPreset === preset.id
                            ? 'bg-[#D4A65A] text-[#141518] border-[#D4A65A] font-semibold'
                            : 'bg-white/6 text-white/80 border-white/10 hover:bg-white/12'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <span className="text-xs text-white/55">
                    {LIGHTING_PRESETS[lightingPreset].timeLabel}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/8 text-xs">
                  <button
                    type="button"
                    onClick={onToggleInteriorLeds}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                      interiorLeds
                        ? 'bg-[#D4A65A]/25 text-[#F0CB85] border border-[#D4A65A]/50'
                        : 'bg-white/8 text-white/70 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Integrated LED Strips: {interiorLeds ? 'On' : 'Off'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleRayReflections}
                    className={`px-3 py-1.5 rounded-md transition-colors ${
                      rayReflections
                        ? 'bg-[#D4A65A]/25 text-[#F0CB85] border border-[#D4A65A]/50'
                        : 'bg-white/8 text-white/70 hover:text-white'
                    }`}
                  >
                    Ray-Traced Reflections: {rayReflections ? 'On' : 'Standard'}
                  </button>
                </div>
              </div>
            )}

            {tab === 'finishes' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Object.values(FINISH_PALETTES).map((pal) => (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => onSelectFinish(pal.id)}
                    className={`flex flex-col gap-2 p-2.5 rounded-lg text-left transition-colors border ${
                      finishPalette === pal.id
                        ? 'bg-[#D4A65A]/15 border-[#D4A65A]'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-4 h-4 rounded-sm border border-black/25"
                        style={{ backgroundColor: pal.wallPaint }}
                      />
                      <span
                        className="w-4 h-4 rounded-sm border border-black/25"
                        style={{ backgroundColor: pal.woodTone }}
                      />
                      <span
                        className="w-4 h-4 rounded-sm border border-black/25"
                        style={{ backgroundColor: pal.accentWall }}
                      />
                      <span
                        className="w-4 h-4 rounded-sm border border-black/25"
                        style={{ backgroundColor: pal.metalAccent }}
                      />
                    </div>
                    <span className="text-xs font-medium text-[#F4F2EE] truncate">
                      {pal.label}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
