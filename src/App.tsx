import { useEffect, useRef, useState } from 'react';
import {
  Compass,
  DoorOpen,
  Eye,
  Film,
  Footprints,
  Gamepad2,
  Map,
  Moon,
  Orbit,
  Sun,
} from 'lucide-react';
import { FLOOR_MAP, PROJECT_INFO } from './architecture/blueprints';
import {
  applyRoomLightingScene,
  createDefaultRoomLighting,
  RoomLightingMap,
  RoomLightingSceneId,
  updateRoomDimmer,
} from './architecture/lighting';
import {
  CameraMode,
  FinishPaletteId,
  FloorId,
  LightingPresetId,
  RoomLightState,
  ViewFloorSelection,
} from './architecture/types';
import { BlueprintNavigator } from './components/BlueprintNavigator';
import { ControlDock, DockTab } from './components/ControlDock';
import { MobileJoystick } from './components/MobileJoystick';
import { EngineHudSnapshot, HouseEngine } from './three/HouseEngine';

const INITIAL_HUD: EngineHudSnapshot = {
  cameraMode: 'orbit',
  viewFloor: 'all',
  activeFloor: 'first',
  currentRoomId: 'ff-hall',
  currentRoomName: 'Jivane Residence',
  currentRoomDims: "32' × 38' East Plot",
  playerBpX: 20.6,
  playerBpZ: 26.8,
  playerYaw: 0,
  nearbyDoor: null,
  blockedByDoorLabel: null,
  tourProgress: 0,
  tourPlaying: false,
  tourCaption: '',
  tourRoomName: '',
  isRecording: false,
  rayReflectionsEnabled: true,
  isSoftwareGl: false,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<HouseEngine | null>(null);

  const [hud, setHud] = useState<EngineHudSnapshot>(INITIAL_HUD);
  const [viewFloor, setViewFloor] = useState<ViewFloorSelection>('all');
  const [exploded, setExploded] = useState(0);
  const [showCeilings, setShowCeilings] = useState(true);
  const [autoOpenDoors, setAutoOpenDoors] = useState(false);
  const [lightingPreset, setLightingPreset] = useState<LightingPresetId>('morning');
  const [interiorLeds, setInteriorLeds] = useState(true);
  const [roomLighting, setRoomLighting] = useState<RoomLightingMap>(() =>
    createDefaultRoomLighting(),
  );
  const [finishPalette, setFinishPalette] = useState<FinishPaletteId>('alabaster-teak');

  const [activeTourId, setActiveTourId] = useState('tour-full-building');
  const [tourSpeed, setTourSpeed] = useState(1.0);
  const [recordedVideo, setRecordedVideo] = useState<{ url: string; filename: string } | null>(
    null,
  );

  const [blueprintOpen, setBlueprintOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [dockTab, setDockTab] = useState<DockTab>('floors');
  const [joystickForced, setJoystickForced] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(
    () => typeof window !== 'undefined' && (window.innerWidth < 900 || 'ontouchstart' in window),
  );

  // Mount Three.js HouseEngine ONCE so React HUD updates never tear down the WebGL canvas
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new HouseEngine(mount, {
      onHudUpdate: (snap) => {
        setHud(snap);
        setViewFloor(snap.viewFloor);
      },
      onVideoRecorded: (url, filename) => setRecordedVideo({ url, filename }),
    });
    engineRef.current = engine;

    const onResize = () => {
      setIsCompactViewport(window.innerWidth < 900 || 'ontouchstart' in window);
    };
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'KeyH') {
        setDockCollapsed((prev) => !prev);
      } else if (e.code === 'KeyM') {
        setBlueprintOpen((prev) => !prev);
      }
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onGlobalKey);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onGlobalKey);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleSelectFloor = (sel: ViewFloorSelection) => {
    setViewFloor(sel);
    if (sel !== 'all') {
      setExploded(0);
      engineRef.current?.setExplodedFactor(0);
    }
    engineRef.current?.setViewFloor(sel);
  };

  // Auto-collapse dock on narrow/mobile screens when walking so touch joysticks stay 100% unobstructed
  useEffect(() => {
    if (isCompactViewport && hud.cameraMode === 'walk') {
      setDockCollapsed(true);
    }
  }, [isCompactViewport, hud.cameraMode]);

  const handleCameraMode = (mode: CameraMode) => {
    if (mode === 'tour') {
      setDockTab('tours');
      setDockCollapsed(false);
      engineRef.current?.startTour(activeTourId, true);
    } else {
      if (mode === 'walk' && isCompactViewport) {
        setDockCollapsed(true);
      }
      engineRef.current?.setCameraMode(mode);
    }
  };

  const handleTeleportRoom = (roomId: string, mode: 'walk' | 'orbit') => {
    engineRef.current?.teleportToRoom(roomId, mode);
    const roomFloor = Object.values(FLOOR_MAP).find((fl) =>
      fl.rooms.some((r) => r.id === roomId),
    );
    if (roomFloor && mode === 'orbit') {
      setViewFloor(roomFloor.id);
    }
  };

  const handleSelectLighting = (id: LightingPresetId) => {
    setLightingPreset(id);
    engineRef.current?.setLightingPreset(id);
  };

  const handleQuickNightToggle = () => {
    const next: LightingPresetId = lightingPreset === 'night' ? 'morning' : 'night';
    handleSelectLighting(next);
  };

  const handleUpdateRoomDimmer = (roomId: string, patch: Partial<RoomLightState>) => {
    setRoomLighting((prev) => {
      const next = updateRoomDimmer(prev, roomId, patch);
      engineRef.current?.setRoomLighting(roomId, patch);
      return next;
    });
    if (!interiorLeds) {
      setInteriorLeds(true);
      engineRef.current?.setInteriorLeds(true);
    }
  };

  const handleApplyLightingScene = (
    scene: RoomLightingSceneId,
    floorScope: FloorId | 'all',
  ) => {
    setRoomLighting((prev) => {
      const next = applyRoomLightingScene(prev, scene, floorScope);
      engineRef.current?.setRoomLightingMap(next);
      return next;
    });
    if (scene !== 'all-off' && !interiorLeds) {
      setInteriorLeds(true);
      engineRef.current?.setInteriorLeds(true);
    }
  };

  const showJoystick = hud.cameraMode === 'walk' && (isCompactViewport || joystickForced);
  const isNight = lightingPreset === 'night';

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#111214]"
      data-camera-mode={hud.cameraMode}
      data-active-floor={hud.activeFloor}
      data-tour-playing={String(hud.tourPlaying)}
      data-view-floor={viewFloor}
      data-lighting-preset={lightingPreset}
    >
      {/* Isolated WebGL Canvas Mount */}
      <div
        ref={canvasMountRef}
        data-testid="three-viewport"
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Top Architectural Header Bar (Minimal, 100% Unobstructed Center) */}
      <header className="fixed top-3 left-3 right-3 z-30 flex items-center justify-between gap-3 pointer-events-none">
        {/* Left: Project Wordmark & Clean Unboxed Metadata */}
        <div className="pointer-events-auto px-3.5 py-2 rounded-xl bg-[#16171A]/90 border border-white/12 flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <h1 className="font-display text-sm sm:text-base font-semibold tracking-tight text-[#F4F2EE] whitespace-nowrap truncate">
              {PROJECT_INFO.title}
            </h1>
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-white/55 whitespace-nowrap">
              <span>{FLOOR_MAP[hud.activeFloor].name}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#D4A65A]">{hud.currentRoomName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{hud.currentRoomDims}</span>
            </div>
          </div>
        </div>

        {/* Right: Primary Camera Mode Switcher + Quick Night Mode + Blueprints */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <nav
            aria-label="Camera view modes"
            className="flex items-center gap-0.5 p-1 rounded-xl bg-[#16171A]/90 border border-white/12"
          >
            {(
              [
                { id: 'orbit', label: 'Orbit', icon: Orbit },
                { id: 'walk', label: 'Walk', icon: Footprints },
                { id: 'top', label: 'Plan 3D', icon: Eye },
                { id: 'tour', label: 'Home Tour', icon: Film },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleCameraMode(id)}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  hud.cameraMode === id
                    ? 'bg-[#D4A65A] text-[#141518] font-semibold'
                    : 'text-white/75 hover:text-white hover:bg-white/8'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>

          {/* One-Click Night Mode Toggle */}
          <button
            type="button"
            onClick={handleQuickNightToggle}
            aria-label={isNight ? 'Switch to Morning Sun' : 'Switch to Night Mode'}
            title={isNight ? 'Switch to Morning Sun' : 'Switch to Night Mode'}
            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              isNight
                ? 'bg-[#D4A65A] text-[#141518] border-[#D4A65A]'
                : 'bg-[#16171A]/90 hover:bg-[#222429] text-[#F4F2EE] border-white/14'
            }`}
          >
            {isNight ? (
              <Sun className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[#D4A65A] shrink-0" />
            )}
            <span className="hidden md:inline">{isNight ? 'Day' : 'Night'}</span>
          </button>

          {hud.cameraMode === 'walk' && !isCompactViewport && (
            <button
              type="button"
              onClick={() => setJoystickForced((v) => !v)}
              aria-label="Toggle on-screen touch joystick"
              title="Toggle on-screen phone joystick"
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-medium whitespace-nowrap transition-colors ${
                joystickForced
                  ? 'bg-[#D4A65A] text-[#141518] border-[#D4A65A]'
                  : 'bg-[#16171A]/90 text-white/80 border-white/12 hover:text-white'
              }`}
            >
              <Gamepad2 className="w-4 h-4" />
              <span className="hidden md:inline">Joystick</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setBlueprintOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#16171A]/90 hover:bg-[#222429] border border-white/14 text-xs font-semibold text-[#F4F2EE] whitespace-nowrap shrink-0 transition-colors"
          >
            <Map className="w-3.5 h-3.5 text-[#D4A65A]" />
            <span>Blueprints</span>
          </button>
        </div>
      </header>

      {/* Subtle Compass Orientation Indicator (Cleanly spaced below header on Desktop) */}
      {hud.cameraMode !== 'walk' && (
        <div className="hidden md:flex fixed top-[74px] left-3 z-20 items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#16171A]/82 border border-white/10 text-[11px] text-white/65 pointer-events-none">
          <Compass className="w-3.5 h-3.5 text-[#D4A65A]" />
          <span>Road: East · Kitchen: S-E · Master Bed: S-W</span>
        </div>
      )}

      {/* Walkthrough Contextual Prompts (Door Interaction / Closed Door Physics Feedback) */}
      {hud.cameraMode === 'walk' && (
        <div className="fixed top-[72px] left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 pointer-events-none">
          {hud.blockedByDoorLabel && (
            <div className="px-3.5 py-1.5 rounded-lg bg-[#2B1D16]/95 border border-[#D4A65A]/60 text-xs font-medium text-[#F5D9A0]">
              Blocked by closed door: {hud.blockedByDoorLabel} — tap door or press E to open
            </div>
          )}

          {hud.nearbyDoor && !showJoystick && (
            <button
              type="button"
              onClick={() => engineRef.current?.toggleDoorById(hud.nearbyDoor!.id)}
              className="pointer-events-auto flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#16171A]/92 hover:bg-[#24262B] border border-[#D4A65A]/55 text-xs font-medium text-[#F4F2EE] transition-colors"
            >
              <DoorOpen className="w-3.5 h-3.5 text-[#D4A65A]" />
              <span>
                {hud.nearbyDoor.isOpen ? 'Close' : 'Open'} {hud.nearbyDoor.label} (E)
              </span>
            </button>
          )}

          {!isCompactViewport && !hud.nearbyDoor && !hud.blockedByDoorLabel && (
            <div className="px-3 py-1 rounded-lg bg-[#16171A]/82 border border-white/10 text-[11px] text-white/70">
              WASD / Arrows to walk · Drag canvas to look · Click door or press E to swing
            </div>
          )}
        </div>
      )}

      {/* Homeowner Walkthrough Caption Bar (Active during Tour Playback) */}
      {hud.cameraMode === 'tour' && hud.tourCaption && (
        <div className="fixed top-[72px] left-1/2 -translate-x-1/2 z-30 max-w-xl w-[92vw] px-4 py-2.5 rounded-xl bg-[#141518]/90 border border-white/14 text-center pointer-events-none">
          <div className="text-[11px] font-medium text-[#D4A65A]">
            {FLOOR_MAP[hud.activeFloor].name} · {hud.tourRoomName}
          </div>
          <p className="text-xs sm:text-sm text-[#F4F2EE] mt-0.5 leading-snug">
            {hud.tourCaption}
          </p>
        </div>
      )}

      {/* Mobile & Touch Walkthrough Virtual Joystick */}
      <MobileJoystick
        visible={showJoystick}
        dockCollapsed={dockCollapsed}
        nearbyDoor={hud.nearbyDoor}
        onMove={(sx, fy) => engineRef.current?.setJoystickMove(sx, fy)}
        onLookDelta={(dy, dp) => engineRef.current?.applyLookDelta(dy, dp)}
        onToggleNearbyDoor={() => engineRef.current?.toggleNearestDoor()}
      />

      {/* Collapsible Unified Bottom Control Dock */}
      <ControlDock
        activeTab={dockTab}
        onTabChange={setDockTab}
        collapsed={dockCollapsed}
        onToggleCollapsed={() => setDockCollapsed((c) => !c)}
        viewFloor={viewFloor}
        activeFloor={hud.activeFloor}
        currentRoomId={hud.currentRoomId}
        onSelectFloor={handleSelectFloor}
        exploded={exploded}
        onExplodedChange={(v) => {
          setExploded(v);
          if (v > 0.02 && viewFloor !== 'all') setViewFloor('all');
          engineRef.current?.setExplodedFactor(v);
        }}
        showCeilings={showCeilings}
        onToggleCeilings={() => {
          const next = !showCeilings;
          setShowCeilings(next);
          engineRef.current?.setShowCeilings(next);
        }}
        autoOpenDoors={autoOpenDoors}
        onToggleAutoOpenDoors={() => {
          const next = !autoOpenDoors;
          setAutoOpenDoors(next);
          engineRef.current?.setAutoOpenDoors(next);
        }}
        onOpenAllDoors={(open) => engineRef.current?.setAllDoorsOpen(open)}
        activeTourId={activeTourId}
        tourPlaying={hud.tourPlaying}
        tourProgress={hud.tourProgress}
        tourSpeed={tourSpeed}
        isRecording={hud.isRecording}
        recordedVideo={recordedVideo}
        onSelectTour={(id) => {
          setActiveTourId(id);
          engineRef.current?.startTour(id, true);
        }}
        onToggleTourPlay={() => engineRef.current?.setTourPlaying(!hud.tourPlaying)}
        onScrubTour={(p) => engineRef.current?.scrubTour(p)}
        onTourSpeedChange={(s) => {
          setTourSpeed(s);
          engineRef.current?.setTourSpeed(s);
        }}
        onToggleRecording={() => engineRef.current?.toggleVideoRecording()}
        lightingPreset={lightingPreset}
        onSelectLighting={handleSelectLighting}
        interiorLeds={interiorLeds}
        onToggleInteriorLeds={() => {
          const next = !interiorLeds;
          setInteriorLeds(next);
          engineRef.current?.setInteriorLeds(next);
        }}
        roomLighting={roomLighting}
        onUpdateRoomDimmer={handleUpdateRoomDimmer}
        onApplyLightingScene={handleApplyLightingScene}
        rayReflections={hud.rayReflectionsEnabled}
        onToggleRayReflections={() =>
          engineRef.current?.setRayReflections(!hud.rayReflectionsEnabled)
        }
        finishPalette={finishPalette}
        onSelectFinish={(id) => {
          setFinishPalette(id);
          engineRef.current?.setFinishPalette(id);
        }}
      />

      {/* Interactive CAD Blueprint Plan Navigator Modal */}
      <BlueprintNavigator
        open={blueprintOpen}
        activeFloor={hud.activeFloor}
        playerBpX={hud.playerBpX}
        playerBpZ={hud.playerBpZ}
        playerYaw={hud.playerYaw}
        onClose={() => setBlueprintOpen(false)}
        onSelectFloor={(fl: FloorId) => handleSelectFloor(fl)}
        onTeleportRoom={handleTeleportRoom}
        onPlayTour={(tourId) => {
          setActiveTourId(tourId);
          setDockTab('tours');
          setDockCollapsed(false);
          engineRef.current?.startTour(tourId, true);
        }}
      />
    </div>
  );
}
