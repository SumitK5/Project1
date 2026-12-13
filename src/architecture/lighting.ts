import { FLOORS, FLOOR_MAP, LIGHTING_PRESETS } from './blueprints';
import { FloorId, LightingPresetId, RoomLightState } from './types';

export type RoomLightingMap = Record<string, RoomLightState>;
export type RoomLightingSceneId = 'all-bright' | 'warm-cozy' | 'cove-only' | 'all-off';

export function clampDimmer(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/** Creates the initial balanced dimmer map for every room across all 4 floors */
export function createDefaultRoomLighting(): RoomLightingMap {
  const map: RoomLightingMap = {};
  for (const floor of FLOORS) {
    for (const room of floor.rooms) {
      map[room.id] = {
        ledStrip: 0.85,
        recessed: 0.78,
      };
    }
  }
  return map;
}

/** Updates a single room's LED strip and/or recessed ceiling light dimmer safely */
export function updateRoomDimmer(
  current: RoomLightingMap,
  roomId: string,
  patch: Partial<RoomLightState>,
): RoomLightingMap {
  const prev = current[roomId] ?? { ledStrip: 0.85, recessed: 0.78 };
  return {
    ...current,
    [roomId]: {
      ledStrip: patch.ledStrip !== undefined ? clampDimmer(patch.ledStrip) : prev.ledStrip,
      recessed: patch.recessed !== undefined ? clampDimmer(patch.recessed) : prev.recessed,
    },
  };
}

/** Applies a quick architectural dimmer preset to one floor or the entire house */
export function applyRoomLightingScene(
  current: RoomLightingMap,
  scene: RoomLightingSceneId,
  floorScope: FloorId | 'all' = 'all',
): RoomLightingMap {
  const levels: Record<RoomLightingSceneId, RoomLightState> = {
    'all-bright': { ledStrip: 1.0, recessed: 1.0 },
    'warm-cozy': { ledStrip: 0.85, recessed: 0.35 },
    'cove-only': { ledStrip: 0.95, recessed: 0.0 },
    'all-off': { ledStrip: 0.0, recessed: 0.0 },
  };
  const target = levels[scene];
  const next: RoomLightingMap = { ...current };
  const targetFloors = floorScope === 'all' ? FLOORS : [FLOOR_MAP[floorScope]];

  for (const fl of targetFloors) {
    for (const room of fl.rooms) {
      next[room.id] = { ...target };
    }
  }
  return next;
}

export interface ComputedRoomLightOutput {
  /** Emissive intensity for the room's perimeter cove LED strip material */
  stripEmissive: number;
  /** Emissive intensity for the room's recessed ceiling downlight lens discs */
  recessedEmissive: number;
  /** Real-time PointLight intensity illuminating walls, marble, wood, and furniture */
  pointLightIntensity: number;
  /** Blended Kelvin hex color (warmer amber when LED strip dominates, crisp warm-white when recessed dominates) */
  lightColorHex: string;
}

/**
 * Pure lighting solver that maps per-room LED strip & recessed ceiling dimmers +
 * time-of-day preset into exact Three.js material emissive and light intensities.
 */
export function computeRoomLightOutput(
  state: RoomLightState,
  presetId: LightingPresetId,
  masterInteriorEnabled: boolean,
  areaSqFt: number,
): ComputedRoomLightOutput {
  const preset = LIGHTING_PRESETS[presetId];
  const strip = masterInteriorEnabled ? clampDimmer(state.ledStrip) : 0;
  const recessed = masterInteriorEnabled ? clampDimmer(state.recessed) : 0;

  // Slightly scale PointLight output for larger rooms (Halls, Kitchen-Dining, Master Suites)
  const roomScale = Math.max(0.75, Math.min(1.25, areaSqFt / 145));
  const boost = preset.interiorLedBoost;

  const stripEmissive = strip > 0.005 ? (0.35 + strip * 2.45) * Math.max(0.85, boost * 0.85) : 0;
  const recessedEmissive =
    recessed > 0.005 ? (0.45 + recessed * 2.8) * Math.max(0.9, boost * 0.85) : 0;

  // Recessed downlights contribute strong downward ambient pool; LED cove adds warm architectural wash
  const combinedLight = recessed * 0.68 + strip * 0.42;
  const ambientBoost = Math.min(1.48, boost * 0.66);
  const pointLightIntensity = combinedLight * 3.1 * ambientBoost * roomScale;

  // Color temperature shift: pure cove strip is warm 2700K amber; recessed ceiling is 3400K warm architectural white
  let lightColorHex = '#FFD39A';
  if (strip > recessed + 0.2) {
    lightColorHex = '#FFBE73';
  } else if (recessed > strip + 0.2) {
    lightColorHex = '#FFE6C4';
  }

  return {
    stripEmissive,
    recessedEmissive,
    pointLightIntensity,
    lightColorHex,
  };
}
