import * as THREE from 'three';
import {
  bpToWorldX,
  bpToWorldZ,
  FLOORS,
  FT_TO_M,
} from '../architecture/blueprints';
import { DoorSpec, FloorId, FloorSpec, StairFlightSpec, WallSpec } from '../architecture/types';
import { createPlanter, populateFloorFurniture } from './furniture';
import { ArchitecturalMaterialSet } from './materials';

const F = FT_TO_M;

export interface DoorController {
  spec: DoorSpec;
  pivots: Array<{
    pivot: THREE.Group;
    closedRotY: number;
    swingDelta: number;
  }>;
  clickMeshes: THREE.Mesh[];
  targetOpen: number; // 0 = closed, 1 = open
  currentOpen: number;
}

export interface RoomLightingController {
  roomId: string;
  floor: FloorId;
  areaSqFt: number;
  isWindowShowcase: boolean;
  ledStripMat: THREE.MeshStandardMaterial;
  recessedBulbMat: THREE.MeshStandardMaterial;
  pointLight: THREE.PointLight;
}

export interface BuiltHouse {
  root: THREE.Group;
  floorGroups: Record<FloorId, THREE.Group>;
  ceilingGroups: Record<FloorId, THREE.Group>;
  lightGroups: Record<FloorId, THREE.Group>;
  exteriorGroup: THREE.Group;
  upperFacadeGroup: THREE.Group;
  exteriorNightLights: THREE.PointLight[];
  exteriorNightLedMat: THREE.MeshStandardMaterial;
  roomLights: Record<string, RoomLightingController>;
  doorControllers: DoorController[];
  doorClickables: THREE.Mesh[];
  rectLights: THREE.RectAreaLight[];
}

function makeBoxMesh(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  return m;
}

/**
 * Builds an architectural wall with clean cutouts for doors, arches, windows,
 * and ventilators — including recessed aluminum window frames & glazed glass.
 */
function buildWallWithOpenings(
  wall: WallSpec,
  mats: ArchitecturalMaterialSet,
): THREE.Group {
  const g = new THREE.Group();
  const dx = wall.x2 - wall.x1;
  const dz = wall.z2 - wall.z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.05) return g;

  // Position group at wall start (x1, z1) rotated so local +X runs along the wall
  const angle = Math.atan2(dz, dx);
  g.position.set(bpToWorldX(wall.x1), 0, bpToWorldZ(wall.z1));
  g.rotation.y = -angle;

  const t = wall.thickness * F;
  const h = wall.height * F;

  if (wall.isGlassRailing) {
    // Sleek frameless toughened glass balustrade + matte charcoal top handrail + base shoe
    const baseShoe = makeBoxMesh(len * F, 0.25 * F, 0.3 * F, mats.exteriorTrim, true, true);
    baseShoe.position.set((len * F) / 2, 0.125 * F, 0);
    g.add(baseShoe);

    const glass = makeBoxMesh(len * F - 0.04, h - 0.42 * F, 0.06 * F, mats.glassRailing, false, false);
    glass.position.set((len * F) / 2, 0.25 * F + (h - 0.42 * F) / 2, 0);
    glass.renderOrder = 2;
    g.add(glass);

    const rail = makeBoxMesh(len * F, 0.14 * F, 0.22 * F, mats.exteriorTrim, true, true);
    rail.position.set((len * F) / 2, h - 0.07 * F, 0);
    g.add(rail);
    return g;
  }

  const wallMat = wall.exterior ? mats.wallExterior : mats.wallInterior;
  const openings = [...(wall.openings ?? [])].sort((a, b) => a.start - b.start);

  const addSeg = (startFt: number, endFt: number, yMinFt: number, yMaxFt: number) => {
    const segLen = endFt - startFt;
    const segH = yMaxFt - yMinFt;
    if (segLen <= 0.04 || segH <= 0.04) return;
    const mesh = makeBoxMesh(segLen * F, segH * F, t, wallMat, true, true);
    mesh.position.set(((startFt + endFt) / 2) * F, ((yMinFt + yMaxFt) / 2) * F, 0);
    g.add(mesh);
  };

  let cursor = 0;
  for (const op of openings) {
    const opStart = Math.max(0, op.start);
    const opEnd = Math.min(len, op.start + op.width);
    // Solid full-height wall jamb before opening
    addSeg(cursor, opStart, 0, wall.height);

    // Below opening (window sill wall)
    if (op.sillHeight > 0.05) {
      addSeg(opStart, opEnd, 0, op.sillHeight);
    }
    // Above opening (structural lintel)
    const opTop = Math.min(wall.height, op.sillHeight + op.height);
    if (opTop < wall.height - 0.05) {
      addSeg(opStart, opEnd, opTop, wall.height);
    }

    // Add window / ventilator frame & glass pane
    if (op.type === 'window' || op.type === 'ventilator') {
      const opW = (opEnd - opStart) * F;
      const opH = (opTop - op.sillHeight) * F;
      const cx = ((opStart + opEnd) / 2) * F;
      const cy = ((op.sillHeight + opTop) / 2) * F;
      const frameT = 0.14 * F;

      // Perimeter dark bronze aluminum frame
      const topBar = makeBoxMesh(opW, frameT, t * 0.72, mats.exteriorTrim, false, true);
      topBar.position.set(cx, opTop * F - frameT / 2, 0);
      g.add(topBar);
      const botBar = makeBoxMesh(opW, frameT, t * 0.72, mats.exteriorTrim, false, true);
      botBar.position.set(cx, op.sillHeight * F + frameT / 2, 0);
      g.add(botBar);
      const leftBar = makeBoxMesh(frameT, opH, t * 0.72, mats.exteriorTrim, false, true);
      leftBar.position.set(opStart * F + frameT / 2, cy, 0);
      g.add(leftBar);
      const rightBar = makeBoxMesh(frameT, opH, t * 0.72, mats.exteriorTrim, false, true);
      rightBar.position.set(opEnd * F - frameT / 2, cy, 0);
      g.add(rightBar);
      // Center vertical mullion on wider windows
      if (op.width >= 3.8) {
        const mullion = makeBoxMesh(frameT * 0.7, opH - frameT, t * 0.55, mats.exteriorTrim, false, true);
        mullion.position.set(cx, cy, 0);
        g.add(mullion);
      }

      // Glazing pane
      const glass = makeBoxMesh(opW - frameT, opH - frameT, 0.04 * F, mats.glassWindow, false, false);
      glass.position.set(cx, cy, 0);
      glass.renderOrder = 2;
      g.add(glass);
    } else if (op.type === 'door' || op.type === 'arch') {
      // Warm teak door/arch casing frame
      const opW = (opEnd - opStart) * F;
      const opH = (opTop - op.sillHeight) * F;
      const cx = ((opStart + opEnd) / 2) * F;
      const cy = ((op.sillHeight + opTop) / 2) * F;
      const jamb = 0.14 * F;
      const frameMat = mats.woodTeak;
      const head = makeBoxMesh(opW + jamb, jamb, t + 0.04, frameMat, false, true);
      head.position.set(cx, opTop * F - jamb / 2, 0);
      g.add(head);
      const jL = makeBoxMesh(jamb, opH, t + 0.04, frameMat, false, true);
      jL.position.set(opStart * F + jamb / 2, cy, 0);
      g.add(jL);
      const jR = makeBoxMesh(jamb, opH, t + 0.04, frameMat, false, true);
      jR.position.set(opEnd * F - jamb / 2, cy, 0);
      g.add(jR);
    }

    cursor = Math.max(cursor, opEnd);
  }

  // Remaining solid wall after last opening
  addSeg(cursor, len, 0, wall.height);

  // Subtle dark architectural skirting/section-cap rim so cutaways & rooms read with crisp depth
  if (wall.isParapet) {
    const cap = makeBoxMesh(len * F + 0.05, 0.18 * F, t + 0.08, mats.parapetCap, true, true);
    cap.position.set((len * F) / 2, h + 0.09 * F, 0);
    g.add(cap);
  } else {
    const topCap = makeBoxMesh(len * F, 0.08 * F, t + 0.01, mats.parapetCap, false, false);
    topCap.position.set((len * F) / 2, h + 0.03 * F, 0);
    g.add(topCap);
  }

  return g;
}

/**
 * Builds an animated hinged architectural door leaf (or double door) strictly matching
 * the blueprint hinge point, closed angle, and swing direction.
 */
function buildAnimatedDoor(
  spec: DoorSpec,
  mats: ArchitecturalMaterialSet,
): { group: THREE.Group; controller: DoorController } {
  const group = new THREE.Group();
  const pivots: DoorController['pivots'] = [];
  const clickMeshes: THREE.Mesh[] = [];

  const createLeaf = (
    hingeX: number,
    hingeZ: number,
    closedAngle: number,
    swingDelta: number,
    widthFt: number,
  ) => {
    const pivot = new THREE.Group();
    pivot.position.set(bpToWorldX(hingeX), 0, bpToWorldZ(hingeZ));
    // Note: in Three.js XZ plane, +X rotated by rotY goes to (cos(rotY), -sin(rotY))
    // Blueprint angle theta maps +X to (cos(theta), sin(theta)), so Three.js rotY = -theta!
    const closedRotY = -closedAngle;
    pivot.rotation.y = closedRotY;

    const leafW = (widthFt - 0.16) * F;
    const leafH = (spec.height - 0.12) * F;
    const leafT = 0.14 * F;

    const isGlass = spec.style === 'glass';
    const mainMat = isGlass
      ? mats.exteriorTrim
      : spec.style === 'main' || spec.style === 'double'
        ? mats.woodFluted
        : mats.woodDoor;

    const leaf = makeBoxMesh(leafW, leafH, leafT, mainMat, true, true);
    leaf.position.set(leafW / 2 + 0.05 * F, leafH / 2 + 0.04 * F, 0);
    leaf.userData = { doorId: spec.id, doorLabel: spec.label };
    pivot.add(leaf);
    clickMeshes.push(leaf);

    if (isGlass) {
      // Inset frosted/clear architectural glass panel
      const pane = makeBoxMesh(leafW * 0.72, leafH * 0.78, leafT * 1.15, mats.glassWindow, false, false);
      pane.position.set(leafW / 2 + 0.05 * F, leafH / 2 + 0.1 * F, 0);
      pane.userData = { doorId: spec.id, doorLabel: spec.label };
      pivot.add(pane);
      clickMeshes.push(pane);
    } else {
      // Minimalist brass vertical inlay groove on wood doors
      const inlay = makeBoxMesh(0.03 * F, leafH * 0.85, leafT + 0.015, mats.metalBrass, false, false);
      inlay.position.set(leafW * 0.76, leafH / 2, 0);
      pivot.add(inlay);
    }

    // Brushed brass lever handles on both sides
    [-1, 1].forEach((side) => {
      const handle = makeBoxMesh(0.42 * F, 0.07 * F, 0.16 * F, mats.metalBrass, false, false);
      handle.position.set(leafW * 0.86, 3.25 * F, side * (leafT / 2 + 0.08 * F));
      pivot.add(handle);
    });

    group.add(pivot);
    // Swing direction in Three.js rotY is -swingDelta
    pivots.push({ pivot, closedRotY, swingDelta: -swingDelta });
  };

  createLeaf(spec.hingeX, spec.hingeZ, spec.closedAngle, spec.swingDelta, spec.width);
  if (spec.secondLeaf) {
    createLeaf(
      spec.secondLeaf.hingeX,
      spec.secondLeaf.hingeZ,
      spec.secondLeaf.closedAngle,
      spec.secondLeaf.swingDelta,
      spec.width,
    );
  }

  return {
    group,
    controller: {
      spec,
      pivots,
      clickMeshes,
      targetOpen: 0,
      currentOpen: 0,
    },
  };
}

/** Builds realistic 3D staircase flights with warm teak treads, crisp risers, and under-tread architectural LED glow */
function buildStairFlight(
  flight: StairFlightSpec,
  floorElevFt: number,
  mats: ArchitecturalMaterialSet,
): THREE.Group {
  const g = new THREE.Group();
  const w = Math.abs(flight.x2 - flight.x1);
  const d = Math.abs(flight.z2 - flight.z1);
  const riseTotal = flight.yEnd - flight.yStart;
  const stepRise = riseTotal / flight.steps;

  for (let i = 0; i < flight.steps; i++) {
    const yTopFt = flight.yStart - floorElevFt + (i + 1) * stepRise;
    const stepH = Math.max(0.42, stepRise + 0.3);

    let sx = (flight.x1 + flight.x2) / 2;
    let sz = (flight.z1 + flight.z2) / 2;
    let sw = w;
    let sd = d;

    if (flight.direction === 'x+') {
      sw = w / flight.steps;
      sx = flight.x1 + (i + 0.5) * sw;
    } else if (flight.direction === 'x-') {
      sw = w / flight.steps;
      sx = flight.x2 - (i + 0.5) * sw;
    } else if (flight.direction === 'z+') {
      sd = d / flight.steps;
      sz = flight.z1 + (i + 0.5) * sd;
    } else {
      sd = d / flight.steps;
      sz = flight.z2 - (i + 0.5) * sd;
    }

    // Concrete riser body
    const riser = makeBoxMesh(sw * F, stepH * F, sd * F, mats.wallInterior, true, true);
    riser.position.set(bpToWorldX(sx), (yTopFt - stepH / 2) * F, bpToWorldZ(sz));
    g.add(riser);

    // Warm teak tread plank overhanging slightly
    const tread = makeBoxMesh((sw + 0.08) * F, 0.1 * F, (sd + 0.08) * F, mats.woodTeak, true, true);
    tread.position.set(bpToWorldX(sx), yTopFt * F + 0.04 * F, bpToWorldZ(sz));
    g.add(tread);

    // Subtle warm under-nosing LED step strip on every alternate tread for luxury night ascent
    if (i % 2 === 0) {
      const ledW = flight.direction === 'x+' || flight.direction === 'x-' ? 0.05 * F : (sw - 0.3) * F;
      const ledD = flight.direction === 'x+' || flight.direction === 'x-' ? (sd - 0.3) * F : 0.05 * F;
      const led = makeBoxMesh(ledW, 0.045 * F, ledD, mats.ledWarm, false, false);
      let lx = sx;
      let lz = sz;
      if (flight.direction === 'x+') lx -= sw * 0.51;
      else if (flight.direction === 'x-') lx += sw * 0.51;
      else if (flight.direction === 'z+') lz -= sd * 0.51;
      else lz += sd * 0.51;
      led.position.set(bpToWorldX(lx), yTopFt * F - 0.02 * F, bpToWorldZ(lz));
      g.add(led);
    }
  }

  return g;
}

/** Builds flat mid-landings and sleek architectural handrails for each floor's staircase */
function buildStairLandingsAndRails(
  floor: FloorSpec,
  mats: ArchitecturalMaterialSet,
): THREE.Group {
  const g = new THREE.Group();
  const addLanding = (x1: number, z1: number, x2: number, z2: number, yWorldFt: number) => {
    const yLocal = (yWorldFt - floor.elevationFt) * F;
    const w = (x2 - x1) * F;
    const d = (z2 - z1) * F;
    const cx = bpToWorldX((x1 + x2) / 2);
    const cz = bpToWorldZ((z1 + z2) / 2);
    const slab = makeBoxMesh(w, 0.42 * F, d, mats.wallInterior, true, true);
    slab.position.set(cx, yLocal - 0.21 * F, cz);
    g.add(slab);
    const top = makeBoxMesh(w, 0.09 * F, d, mats.woodTeak, true, true);
    top.position.set(cx, yLocal + 0.04 * F, cz);
    g.add(top);
  };

  if (floor.id === 'ground') {
    // West U-turn mid-landing connecting lower exterior flight (y=6.1) to upper flight
    addLanding(2.6, 30.1, 5.65, 37.3, 6.1);
    // Sleek dark-metal center dividing rail between lower & upper exterior flights
    const midRail = makeBoxMesh(9.8 * F, 0.16 * F, 0.16 * F, mats.exteriorTrim, false, false);
    midRail.position.set(bpToWorldX(10.6), (6.1 - floor.elevationFt + 3.0) * F, bpToWorldZ(33.8));
    g.add(midRail);
    [6.2, 10.6, 15.0].forEach((px) => {
      const post = makeBoxMesh(0.12 * F, 3.0 * F, 0.12 * F, mats.metalBrass, false, false);
      post.position.set(bpToWorldX(px), (6.1 - floor.elevationFt + 1.5) * F, bpToWorldZ(33.8));
      g.add(post);
    });
  } else if (floor.id === 'first' || floor.id === 'second') {
    const baseY = floor.elevationFt;
    // Two square corner landings of the internal U-staircase
    addLanding(16.4, 5.9, 19.95, 9.25, baseY + 3.5);
    addLanding(25.65, 5.9, 29.2, 9.25, baseY + 7.0);

    // Architectural brass/glass inner stairwell guardrail posts around the open atrium well
    const wellPosts: Array<[number, number, number]> = [
      [19.9, 14.0, 0.3],
      [19.9, 9.3, 3.5],
      [25.7, 9.3, 7.0],
      [25.7, 14.0, 10.3],
    ];
    wellPosts.forEach(([px, pz, py]) => {
      const post = makeBoxMesh(0.12 * F, 3.1 * F, 0.12 * F, mats.metalBrass, false, false);
      post.position.set(bpToWorldX(px), (py + 1.55) * F, bpToWorldZ(pz));
      g.add(post);
    });
    // Center inner bridge rail overlooking open stairwell
    const wellGlass = makeBoxMesh(5.8 * F, 2.8 * F, 0.06 * F, mats.glassRailing, false, false);
    wellGlass.position.set(bpToWorldX(22.8), 6.6 * F, bpToWorldZ(9.25));
    g.add(wellGlass);
  }
  return g;
}

const WINDOW_SHOWCASE_ROOMS = new Set([
  'gf-hall',
  'gf-parking',
  'ff-hall',
  'ff-kit-din',
  'sf-mbed2',
  'sf-sitout',
  'tf-terrace-west',
]);

/** Builds a floor's room-specific floor tiles, false ceiling trays, recessed downlights, and per-room LED strip controllers */
function buildFloorSlabsAndCeilings(
  floor: FloorSpec,
  mats: ArchitecturalMaterialSet,
  isSoftwareGl: boolean,
  roomLights: Record<string, RoomLightingController>,
  rectLights: THREE.RectAreaLight[],
): { slabGroup: THREE.Group; ceilingGroup: THREE.Group; lightGroup: THREE.Group } {
  const slabGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  const lightGroup = new THREE.Group();

  // Base structural RCC slabs WITH EXACT STAIRWELL CUTOUTS so you can walk continuously up every staircase!
  const slabThick = 0.5 * F;
  const addCutoutSlab = (x1: number, z1: number, x2: number, z2: number) => {
    const s = makeBoxMesh((x2 - x1) * F, slabThick, (z2 - z1) * F, mats.wallExterior, true, true);
    s.position.set(bpToWorldX((x1 + x2) / 2), -slabThick / 2, bpToWorldZ((z1 + z2) / 2));
    slabGroup.add(s);
  };

  if (floor.id === 'ground') {
    // Build interior plinth slab (left wing + Hall + Otta)
    const leftPlinth = makeBoxMesh(14.0 * F, 1.5 * F, 30.0 * F, mats.wallExterior, true, true);
    leftPlinth.position.set(bpToWorldX(9.0), -0.75 * F, bpToWorldZ(15.0));
    slabGroup.add(leftPlinth);

    const hallOttaPlinth = makeBoxMesh(14.0 * F, 1.5 * F, 20.0 * F, mats.wallExterior, true, true);
    hallOttaPlinth.position.set(bpToWorldX(23.0), -0.75 * F, bpToWorldZ(10.0));
    slabGroup.add(hallOttaPlinth);

    // 4 wide entrance steps from Parking (bx=29.6, y=-1.3ft) up to Otta (bx=24.5, y=0)
    for (let s = 0; s < 4; s++) {
      const stepW = (5.1 / 4) * F;
      const stepH = ((4 - s) / 4) * 1.3 * F;
      const step = makeBoxMesh(stepW, stepH, 4.8 * F, mats.floorTerrace, true, true);
      step.position.set(
        bpToWorldX(24.5 + (s + 0.5) * (5.1 / 4)),
        -1.3 * F + stepH / 2,
        bpToWorldZ(17.6),
      );
      slabGroup.add(step);
    }

    // Parking anti-skid tiled deck at y = -1.3 ft (0.2 ft above road datum)
    const parkDeck = makeBoxMesh(14.2 * F, 0.3 * F, 18.2 * F, mats.floorParking, false, true);
    parkDeck.position.set(bpToWorldX(23.0), -1.45 * F, bpToWorldZ(29.0));
    slabGroup.add(parkDeck);

    // Exterior stair base concrete apron under Flight 1 (x=2.4..16.0, z=29.8..37.6)
    const stairBase = makeBoxMesh(13.8 * F, 0.3 * F, 8.0 * F, mats.floorParking, false, true);
    stairBase.position.set(bpToWorldX(9.2), -1.45 * F, bpToWorldZ(33.8));
    slabGroup.add(stairBase);
  } else if (floor.id === 'first') {
    // First Floor slab with clean cutout over Ground -> First exterior dog-leg staircase (x=2.0..15.8, z=29.8..38.0)
    addCutoutSlab(2.0, 0.0, 30.0, 29.8);
    addCutoutSlab(15.8, 29.8, 30.0, 38.0);
  } else if (floor.id === 'second') {
    // Second Floor slab with exact open atrium cutout over internal U-staircase (x=16.2..29.4, z=5.8..14.4)
    addCutoutSlab(2.0, 0.0, 16.2, 38.0);
    addCutoutSlab(16.2, 0.0, 30.0, 5.8);
    addCutoutSlab(16.2, 14.4, 30.0, 38.0);
    addCutoutSlab(29.4, 5.8, 30.0, 14.4);
  } else {
    // Terrace Floor slab with cutout over upper U-stairwell flights (x=19.4..29.4, z=5.8..14.4)
    // Keeping a solid walkway strip over the lower flight (x=16.2..19.4, 7ft+ headroom) to reach Terrace Store!
    addCutoutSlab(2.0, 0.0, 16.2, 38.0);
    addCutoutSlab(16.2, 0.0, 30.0, 5.8);
    addCutoutSlab(16.2, 5.8, 19.4, 14.4);
    addCutoutSlab(16.2, 14.4, 30.0, 38.0);
    addCutoutSlab(29.4, 5.8, 30.0, 14.4);
  }

  const floorMatLookup = {
    marble: mats.floorMarble,
    wood: mats.floorWood,
    bathTile: mats.floorBath,
    utilityTile: mats.floorUtility,
    parkingTile: mats.floorParking,
    terraceTile: mats.floorTerrace,
  };

  // Shared geometries for sleek architectural recessed downlights
  const trimGeo = new THREE.CylinderGeometry(0.24 * F, 0.24 * F, 0.05 * F, 14);
  const bulbGeo = new THREE.CylinderGeometry(0.18 * F, 0.18 * F, 0.06 * F, 14);

  for (const room of floor.rooms) {
    const rw = (room.bounds.x2 - room.bounds.x1) * F;
    const rd = (room.bounds.z2 - room.bounds.z1) * F;
    const cx = bpToWorldX((room.bounds.x1 + room.bounds.x2) / 2);
    const cz = bpToWorldZ((room.bounds.z1 + room.bounds.z2) / 2);

    if (room.id !== 'gf-parking') {
      const tile = makeBoxMesh(rw - 0.04, 0.04, rd - 0.04, floorMatLookup[room.floorMaterial], false, true);
      tile.position.set(cx, 0.005, cz);
      slabGroup.add(tile);
    }

    // Dedicated per-room emissive materials so each room's LED strip & recessed downlights dim independently!
    const ledStripMat = new THREE.MeshStandardMaterial({
      color: '#FFF4DC',
      emissive: new THREE.Color('#FFBE6B'),
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });
    const recessedBulbMat = new THREE.MeshStandardMaterial({
      color: '#FFF9EE',
      emissive: new THREE.Color('#FFE8C4'),
      emissiveIntensity: 2.4,
      roughness: 0.15,
    });

    // Accent wall warm plaster panel + sleek architectural cove wall-wash LED strip (visible even in cutaway!)
    if (room.accentWall) {
      let aw = rw - 0.3;
      let ad = 0.04;
      let ax = cx;
      let az = cz;
      let ledW = rw - 1.2 * F;
      let ledD = 0.08 * F;
      if (room.accentWall === 'west') {
        az = bpToWorldZ(room.bounds.z1) + 0.24;
      } else if (room.accentWall === 'south') {
        aw = 0.04;
        ad = rd - 0.3;
        ax = bpToWorldX(room.bounds.x1) + 0.24;
        ledW = 0.08 * F;
        ledD = rd - 1.2 * F;
      } else if (room.accentWall === 'east') {
        az = bpToWorldZ(room.bounds.z2) - 0.24;
      }
      const accent = makeBoxMesh(aw, 9.6 * F, ad, mats.wallAccent, false, true);
      accent.position.set(ax, 4.8 * F, az);
      slabGroup.add(accent);

      // Sleek horizontal wall-wash LED bar near top of accent wall
      const wallLed = makeBoxMesh(Math.max(0.1, ledW), 0.07 * F, Math.max(0.1, ledD), ledStripMat, false, false);
      wallLed.position.set(ax, 8.9 * F, az);
      slabGroup.add(wallLed);
    }

    // False ceiling tray + glowing per-room LED cove strips + recessed ceiling downlights
    if (room.hasFalseCeiling) {
      const ceilY = 9.92 * F;
      const mainCeil = makeBoxMesh(rw, 0.16 * F, rd, mats.ceiling, false, true);
      mainCeil.position.set(cx, ceilY, cz);
      ceilingGroup.add(mainCeil);

      const isLarge = rw > 2.2 && rd > 2.2;
      const trayY = 9.48 * F;

      if (isLarge) {
        const trayW = rw - 1.5 * F;
        const trayD = rd - 1.5 * F;
        const tray = makeBoxMesh(trayW, 0.22 * F, trayD, mats.ceiling, false, false);
        tray.position.set(cx, trayY, cz);
        if (room.id.includes('gallery') || room.id.includes('sitout') || room.id === 'gf-otta') {
          tray.material = mats.woodFluted;
        }
        ceilingGroup.add(tray);

        // 4 glowing per-room perimeter cove LED strip rails tucked along the tray perimeter
        const stripH = 0.07 * F;
        const stripT = 0.08 * F;
        const s1 = makeBoxMesh(trayW + 0.05, stripH, stripT, ledStripMat, false, false);
        s1.position.set(cx, trayY + 0.08 * F, cz - trayD / 2 - 0.02);
        ceilingGroup.add(s1);
        const s2 = makeBoxMesh(trayW + 0.05, stripH, stripT, ledStripMat, false, false);
        s2.position.set(cx, trayY + 0.08 * F, cz + trayD / 2 + 0.02);
        ceilingGroup.add(s2);
        const s3 = makeBoxMesh(stripT, stripH, trayD + 0.05, ledStripMat, false, false);
        s3.position.set(cx - trayW / 2 - 0.02, trayY + 0.08 * F, cz);
        ceilingGroup.add(s3);
        const s4 = makeBoxMesh(stripT, stripH, trayD + 0.05, ledStripMat, false, false);
        s4.position.set(cx + trayW / 2 + 0.02, trayY + 0.08 * F, cz);
        ceilingGroup.add(s4);
      } else {
        // Compact room (baths / dressing): linear cove LED rail along longest dimension
        const strip = makeBoxMesh(
          Math.max(0.12, rw - 1.2 * F),
          0.07 * F,
          Math.max(0.12, rd - 1.2 * F) * 0.14,
          ledStripMat,
          false,
          false,
        );
        strip.position.set(cx, 9.75 * F, cz);
        ceilingGroup.add(strip);
      }

      // Recessed architectural ceiling downlight grid (flush matte trim + glowing warm-white lens)
      const cols = rw >= 3.2 ? 2 : 1;
      const rows = rd >= 3.2 ? 2 : 1;
      const downY = isLarge ? trayY - 0.12 * F : 9.8 * F;
      for (let gx = 0; gx < cols; gx++) {
        for (let gz = 0; gz < rows; gz++) {
          const ox = cols === 1 ? 0 : (gx === 0 ? -rw * 0.24 : rw * 0.24);
          const oz = rows === 1 ? 0 : (gz === 0 ? -rd * 0.24 : rd * 0.24);
          const trim = new THREE.Mesh(trimGeo, mats.exteriorTrim);
          trim.position.set(cx + ox, downY, cz + oz);
          ceilingGroup.add(trim);

          const bulb = new THREE.Mesh(bulbGeo, recessedBulbMat);
          bulb.position.set(cx + ox, downY - 0.015 * F, cz + oz);
          ceilingGroup.add(bulb);
        }
      }
    } else if (room.id === 'gf-parking') {
      // Stilt Parking architectural soffit recessed spots & perimeter LED rail (under First Floor slab)
      const soffitY = 10.1 * F;
      const railL = makeBoxMesh(0.08 * F, 0.07 * F, rd - 1.8 * F, ledStripMat, false, false);
      railL.position.set(cx - rw * 0.44, soffitY, cz);
      ceilingGroup.add(railL);
      const railR = makeBoxMesh(0.08 * F, 0.07 * F, rd - 1.8 * F, ledStripMat, false, false);
      railR.position.set(cx + rw * 0.44, soffitY, cz);
      ceilingGroup.add(railR);

      [-0.28, 0.28].forEach((fx) => {
        [-0.3, 0.0, 0.3].forEach((fz) => {
          const trim = new THREE.Mesh(trimGeo, mats.exteriorTrim);
          trim.position.set(cx + rw * fx, soffitY, cz + rd * fz);
          ceilingGroup.add(trim);
          const bulb = new THREE.Mesh(bulbGeo, recessedBulbMat);
          bulb.position.set(cx + rw * fx, soffitY - 0.015 * F, cz + rd * fz);
          ceilingGroup.add(bulb);
        });
      });
    } else if (room.floor === 'terrace' && room.id !== 'tf-store') {
      // Open Terrace architectural parapet linear LED strip along inner parapet wall & pergola downlights
      const paraLed = makeBoxMesh(rw - 1.6 * F, 0.07 * F, 0.08 * F, ledStripMat, false, false);
      paraLed.position.set(cx, 3.25 * F, bpToWorldZ(room.bounds.z2) - 0.35);
      slabGroup.add(paraLed);
      const spot = new THREE.Mesh(bulbGeo, recessedBulbMat);
      spot.position.set(cx, 3.35 * F, bpToWorldZ(room.bounds.z1) + 0.45);
      slabGroup.add(spot);
    }

    // Dedicated per-room PointLight inside lightGroup (remains active even when ceilingGroup is cut away in Plan 3D!)
    const lightDist = Math.max(5.5, Math.min(12.5, Math.hypot(rw, rd) * 1.38));
    const pt = new THREE.PointLight('#FFD39A', 3.0, lightDist, 1.9);
    const ptY = room.floor === 'terrace' ? 7.6 * F : 7.3 * F;
    pt.position.set(cx, ptY, cz);
    lightGroup.add(pt);

    roomLights[room.id] = {
      roomId: room.id,
      floor: floor.id,
      areaSqFt: room.areaSqFt,
      isWindowShowcase: WINDOW_SHOWCASE_ROOMS.has(room.id),
      ledStripMat,
      recessedBulbMat,
      pointLight: pt,
    };
  }

  // Add realistic architectural RectAreaLight LED ceiling bounce in key halls on GPU
  if (!isSoftwareGl && (floor.id === 'first' || floor.id === 'second')) {
    const rectX = floor.id === 'first' ? 22.8 : 9.2;
    const rectZ = floor.id === 'first' ? 22.0 : 25.5;
    const rect = new THREE.RectAreaLight('#FFD8A6', 2.4, 3.2, 2.8);
    rect.position.set(bpToWorldX(rectX), 9.1 * F, bpToWorldZ(rectZ));
    rect.lookAt(bpToWorldX(rectX), 0, bpToWorldZ(rectZ));
    lightGroup.add(rect);
    rectLights.push(rect);
  }

  // Terrace Mumty Roof Slab + modern architectural canopy overhang
  if (floor.id === 'terrace') {
    const mumtyRoof = makeBoxMesh(14.4 * F, 0.55 * F, 18.0 * F, mats.exteriorTrim, true, true);
    mumtyRoof.position.set(bpToWorldX(22.8), 9.25 * F, bpToWorldZ(9.0));
    ceilingGroup.add(mumtyRoof);
  }

  return { slabGroup, ceilingGroup, lightGroup };
}

/**
 * Builds ground-level site context (terrain, road, compound wall, gate, trees) AND
 * a separate upperFacadeGroup (cantilevered slab bands, vertical teak fins, night wall-washers)
 * so Ground Floor Plan 3D is 100% unobstructed from above while full-building Night Mode shines!
 */
function buildExteriorContext(
  mats: ArchitecturalMaterialSet,
): {
  exteriorGroup: THREE.Group;
  upperFacadeGroup: THREE.Group;
  exteriorNightLights: THREE.PointLight[];
  exteriorNightLedMat: THREE.MeshStandardMaterial;
} {
  const ext = new THREE.Group();
  ext.name = 'exterior-context';

  const upperFacade = new THREE.Group();
  upperFacade.name = 'upper-facade-context';

  const exteriorNightLights: THREE.PointLight[] = [];
  const exteriorNightLedMat = new THREE.MeshStandardMaterial({
    color: '#FFF2D6',
    emissive: new THREE.Color('#FFB95C'),
    emissiveIntensity: 0.4,
    roughness: 0.2,
  });

  // Ground terrain extending far to horizon fog
  const terrain = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), mats.groundEarth);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = -0.04;
  terrain.receiveShadow = true;
  ext.add(terrain);

  // Plot setback concrete apron (32' × 38')
  const plotApron = makeBoxMesh(32.4 * F, 0.22 * F, 38.4 * F, mats.floorUtility, false, true);
  plotApron.position.set(bpToWorldX(16.0), 0.05 * F, bpToWorldZ(19.0));
  ext.add(plotApron);

  // East Road (Nilanga Road at bottom of blueprint, bz = 40..58)
  const road = makeBoxMesh(180 * F, 0.08 * F, 20 * F, mats.roadAsphalt, false, true);
  road.position.set(0, 0.0, bpToWorldZ(49.5));
  ext.add(road);

  // Road curb & crisp dashed white center line
  const curb = makeBoxMesh(180 * F, 0.35 * F, 0.8 * F, mats.parapetCap, false, true);
  curb.position.set(0, 0.16 * F, bpToWorldZ(39.4));
  ext.add(curb);
  for (let dx = -70; dx <= 70; dx += 12) {
    const dash = makeBoxMesh(5.5 * F, 0.03 * F, 0.35 * F, mats.linenWhite, false, false);
    dash.position.set(dx * F, 0.055 * F, bpToWorldZ(49.5));
    ext.add(dash);
  }

  // Compound perimeter walls (West, South, North setbacks + East modern gate pillars)
  const compH = 5.2 * F;
  const cW = makeBoxMesh(32.2 * F, compH, 0.55 * F, mats.wallExterior, true, true);
  cW.position.set(bpToWorldX(16.0), compH / 2, bpToWorldZ(-0.4));
  ext.add(cW);
  const cS = makeBoxMesh(0.55 * F, compH, 38.6 * F, mats.wallExterior, true, true);
  cS.position.set(bpToWorldX(-0.2), compH / 2, bpToWorldZ(19.0));
  ext.add(cS);
  const cN = makeBoxMesh(0.55 * F, compH, 38.6 * F, mats.wallExterior, true, true);
  cN.position.set(bpToWorldX(32.2), compH / 2, bpToWorldZ(19.0));
  ext.add(cN);

  // Front East gate pillars with luxury Night Mode vertical architectural LED sconces & crown caps
  [0.2, 15.8, 31.8].forEach((px) => {
    const pillar = makeBoxMesh(1.4 * F, 6.5 * F, 1.4 * F, mats.exteriorTrim, true, true);
    pillar.position.set(bpToWorldX(px), 3.25 * F, bpToWorldZ(38.4));
    ext.add(pillar);

    const sconce = makeBoxMesh(0.16 * F, 4.2 * F, 0.12 * F, exteriorNightLedMat, false, false);
    sconce.position.set(bpToWorldX(px), 3.6 * F, bpToWorldZ(39.14));
    ext.add(sconce);

    const capLamp = makeBoxMesh(1.1 * F, 0.14 * F, 1.1 * F, exteriorNightLedMat, false, false);
    capLamp.position.set(bpToWorldX(px), 6.58 * F, bpToWorldZ(38.4));
    ext.add(capLamp);
  });

  // Modern architectural garden bollard lamps along East arrival curb
  [5.0, 11.2, 30.8].forEach((bx) => {
    const post = makeBoxMesh(0.32 * F, 2.2 * F, 0.32 * F, mats.exteriorTrim, true, true);
    post.position.set(bpToWorldX(bx), 1.1 * F, bpToWorldZ(39.1));
    ext.add(post);
    const head = makeBoxMesh(0.34 * F, 0.36 * F, 0.34 * F, exteriorNightLedMat, false, false);
    head.position.set(bpToWorldX(bx), 1.95 * F, bpToWorldZ(39.1));
    ext.add(head);
  });

  // Left half of front compound wall with warm night coping wash strip
  const frontWallL = makeBoxMesh(14.5 * F, 4.8 * F, 0.5 * F, mats.wallExterior, true, true);
  frontWallL.position.set(bpToWorldX(8.0), 2.4 * F, bpToWorldZ(38.4));
  ext.add(frontWallL);
  const wallStrip = makeBoxMesh(13.8 * F, 0.08 * F, 0.12 * F, exteriorNightLedMat, false, false);
  wallStrip.position.set(bpToWorldX(8.0), 4.65 * F, bpToWorldZ(38.7));
  ext.add(wallStrip);

  // Open modern architectural sliding gate leaf parked neatly open on North edge for clear parking entry
  const gateLeaf = makeBoxMesh(4.5 * F, 5.2 * F, 0.2 * F, mats.woodFluted, true, true);
  gateLeaf.position.set(bpToWorldX(18.2), 2.6 * F, bpToWorldZ(38.4));
  ext.add(gateLeaf);

  // --- UPPER FACADE GROUP (hidden during Ground Floor Plan 3D / isolated floor views!) ---
  // Vertical architectural teak louver fins along East front facade (stair tower bay)
  for (let fx = 3.2; fx <= 15.2; fx += 2.0) {
    const fin = makeBoxMesh(0.24 * F, 21.5 * F, 0.65 * F, mats.woodTeak, true, true);
    fin.position.set(bpToWorldX(fx), 22.0 * F, bpToWorldZ(38.05));
    upperFacade.add(fin);
  }

  // Contemporary dark cantilevered architectural perimeter fascia trim bands (HOLLOW interior so stairwells stay 100% open!)
  [12.0, 22.5, 33.0].forEach((elevFt) => {
    const bandY = (elevFt - 0.26) * F;
    const bandH = 0.54 * F;
    const trimT = 0.52 * F;
    // West & East exterior fascia edges (z = 0.1 and z = 37.9)
    const westEdge = makeBoxMesh(28.5 * F, bandH, trimT, mats.exteriorTrim, true, true);
    westEdge.position.set(bpToWorldX(16.0), bandY, bpToWorldZ(0.1));
    upperFacade.add(westEdge);

    const eastEdge = makeBoxMesh(28.5 * F, bandH, trimT, mats.exteriorTrim, true, true);
    eastEdge.position.set(bpToWorldX(16.0), bandY, bpToWorldZ(37.9));
    upperFacade.add(eastEdge);

    // South & North exterior fascia edges (x = 2.0 and x = 30.0)
    const southEdge = makeBoxMesh(trimT, bandH, 38.2 * F, mats.exteriorTrim, true, true);
    southEdge.position.set(bpToWorldX(2.0), bandY, bpToWorldZ(19.0));
    upperFacade.add(southEdge);

    const northEdge = makeBoxMesh(trimT, bandH, 38.2 * F, mats.exteriorTrim, true, true);
    northEdge.position.set(bpToWorldX(30.0), bandY, bpToWorldZ(19.0));
    upperFacade.add(northEdge);

    // Crisp warm architectural linear LED strip tucked under the East & North cantilevered soffit edges!
    const eastEdgeLed = makeBoxMesh(28.0 * F, 0.1 * F, 0.14 * F, exteriorNightLedMat, false, false);
    eastEdgeLed.position.set(bpToWorldX(16.0), (elevFt - 0.58) * F, bpToWorldZ(38.14));
    upperFacade.add(eastEdgeLed);

    const northEdgeLed = makeBoxMesh(0.14 * F, 0.1 * F, 37.6 * F, exteriorNightLedMat, false, false);
    northEdgeLed.position.set(bpToWorldX(30.28), (elevFt - 0.58) * F, bpToWorldZ(19.0));
    upperFacade.add(northEdgeLed);
  });

  // Architectural up/down wall-washer sconces on East facade columns (First & Second Floor galleries)
  const sconceCoords: Array<[number, number, number]> = [
    [2.6, 16.5, 38.0],
    [15.8, 16.5, 38.0],
    [29.5, 16.5, 37.9],
    [2.6, 27.0, 38.0],
    [15.8, 27.0, 38.0],
    [29.5, 27.0, 37.9],
  ];
  sconceCoords.forEach(([sx, sy, sz]) => {
    const housing = makeBoxMesh(0.32 * F, 0.9 * F, 0.34 * F, mats.exteriorTrim, false, false);
    housing.position.set(bpToWorldX(sx), sy * F, bpToWorldZ(sz));
    upperFacade.add(housing);
    const lensUp = makeBoxMesh(0.26 * F, 0.14 * F, 0.26 * F, exteriorNightLedMat, false, false);
    lensUp.position.set(bpToWorldX(sx), (sy + 0.52) * F, bpToWorldZ(sz));
    upperFacade.add(lensUp);
    const lensDown = makeBoxMesh(0.26 * F, 0.14 * F, 0.26 * F, exteriorNightLedMat, false, false);
    lensDown.position.set(bpToWorldX(sx), (sy - 0.52) * F, bpToWorldZ(sz));
    upperFacade.add(lensDown);
  });

  // Curated warm Night Mode architectural facade wash PointLights (dramatic luxury bungalow glow!)
  const facadeWashSpecs: Array<{ x: number; y: number; z: number; dist: number; inUpper: boolean }> = [
    { x: 16.0, y: 6.5, z: 40.5, dist: 16, inUpper: false }, // Entrance gate & compound warm golden welcome
    { x: 9.2, y: 20.5, z: 40.2, dist: 15, inUpper: true }, // Fluted teak louver fin warm up/down wash
    { x: 23.0, y: 17.5, z: 36.2, dist: 14, inUpper: true }, // First Floor Wide Gallery soffit glow
    { x: 22.8, y: 28.5, z: 36.2, dist: 14, inUpper: true }, // Second Floor Wide Sit Out & Gallery glow
  ];
  for (const spec of facadeWashSpecs) {
    const wl = new THREE.PointLight('#FFBC6E', 0, spec.dist, 1.55);
    wl.position.set(bpToWorldX(spec.x), spec.y * F, bpToWorldZ(spec.z));
    if (spec.inUpper) {
      upperFacade.add(wl);
    } else {
      ext.add(wl);
    }
    exteriorNightLights.push(wl);
  }

  // Natural Maharashtra neighborhood trees with realistic bark & layered organic foliage
  const treePositions = [
    [-9.5, 34, 2.2],
    [-12, 14, 2.6],
    [-10, -5, 2.4],
    [41, 31, 2.3],
    [43, 12, 2.7],
    [40, -6, 2.2],
    [12, -12, 2.5],
    [25, -14, 2.1],
  ];
  treePositions.forEach(([tx, tz, scale], idx) => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24 * F * scale, 0.42 * F * scale, 5.2 * F * scale, 10),
      mats.treeBark,
    );
    trunk.position.y = 2.6 * F * scale;
    trunk.castShadow = true;
    tree.add(trunk);

    const canopyClusters: Array<[number, number, number, number, boolean]> = [
      [0, 5.9, 0, 1.85, false],
      [1.15, 5.1, 0.75, 1.35, true],
      [-1.1, 5.2, -0.65, 1.4, true],
      [0.65, 6.7, -0.55, 1.2, false],
      [-0.7, 6.4, 0.85, 1.25, false],
      [0.1, 4.9, -1.1, 1.15, true],
    ];
    canopyClusters.forEach(([cx, cy, cz, r, dark]) => {
      const crown = new THREE.Mesh(
        new THREE.IcosahedronGeometry(r * F * scale, 1),
        dark ? mats.foliageDark : mats.foliage,
      );
      crown.scale.set(1.08, 0.82, 1.04);
      crown.position.set(cx * F * scale, cy * F * scale, cz * F * scale);
      crown.castShadow = true;
      tree.add(crown);
    });
    tree.position.set(bpToWorldX(tx), 0, bpToWorldZ(tz));
    tree.rotation.y = idx * 1.1;
    ext.add(tree);
  });

  // Front entrance designer planters flanking the gate
  [1.4, 14.5, 30.6].forEach((px) => {
    const p = createPlanter(1.1, mats);
    p.position.set(bpToWorldX(px), 0.15 * F, bpToWorldZ(39.4));
    ext.add(p);
  });

  return {
    exteriorGroup: ext,
    upperFacadeGroup: upperFacade,
    exteriorNightLights,
    exteriorNightLedMat,
  };
}

/**
 * Builds the entire real-scale 4-floor architectural model of Jivane Residence.
 */
export function buildCompleteHouse(
  mats: ArchitecturalMaterialSet,
  isSoftwareGl: boolean,
): BuiltHouse {
  const root = new THREE.Group();
  root.name = 'jivane-residence-root';

  const floorGroups = {} as Record<FloorId, THREE.Group>;
  const ceilingGroups = {} as Record<FloorId, THREE.Group>;
  const lightGroups = {} as Record<FloorId, THREE.Group>;
  const roomLights: Record<string, RoomLightingController> = {};
  const doorControllers: DoorController[] = [];
  const doorClickables: THREE.Mesh[] = [];
  const rectLights: THREE.RectAreaLight[] = [];

  for (const floor of FLOORS) {
    const fg = new THREE.Group();
    fg.name = `floor-${floor.id}`;
    fg.position.y = floor.elevationFt * F;

    // 1. Slabs, room tiles, false ceiling trays, recessed downlights & per-room LED strips
    const { slabGroup, ceilingGroup, lightGroup } = buildFloorSlabsAndCeilings(
      floor,
      mats,
      isSoftwareGl,
      roomLights,
      rectLights,
    );
    fg.add(slabGroup);
    fg.add(ceilingGroup);
    fg.add(lightGroup);
    ceilingGroups[floor.id] = ceilingGroup;
    lightGroups[floor.id] = lightGroup;

    // 2. Walls with accurate cutouts & glazed windows
    for (const wall of floor.walls) {
      fg.add(buildWallWithOpenings(wall, mats));
    }

    // 3. Animated blueprint-accurate hinged doors
    for (const doorSpec of floor.doors) {
      const { group: doorGroup, controller } = buildAnimatedDoor(doorSpec, mats);
      fg.add(doorGroup);
      doorControllers.push(controller);
      doorClickables.push(...controller.clickMeshes);
    }

    // 4. 3D Staircases, mid-landings & architectural handrails
    for (const flight of floor.stairs) {
      fg.add(buildStairFlight(flight, floor.elevationFt, mats));
    }
    if (floor.stairs.length > 0) {
      fg.add(buildStairLandingsAndRails(floor, mats));
    }

    // 5. Composite procedural furniture in every room
    fg.add(populateFloorFurniture(floor.id, mats));

    floorGroups[floor.id] = fg;
    root.add(fg);
  }

  const {
    exteriorGroup,
    upperFacadeGroup,
    exteriorNightLights,
    exteriorNightLedMat,
  } = buildExteriorContext(mats);
  root.add(exteriorGroup);
  root.add(upperFacadeGroup);

  return {
    root,
    floorGroups,
    ceilingGroups,
    lightGroups,
    exteriorGroup,
    upperFacadeGroup,
    exteriorNightLights,
    exteriorNightLedMat,
    roomLights,
    doorControllers,
    doorClickables,
    rectLights,
  };
}
