import {
  FinishPalette,
  FloorId,
  FloorSpec,
  LightingPreset,
  RoomSpec,
} from './types';

export const FT_TO_M = 0.3048;
export const PLOT_WIDTH_FT = 32;
export const PLOT_DEPTH_FT = 38;
export const BUILT_X_MIN = 2.0;
export const BUILT_X_MAX = 30.0;
export const BUILT_Z_MIN = 0.0;
export const BUILT_Z_MAX = 38.0;

/** Convert blueprint coordinates (feet) to Three.js world coordinates (meters), centered on plot */
export function bpToWorldX(bx: number): number {
  return (bx - PLOT_WIDTH_FT / 2) * FT_TO_M;
}

export function bpToWorldZ(bz: number): number {
  return (bz - PLOT_DEPTH_FT / 2) * FT_TO_M;
}

export function worldToBpX(wx: number): number {
  return wx / FT_TO_M + PLOT_WIDTH_FT / 2;
}

export function worldToBpZ(wz: number): number {
  return wz / FT_TO_M + PLOT_DEPTH_FT / 2;
}

export const PROJECT_INFO = {
  title: 'Jivane Residence',
  client: 'Mr. Shivkant J. Jivane',
  location: 'Nilanga Road, Deoni, Dist. Latur, Maharashtra',
  engineer: 'Er. Shrinath Humnabade (B.E. Civil)',
  firm: 'Humnabade Construction',
  plotLabel: "32' × 38' East-Facing Plot (1,216 sq.ft)",
  facing: 'East Facing (Vastu Compliant)',
};

export const LIGHTING_PRESETS: Record<LightingPreset['id'], LightingPreset> = {
  morning: {
    id: 'morning',
    label: 'Morning Sun',
    timeLabel: '08:15 IST · East Elevation',
    sunAzimuthDeg: 95, // Rising in East (+Z), slight South tilt for Maharashtra
    sunElevationDeg: 28,
    sunColor: '#FFE0B8',
    sunIntensity: 1.65,
    hemiSky: '#B2CCE8',
    hemiGround: '#6B5C4E',
    hemiIntensity: 0.48,
    skyTop: '#507EB8',
    skyHorizon: '#E9CFAF',
    fogColor: '#DEC9B0',
    exposure: 0.96,
    envIntensity: 0.42,
    interiorLedBoost: 1.0,
    exteriorNightBoost: 0.15,
    starIntensity: 0,
  },
  midday: {
    id: 'midday',
    label: 'Noon Daylight',
    timeLabel: '12:40 IST · Crisp Daylight',
    sunAzimuthDeg: 172, // High southern arc (18.5 deg N latitude)
    sunElevationDeg: 62,
    sunColor: '#FFF5E6',
    sunIntensity: 1.85,
    hemiSky: '#A8C8EA',
    hemiGround: '#756A5E',
    hemiIntensity: 0.54,
    skyTop: '#4A7AB8',
    skyHorizon: '#CFDCE8',
    fogColor: '#C8D6E4',
    exposure: 0.94,
    envIntensity: 0.46,
    interiorLedBoost: 0.78,
    exteriorNightBoost: 0.05,
    starIntensity: 0,
  },
  golden: {
    id: 'golden',
    label: 'Golden Hour',
    timeLabel: '17:35 IST · West Sunset',
    sunAzimuthDeg: 262, // Setting in West (-Z), casting dramatic warm interior beams
    sunElevationDeg: 18,
    sunColor: '#FFA95E',
    sunIntensity: 1.7,
    hemiSky: '#907DA8',
    hemiGround: '#543F32',
    hemiIntensity: 0.42,
    skyTop: '#36496E',
    skyHorizon: '#DC9762',
    fogColor: '#CE956D',
    exposure: 0.96,
    envIntensity: 0.36,
    interiorLedBoost: 1.35,
    exteriorNightBoost: 0.75,
    starIntensity: 0.1,
  },
  evening: {
    id: 'evening',
    label: 'Blue Hour',
    timeLabel: '19:05 IST · Twilight Glow',
    sunAzimuthDeg: 255,
    sunElevationDeg: 10,
    sunColor: '#6D88C4',
    sunIntensity: 0.48,
    hemiSky: '#2A3B62',
    hemiGround: '#241D18',
    hemiIntensity: 0.3,
    skyTop: '#131D34',
    skyHorizon: '#2D3C5C',
    fogColor: '#1E283D',
    exposure: 1.05,
    envIntensity: 0.2,
    interiorLedBoost: 1.85,
    exteriorNightBoost: 1.55,
    starIntensity: 0.45,
  },
  night: {
    id: 'night',
    label: 'Night Mode',
    timeLabel: '21:15 IST · Luxury Night Facade',
    sunAzimuthDeg: 120,
    sunElevationDeg: 38,
    sunColor: '#8AA7DE', // Cool silvery moonlight rim from East-North sky
    sunIntensity: 0.32,
    hemiSky: '#16213B',
    hemiGround: '#1A1410',
    hemiIntensity: 0.24,
    skyTop: '#050812',
    skyHorizon: '#10182A',
    fogColor: '#0B101D',
    exposure: 1.12,
    envIntensity: 0.12,
    interiorLedBoost: 2.35,
    exteriorNightBoost: 2.4,
    starIntensity: 1.0,
  },
};

export const FINISH_PALETTES: Record<FinishPalette['id'], FinishPalette> = {
  'alabaster-teak': {
    id: 'alabaster-teak',
    label: 'Alabaster & Warm Teak',
    wallPaint: '#E6DFD5',
    accentWall: '#C5B8A5',
    exteriorStucco: '#DDD6CA',
    exteriorTrim: '#322F2C',
    woodTone: '#8C5B32',
    marbleBase: '#E2DBD0',
    marbleVein: '#A99E8E',
    fabricNeutral: '#CBC3B7',
    fabricAccent: '#7A583B',
    metalAccent: '#C89B4F',
  },
  'travertine-walnut': {
    id: 'travertine-walnut',
    label: 'Travertine & Walnut',
    wallPaint: '#E2DDD4',
    accentWall: '#B8AC96',
    exteriorStucco: '#D8D1C4',
    exteriorTrim: '#282523',
    woodTone: '#634027',
    marbleBase: '#D9CEBC',
    marbleVein: '#9D8E7A',
    fabricNeutral: '#C2BAB0',
    fabricAccent: '#594A3D',
    metalAccent: '#B88D48',
  },
  'greige-oak': {
    id: 'greige-oak',
    label: 'Sand Greige & Honey Oak',
    wallPaint: '#DFDAD2',
    accentWall: '#BFB5A5',
    exteriorStucco: '#D8D4CD',
    exteriorTrim: '#393B40',
    woodTone: '#A57B4C',
    marbleBase: '#E5E2DC',
    marbleVein: '#B2ACA2',
    fabricNeutral: '#CEC8BF',
    fabricAccent: '#6C645A',
    metalAccent: '#B49562',
  },
  'charcoal-brass': {
    id: 'charcoal-brass',
    label: 'Warm Stone & Smoked Teak',
    wallPaint: '#DCD8D0',
    accentWall: '#4D4A47',
    exteriorStucco: '#D3CFC8',
    exteriorTrim: '#222225',
    woodTone: '#6D482D',
    marbleBase: '#D5D1CA',
    marbleVein: '#8F8A82',
    fabricNeutral: '#BAB3A9',
    fabricAccent: '#423F3C',
    metalAccent: '#CEA24E',
  },
};

const EXT_T = 0.75; // 9" outer structural wall
const INT_T = 0.45; // 5" interior partition wall
const FLOOR_H = 10.5; // Floor-to-floor height (10'6")
const CLEAR_H = 10.0; // Clear interior wall height

// ---------------------------------------------------------------------------
// FLOOR 0: GROUND FLOOR (Plinth at y = 1.5 ft; Parking/Road at y = 0.2 ft)
// Blueprint: /assets/aistudio/GroundFloor_8c3b0953.jpeg
// ---------------------------------------------------------------------------
const GROUND_FLOOR: FloorSpec = {
  id: 'ground',
  index: 0,
  name: 'Ground Floor',
  shortName: 'Ground',
  elevationFt: 1.5,
  heightFt: FLOOR_H,
  blueprintImage: '/assets/aistudio/GroundFloor_8c3b0953.jpeg',
  subtitle: 'Parking · Otta · Hall · Kitchen & Pooja · Bedroom · Bath & WC',
  rooms: [
    {
      id: 'gf-hall',
      floor: 'ground',
      name: 'Hall',
      label: 'HALL',
      dimensionsLabel: "12'6\" × 14'6\"",
      areaSqFt: 181,
      bounds: { x1: 16.0, z1: 0.4, x2: 29.6, z2: 15.2 },
      center: { x: 22.8, z: 7.8 },
      floorMaterial: 'marble',
      accentWall: 'west',
      hasFalseCeiling: true,
      spawnPoint: { x: 21.8, z: 12.2 },
      spawnYaw: 0.15,
      description: 'Double-door arrival living hall with U-shaped minimalist seating, fluted wood TV wall, and warm perimeter LED coves.',
      blueprintPin: { u: 0.65, v: 0.24 },
    },
    {
      id: 'gf-bed',
      floor: 'ground',
      name: 'Ground Bedroom',
      label: 'BED',
      dimensionsLabel: "13'6\" × 10'0\"",
      areaSqFt: 135,
      bounds: { x1: 2.4, z1: 0.4, x2: 16.0, z2: 10.6 },
      center: { x: 9.2, z: 5.5 },
      floorMaterial: 'wood',
      accentWall: 'south',
      hasFalseCeiling: true,
      spawnPoint: { x: 13.4, z: 8.4 },
      spawnYaw: 1.1,
      description: 'South-West bedroom with custom backlit teak headboard, nightstands, full-height wardrobe, and natural cross ventilation.',
      blueprintPin: { u: 0.36, v: 0.20 },
    },
    {
      id: 'gf-bath',
      floor: 'ground',
      name: 'Ground Bath',
      label: 'BATH',
      dimensionsLabel: "8'0\" × 4'0\"",
      areaSqFt: 32,
      bounds: { x1: 5.4, z1: 10.6, x2: 13.4, z2: 14.8 },
      center: { x: 9.4, z: 12.7 },
      floorMaterial: 'bathTile',
      hasFalseCeiling: true,
      spawnPoint: { x: 11.4, z: 13.0 },
      spawnYaw: Math.PI / 2,
      description: 'Dedicated bathing suite with honed stone tiling, rain shower enclosure, and warm indirect ceiling strip.',
      blueprintPin: { u: 0.30, v: 0.32 },
    },
    {
      id: 'gf-wc',
      floor: 'ground',
      name: 'Ground WC',
      label: 'WC',
      dimensionsLabel: "5'0\" × 4'0\"",
      areaSqFt: 20,
      bounds: { x1: 5.4, z1: 15.2, x2: 10.6, z2: 19.4 },
      center: { x: 8.0, z: 17.3 },
      floorMaterial: 'bathTile',
      hasFalseCeiling: true,
      spawnPoint: { x: 9.4, z: 16.8 },
      spawnYaw: Math.PI / 2,
      description: 'Separate WC compartment paired with an external floating stone wash-basin vanity in the foyer.',
      blueprintPin: { u: 0.30, v: 0.40 },
    },
    {
      id: 'gf-kitchen',
      floor: 'ground',
      name: 'Ground Kitchen & Pooja',
      label: 'KITCHEN',
      dimensionsLabel: "12'0\" × 9'3\"",
      areaSqFt: 111,
      bounds: { x1: 5.4, z1: 19.4, x2: 16.0, z2: 29.8 },
      center: { x: 10.7, z: 24.6 },
      floorMaterial: 'marble',
      hasFalseCeiling: true,
      spawnPoint: { x: 12.4, z: 22.8 },
      spawnYaw: 2.4,
      description: 'Vastu South-East modular L-shaped kitchen with quartz counters, under-cabinet LED strips, Dry Utility access, and East-facing Pooja Mandir.',
      blueprintPin: { u: 0.36, v: 0.50 },
    },
    {
      id: 'gf-utility',
      floor: 'ground',
      name: 'Dry Utility',
      label: 'DRY UTILITY',
      dimensionsLabel: "3'0\" Wide",
      areaSqFt: 58,
      bounds: { x1: 2.0, z1: 10.6, x2: 5.4, z2: 29.8 },
      center: { x: 3.7, z: 20.2 },
      floorMaterial: 'utilityTile',
      hasFalseCeiling: false,
      spawnPoint: { x: 3.7, z: 21.5 },
      spawnYaw: 0,
      description: 'Three-foot ventilated dry utility corridor along the southern setback for laundry and kitchen service.',
      blueprintPin: { u: 0.17, v: 0.44 },
    },
    {
      id: 'gf-otta',
      floor: 'ground',
      name: 'Entrance Otta',
      label: 'OTTA',
      dimensionsLabel: "7'6\" × 4'6\"",
      areaSqFt: 35,
      bounds: { x1: 16.0, z1: 15.2, x2: 24.5, z2: 20.0 },
      center: { x: 20.2, z: 17.6 },
      floorMaterial: 'terraceTile',
      hasFalseCeiling: true,
      spawnPoint: { x: 20.4, z: 17.8 },
      spawnYaw: 0,
      description: 'Traditional Maharashtrian elevated arrival verandah (Otta) with stone steps leading to the carved main double door.',
      blueprintPin: { u: 0.59, v: 0.40 },
    },
    {
      id: 'gf-parking',
      floor: 'ground',
      name: 'Stilt Parking',
      label: 'PARKING',
      dimensionsLabel: "14'9\" × 17'9\"",
      areaSqFt: 262,
      bounds: { x1: 16.0, z1: 20.0, x2: 30.0, z2: 38.0 },
      center: { x: 23.0, z: 29.0 },
      floorMaterial: 'parkingTile',
      hasFalseCeiling: false,
      spawnPoint: { x: 23.0, z: 36.2 },
      spawnYaw: 0,
      description: 'Spacious anti-skid tiled portico accommodating an SUV and two two-wheelers with architectural soffit lighting.',
      blueprintPin: { u: 0.67, v: 0.58 },
    },
  ],
  walls: [
    // Perimeter structural walls
    {
      id: 'gf-w-west',
      floor: 'ground',
      x1: 2.4, z1: 0.4, x2: 29.6, z2: 0.4,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
    },
    {
      id: 'gf-w-north',
      floor: 'ground',
      x1: 29.6, z1: 0.4, x2: 29.6, z2: 15.2,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'window', id: 'gf-win-hall-n', start: 3.2, width: 7.2, sillHeight: 2.6, height: 5.4 },
      ],
    },
    {
      id: 'gf-w-south-bed',
      floor: 'ground',
      x1: 2.4, z1: 0.4, x2: 2.4, z2: 10.6,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'window', id: 'gf-win-bed-s', start: 2.6, width: 5.0, sillHeight: 3.0, height: 4.8 },
      ],
    },
    {
      id: 'gf-w-bed-bottom-left',
      floor: 'ground',
      x1: 2.4, z1: 10.6, x2: 16.0, z2: 10.6,
      thickness: INT_T, height: CLEAR_H,
      openings: [
        { type: 'door', id: 'gf-bed-door', start: 10.3, width: 3.0, sillHeight: 0, height: 7.2 },
      ],
    },
    // Dry utility inner wall (left wall of Bath, WC, Kitchen)
    {
      id: 'gf-w-util-inner',
      floor: 'ground',
      x1: 5.4, z1: 10.6, x2: 5.4, z2: 29.8,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'ventilator', id: 'gf-vent-bath', start: 1.0, width: 2.2, sillHeight: 5.8, height: 2.0 },
        { type: 'ventilator', id: 'gf-vent-wc', start: 5.6, width: 2.0, sillHeight: 5.8, height: 2.0 },
        { type: 'door', id: 'gf-util-door', start: 9.6, width: 2.6, sillHeight: 0, height: 7.0 },
        { type: 'window', id: 'gf-win-kit-s', start: 13.6, width: 4.2, sillHeight: 3.4, height: 4.2 },
      ],
    },
    // Central spine wall (dividing BED/corridor/KITCHEN from HALL/OTTA/PARKING)
    {
      id: 'gf-w-spine-upper',
      floor: 'ground',
      x1: 16.0, z1: 0.4, x2: 16.0, z2: 15.2,
      thickness: INT_T, height: CLEAR_H,
      openings: [
        // Wide open living archway between Hall and inner corridor
        { type: 'arch', id: 'gf-arch-hall', start: 10.4, width: 4.4, sillHeight: 0, height: 8.2 },
      ],
    },
    {
      id: 'gf-w-spine-lower',
      floor: 'ground',
      x1: 16.0, z1: 15.2, x2: 16.0, z2: 29.8,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
    },
    // Hall bottom wall (Main Entrance Double Door to Otta)
    {
      id: 'gf-w-hall-front',
      floor: 'ground',
      x1: 16.0, z1: 15.2, x2: 29.6, z2: 15.2,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'door', id: 'gf-main-door', start: 2.5, width: 4.2, sillHeight: 0, height: 7.5 },
      ],
    },
    // BATH right and bottom walls
    {
      id: 'gf-w-bath-right',
      floor: 'ground',
      x1: 13.4, z1: 10.6, x2: 13.4, z2: 14.8,
      thickness: INT_T, height: CLEAR_H,
    },
    {
      id: 'gf-w-bath-bottom',
      floor: 'ground',
      x1: 5.4, z1: 14.8, x2: 13.4, z2: 14.8,
      thickness: INT_T, height: CLEAR_H,
      openings: [
        { type: 'door', id: 'gf-bath-door', start: 5.2, width: 2.5, sillHeight: 0, height: 7.0 },
      ],
    },
    // WC right and bottom walls
    {
      id: 'gf-w-wc-right',
      floor: 'ground',
      x1: 10.6, z1: 14.8, x2: 10.6, z2: 19.4,
      thickness: INT_T, height: CLEAR_H,
      openings: [
        { type: 'door', id: 'gf-wc-door', start: 0.4, width: 2.4, sillHeight: 0, height: 7.0 },
      ],
    },
    {
      id: 'gf-w-wc-bottom',
      floor: 'ground',
      x1: 5.4, z1: 19.4, x2: 13.4, z2: 19.4,
      thickness: INT_T, height: CLEAR_H,
    },
    // Solid wall closing Ground Floor Dry Utility from exterior staircase (matches Ground Floor CAD!)
    {
      id: 'gf-w-util-stair-sep',
      floor: 'ground',
      x1: 2.4, z1: 29.8, x2: 5.4, z2: 29.8,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
    },
    // Kitchen bottom wall (facing exterior stair)
    {
      id: 'gf-w-kit-bottom',
      floor: 'ground',
      x1: 5.4, z1: 29.8, x2: 16.0, z2: 29.8,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'window', id: 'gf-win-kit-e', start: 2.4, width: 4.4, sillHeight: 3.4, height: 4.2 },
      ],
    },
    // Exterior staircase enclosure walls (front-left)
    {
      id: 'gf-w-stair-west',
      floor: 'ground',
      x1: 2.4, z1: 29.8, x2: 2.4, z2: 37.6,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
    },
    {
      id: 'gf-w-stair-east',
      floor: 'ground',
      x1: 2.4, z1: 37.6, x2: 16.0, z2: 37.6,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'window', id: 'gf-win-stair-f', start: 4.0, width: 6.0, sillHeight: 3.5, height: 5.0 },
      ],
    },
  ],
  doors: [
    {
      id: 'gf-main-door',
      floor: 'ground',
      label: 'Main Entrance Double Door',
      roomA: 'Entrance Otta',
      roomB: 'Ground Hall',
      hingeX: 18.5,
      hingeZ: 15.2,
      width: 2.1,
      height: 7.5,
      closedAngle: 0,
      swingDelta: -Math.PI / 2, // Left leaf swings inward (-Z into Hall)
      style: 'double',
      secondLeaf: {
        hingeX: 22.7,
        hingeZ: 15.2,
        closedAngle: Math.PI,
        swingDelta: Math.PI / 2, // Right leaf swings inward (-Z into Hall)
      },
    },
    {
      id: 'gf-bed-door',
      floor: 'ground',
      label: 'Ground Bedroom Door',
      roomA: 'Corridor',
      roomB: 'Ground Bedroom',
      hingeX: 15.7,
      hingeZ: 10.6,
      width: 3.0,
      height: 7.2,
      closedAngle: Math.PI,
      swingDelta: Math.PI / 2, // Swings inward (-Z) into BED
      style: 'interior',
    },
    {
      id: 'gf-bath-door',
      floor: 'ground',
      label: 'Ground Bath Door',
      roomA: 'Corridor',
      roomB: 'Ground Bath',
      hingeX: 13.1,
      hingeZ: 14.8,
      width: 2.5,
      height: 7.0,
      closedAngle: Math.PI,
      swingDelta: Math.PI / 2, // Swings inward (-Z) into BATH
      style: 'bath',
    },
    {
      id: 'gf-wc-door',
      floor: 'ground',
      label: 'Ground WC Door',
      roomA: 'Corridor',
      roomB: 'Ground WC',
      hingeX: 10.6,
      hingeZ: 15.2,
      width: 2.4,
      height: 7.0,
      closedAngle: Math.PI / 2,
      swingDelta: Math.PI / 2, // Swings inward (-X) against WC top wall per CAD arc
      style: 'bath',
    },
    {
      id: 'gf-util-door',
      floor: 'ground',
      label: 'Dry Utility Door',
      roomA: 'Ground Kitchen',
      roomB: 'Dry Utility',
      hingeX: 5.4,
      hingeZ: 20.2,
      width: 2.6,
      height: 7.0,
      closedAngle: Math.PI / 2,
      swingDelta: Math.PI / 2, // Swings outward (-X) into Dry Utility
      style: 'interior',
    },
  ],
  stairs: [
    // Exterior dog-leg staircase rising from Ground Parking (y=0.2) -> West Mid-Landing (6.1) -> First Wide Gallery (12.0)
    // Per CAD arrow: lower flight (front/road side) climbs West (x-), upper flight (kitchen side) climbs East (x+)
    {
      id: 'gf-stair-flight1',
      floor: 'ground',
      x1: 5.6, z1: 33.9, x2: 15.6, z2: 37.3,
      yStart: 0.2, yEnd: 6.1, direction: 'x-', steps: 10,
    },
    {
      id: 'gf-stair-flight2',
      floor: 'ground',
      x1: 5.6, z1: 30.1, x2: 15.8, z2: 33.7,
      yStart: 6.1, yEnd: 12.0, direction: 'x+', steps: 10,
    },
  ],
};

// ---------------------------------------------------------------------------
// FLOOR 1: FIRST FLOOR (Elevation y = 12.0 ft)
// Blueprint: /assets/aistudio/FirstFloor_9c011ff2.jpeg
// Note: A-BATH (7-5) is strictly attached to BED (13.6-11), C-BATH (5-5) is separate!
// ---------------------------------------------------------------------------
const FIRST_FLOOR: FloorSpec = {
  id: 'first',
  index: 1,
  name: 'First Floor',
  shortName: 'First',
  elevationFt: 12.0,
  heightFt: FLOOR_H,
  blueprintImage: '/assets/aistudio/FirstFloor_9c011ff2.jpeg',
  subtitle: 'Wide Gallery · Hall · Kitchen & Dining · Bedroom · A-Bath & C-Bath',
  rooms: [
    {
      id: 'ff-hall',
      floor: 'first',
      name: 'First Floor Hall',
      label: 'HALL',
      dimensionsLabel: "12'6\" × 14'9\"",
      areaSqFt: 186,
      bounds: { x1: 16.0, z1: 14.6, x2: 29.6, z2: 29.8 },
      center: { x: 22.8, z: 22.2 },
      floorMaterial: 'marble',
      accentWall: 'south',
      hasFalseCeiling: true,
      spawnPoint: { x: 19.6, z: 24.8 },
      spawnYaw: -0.45,
      description: 'Grand family living hall with U-shaped designer sofas, marble center table, backlit TV feature wall, and seamless dining flow.',
      blueprintPin: { u: 0.65, v: 0.46 },
    },
    {
      id: 'ff-kit-din',
      floor: 'first',
      name: 'Kitchen cum Dining',
      label: 'KIT CUM DIN',
      dimensionsLabel: "12'0\" × 17'3\"",
      areaSqFt: 208,
      bounds: { x1: 5.4, z1: 11.6, x2: 16.0, z2: 29.8 },
      center: { x: 10.7, z: 20.7 },
      floorMaterial: 'marble',
      hasFalseCeiling: true,
      spawnPoint: { x: 13.0, z: 18.0 },
      spawnYaw: 2.1,
      description: 'Open-plan 6-seater teak dining and modular L-shaped kitchen with integrated LED task lighting and Vastu Pooja Mandir niche.',
      blueprintPin: { u: 0.36, v: 0.45 },
    },
    {
      id: 'ff-bed',
      floor: 'first',
      name: 'First Floor Bedroom',
      label: 'BED',
      dimensionsLabel: "13'6\" × 11'0\"",
      areaSqFt: 149,
      bounds: { x1: 2.4, z1: 0.4, x2: 16.0, z2: 11.6 },
      center: { x: 9.2, z: 6.0 },
      floorMaterial: 'wood',
      accentWall: 'south',
      hasFalseCeiling: true,
      spawnPoint: { x: 13.4, z: 8.8 },
      spawnYaw: 1.0,
      description: 'Serene South-West bedroom with custom wood paneling, wardrobe, and direct private access to A-Bath (7\' × 5\').',
      blueprintPin: { u: 0.38, v: 0.21 },
    },
    {
      id: 'ff-abath',
      floor: 'first',
      name: 'Attached Bath (Bed)',
      label: 'A-BATH',
      dimensionsLabel: "7'0\" × 5'0\"",
      areaSqFt: 35,
      bounds: { x1: 16.0, z1: 0.4, x2: 23.4, z2: 5.6 },
      center: { x: 19.7, z: 3.0 },
      floorMaterial: 'bathTile',
      hasFalseCeiling: true,
      spawnPoint: { x: 18.2, z: 3.8 },
      spawnYaw: -Math.PI / 2,
      description: 'Private ensuite bathroom accessed directly from the First Floor Bedroom per blueprint, with stone vanity and glass shower.',
      blueprintPin: { u: 0.56, v: 0.16 },
    },
    {
      id: 'ff-cbath',
      floor: 'first',
      name: 'Common Bath',
      label: 'C-BATH',
      dimensionsLabel: "5'0\" × 5'0\"",
      areaSqFt: 25,
      bounds: { x1: 23.4, z1: 0.4, x2: 29.6, z2: 5.6 },
      center: { x: 26.5, z: 3.0 },
      floorMaterial: 'bathTile',
      hasFalseCeiling: true,
      spawnPoint: { x: 27.6, z: 3.8 },
      spawnYaw: Math.PI / 2,
      description: 'Independent common powder & bath room accessed off the north staircase gallery.',
      blueprintPin: { u: 0.74, v: 0.16 },
    },
    {
      id: 'ff-gallery',
      floor: 'first',
      name: 'First Wide Gallery',
      label: 'WIDE GALLERY',
      dimensionsLabel: "13'3\" × 7'9\"",
      areaSqFt: 105,
      bounds: { x1: 16.0, z1: 29.8, x2: 29.6, z2: 37.6 },
      center: { x: 22.8, z: 33.7 },
      floorMaterial: 'terraceTile',
      hasFalseCeiling: true,
      spawnPoint: { x: 22.4, z: 34.4 },
      spawnYaw: 0,
      description: 'East-facing architectural balcony gallery with frameless toughened glass railing and warm timber soffit LED strips.',
      blueprintPin: { u: 0.65, v: 0.66 },
    },
    {
      id: 'ff-utility',
      floor: 'first',
      name: 'First Dry Utility',
      label: 'DRY UTILITY',
      dimensionsLabel: "3'0\" Wide",
      areaSqFt: 54,
      bounds: { x1: 2.0, z1: 11.6, x2: 5.4, z2: 29.8 },
      center: { x: 3.7, z: 20.7 },
      floorMaterial: 'utilityTile',
      hasFalseCeiling: false,
      spawnPoint: { x: 3.7, z: 20.0 },
      spawnYaw: 0,
      description: 'Full-length utility balcony servicing the First Floor Kitchen-Dining area.',
      blueprintPin: { u: 0.17, v: 0.45 },
    },
  ],
  walls: [
    // Perimeter structural walls
    {
      id: 'ff-w-west',
      floor: 'first',
      x1: 2.4, z1: 0.4, x2: 29.6, z2: 0.4,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
    },
    {
      id: 'ff-w-north',
      floor: 'first',
      x1: 29.6, z1: 0.4, x2: 29.6, z2: 29.8,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'ventilator', id: 'ff-vent-cbath', start: 1.5, width: 2.2, sillHeight: 5.8, height: 2.0 },
        { type: 'window', id: 'ff-win-hall-n', start: 18.0, width: 7.4, sillHeight: 2.4, height: 5.6 },
      ],
    },
    {
      id: 'ff-w-south-bed',
      floor: 'first',
      x1: 2.4, z1: 0.4, x2: 2.4, z2: 11.6,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'window', id: 'ff-win-bed-s', start: 2.8, width: 5.2, sillHeight: 2.8, height: 5.0 },
      ],
    },
    // BED bottom wall (with BED door and Dry Utility top door)
    {
      id: 'ff-w-bed-bottom',
      floor: 'first',
      x1: 2.4, z1: 11.6, x2: 16.0, z2: 11.6,
      thickness: INT_T, height: CLEAR_H,
      openings: [
        { type: 'door', id: 'ff-bed-door', start: 10.3, width: 3.0, sillHeight: 0, height: 7.2 },
      ],
    },
    // Dry utility inner wall (Kitchen/Dining left wall; stove sits in bottom-left corner per CAD)
    {
      id: 'ff-w-util-inner',
      floor: 'first',
      x1: 5.4, z1: 11.6, x2: 5.4, z2: 29.8,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'door', id: 'ff-util-top-door', start: 0.4, width: 2.6, sillHeight: 0, height: 7.0 },
        { type: 'window', id: 'ff-win-din-s', start: 4.0, width: 4.6, sillHeight: 2.6, height: 5.2 },
        { type: 'window', id: 'ff-win-kit-s', start: 10.0, width: 4.6, sillHeight: 3.4, height: 4.2 },
      ],
    },
    // Dry utility bottom wall (door opening into Dry Utility at bottom-left per CAD)
    {
      id: 'ff-w-util-bottom',
      floor: 'first',
      x1: 2.4, z1: 29.8, x2: 5.4, z2: 29.8,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'door', id: 'ff-util-bot-door', start: 0.2, width: 2.5, sillHeight: 0, height: 7.0 },
      ],
    },
    // Central spine: BED <-> A-BATH (door!) + Staircase + Open Kitchen/Hall Arch + TV Wall
    {
      id: 'ff-w-spine',
      floor: 'first',
      x1: 16.0, z1: 0.4, x2: 16.0, z2: 29.8,
      thickness: INT_T, height: CLEAR_H,
      openings: [
        // Exact attached bathroom doorway from BED to A-BATH (7-5)
        { type: 'door', id: 'ff-abath-door', start: 2.6, width: 2.4, sillHeight: 0, height: 7.0 },
        // Open grand passage between Kitchen-Dining and Hall
        { type: 'arch', id: 'ff-arch-hall-din', start: 14.2, width: 5.8, sillHeight: 0, height: 8.6 },
      ],
    },
    // Partition between A-BATH (7-5) and C-BATH (5-5)
    {
      id: 'ff-w-bath-div',
      floor: 'first',
      x1: 23.4, z1: 0.4, x2: 23.4, z2: 5.6,
      thickness: INT_T, height: CLEAR_H,
    },
    // Bottom wall of A-BATH & C-BATH (C-BATH door on far right)
    {
      id: 'ff-w-baths-bottom',
      floor: 'first',
      x1: 16.0, z1: 5.6, x2: 29.6, z2: 5.6,
      thickness: INT_T, height: CLEAR_H,
      openings: [
        { type: 'door', id: 'ff-cbath-door', start: 10.8, width: 2.4, sillHeight: 0, height: 7.0 },
      ],
    },
    // Kitchen bottom wall
    {
      id: 'ff-w-kit-bottom',
      floor: 'first',
      x1: 5.4, z1: 29.8, x2: 16.0, z2: 29.8,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'window', id: 'ff-win-kit-e', start: 2.4, width: 4.4, sillHeight: 3.4, height: 4.2 },
      ],
    },
    // Hall front wall (Main entrance door from Wide Gallery + wide window)
    {
      id: 'ff-w-hall-front',
      floor: 'first',
      x1: 16.0, z1: 29.8, x2: 29.6, z2: 29.8,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'door', id: 'ff-main-door', start: 0.6, width: 3.4, sillHeight: 0, height: 7.5 },
        { type: 'window', id: 'ff-win-hall-e', start: 5.6, width: 6.4, sillHeight: 2.2, height: 5.8 },
      ],
    },
    // Wide Gallery glass railings (East front & North return)
    {
      id: 'ff-rail-front',
      floor: 'first',
      x1: 16.0, z1: 37.6, x2: 29.6, z2: 37.6,
      thickness: 0.25, height: 3.4, isGlassRailing: true,
    },
    {
      id: 'ff-rail-north',
      floor: 'first',
      x1: 29.6, z1: 29.8, x2: 29.6, z2: 37.6,
      thickness: 0.25, height: 3.4, isGlassRailing: true,
    },
    // Front stair enclosure parapet/walls
    {
      id: 'ff-w-stair-west',
      floor: 'first',
      x1: 2.4, z1: 29.8, x2: 2.4, z2: 37.6,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
    },
    {
      id: 'ff-w-stair-front',
      floor: 'first',
      x1: 2.4, z1: 37.6, x2: 16.0, z2: 37.6,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'window', id: 'ff-win-stair-f', start: 3.5, width: 6.5, sillHeight: 2.5, height: 5.8 },
      ],
    },
    // Dry utility outer safety railing
    {
      id: 'ff-rail-util',
      floor: 'first',
      x1: 2.2, z1: 11.6, x2: 2.2, z2: 29.8,
      thickness: 0.25, height: 3.4, isGlassRailing: true,
    },
    // Safety glass balustrade along Wide Gallery edge overlooking lower exterior stair flight
    {
      id: 'ff-rail-stair-drop',
      floor: 'first',
      x1: 15.9, z1: 33.8, x2: 15.9, z2: 37.6,
      thickness: 0.22, height: 3.4, isGlassRailing: true,
    },
  ],
  doors: [
    {
      id: 'ff-main-door',
      floor: 'first',
      label: 'First Floor Main Entrance',
      roomA: 'Wide Gallery',
      roomB: 'First Floor Hall',
      hingeX: 16.6,
      hingeZ: 29.8,
      width: 3.4,
      height: 7.5,
      closedAngle: 0,
      swingDelta: -Math.PI / 2, // Swings inward (-Z) into Hall
      style: 'main',
    },
    {
      id: 'ff-bed-door',
      floor: 'first',
      label: 'First Bedroom Door',
      roomA: 'Kitchen cum Dining',
      roomB: 'First Floor Bedroom',
      hingeX: 15.7,
      hingeZ: 11.6,
      width: 3.0,
      height: 7.2,
      closedAngle: Math.PI,
      swingDelta: Math.PI / 2, // Swings inward (-Z) into BED
      style: 'interior',
    },
    {
      id: 'ff-abath-door',
      floor: 'first',
      label: 'Attached Bath Door (Bed)',
      roomA: 'First Floor Bedroom',
      roomB: 'Attached Bath (7×5)',
      hingeX: 16.0,
      hingeZ: 5.4,
      width: 2.4,
      height: 7.0,
      closedAngle: -Math.PI / 2,
      swingDelta: Math.PI / 2, // Swings inward (+X) into A-BATH (7-5)
      style: 'bath',
    },
    {
      id: 'ff-cbath-door',
      floor: 'first',
      label: 'Common Bath Door',
      roomA: 'Staircase Gallery',
      roomB: 'Common Bath (5×5)',
      hingeX: 29.2,
      hingeZ: 5.6,
      width: 2.4,
      height: 7.0,
      closedAngle: Math.PI,
      swingDelta: Math.PI / 2, // Swings inward (-Z) into C-BATH (5-5)
      style: 'bath',
    },
    {
      id: 'ff-util-top-door',
      floor: 'first',
      label: 'Utility North Door',
      roomA: 'Kitchen cum Dining',
      roomB: 'Dry Utility',
      hingeX: 5.4,
      hingeZ: 12.0,
      width: 2.6,
      height: 7.0,
      closedAngle: Math.PI / 2,
      swingDelta: Math.PI / 2, // Swings outward (-X) into Dry Utility
      style: 'interior',
    },
    {
      id: 'ff-util-bot-door',
      floor: 'first',
      label: 'Utility South Door',
      roomA: 'Staircase Gallery',
      roomB: 'Dry Utility',
      hingeX: 2.6,
      hingeZ: 29.8,
      width: 2.5,
      height: 7.0,
      closedAngle: 0,
      swingDelta: -Math.PI / 2, // Swings inward (-Z) into Dry Utility per CAD arc
      style: 'interior',
    },
  ],
  stairs: [
    // Internal U-shaped duplex staircase rising from First Floor (12.0) to Second Floor (22.5)
    {
      id: 'ff-ustair-1',
      floor: 'first',
      x1: 16.4, z1: 9.2, x2: 19.9, z2: 14.4,
      yStart: 12.0, yEnd: 15.5, direction: 'z-', steps: 7,
    },
    {
      id: 'ff-ustair-2',
      floor: 'first',
      x1: 19.9, z1: 5.9, x2: 25.7, z2: 9.2,
      yStart: 15.5, yEnd: 19.0, direction: 'x+', steps: 7,
    },
    {
      id: 'ff-ustair-3',
      floor: 'first',
      x1: 25.7, z1: 9.2, x2: 29.2, z2: 14.4,
      yStart: 19.0, yEnd: 22.5, direction: 'z+', steps: 7,
    },
  ],
};

// ---------------------------------------------------------------------------
// FLOOR 2: SECOND FLOOR (Elevation y = 22.5 ft)
// Blueprint: /assets/aistudio/SecondFloor_3341b5d7.jpeg
// Note:
//  - M-BED 1 (13.6-13) opens directly into DRESSING -> A-BATH (8-5)
//  - A-BATH (9-5) sits between M-BED 1 & M-BED 2 and opens strictly into M-BED 2!
// ---------------------------------------------------------------------------
const SECOND_FLOOR: FloorSpec = {
  id: 'second',
  index: 2,
  name: 'Second Floor',
  shortName: 'Second',
  elevationFt: 22.5,
  heightFt: FLOOR_H,
  blueprintImage: '/assets/aistudio/SecondFloor_3341b5d7.jpeg',
  subtitle: '2 Master Suites · Dressing & Ensuite Baths · Lobby · Meditation · Sit Out',
  rooms: [
    {
      id: 'sf-mbed1',
      floor: 'second',
      name: 'Master Bedroom 1 (West)',
      label: 'M-BED 1',
      dimensionsLabel: "13'6\" × 13'0\"",
      areaSqFt: 176,
      bounds: { x1: 2.4, z1: 0.4, x2: 16.0, z2: 13.6 },
      center: { x: 9.2, z: 7.0 },
      floorMaterial: 'wood',
      accentWall: 'south',
      hasFalseCeiling: true,
      spawnPoint: { x: 13.2, z: 10.6 },
      spawnYaw: 0.9,
      description: 'Primary South-West master suite with walk-in Dressing niche, attached A-Bath (8\' × 5\'), fluted headboard, and soft cove LEDs.',
      blueprintPin: { u: 0.39, v: 0.22 },
    },
    {
      id: 'sf-dressing',
      floor: 'second',
      name: 'Master Dressing',
      label: 'DRESSING',
      dimensionsLabel: "4'8\" × 5'0\"",
      areaSqFt: 24,
      bounds: { x1: 16.0, z1: 0.4, x2: 20.8, z2: 5.6 },
      center: { x: 18.4, z: 3.0 },
      floorMaterial: 'wood',
      hasFalseCeiling: true,
      spawnPoint: { x: 18.4, z: 3.8 },
      spawnYaw: 0,
      description: 'Walk-in vanity dressing transition linking Master Bedroom 1 directly to its private A-Bath (8\' × 5\').',
      blueprintPin: { u: 0.54, v: 0.21 },
    },
    {
      id: 'sf-abath1',
      floor: 'second',
      name: 'Master Bath 1',
      label: 'A-BATH (8×5)',
      dimensionsLabel: "8'0\" × 5'0\"",
      areaSqFt: 40,
      bounds: { x1: 20.8, z1: 0.4, x2: 29.6, z2: 5.6 },
      center: { x: 25.2, z: 3.0 },
      floorMaterial: 'bathTile',
      hasFalseCeiling: true,
      spawnPoint: { x: 23.0, z: 3.8 },
      spawnYaw: -Math.PI / 2,
      description: 'Luxury ensuite bathroom for Master Bedroom 1 accessed through Dressing, with glass rain shower and floating fixtures.',
      blueprintPin: { u: 0.71, v: 0.16 },
    },
    {
      id: 'sf-abath2',
      floor: 'second',
      name: 'Master Bath 2',
      label: 'A-BATH (9×5)',
      dimensionsLabel: "9'0\" × 5'0\"",
      areaSqFt: 45,
      bounds: { x1: 2.4, z1: 13.6, x2: 12.0, z2: 19.0 },
      center: { x: 7.2, z: 16.3 },
      floorMaterial: 'bathTile',
      hasFalseCeiling: true,
      spawnPoint: { x: 10.2, z: 16.8 },
      spawnYaw: Math.PI / 2,
      description: 'Dedicated ensuite bathroom positioned between both master suites, opening exclusively into Master Bedroom 2 per blueprint.',
      blueprintPin: { u: 0.30, v: 0.39 },
    },
    {
      id: 'sf-mbed2',
      floor: 'second',
      name: 'Master Bedroom 2 (East)',
      label: 'M-BED 2',
      dimensionsLabel: "13'6\" × 12'9\"",
      areaSqFt: 174,
      bounds: { x1: 2.4, z1: 19.0, x2: 16.0, z2: 32.4 },
      center: { x: 9.2, z: 25.7 },
      floorMaterial: 'wood',
      accentWall: 'south',
      hasFalseCeiling: true,
      spawnPoint: { x: 13.4, z: 22.8 },
      spawnYaw: 1.9,
      description: 'Front master bedroom with private A-Bath (9\' × 5\'), built-in timber wardrobe, and balcony access to the Wide Gallery.',
      blueprintPin: { u: 0.39, v: 0.56 },
    },
    {
      id: 'sf-gallery',
      floor: 'second',
      name: 'Second Wide Gallery',
      label: 'WIDE GALLERY',
      dimensionsLabel: "14'3\" × 5'0\"",
      areaSqFt: 71,
      bounds: { x1: 2.4, z1: 32.4, x2: 16.0, z2: 37.6 },
      center: { x: 9.2, z: 35.0 },
      floorMaterial: 'terraceTile',
      hasFalseCeiling: true,
      spawnPoint: { x: 11.4, z: 35.0 },
      spawnYaw: Math.PI,
      description: 'Private East-facing balcony for Master Bedroom 2 with clear glass parapet overlooking Nilanga Road.',
      blueprintPin: { u: 0.34, v: 0.69 },
    },
    {
      id: 'sf-lobby',
      floor: 'second',
      name: 'Second Floor Lobby',
      label: 'LOBBY',
      dimensionsLabel: "12'6\" × 8'0\"",
      areaSqFt: 100,
      bounds: { x1: 16.0, z1: 14.6, x2: 29.6, z2: 22.6 },
      center: { x: 22.8, z: 18.6 },
      floorMaterial: 'marble',
      hasFalseCeiling: true,
      spawnPoint: { x: 19.8, z: 18.6 },
      spawnYaw: -Math.PI / 2,
      description: 'Intimate upstairs family lounge connecting the duplex staircase, both master bedrooms, Meditation Room, and Sit Out.',
      blueprintPin: { u: 0.66, v: 0.40 },
    },
    {
      id: 'sf-meditation',
      floor: 'second',
      name: 'Meditation Room',
      label: 'MEDITATION ROOM',
      dimensionsLabel: "6'6\" × 8'0\"",
      areaSqFt: 52,
      bounds: { x1: 20.4, z1: 22.6, x2: 29.6, z2: 30.0 },
      center: { x: 25.0, z: 26.3 },
      floorMaterial: 'wood',
      accentWall: 'east',
      hasFalseCeiling: true,
      spawnPoint: { x: 22.2, z: 26.2 },
      spawnYaw: -Math.PI / 2,
      description: 'Tranquil North-East sanctuary in warm teak, acoustic plaster, and soft golden altar backlighting.',
      blueprintPin: { u: 0.69, v: 0.54 },
    },
    {
      id: 'sf-sitout',
      floor: 'second',
      name: 'Wide Sit Out',
      label: 'WIDE SIT OUT',
      dimensionsLabel: "13'3\" × 7'9\"",
      areaSqFt: 105,
      bounds: { x1: 16.0, z1: 30.0, x2: 29.6, z2: 37.6 },
      center: { x: 22.8, z: 33.8 },
      floorMaterial: 'terraceTile',
      hasFalseCeiling: true,
      spawnPoint: { x: 19.0, z: 34.4 },
      spawnYaw: -Math.PI / 3,
      description: 'Breezy East-facing outdoor lounge balcony with designer teak armchairs and warm architectural soffit lighting.',
      blueprintPin: { u: 0.62, v: 0.66 },
    },
  ],
  walls: [
    // Outer structural shell
    {
      id: 'sf-w-west',
      floor: 'second',
      x1: 2.4, z1: 0.4, x2: 29.6, z2: 0.4,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
    },
    {
      id: 'sf-w-north',
      floor: 'second',
      x1: 29.6, z1: 0.4, x2: 29.6, z2: 30.0,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'ventilator', id: 'sf-vent-abath1', start: 1.5, width: 2.2, sillHeight: 5.8, height: 2.0 },
        { type: 'window', id: 'sf-win-lobby-n', start: 15.8, width: 5.2, sillHeight: 2.6, height: 5.2 },
      ],
    },
    {
      id: 'sf-w-south',
      floor: 'second',
      x1: 2.4, z1: 0.4, x2: 2.4, z2: 32.4,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'window', id: 'sf-win-mbed1-s', start: 3.0, width: 5.4, sillHeight: 2.8, height: 5.0 },
        { type: 'ventilator', id: 'sf-vent-abath2', start: 14.8, width: 2.4, sillHeight: 5.8, height: 2.0 },
        { type: 'window', id: 'sf-win-mbed2-s', start: 22.0, width: 5.4, sillHeight: 2.8, height: 5.0 },
      ],
    },
    // Central spine wall (divides M-BED 1 & M-BED 2 from Dressing/Stair/Lobby/SitOut)
    // Per CAD: opens directly into the recessed Master Suite Foyer between z=13.6 and z=19.0!
    {
      id: 'sf-w-spine',
      floor: 'second',
      x1: 16.0, z1: 0.4, x2: 16.0, z2: 37.6,
      thickness: INT_T, height: CLEAR_H,
      openings: [
        // Open wide entry from M-BED 1 into DRESSING
        { type: 'arch', id: 'sf-arch-dress', start: 0.4, width: 4.6, sillHeight: 0, height: 8.2 },
        // Open Master Suite Foyer passage between Lobby and M-BED 1 / M-BED 2 doors (z=13.6..19.0)
        { type: 'arch', id: 'sf-arch-master-foyer', start: 13.2, width: 5.4, sillHeight: 0, height: 8.6 },
      ],
    },
    // DRESSING <-> A-BATH (8-5) partition wall
    {
      id: 'sf-w-dress-bath',
      floor: 'second',
      x1: 20.8, z1: 0.4, x2: 20.8, z2: 5.6,
      thickness: INT_T, height: CLEAR_H,
      openings: [
        { type: 'door', id: 'sf-abath1-door', start: 2.6, width: 2.4, sillHeight: 0, height: 7.0 },
      ],
    },
    // Bottom wall of DRESSING & A-BATH (8-5) (above U-staircase)
    {
      id: 'sf-w-abath1-bottom',
      floor: 'second',
      x1: 16.0, z1: 5.6, x2: 29.6, z2: 5.6,
      thickness: INT_T, height: CLEAR_H,
    },
    // Bottom wall of M-BED 1: separates M-BED 1 from A-BATH (9-5) on left and holds M-BED 1 door into Foyer on right!
    {
      id: 'sf-w-mbed1-bottom',
      floor: 'second',
      x1: 2.4, z1: 13.6, x2: 16.0, z2: 13.6,
      thickness: INT_T, height: CLEAR_H,
      openings: [
        { type: 'door', id: 'sf-mbed1-door', start: 10.2, width: 3.0, sillHeight: 0, height: 7.2 },
      ],
    },
    // A-BATH (9-5) right wall (solid separation from recessed Master Foyer)
    {
      id: 'sf-w-abath2-right',
      floor: 'second',
      x1: 12.0, z1: 13.6, x2: 12.0, z2: 19.0,
      thickness: INT_T, height: CLEAR_H,
    },
    // Bottom wall of A-BATH (9-5) & top wall of M-BED 2: A-BATH 2 door on left, M-BED 2 entry door from Foyer on right!
    {
      id: 'sf-w-abath2-bottom',
      floor: 'second',
      x1: 2.4, z1: 19.0, x2: 16.0, z2: 19.0,
      thickness: INT_T, height: CLEAR_H,
      openings: [
        { type: 'door', id: 'sf-abath2-door', start: 6.8, width: 2.5, sillHeight: 0, height: 7.0 },
        { type: 'door', id: 'sf-mbed2-door', start: 10.2, width: 3.0, sillHeight: 0, height: 7.2 },
      ],
    },
    // M-BED 2 front wall (to Wide Gallery)
    {
      id: 'sf-w-mbed2-front',
      floor: 'second',
      x1: 2.4, z1: 32.4, x2: 16.0, z2: 32.4,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'window', id: 'sf-win-mbed2-e', start: 2.4, width: 6.4, sillHeight: 2.4, height: 5.6 },
        { type: 'door', id: 'sf-gal-door', start: 10.2, width: 3.0, sillHeight: 0, height: 7.2 },
      ],
    },
    // Meditation Room walls (top, left glass-door wall, bottom window wall)
    {
      id: 'sf-w-med-top',
      floor: 'second',
      x1: 20.4, z1: 22.6, x2: 29.6, z2: 22.6,
      thickness: INT_T, height: CLEAR_H,
    },
    {
      id: 'sf-w-med-left',
      floor: 'second',
      x1: 20.4, z1: 22.6, x2: 20.4, z2: 30.0,
      thickness: INT_T, height: CLEAR_H,
      openings: [
        { type: 'door', id: 'sf-med-door', start: 1.6, width: 2.8, sillHeight: 0, height: 7.4 },
      ],
    },
    {
      id: 'sf-w-med-bottom',
      floor: 'second',
      x1: 16.0, z1: 30.0, x2: 29.6, z2: 30.0,
      thickness: EXT_T, height: CLEAR_H, exterior: true,
      openings: [
        { type: 'door', id: 'sf-sitout-door', start: 0.4, width: 3.2, sillHeight: 0, height: 7.4 },
        { type: 'window', id: 'sf-win-med-e', start: 5.8, width: 6.2, sillHeight: 2.4, height: 5.4 },
      ],
    },
    // Wide Gallery & Wide Sit Out glass railings
    {
      id: 'sf-rail-front-l',
      floor: 'second',
      x1: 2.4, z1: 37.6, x2: 16.0, z2: 37.6,
      thickness: 0.25, height: 3.4, isGlassRailing: true,
    },
    {
      id: 'sf-rail-south-l',
      floor: 'second',
      x1: 2.4, z1: 32.4, x2: 2.4, z2: 37.6,
      thickness: 0.25, height: 3.4, isGlassRailing: true,
    },
    {
      id: 'sf-rail-front-r',
      floor: 'second',
      x1: 16.0, z1: 37.6, x2: 29.6, z2: 37.6,
      thickness: 0.25, height: 3.4, isGlassRailing: true,
    },
    {
      id: 'sf-rail-north-r',
      floor: 'second',
      x1: 29.6, z1: 30.0, x2: 29.6, z2: 37.6,
      thickness: 0.25, height: 3.4, isGlassRailing: true,
    },
    // Glass safety balustrade across central stairwell void (keeps left stair start & right arrival open!)
    {
      id: 'sf-rail-stair-void',
      floor: 'second',
      x1: 20.0, z1: 14.5, x2: 25.6, z2: 14.5,
      thickness: 0.22, height: 3.3, isGlassRailing: true,
    },
  ],
  doors: [
    {
      id: 'sf-mbed1-door',
      floor: 'second',
      label: 'Master Bedroom 1 Door',
      roomA: 'Master Foyer',
      roomB: 'Master Bedroom 1',
      hingeX: 15.6,
      hingeZ: 13.6,
      width: 3.0,
      height: 7.2,
      closedAngle: Math.PI,
      swingDelta: Math.PI / 2, // Swings inward (-Z) into M-BED 1 against spine wall per CAD arc
      style: 'interior',
    },
    {
      id: 'sf-abath1-door',
      floor: 'second',
      label: 'Master Bath 1 Door (8×5)',
      roomA: 'Master Dressing',
      roomB: 'Master Bath 1',
      hingeX: 20.8,
      hingeZ: 5.4,
      width: 2.4,
      height: 7.0,
      closedAngle: -Math.PI / 2,
      swingDelta: Math.PI / 2, // Swings inward (+X) into A-BATH (8-5)
      style: 'bath',
    },
    {
      id: 'sf-abath2-door',
      floor: 'second',
      label: 'Master Bath 2 Door (9×5)',
      roomA: 'Master Bedroom 2',
      roomB: 'Master Bath 2',
      hingeX: 11.7,
      hingeZ: 19.0,
      width: 2.5,
      height: 7.0,
      closedAngle: Math.PI,
      swingDelta: Math.PI / 2, // Swings inward (-Z) into A-BATH (9-5)
      style: 'bath',
    },
    {
      id: 'sf-mbed2-door',
      floor: 'second',
      label: 'Master Bedroom 2 Door',
      roomA: 'Master Foyer',
      roomB: 'Master Bedroom 2',
      hingeX: 15.6,
      hingeZ: 19.0,
      width: 3.0,
      height: 7.2,
      closedAngle: Math.PI,
      swingDelta: -Math.PI / 2, // Swings inward (+Z) into M-BED 2 against spine wall per CAD arc
      style: 'interior',
    },
    {
      id: 'sf-gal-door',
      floor: 'second',
      label: 'Wide Gallery Balcony Door',
      roomA: 'Master Bedroom 2',
      roomB: 'Second Wide Gallery',
      hingeX: 15.6,
      hingeZ: 32.4,
      width: 3.0,
      height: 7.2,
      closedAngle: Math.PI,
      swingDelta: -Math.PI / 2, // Swings outward (+Z) onto Wide Gallery per blueprint arc
      style: 'glass',
    },
    {
      id: 'sf-med-door',
      floor: 'second',
      label: 'Meditation Room Glass Door',
      roomA: 'Lobby Corridor',
      roomB: 'Meditation Room',
      hingeX: 20.4,
      hingeZ: 24.2,
      width: 2.8,
      height: 7.4,
      closedAngle: Math.PI / 2,
      swingDelta: -Math.PI / 2, // Swings inward (+X) into Meditation Room
      style: 'glass',
    },
    {
      id: 'sf-sitout-door',
      floor: 'second',
      label: 'Wide Sit Out Door',
      roomA: 'Lobby Corridor',
      roomB: 'Wide Sit Out',
      hingeX: 16.4,
      hingeZ: 30.0,
      width: 3.2,
      height: 7.4,
      closedAngle: 0,
      swingDelta: -Math.PI / 2, // Swings inward (-Z) against spine wall per CAD arc
      style: 'glass',
    },
  ],
  stairs: [
    // Internal U-shaped staircase rising from Second Floor (22.5) to Terrace Floor (33.0)
    {
      id: 'sf-ustair-1',
      floor: 'second',
      x1: 16.4, z1: 9.2, x2: 19.9, z2: 14.4,
      yStart: 22.5, yEnd: 26.0, direction: 'z-', steps: 7,
    },
    {
      id: 'sf-ustair-2',
      floor: 'second',
      x1: 19.9, z1: 5.9, x2: 25.7, z2: 9.2,
      yStart: 26.0, yEnd: 29.5, direction: 'x+', steps: 7,
    },
    {
      id: 'sf-ustair-3',
      floor: 'second',
      x1: 25.7, z1: 9.2, x2: 29.2, z2: 14.4,
      yStart: 29.5, yEnd: 33.0, direction: 'z+', steps: 7,
    },
  ],
};

// ---------------------------------------------------------------------------
// FLOOR 3: TERRACE FLOOR (Elevation y = 33.0 ft)
// Blueprint: /assets/aistudio/TopFloor_ad533994.jpeg
// ---------------------------------------------------------------------------
const TERRACE_FLOOR: FloorSpec = {
  id: 'terrace',
  index: 3,
  name: 'Terrace Floor',
  shortName: 'Terrace',
  elevationFt: 33.0,
  heightFt: 9.5,
  blueprintImage: '/assets/aistudio/TopFloor_ad533994.jpeg',
  subtitle: 'Open Sky Terrace · Timber Pergola Lounge · Staircase Mumty · Store',
  rooms: [
    {
      id: 'tf-terrace-west',
      floor: 'terrace',
      name: 'Open Terrace (West Deck)',
      label: 'OPEN TERRACE',
      dimensionsLabel: "13'6\" × 37'0\"",
      areaSqFt: 500,
      bounds: { x1: 2.4, z1: 0.4, x2: 16.0, z2: 37.6 },
      center: { x: 9.2, z: 18.0 },
      floorMaterial: 'terraceTile',
      hasFalseCeiling: false,
      spawnPoint: { x: 10.6, z: 19.5 },
      spawnYaw: -0.4,
      description: 'Expansive open-to-sky terrace deck with travertine anti-skid tiles, timber pergola seating, planters, and architectural parapet LEDs.',
      blueprintPin: { u: 0.36, v: 0.40 },
    },
    {
      id: 'tf-terrace-east',
      floor: 'terrace',
      name: 'Open Terrace (East Lounge)',
      label: 'OPEN TERRACE',
      dimensionsLabel: "13'6\" × 20'0\"",
      areaSqFt: 270,
      bounds: { x1: 16.0, z1: 17.6, x2: 29.6, z2: 37.6 },
      center: { x: 22.8, z: 27.6 },
      floorMaterial: 'terraceTile',
      hasFalseCeiling: false,
      spawnPoint: { x: 21.8, z: 26.8 },
      spawnYaw: 0.6,
      description: 'Front terrace gathering deck overlooking the Deoni streetscape with warm linear perimeter glow.',
      blueprintPin: { u: 0.56, v: 0.57 },
    },
    {
      id: 'tf-store',
      floor: 'terrace',
      name: 'Terrace Store Room',
      label: 'STORE',
      dimensionsLabel: "12'6\" × 5'0\"",
      areaSqFt: 63,
      bounds: { x1: 16.0, z1: 0.4, x2: 29.6, z2: 5.6 },
      center: { x: 22.8, z: 3.0 },
      floorMaterial: 'utilityTile',
      hasFalseCeiling: false,
      spawnPoint: { x: 19.0, z: 3.4 },
      spawnYaw: -Math.PI / 2,
      description: 'Weatherproof rooftop utility and seasonal storage room tucked neatly behind the staircase tower.',
      blueprintPin: { u: 0.65, v: 0.16 },
    },
  ],
  walls: [
    // Terrace Perimeter Parapet (3.6 ft high, glass front highlight)
    {
      id: 'tf-para-west',
      floor: 'terrace',
      x1: 2.4, z1: 0.4, x2: 16.0, z2: 0.4,
      thickness: EXT_T, height: 3.6, isParapet: true, exterior: true,
    },
    {
      id: 'tf-para-south',
      floor: 'terrace',
      x1: 2.4, z1: 0.4, x2: 2.4, z2: 37.6,
      thickness: EXT_T, height: 3.6, isParapet: true, exterior: true,
    },
    {
      id: 'tf-para-east',
      floor: 'terrace',
      x1: 2.4, z1: 37.6, x2: 29.6, z2: 37.6,
      thickness: 0.35, height: 3.6, isGlassRailing: true, exterior: true,
    },
    {
      id: 'tf-para-north',
      floor: 'terrace',
      x1: 29.6, z1: 17.6, x2: 29.6, z2: 37.6,
      thickness: EXT_T, height: 3.6, isParapet: true, exterior: true,
    },
    // Store & Staircase Mumty full-height walls (9.0 ft)
    {
      id: 'tf-w-tower-west',
      floor: 'terrace',
      x1: 16.0, z1: 0.4, x2: 29.6, z2: 0.4,
      thickness: EXT_T, height: 9.0, exterior: true,
    },
    {
      id: 'tf-w-tower-north',
      floor: 'terrace',
      x1: 29.6, z1: 0.4, x2: 29.6, z2: 17.6,
      thickness: EXT_T, height: 9.0, exterior: true,
      openings: [
        { type: 'window', id: 'tf-win-stair-n', start: 7.5, width: 4.5, sillHeight: 3.0, height: 4.5 },
      ],
    },
    {
      id: 'tf-w-tower-left',
      floor: 'terrace',
      x1: 16.0, z1: 0.4, x2: 16.0, z2: 17.6,
      thickness: EXT_T, height: 9.0, exterior: true,
    },
    {
      id: 'tf-w-store-div',
      floor: 'terrace',
      x1: 16.0, z1: 5.6, x2: 29.6, z2: 5.6,
      thickness: INT_T, height: 9.0,
      openings: [
        { type: 'door', id: 'tf-store-door', start: 0.4, width: 2.6, sillHeight: 0, height: 7.0 },
      ],
    },
    {
      id: 'tf-w-tower-front',
      floor: 'terrace',
      x1: 16.0, z1: 17.6, x2: 29.6, z2: 17.6,
      thickness: EXT_T, height: 9.0, exterior: true,
      openings: [
        { type: 'door', id: 'tf-terrace-door', start: 0.6, width: 3.2, sillHeight: 0, height: 7.4 },
        { type: 'window', id: 'tf-win-tower-e', start: 5.5, width: 5.0, sillHeight: 3.0, height: 4.5 },
      ],
    },
    // Safety glass balustrade inside Terrace Mumty guarding the open stairwell void (leaves Store walkway clear)
    {
      id: 'tf-rail-stair-void',
      floor: 'terrace',
      x1: 19.4, z1: 14.5, x2: 25.6, z2: 14.5,
      thickness: 0.22, height: 3.3, isGlassRailing: true,
    },
  ],
  doors: [
    {
      id: 'tf-store-door',
      floor: 'terrace',
      label: 'Terrace Store Door',
      roomA: 'Staircase Tower',
      roomB: 'Terrace Store Room',
      hingeX: 16.4,
      hingeZ: 5.6,
      width: 2.6,
      height: 7.0,
      closedAngle: 0,
      swingDelta: -Math.PI / 2, // Swings inward (-Z) into Store against left wall per CAD arc
      style: 'interior',
    },
    {
      id: 'tf-terrace-door',
      floor: 'terrace',
      label: 'Terrace Headroom Door',
      roomA: 'Staircase Landing',
      roomB: 'Open Terrace',
      hingeX: 16.6,
      hingeZ: 17.6,
      width: 3.2,
      height: 7.4,
      closedAngle: 0,
      swingDelta: -Math.PI / 2, // Swings inward (-Z) into Staircase Tower per blueprint arc
      style: 'main',
    },
  ],
  stairs: [],
};

export const FLOORS: FloorSpec[] = [
  GROUND_FLOOR,
  FIRST_FLOOR,
  SECOND_FLOOR,
  TERRACE_FLOOR,
];

export const FLOOR_MAP: Record<FloorId, FloorSpec> = {
  ground: GROUND_FLOOR,
  first: FIRST_FLOOR,
  second: SECOND_FLOOR,
  terrace: TERRACE_FLOOR,
};

export function getAllRooms(): RoomSpec[] {
  return FLOORS.flatMap((f) => f.rooms);
}

export function getRoomById(id: string): RoomSpec | undefined {
  return getAllRooms().find((r) => r.id === id);
}
