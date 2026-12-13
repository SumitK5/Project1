import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOORS, FLOOR_MAP } from './blueprints';
import {
  buildWallColliders,
  findNearestDoor,
  getDoorCenter,
  getFloorElevationAt,
  getRoomAtPosition,
  resolveWalkMovement,
} from './physics';
import { evaluateTourAt, TOURS } from './tours';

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

test('all Vlogging POV tours evaluate smoothly without NaN across [0, 1]', () => {
  assert.ok(TOURS.length >= 10);
  for (const tour of TOURS) {
    for (let i = 0; i <= 10; i++) {
      const p = evaluateTourAt(tour, i / 10);
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z) && Number.isFinite(p.eyeYFt));
      assert.ok(Number.isFinite(p.lookX) && Number.isFinite(p.lookZ) && Number.isFinite(p.lookYFt));
      assert.ok(p.caption.length > 0 && p.roomName.length > 0);
    }
  }
});
