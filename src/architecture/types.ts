export type FloorId = 'ground' | 'first' | 'second' | 'terrace';
export type ViewFloorSelection = 'all' | FloorId;
export type CameraMode = 'orbit' | 'walk' | 'tour' | 'top';
export type LightingPresetId = 'morning' | 'midday' | 'golden' | 'evening' | 'night';
export type FinishPaletteId = 'alabaster-teak' | 'travertine-walnut' | 'greige-oak' | 'charcoal-brass';

export interface RoomLightState {
  /** Perimeter LED cove & accent strip dimmer (0..1) */
  ledStrip: number;
  /** Recessed ceiling downlight dimmer (0..1) */
  recessed: number;
}

export interface Vec2Ft {
  x: number; // Blueprint X in feet: 0 (South/Left) -> 32 (North/Right)
  z: number; // Blueprint Z in feet: 0 (West/Back) -> 38 (East/Road)
}

export interface RoomSpec {
  id: string;
  floor: FloorId;
  name: string;
  label: string;
  dimensionsLabel: string;
  areaSqFt: number;
  bounds: { x1: number; z1: number; x2: number; z2: number };
  center: Vec2Ft;
  floorMaterial: 'marble' | 'wood' | 'bathTile' | 'utilityTile' | 'parkingTile' | 'terraceTile';
  accentWall?: 'south' | 'north' | 'west' | 'east';
  hasFalseCeiling: boolean;
  ledCoveColor?: string;
  spawnPoint: Vec2Ft;
  spawnYaw: number; // Radians, 0 = looking along -Z (West), PI = looking +Z (East), -PI/2 = +X (North), PI/2 = -X (South)
  description: string;
  // Normalized blueprint overlay coordinates (0..1 within the CAD drawing image)
  blueprintPin: { u: number; v: number };
}

export interface WallOpening {
  type: 'door' | 'window' | 'arch' | 'ventilator';
  id: string;
  /** Offset in feet from start of wall segment along wall length */
  start: number;
  /** Width in feet */
  width: number;
  /** Sill height in feet from floor slab */
  sillHeight: number;
  /** Opening height in feet */
  height: number;
}

export interface WallSpec {
  id: string;
  floor: FloorId;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  thickness: number; // feet
  height: number; // feet
  exterior?: boolean;
  isGlassRailing?: boolean;
  isParapet?: boolean;
  openings?: WallOpening[];
}

export interface DoorSpec {
  id: string;
  floor: FloorId;
  label: string;
  roomA: string;
  roomB: string;
  hingeX: number; // feet
  hingeZ: number; // feet
  width: number; // feet
  height: number; // feet
  /** Closed direction angle in radians in XZ plane (0 = +X, PI/2 = +Z, PI = -X, -PI/2 = -Z) */
  closedAngle: number;
  /** Swing angle delta in radians (+PI/2 or -PI/2) matching blueprint arc */
  swingDelta: number;
  style: 'main' | 'interior' | 'bath' | 'glass' | 'double';
  /** Optional second leaf for double doors */
  secondLeaf?: {
    hingeX: number;
    hingeZ: number;
    closedAngle: number;
    swingDelta: number;
  };
}

export interface StairFlightSpec {
  id: string;
  floor: FloorId;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  yStart: number; // feet relative to building datum (y=0 road)
  yEnd: number;   // feet relative to building datum
  direction: 'x+' | 'x-' | 'z+' | 'z-';
  steps: number;
}

export interface FloorSpec {
  id: FloorId;
  index: number;
  name: string;
  shortName: string;
  elevationFt: number; // Structural slab elevation in feet from ground datum
  heightFt: number;    // Floor-to-floor height in feet
  blueprintImage: string;
  subtitle: string;
  rooms: RoomSpec[];
  walls: WallSpec[];
  doors: DoorSpec[];
  stairs: StairFlightSpec[];
}

export interface AABB2D {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  isDoor?: boolean;
  doorId?: string;
}

export interface TourKeyframe {
  floor: FloorId;
  x: number; // blueprint feet
  z: number; // blueprint feet
  /** Optional explicit foot elevation in world feet (used for continuous stair-climbing flights & landings) */
  footYFt?: number;
  /** Marks a continuous stair-climbing waypoint so floor promotion glides smoothly without a teleport cut */
  isStairClimb?: boolean;
  eyeOffsetFt?: number; // default 5.4 ft (human eye level)
  lookX: number;
  lookZ: number;
  lookYOffsetFt?: number;
  caption: string;
  roomName: string;
}

export interface TourDefinition {
  id: string;
  category: 'building' | 'floor' | 'room';
  floor: FloorId | 'all';
  title: string;
  subtitle: string;
  durationSec: number;
  keyframes: TourKeyframe[];
}

export interface LightingPreset {
  id: LightingPresetId;
  label: string;
  timeLabel: string;
  sunAzimuthDeg: number; // Compass: 0=N(+X), 90=E(+Z), 180=S(-X), 270=W(-Z)
  sunElevationDeg: number;
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  exposure: number;
  envIntensity: number;
  interiorLedBoost: number;
  exteriorNightBoost: number;
  starIntensity: number;
}

export interface FinishPalette {
  id: FinishPaletteId;
  label: string;
  wallPaint: string;
  accentWall: string;
  exteriorStucco: string;
  exteriorTrim: string;
  woodTone: string;
  marbleBase: string;
  marbleVein: string;
  fabricNeutral: string;
  fabricAccent: string;
  metalAccent: string;
}
