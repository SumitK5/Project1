import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOORS, FLOOR_MAP } from './blueprints';
import {
  applyRoomLightingScene,
  computeRoomLightOutput,
  createDefaultRoomLighting,
  updateRoomDimmer,
} from './lighting';
import {
  buildWallColliders,
  findNearestDoor,
  getDoorCenter,
  getFloorElevationAt,
  getRoomAtPosition,
  getStaticFloorColliders,
  resolveContinuousStairElevation,
  resolveWalkMovement,
} from './physics';
import { evaluateTourAt, getTourById, getTourChapters, TOURS } from './tours';

test('all four floors exist with accurate room counts and blueprint assets', () => {
  assert.equal(FLOORS.length, 4);
  for (const floor of FLOORS) {
    assert.ok(floor.rooms.length >= 3, `${floor.id} should have at least 3 rooms`);
    assert.ok(floor.blueprintImage.startsWith('/assets/aistudio/'));
    assert.ok(floor.doors.length >= 2, `${floor.id} should have doors`);
  }
});

test('first floor A-BATH (7x5) connects strictly to BED and is separated from C-BATH (5x5)', () => {
  const ff = FLOOR_MAP.first;
  const abathDoor = ff.doors.find((d) => d.id === 'ff-abath-door');
  const cbathDoor = ff.doors.find((d) => d.id === 'ff-cbath-door');
  assert.ok(abathDoor, 'First floor must have attached bath door');
  assert.ok(cbathDoor, 'First floor must have common bath door');

  // Walk from First Floor BED (x=14.6, z=4.2) toward A-BATH (x=17.4, z=4.2)
  // Closed door blocks movement
  const blocked = resolveWalkMovement(14.8, 4.2, 2.2, 0, 'first', { 'ff-abath-door': 0 });
  assert.equal(blocked.blockedDoorId, 'ff-abath-door');
  assert.ok(blocked.x < 16.0, 'Closed A-BATH door must block player from entering A-BATH');

  // Open door allows clean passage into A-BATH
  const passed = resolveWalkMovement(14.8, 4.2, 2.4, 0, 'first', { 'ff-abath-door': 1 });
  assert.equal(passed.blockedDoorId, null);
  assert.ok(passed.x > 16.5, 'Open A-BATH door must let player walk into A-BATH');
  assert.equal(getRoomAtPosition('first', passed.x, passed.z)?.id, 'ff-abath');

  // Solid partition wall at x=23.4 separates A-BATH from C-BATH
  const bathWallHit = resolveWalkMovement(22.2, 3.0, 2.0, 0, 'first', {});
  assert.equal(bathWallHit.collidedWall, true);
  assert.ok(bathWallHit.x < 23.4, 'Partition between A-BATH and C-BATH must be solid');
});

test('second floor master bedroom bathroom plan: M-BED 1 -> Dressing -> A-BATH 1, and M-BED 2 -> A-BATH 2', () => {
  // M-BED 1 connects openly to Dressing at x=16.0, z=2.8 (arch opening)
  const intoDressing = resolveWalkMovement(14.6, 2.8, 3.2, 0, 'second', {});
  assert.equal(intoDressing.collidedWall, false);
  assert.equal(getRoomAtPosition('second', intoDressing.x, intoDressing.z)?.id, 'sf-dressing');

  // Dressing -> A-BATH 1 (8x5) requires opening sf-abath1-door at x=20.8, z=4.2
  const blockedBath1 = resolveWalkMovement(19.6, 4.2, 2.2, 0, 'second', { 'sf-abath1-door': 0 });
  assert.equal(blockedBath1.blockedDoorId, 'sf-abath1-door');
  assert.ok(blockedBath1.x < 20.8);

  const openBath1 = resolveWalkMovement(19.6, 4.2, 2.4, 0, 'second', { 'sf-abath1-door': 1 });
  assert.equal(openBath1.blockedDoorId, null);
  assert.equal(getRoomAtPosition('second', openBath1.x, openBath1.z)?.id, 'sf-abath1');

  // Solid wall at z=13.6 blocks M-BED 1 from entering A-BATH 2 (9x5)
  const solidBetweenMbed1AndBath2 = resolveWalkMovement(8.0, 12.2, 0, 2.5, 'second', {});
  assert.equal(solidBetweenMbed1AndBath2.collidedWall, true);
  assert.ok(solidBetweenMbed1AndBath2.z < 13.6);

  // M-BED 2 enters A-BATH 2 via sf-abath2-door at z=19.0, x=10.45
  const blockedBath2 = resolveWalkMovement(10.45, 20.3, 0, -2.5, 'second', { 'sf-abath2-door': 0 });
  assert.equal(blockedBath2.blockedDoorId, 'sf-abath2-door');
  assert.ok(blockedBath2.z > 19.0);

  const openBath2 = resolveWalkMovement(10.45, 20.3, 0, -2.5, 'second', { 'sf-abath2-door': 1 });
  assert.equal(openBath2.blockedDoorId, null);
  assert.equal(getRoomAtPosition('second', openBath2.x, openBath2.z)?.id, 'sf-abath2');
});

test('wall colliders carve cutouts for every doorway and double main door blocks when closed', () => {
  const gfColliders = buildWallColliders(FLOOR_MAP.ground.walls);
  assert.ok(gfColliders.length > 10);

  // Ground Floor Main Entrance double door at z=15.2, x=20.6
  const closedMain = resolveWalkMovement(20.6, 16.6, 0, -2.4, 'ground', { 'gf-main-door': 0 });
  assert.equal(closedMain.blockedDoorId, 'gf-main-door');
  assert.ok(closedMain.z > 15.2);

  const openMain = resolveWalkMovement(20.6, 16.6, 0, -2.8, 'ground', { 'gf-main-door': 1 });
  assert.equal(openMain.blockedDoorId, null);
  assert.ok(openMain.z < 15.0);
  assert.equal(getRoomAtPosition('ground', openMain.x, openMain.z)?.id, 'gf-hall');
});

test('ground floor plinth and parking elevation transition smoothly across Otta steps', () => {
  const parkingY = getFloorElevationAt('ground', 23.0, 28.0);
  const ottaY = getFloorElevationAt('ground', 20.0, 17.5);
  const midStepY = getFloorElevationAt('ground', 27.0, 17.5);

  assert.equal(parkingY, 0.2);
  assert.equal(ottaY, 1.5);
  assert.ok(midStepY > parkingY && midStepY < ottaY);
});

test('nearest door helper locates doors accurately by threshold center', () => {
  const mainDoor = FLOOR_MAP.first.doors.find((d) => d.id === 'ff-main-door')!;
  const center = getDoorCenter(mainDoor);
  const found = findNearestDoor('first', center.x, center.z + 2.0, 4.0);
  assert.equal(found?.door.id, 'ff-main-door');
});

test('all Homeowner Walkthrough tours evaluate smoothly without NaN across [0, 1] and expose chapters', () => {
  assert.ok(TOURS.length >= 10);
  for (const tour of TOURS) {
    const chapters = getTourChapters(tour);
    assert.ok(chapters.length >= 2, `${tour.id} should expose chapter markers`);
    for (let i = 0; i <= 20; i++) {
      const p = evaluateTourAt(tour, i / 20);
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z) && Number.isFinite(p.eyeYFt));
      assert.ok(Number.isFinite(p.lookX) && Number.isFinite(p.lookZ) && Number.isFinite(p.lookYFt));
      assert.ok(p.caption.length > 0 && p.roomName.length > 0);
    }
  }
});

test('no walkthrough tour segment clips through any solid interior or exterior wall', () => {
  const clearanceFt = 0.22; // Camera lens clearance from solid wall surfaces
  for (const tour of TOURS) {
    for (let i = 0; i < tour.keyframes.length - 1; i++) {
      const a = tour.keyframes[i];
      const b = tour.keyframes[i + 1];
      if (a.floor !== b.floor) continue; // Inter-floor staircase cut

      const walls = getStaticFloorColliders(a.floor);
      const dist = Math.hypot(b.x - a.x, b.z - a.z);
      const steps = Math.max(4, Math.ceil(dist / 0.25));

      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = a.x + (b.x - a.x) * t;
        const pz = a.z + (b.z - a.z) * t;
        for (const box of walls) {
          const hit =
            px > box.minX - clearanceFt &&
            px < box.maxX + clearanceFt &&
            pz > box.minZ - clearanceFt &&
            pz < box.maxZ + clearanceFt;
          assert.equal(
            hit,
            false,
            `Tour "${tour.id}" seg ${i} (${a.roomName} -> ${b.roomName}) at (${px.toFixed(2)}, ${pz.toFixed(2)}) clipped wall ${box.id}`,
          );
        }
      }
    }
  }
});

test('per-room LED strip and recessed ceiling light dimmers compute accurately across Day and Night Mode', () => {
  const initial = createDefaultRoomLighting();
  assert.ok(initial['gf-hall'], 'Ground Hall should have default dimmer state');
  assert.ok(initial['ff-hall'], 'First Hall should have default dimmer state');
  assert.ok(initial['sf-mbed1'], 'Master Bed 1 should have default dimmer state');

  // Update a single room without mutating other rooms
  const updated = updateRoomDimmer(initial, 'ff-hall', { ledStrip: 1.5, recessed: -0.2 });
  assert.equal(updated['ff-hall'].ledStrip, 1);
  assert.equal(updated['ff-hall'].recessed, 0);
  assert.equal(updated['gf-hall'].recessed, initial['gf-hall'].recessed);

  // Night Mode dramatically boosts architectural illumination compared to Noon Daylight
  const noonOut = computeRoomLightOutput({ ledStrip: 1, recessed: 1 }, 'midday', true, 180);
  const nightOut = computeRoomLightOutput({ ledStrip: 1, recessed: 1 }, 'night', true, 180);
  assert.ok(nightOut.pointLightIntensity > noonOut.pointLightIntensity * 2.0);
  assert.ok(nightOut.stripEmissive > noonOut.stripEmissive);

  // Dimming recessed to 0 turns off recessed bulb emissive while keeping LED cove strip glowing warmly
  const coveOnly = computeRoomLightOutput({ ledStrip: 0.9, recessed: 0 }, 'night', true, 180);
  assert.equal(coveOnly.recessedEmissive, 0);
  assert.ok(coveOnly.stripEmissive > 1.5);
  assert.equal(coveOnly.lightColorHex, '#FFBE73');

  // Applying a floor scene only updates rooms on that floor
  const dimSecond = applyRoomLightingScene(initial, 'all-off', 'second');
  assert.equal(dimSecond['sf-mbed1'].ledStrip, 0);
  assert.equal(dimSecond['sf-mbed1'].recessed, 0);
  assert.equal(dimSecond['ff-hall'].ledStrip, initial['ff-hall'].ledStrip);
});

test('second floor recessed Master Suite Foyer doors match CAD (z=13.6 into M-BED 1 and z=19.0 into M-BED 2)', () => {
  // Open archway from Lobby (x=17.5, z=16.2) into recessed Master Foyer (x=14.1, z=16.2)
  const intoFoyer = resolveWalkMovement(17.5, 16.2, -3.4, 0, 'second', {});
  assert.equal(intoFoyer.collidedWall, false);
  assert.ok(intoFoyer.x < 15.0, 'Recessed Master Foyer must be openly reachable from Lobby');

  // Entering M-BED 1 from Master Foyer through sf-mbed1-door on z=13.6
  const blockedMbed1 = resolveWalkMovement(14.1, 15.0, 0, -2.6, 'second', { 'sf-mbed1-door': 0 });
  assert.equal(blockedMbed1.blockedDoorId, 'sf-mbed1-door');
  assert.ok(blockedMbed1.z > 13.6);

  const openMbed1 = resolveWalkMovement(14.1, 15.0, 0, -2.8, 'second', { 'sf-mbed1-door': 1 });
  assert.equal(openMbed1.blockedDoorId, null);
  assert.equal(getRoomAtPosition('second', openMbed1.x, openMbed1.z)?.id, 'sf-mbed1');

  // Entering M-BED 2 from Master Foyer through sf-mbed2-door on z=19.0
  const blockedMbed2 = resolveWalkMovement(14.1, 17.6, 0, 2.6, 'second', { 'sf-mbed2-door': 0 });
  assert.equal(blockedMbed2.blockedDoorId, 'sf-mbed2-door');
  assert.ok(blockedMbed2.z < 19.0);

  const openMbed2 = resolveWalkMovement(14.1, 17.6, 0, 2.8, 'second', { 'sf-mbed2-door': 1 });
  assert.equal(openMbed2.blockedDoorId, null);
  assert.equal(getRoomAtPosition('second', openMbed2.x, openMbed2.z)?.id, 'sf-mbed2');
});

test('continuous stair-climbing physics smoothly lifts walker across all 4 floors without snapping from below', () => {
  // 1. Ground Floor Exterior Dog-Leg Stairs -> First Floor Wide Gallery
  let curFloor: 'ground' | 'first' | 'second' | 'terrace' = 'ground';
  let curY = 0.2;
  const gfClimbWaypoints: [number, number][] = [
    [14.2, 35.6],
    [10.2, 35.6],
    [5.8, 35.6],
    [4.1, 35.6], // Mid landing (6.1 ft)
    [4.1, 31.9], // Turn onto upper flight
    [7.2, 31.9],
    [11.4, 31.9],
    [15.4, 31.9], // Top of exterior stairs -> promotes to First Floor!
  ];
  for (const [bx, bz] of gfClimbWaypoints) {
    const res = resolveContinuousStairElevation(curFloor, bx, bz, curY);
    assert.ok(res.elevationFt >= curY - 0.05, `Ground stair should ascend smoothly at (${bx}, ${bz})`);
    curFloor = res.floorId;
    curY = res.elevationFt;
  }
  assert.equal(curFloor, 'first', 'Climbing Ground exterior stairs must auto-promote to First Floor');
  assert.ok(curY >= 11.4, `Should arrive near First Floor datum 12.0 ft (got ${curY})`);

  // 2. First Floor Internal U-Staircase -> Second Floor Lobby (starts at x=18.1, rises z-, x+, z+ to x=27.5)
  curFloor = 'first';
  curY = 12.0;
  const ffClimbWaypoints: [number, number][] = [
    [18.1, 13.8],
    [18.1, 11.2],
    [18.1, 7.6], // Corner 1 (15.5 ft)
    [22.8, 7.6], // Middle run
    [27.5, 7.6], // Corner 2 (19.0 ft)
    [27.5, 11.4],
    [27.5, 14.2], // Top step -> promotes to Second Floor (22.5 ft)!
  ];
  for (const [bx, bz] of ffClimbWaypoints) {
    const res = resolveContinuousStairElevation(curFloor, bx, bz, curY);
    assert.ok(res.elevationFt >= curY - 0.05, `First U-stair should ascend smoothly at (${bx}, ${bz})`);
    curFloor = res.floorId;
    curY = res.elevationFt;
  }
  assert.equal(curFloor, 'second', 'Climbing First internal U-stairs must auto-promote to Second Floor');
  assert.ok(curY >= 21.8, `Should arrive near Second Floor datum 22.5 ft (got ${curY})`);

  // 3. Second Floor Internal U-Staircase -> Terrace Floor
  curFloor = 'second';
  curY = 22.5;
  const sfClimbWaypoints: [number, number][] = [
    [18.1, 13.8],
    [18.1, 11.2],
    [18.1, 7.6],
    [22.8, 7.6],
    [27.5, 7.6],
    [27.5, 11.4],
    [27.5, 14.2],
  ];
  for (const [bx, bz] of sfClimbWaypoints) {
    const res = resolveContinuousStairElevation(curFloor, bx, bz, curY);
    assert.ok(res.elevationFt >= curY - 0.05);
    curFloor = res.floorId;
    curY = res.elevationFt;
  }
  assert.equal(curFloor, 'terrace', 'Climbing Second internal U-stairs must auto-promote to Terrace Floor');
  assert.ok(curY >= 32.3, `Should arrive near Terrace Floor datum 33.0 ft (got ${curY})`);

  // 4. Walking underneath an upper stair flight at ground level (y=0.2) must NOT snap up to flight 2 (y=10.5)
  const underStair = resolveContinuousStairElevation('ground', 14.0, 31.9, 0.2);
  assert.equal(underStair.onStairs, false);
  assert.equal(underStair.floorId, 'ground');
  assert.ok(underStair.elevationFt < 2.0, 'Must never snap up to overhead flight when walking underneath');
});

test('Complete Home Walkthrough climbs all 3 staircases continuously with zero teleport floor cuts', () => {
  const fullTour = getTourById('tour-full-building');
  const visitedFloors = new Set<string>();
  let minEyeY = Infinity;
  let maxEyeY = -Infinity;

  for (let i = 0; i <= 200; i++) {
    const pose = evaluateTourAt(fullTour, i / 200);
    assert.equal(pose.isFloorCut, false, `Complete tour should climb stairs without teleport cuts (at t=${i / 200})`);
    visitedFloors.add(pose.floor);
    minEyeY = Math.min(minEyeY, pose.eyeYFt);
    maxEyeY = Math.max(maxEyeY, pose.eyeYFt);
  }
  assert.equal(visitedFloors.size, 4, 'Complete tour must continuously visit all 4 floors');
  assert.ok(minEyeY < 7.0 && maxEyeY > 37.5, `Eye height should span Ground to Terrace (${minEyeY}..${maxEyeY})`);
});

test('ground floor Dry Utility is cleanly separated from exterior staircase by a solid wall and accessible via gf-util-door', () => {
  // Solid wall gf-w-util-stair-sep at z=29.8 (x=2.4..5.4) blocks Dry Utility from opening onto the exterior stairs
  const blockedStairView = resolveWalkMovement(3.8, 28.4, 0, 2.8, 'ground', {});
  assert.equal(blockedStairView.collidedWall, true);
  assert.ok(blockedStairView.z < 29.8, 'Solid wall must enclose Ground Dry Utility from exterior staircase');

  // Dry Utility door at x=5.4, z=20.2..22.8 blocks when closed and opens smoothly when unlocked
  const closedUtil = resolveWalkMovement(6.8, 21.5, -2.8, 0, 'ground', { 'gf-util-door': 0 });
  assert.equal(closedUtil.blockedDoorId, 'gf-util-door');
  const openUtil = resolveWalkMovement(6.8, 21.5, -2.8, 0, 'ground', { 'gf-util-door': 1 });
  assert.equal(openUtil.blockedDoorId, null);
  assert.equal(getRoomAtPosition('ground', openUtil.x, openUtil.z)?.id, 'gf-utility');
});
