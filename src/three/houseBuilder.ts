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

export interface BuiltHouse {
  root: THREE.Group;
  floorGroups: Record<FloorId, THREE.Group>;
  ceilingGroups: Record<FloorId, THREE.Group>;
  exteriorGroup: THREE.Group;
  doorControllers: DoorController[];
  doorClickables: THREE.Mesh[];
  interiorLights: THREE.PointLight[];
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

/** Builds realistic 3D staircase flights with warm teak treads, crisp risers, and glass/metal railings */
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
    const stepH = Math.max(0.35, stepRise + 0.25);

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
  }

  return g;
}

/** Builds a floor's room-specific floor tiles, false ceiling trays, and glowing warm LED strips */
function buildFloorSlabsAndCeilings(
  floor: FloorSpec,
  mats: ArchitecturalMaterialSet,
  isSoftwareGl: boolean,
  interiorLights: THREE.PointLight[],
  rectLights: THREE.RectAreaLight[],
): { slabGroup: THREE.Group; ceilingGroup: THREE.Group } {
  const slabGroup = new THREE.Group();
  const ceilingGroup = new THREE.Group();

  // Base structural RCC slab covering built footprint
  const slabW = 28.0 * F;
  const slabD = 38.0 * F;
  const slabThick = 0.5 * F;
  const baseSlab = makeBoxMesh(
    slabW,
    slabThick,
    slabD,
    mats.wallExterior,
    true,
    true,
  );
  baseSlab.position.set(bpToWorldX(16.0), -slabThick / 2, bpToWorldZ(19.0));
  // On Ground floor, skip slab under lower parking so parking sits cleanly at road plinth level
  if (floor.id === 'ground') {
    baseSlab.scale.set(1, 1, 1);
    baseSlab.visible = false;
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
  } else {
    slabGroup.add(baseSlab);
  }

  // Per-room finished floor tiles + recessed false ceiling with warm integrated LED cove strips
  const floorMatLookup = {
    marble: mats.floorMarble,
    wood: mats.floorWood,
    bathTile: mats.floorBath,
    utilityTile: mats.floorUtility,
    parkingTile: mats.floorParking,
    terraceTile: mats.floorTerrace,
  };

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

    // Accent wall warm plaster panel inside primary rooms
    if (room.accentWall) {
      let aw = rw - 0.3;
      let ad = 0.04;
      let ax = cx;
      let az = cz;
      if (room.accentWall === 'west') {
        az = bpToWorldZ(room.bounds.z1) + 0.24;
      } else if (room.accentWall === 'south') {
        aw = 0.04;
        ad = rd - 0.3;
        ax = bpToWorldX(room.bounds.x1) + 0.24;
      } else if (room.accentWall === 'east') {
        az = bpToWorldZ(room.bounds.z2) - 0.24;
      }
      const accent = makeBoxMesh(aw, 9.6 * F, ad, mats.wallAccent, false, true);
      accent.position.set(ax, 4.8 * F, az);
      slabGroup.add(accent);
    }

    // False ceiling tray + glowing warm integrated LED cove strips
    if (room.hasFalseCeiling) {
      const ceilY = 9.92 * F;
      const mainCeil = makeBoxMesh(rw, 0.16 * F, rd, mats.ceiling, false, true);
      mainCeil.position.set(cx, ceilY, cz);
      ceilingGroup.add(mainCeil);

      // Recessed floating gypsum tray with warm LED cove perimeter
      if (rw > 2.2 && rd > 2.2) {
        const trayW = rw - 1.5 * F;
        const trayD = rd - 1.5 * F;
        const trayY = 9.48 * F;
        const tray = makeBoxMesh(trayW, 0.22 * F, trayD, mats.ceiling, false, false);
        tray.position.set(cx, trayY, cz);
        ceilingGroup.add(tray);

        // 4 glowing warm architectural LED strip rails tucked along the tray perimeter
        const stripH = 0.06 * F;
        const stripT = 0.07 * F;
        const s1 = makeBoxMesh(trayW + 0.05, stripH, stripT, mats.ledWarm, false, false);
        s1.position.set(cx, trayY + 0.08 * F, cz - trayD / 2 - 0.02);
        ceilingGroup.add(s1);
        const s2 = makeBoxMesh(trayW + 0.05, stripH, stripT, mats.ledWarm, false, false);
        s2.position.set(cx, trayY + 0.08 * F, cz + trayD / 2 + 0.02);
        ceilingGroup.add(s2);
        const s3 = makeBoxMesh(stripT, stripH, trayD + 0.05, mats.ledWarm, false, false);
        s3.position.set(cx - trayW / 2 - 0.02, trayY + 0.08 * F, cz);
        ceilingGroup.add(s3);
        const s4 = makeBoxMesh(stripT, stripH, trayD + 0.05, mats.ledWarm, false, false);
        s4.position.set(cx + trayW / 2 + 0.02, trayY + 0.08 * F, cz);
        ceilingGroup.add(s4);

        // Warm teak soffit accents on galleries & sit-out
        if (room.id.includes('gallery') || room.id.includes('sitout') || room.id === 'gf-otta') {
          tray.material = mats.woodFluted;
        }
      }
    }
  }

  // Add curated warm architectural interior lighting (budget-conscious so shaders stay super fast)
  const lightAnchors: Record<FloorId, Array<{ x: number; z: number; intensity: number; dist: number }>> = {
    ground: [
      { x: 22.8, z: 7.8, intensity: 14, dist: 12 }, // Hall
      { x: 10.0, z: 23.5, intensity: 12, dist: 10 }, // Kitchen & Pooja
      { x: 9.2, z: 5.5, intensity: 11, dist: 9 }, // Bedroom
    ],
    first: [
      { x: 22.8, z: 22.2, intensity: 15, dist: 13 }, // First Hall
      { x: 10.7, z: 19.5, intensity: 14, dist: 12 }, // Kit cum Din
      { x: 9.5, z: 5.5, intensity: 11, dist: 10 }, // First Bed + A-Bath
    ],
    second: [
      { x: 9.2, z: 7.0, intensity: 13, dist: 11 }, // M-Bed 1 + Dressing
      { x: 9.2, z: 25.5, intensity: 13, dist: 11 }, // M-Bed 2
      { x: 23.0, z: 21.0, intensity: 14, dist: 12 }, // Lobby & Meditation
    ],
    terrace: [
      { x: 9.5, z: 14.0, intensity: 15, dist: 14 }, // Terrace Pergola LED glow
    ],
  };

  for (const anchor of lightAnchors[floor.id]) {
    const pt = new THREE.PointLight('#FFC980', anchor.intensity * 0.42, anchor.dist, 1.8);
    pt.position.set(bpToWorldX(anchor.x), 8.5 * F, bpToWorldZ(anchor.z));
    ceilingGroup.add(pt);
    interiorLights.push(pt);
  }

  // Add realistic architectural RectAreaLight LED ceiling bounce in key halls on GPU
  if (!isSoftwareGl && (floor.id === 'first' || floor.id === 'second')) {
    const rectX = floor.id === 'first' ? 22.8 : 9.2;
    const rectZ = floor.id === 'first' ? 22.0 : 25.5;
    const rect = new THREE.RectAreaLight('#FFD8A6', 2.4, 3.2, 2.8);
    rect.position.set(bpToWorldX(rectX), 9.1 * F, bpToWorldZ(rectZ));
    rect.lookAt(bpToWorldX(rectX), 0, bpToWorldZ(rectZ));
    ceilingGroup.add(rect);
    rectLights.push(rect);
  }

  // Terrace Mumty Roof Slab + modern architectural canopy overhang
  if (floor.id === 'terrace') {
    const mumtyRoof = makeBoxMesh(14.4 * F, 0.55 * F, 18.0 * F, mats.exteriorTrim, true, true);
    mumtyRoof.position.set(bpToWorldX(22.8), 9.25 * F, bpToWorldZ(9.0));
    ceilingGroup.add(mumtyRoof);
  }

  return { slabGroup, ceilingGroup };
}

/**
 * Builds modern Maharashtra contemporary facade elevation accents:
 * vertical fluted teak fins, architectural RCC frame portal, exterior LED wall washers,
 * compound perimeter wall, entrance sliding gate, East Nilanga Road, and landscaped greenery.
 */
function buildExteriorContext(mats: ArchitecturalMaterialSet): THREE.Group {
  const ext = new THREE.Group();
  ext.name = 'exterior-context';

  // Ground terrain extending far to horizon fog (never a floating box!)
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

  // Front East gate pillars with warm architectural LED sconce strips
  [0.2, 15.8, 31.8].forEach((px) => {
    const pillar = makeBoxMesh(1.4 * F, 6.5 * F, 1.4 * F, mats.exteriorTrim, true, true);
    pillar.position.set(bpToWorldX(px), 3.25 * F, bpToWorldZ(38.4));
    ext.add(pillar);
    const sconce = makeBoxMesh(0.14 * F, 3.8 * F, 0.1 * F, mats.ledWarm, false, false);
    sconce.position.set(bpToWorldX(px), 3.6 * F, bpToWorldZ(39.12));
    ext.add(sconce);
  });

  // Left half of front compound wall with horizontal warm wood & dark steel louvers
  const frontWallL = makeBoxMesh(14.5 * F, 4.8 * F, 0.5 * F, mats.wallExterior, true, true);
  frontWallL.position.set(bpToWorldX(8.0), 2.4 * F, bpToWorldZ(38.4));
  ext.add(frontWallL);
  // Open modern architectural sliding gate leaves neatly parked open on North edge for clear parking entry
  const gateLeaf = makeBoxMesh(4.5 * F, 5.2 * F, 0.2 * F, mats.woodFluted, true, true);
  gateLeaf.position.set(bpToWorldX(18.2), 2.6 * F, bpToWorldZ(38.4));
  ext.add(gateLeaf);

  // Vertical architectural teak louver fins along East front facade (stair tower bay)
  for (let fx = 3.2; fx <= 15.2; fx += 2.0) {
    const fin = makeBoxMesh(0.24 * F, 21.5 * F, 0.65 * F, mats.woodTeak, true, true);
    fin.position.set(bpToWorldX(fx), 22.0 * F, bpToWorldZ(38.05));
    ext.add(fin);
  }
  // Contemporary dark cantilevered architectural slab bands wrapping each elevation level
  [12.0, 22.5, 33.0].forEach((elevFt) => {
    const band = makeBoxMesh(28.5 * F, 0.52 * F, 38.2 * F, mats.exteriorTrim, true, true);
    band.position.set(bpToWorldX(16.0), (elevFt - 0.28) * F, bpToWorldZ(19.0));
    ext.add(band);
  });
  const frameLed = makeBoxMesh(27.2 * F, 0.08 * F, 0.12 * F, mats.ledWarm, false, false);
  frameLed.position.set(bpToWorldX(16.0), 32.35 * F, bpToWorldZ(38.12));
  ext.add(frameLed);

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

  return ext;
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
  const doorControllers: DoorController[] = [];
  const doorClickables: THREE.Mesh[] = [];
  const interiorLights: THREE.PointLight[] = [];
  const rectLights: THREE.RectAreaLight[] = [];

  for (const floor of FLOORS) {
    const fg = new THREE.Group();
    fg.name = `floor-${floor.id}`;
    fg.position.y = floor.elevationFt * F;

    // 1. Slabs, room tiles, false ceiling trays, LED strips & lights
    const { slabGroup, ceilingGroup } = buildFloorSlabsAndCeilings(
      floor,
      mats,
      isSoftwareGl,
      interiorLights,
      rectLights,
    );
    fg.add(slabGroup);
    fg.add(ceilingGroup);
    ceilingGroups[floor.id] = ceilingGroup;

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

    // 4. 3D Staircases
    for (const flight of floor.stairs) {
      fg.add(buildStairFlight(flight, floor.elevationFt, mats));
    }

    // 5. Composite procedural furniture in every room
    fg.add(populateFloorFurniture(floor.id, mats));

    floorGroups[floor.id] = fg;
    root.add(fg);
  }

  const exteriorGroup = buildExteriorContext(mats);
  root.add(exteriorGroup);

  return {
    root,
    floorGroups,
    ceilingGroups,
    exteriorGroup,
    doorControllers,
    doorClickables,
    interiorLights,
    rectLights,
  };
}
