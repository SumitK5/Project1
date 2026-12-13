import {
  BUILT_X_MAX,
  BUILT_X_MIN,
  BUILT_Z_MAX,
  BUILT_Z_MIN,
  FLOOR_MAP,
  PLOT_DEPTH_FT,
  PLOT_WIDTH_FT,
} from './blueprints';
import { AABB2D, DoorSpec, FloorId, RoomSpec, WallSpec } from './types';

export const PLAYER_RADIUS_FT = 0.85; // ~0.26m shoulder half-width: realistic, fits cleanly through 2.4' bath doors

/**
 * Splits a wall segment into solid 2D AABBs (in blueprint feet), carving out
 * full-height walkable openings (doors and arches) while keeping windows & walls solid.
 */
export function buildWallColliders(walls: WallSpec[]): AABB2D[] {
  const boxes: AABB2D[] = [];

  for (const wall of walls) {
    const dx = wall.x2 - wall.x1;
    const dz = wall.z2 - wall.z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;

    const isHoriz = Math.abs(dx) >= Math.abs(dz);
    const halfT = wall.thickness * 0.5;

    // Collect passable openings (doors & arches with sillHeight === 0)
    const passables = (wall.openings ?? [])
      .filter((o) => (o.type === 'door' || o.type === 'arch') && o.sillHeight <= 0.1)
      .map((o) => ({ start: Math.max(0, o.start), end: Math.min(len, o.start + o.width) }))
      .sort((a, b) => a.start - b.start);

    // Build solid spans between passable cutouts
    const spans: Array<{ start: number; end: number }> = [];
    let cursor = 0;
    for (const p of passables) {
      if (p.start > cursor + 0.05) {
        spans.push({ start: cursor, end: p.start });
      }
      cursor = Math.max(cursor, p.end);
    }
    if (cursor < len - 0.05) {
      spans.push({ start: cursor, end: len });
    }

    const ux = dx / len;
    const uz = dz / len;

    spans.forEach((span, idx) => {
      const sx1 = wall.x1 + ux * span.start;
      const sz1 = wall.z1 + uz * span.start;
      const sx2 = wall.x1 + ux * span.end;
      const sz2 = wall.z1 + uz * span.end;

      if (isHoriz) {
        boxes.push({
          id: `${wall.id}-seg-${idx}`,
          minX: Math.min(sx1, sx2),
          maxX: Math.max(sx1, sx2),
          minZ: Math.min(sz1, sz2) - halfT,
          maxZ: Math.max(sz1, sz2) + halfT,
        });
      } else {
        boxes.push({
          id: `${wall.id}-seg-${idx}`,
          minX: Math.min(sx1, sx2) - halfT,
          maxX: Math.max(sx1, sx2) + halfT,
          minZ: Math.min(sz1, sz2),
          maxZ: Math.max(sz1, sz2),
        });
      }
    });
  }

  return boxes;
}

/**
 * Generates solid AABB colliders for closed doors on a floor.
 * When doorOpenMap[door.id] >= 0.45 (door swung open), the doorway becomes passable.
 */
export function buildDoorColliders(
  doors: DoorSpec[],
  doorOpenMap: Record<string, number>,
): AABB2D[] {
  const boxes: AABB2D[] = [];
  const leafHalfThick = 0.22;

  for (const door of doors) {
    const openFrac = doorOpenMap[door.id] ?? 0;
    if (openFrac >= 0.45) continue; // Open door is passable

    const addLeafBox = (hx: number, hz: number, angle: number, width: number, suffix: string) => {
      const ex = hx + Math.cos(angle) * width;
      const ez = hz + Math.sin(angle) * width;
      boxes.push({
        id: `${door.id}${suffix}`,
        minX: Math.min(hx, ex) - leafHalfThick,
        maxX: Math.max(hx, ex) + leafHalfThick,
        minZ: Math.min(hz, ez) - leafHalfThick,
        maxZ: Math.max(hz, ez) + leafHalfThick,
        isDoor: true,
        doorId: door.id,
      });
    };

    addLeafBox(door.hingeX, door.hingeZ, door.closedAngle, door.width, '-a');
    if (door.secondLeaf) {
      addLeafBox(
        door.secondLeaf.hingeX,
        door.secondLeaf.hingeZ,
        door.secondLeaf.closedAngle,
        door.width,
        '-b',
      );
    }
  }

  return boxes;
}

/** Cached static wall colliders per floor */
const FLOOR_WALL_COLLIDERS: Record<FloorId, AABB2D[]> = {
  ground: buildWallColliders(FLOOR_MAP.ground.walls),
  first: buildWallColliders(FLOOR_MAP.first.walls),
  second: buildWallColliders(FLOOR_MAP.second.walls),
  terrace: buildWallColliders(FLOOR_MAP.terrace.walls),
};

export function getStaticFloorColliders(floorId: FloorId): AABB2D[] {
  return FLOOR_WALL_COLLIDERS[floorId];
}

/**
 * Resolves circle-vs-AABB collision with smooth wall sliding in blueprint feet.
 * Returns updated position and whether a wall or closed door blocked movement.
 */
export function resolveWalkMovement(
  curX: number,
  curZ: number,
  deltaX: number,
  deltaZ: number,
  floorId: FloorId,
  doorOpenMap: Record<string, number>,
  radiusFt = PLAYER_RADIUS_FT,
): { x: number; z: number; collidedWall: boolean; blockedDoorId: string | null } {
  const floor = FLOOR_MAP[floorId];
  const staticBoxes = FLOOR_WALL_COLLIDERS[floorId];
  const doorBoxes = buildDoorColliders(floor.doors, doorOpenMap);
  const allBoxes = [...staticBoxes, ...doorBoxes];

  let x = curX;
  let z = curZ;

  // Keep player inside plot envelope (with slight exterior arrival margin on ground floor)
  const minBoundX = floorId === 'ground' ? -4 : BUILT_X_MIN + radiusFt;
  const maxBoundX = floorId === 'ground' ? PLOT_WIDTH_FT + 4 : BUILT_X_MAX - radiusFt;
  const minBoundZ = floorId === 'ground' ? -3 : BUILT_Z_MIN + radiusFt;
  const maxBoundZ = floorId === 'ground' ? PLOT_DEPTH_FT + 10 : BUILT_Z_MAX - radiusFt;

  let collidedWall = false;
  let blockedDoorId: string | null = null;

  // Sub-step movement (<= 0.35 ft per step) so player can never tunnel through thin walls or closed doors
  const totalDist = Math.hypot(deltaX, deltaZ);
  const subSteps = Math.max(1, Math.ceil(totalDist / 0.35));
  const stepX = deltaX / subSteps;
  const stepZ = deltaZ / subSteps;

  for (let s = 0; s < subSteps; s++) {
    x = Math.max(minBoundX, Math.min(maxBoundX, x + stepX));
    z = Math.max(minBoundZ, Math.min(maxBoundZ, z + stepZ));

    for (let iter = 0; iter < 3; iter++) {
      for (const box of allBoxes) {
        const closestX = Math.max(box.minX, Math.min(x, box.maxX));
        const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
        const dx = x - closestX;
        const dz = z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < radiusFt * radiusFt) {
          if (box.isDoor && box.doorId) {
            blockedDoorId = box.doorId;
          } else {
            collidedWall = true;
          }

          if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const overlap = radiusFt - dist;
            x += (dx / dist) * overlap;
            z += (dz / dist) * overlap;
          } else {
            // Center is inside box: push out along nearest axis
            const penLeft = Math.abs(x - box.minX);
            const penRight = Math.abs(box.maxX - x);
            const penTop = Math.abs(z - box.minZ);
            const penBot = Math.abs(box.maxZ - z);
            const minPen = Math.min(penLeft, penRight, penTop, penBot);
            if (minPen === penLeft) x = box.minX - radiusFt;
            else if (minPen === penRight) x = box.maxX + radiusFt;
            else if (minPen === penTop) z = box.minZ - radiusFt;
            else z = box.maxZ + radiusFt;
          }
        }
      }
    }
  }

  return { x, z, collidedWall, blockedDoorId };
}

export interface StairLandingSpec {
  id: string;
  floor: FloorId;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  yFt: number;
}

/** Exact structural mid-landings connecting every stair flight across all levels */
export const STAIR_LANDINGS: StairLandingSpec[] = [
  // Ground -> First exterior dog-leg West mid-landing
  { id: 'gf-stair-mid', floor: 'ground', x1: 2.6, z1: 30.0, x2: 5.7, z2: 37.4, yFt: 6.1 },
  // First -> Second internal U-staircase corner landings
  { id: 'ff-ustair-land1', floor: 'first', x1: 16.2, z1: 5.8, x2: 20.0, z2: 9.3, yFt: 15.5 },
  { id: 'ff-ustair-land2', floor: 'first', x1: 25.6, z1: 5.8, x2: 29.4, z2: 9.3, yFt: 19.0 },
  // Second -> Terrace internal U-staircase corner landings
  { id: 'sf-ustair-land1', floor: 'second', x1: 16.2, z1: 5.8, x2: 20.0, z2: 9.3, yFt: 26.0 },
  { id: 'sf-ustair-land2', floor: 'second', x1: 25.6, z1: 5.8, x2: 29.4, z2: 9.3, yFt: 29.5 },
];

const FLOOR_ORDER: FloorId[] = ['ground', 'first', 'second', 'terrace'];

/** Evaluates stair surface elevation (world feet) on a given flight at (bx, bz), or null if outside footprint */
function sampleFlightElevation(
  flight: {
    x1: number;
    z1: number;
    x2: number;
    z2: number;
    yStart: number;
    yEnd: number;
    direction: 'x+' | 'x-' | 'z+' | 'z-';
  },
  bx: number,
  bz: number,
  pad = 0.35,
): number | null {
  if (bx < flight.x1 - pad || bx > flight.x2 + pad || bz < flight.z1 - pad || bz > flight.z2 + pad) {
    return null;
  }
  let t = 0;
  if (flight.direction === 'x+') {
    t = (bx - flight.x1) / Math.max(0.01, flight.x2 - flight.x1);
  } else if (flight.direction === 'x-') {
    t = (flight.x2 - bx) / Math.max(0.01, flight.x2 - flight.x1);
  } else if (flight.direction === 'z+') {
    t = (bz - flight.z1) / Math.max(0.01, flight.z2 - flight.z1);
  } else {
    t = (flight.z2 - bz) / Math.max(0.01, flight.z2 - flight.z1);
  }
  const clamped = Math.max(0, Math.min(1, t));
  return flight.yStart + clamped * (flight.yEnd - flight.yStart);
}

/**
 * Computes exact standing floor surface elevation (in feet) at blueprint (bx, bz),
 * handling Ground Floor Parking/Otta step transitions cleanly.
 */
export function getFloorElevationAt(floorId: FloorId, bx: number, bz: number): number {
  const base = FLOOR_MAP[floorId].elevationFt;
  if (floorId !== 'ground') return base;

  // Ground floor outside plot / parking / front road / exterior stair base sits at 0.2 ft
  if (bz > 20.0 && bx >= 15.8) {
    return 0.2;
  }
  if (bz >= 29.8 && bx <= 16.0) {
    return 0.2;
  }
  if (bz > 37.8 || bx < 2.0 || bx > 30.0 || bz < 0.0) {
    return 0.1;
  }
  // Smooth step transition from Parking (bx=29.6 -> 0.2 ft) up Otta steps (bx=24.5 -> 1.5 ft)
  if (bx >= 24.5 && bx <= 29.6 && bz >= 15.2 && bz <= 20.0) {
    const t = Math.max(0, Math.min(1, (29.6 - bx) / (29.6 - 24.5)));
    return 0.2 + t * 1.3;
  }
  return base;
}

/**
 * Continuous multi-floor stair-climbing solver!
 * Checks stair flights & mid-landings connected to the player's current elevation so
 * walking onto any staircase smoothly lifts you step-by-step and seamlessly promotes
 * (or demotes) activeFloor into the next level without teleporting or snagging!
 */
export function resolveContinuousStairElevation(
  floorId: FloorId,
  bx: number,
  bz: number,
  currentFootYFt: number,
): {
  floorId: FloorId;
  elevationFt: number;
  onStairs: boolean;
  stairOwnerFloor: FloorId | null;
} {
  const idx = FLOOR_ORDER.indexOf(floorId);
  // Check staircases owned by current floor (going UP) and floor below (going DOWN)
  const candidateFloors: FloorId[] = [floorId];
  if (idx > 0) candidateFloors.push(FLOOR_ORDER[idx - 1]);

  let bestSurface: { yFt: number; owner: FloorId; diff: number } | null = null;

  for (const owner of candidateFloors) {
    for (const flight of FLOOR_MAP[owner].stairs) {
      const yFt = sampleFlightElevation(flight, bx, bz, 0.4);
      if (yFt === null) continue;
      const diff = Math.abs(yFt - currentFootYFt);
      // Must be within realistic vertical step reach (<= 2.9 ft) so walking UNDER stairs never snaps upward!
      if (diff <= 2.9 && (!bestSurface || diff < bestSurface.diff)) {
        bestSurface = { yFt, owner, diff };
      }
    }
    for (const land of STAIR_LANDINGS) {
      if (land.floor !== owner) continue;
      if (bx >= land.x1 - 0.35 && bx <= land.x2 + 0.35 && bz >= land.z1 - 0.35 && bz <= land.z2 + 0.35) {
        const diff = Math.abs(land.yFt - currentFootYFt);
        if (diff <= 2.9 && (!bestSurface || diff < bestSurface.diff)) {
          bestSurface = { yFt: land.yFt, owner, diff };
        }
      }
    }
  }

  if (bestSurface) {
    const ownerIdx = FLOOR_ORDER.indexOf(bestSurface.owner);
    const upperFloor = FLOOR_ORDER[Math.min(FLOOR_ORDER.length - 1, ownerIdx + 1)];
    const lowerElev = bestSurface.owner === 'ground' ? 0.2 : FLOOR_MAP[bestSurface.owner].elevationFt;
    const upperElev = FLOOR_MAP[upperFloor].elevationFt;
    const midElev = (lowerElev + upperElev) * 0.5;

    // Promote to upper floor once past the upper half of the staircase; demote cleanly when descending
    let nextFloor: FloorId = floorId;
    if (bestSurface.yFt >= upperElev - 1.15) {
      nextFloor = upperFloor;
    } else if (bestSurface.yFt <= lowerElev + 1.15) {
      nextFloor = bestSurface.owner;
    } else if (bestSurface.yFt > midElev + 0.4) {
      nextFloor = upperFloor;
    } else if (bestSurface.yFt < midElev - 0.4) {
      nextFloor = bestSurface.owner;
    }

    return {
      floorId: nextFloor,
      elevationFt: bestSurface.yFt,
      onStairs: true,
      stairOwnerFloor: bestSurface.owner,
    };
  }

  return {
    floorId,
    elevationFt: getFloorElevationAt(floorId, bx, bz),
    onStairs: false,
    stairOwnerFloor: null,
  };
}

/**
 * Returns the center point (in blueprint feet) of a door's threshold.
 */
export function getDoorCenter(door: DoorSpec): { x: number; z: number } {
  if (door.secondLeaf) {
    return {
      x: (door.hingeX + door.secondLeaf.hingeX) * 0.5,
      z: (door.hingeZ + door.secondLeaf.hingeZ) * 0.5,
    };
  }
  return {
    x: door.hingeX + Math.cos(door.closedAngle) * (door.width * 0.5),
    z: door.hingeZ + Math.sin(door.closedAngle) * (door.width * 0.5),
  };
}

/**
 * Finds the nearest door on the given floor within maxDistFt.
 */
export function findNearestDoor(
  floorId: FloorId,
  bx: number,
  bz: number,
  maxDistFt = 5.5,
): { door: DoorSpec; distanceFt: number } | null {
  const doors = FLOOR_MAP[floorId].doors;
  let best: { door: DoorSpec; distanceFt: number } | null = null;

  for (const door of doors) {
    const c = getDoorCenter(door);
    const d = Math.hypot(bx - c.x, bz - c.z);
    if (d <= maxDistFt && (!best || d < best.distanceFt)) {
      best = { door, distanceFt: d };
    }
  }

  return best;
}

/**
 * Detects which architectural room contains blueprint coordinate (bx, bz).
 */
export function getRoomAtPosition(floorId: FloorId, bx: number, bz: number): RoomSpec | null {
  const rooms = FLOOR_MAP[floorId].rooms;
  for (const r of rooms) {
    if (bx >= r.bounds.x1 && bx <= r.bounds.x2 && bz >= r.bounds.z1 && bz <= r.bounds.z2) {
      return r;
    }
  }
  // Fallback: closest room center on that floor
  let nearest: RoomSpec | null = null;
  let minD = Infinity;
  for (const r of rooms) {
    const d = Math.hypot(bx - r.center.x, bz - r.center.z);
    if (d < minD) {
      minD = d;
      nearest = r;
    }
  }
  return nearest;
}
