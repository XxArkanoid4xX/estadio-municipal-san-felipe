import assert from 'node:assert/strict';
import test from 'node:test';
import { blockBounds, eyeHeight, findSeat, locations, seatBearing, seatCount, seatDistance, seatsInRow } from '../src/data/locations.ts';
import { FIELD, SECTORS, standPoint, step } from '../src/model/layout.ts';
import { pose } from '../src/view/camera.ts';
import { seatPose } from '../src/view/seat-camera.ts';

const all = locations.flatMap(stand => stand.seats.flat(2));

test('El catálogo espacial cubre las cinco zonas con identificadores y coordenadas únicos', () => {
  assert.deepEqual(locations.map(stand => stand.id), ['pacifico', 'preferencial', 'andes', 'norte', 'sur']);
  assert.ok(seatCount > 5000);
  assert.equal(new Set(all.map(seat => seat.id)).size, all.length);
  assert.equal(new Set(all.map(seat => seat.position.join(','))).size, all.length);
  for (const seat of all) assert.equal(findSeat(seat.id), seat);
});

test('Las localidades están sobre su escalón y dejan libres los pasillos', () => {
  for (const stand of locations) {
    for (const block of stand.sections) {
      const [start, end] = blockBounds(block);
      for (let row = 1; row <= stand.rows; row++) {
        const profile = step(stand, row);
        for (const seat of seatsInRow(block, row)) {
          assert.equal(seat.position[1], profile.height);
          const along = seat.position[stand.axis === 'x' ? 2 : 0];
          assert.ok(along > start && along < end, seat.id);
          assert.deepEqual(seat.position, standPoint(stand, along, profile.depth + stand.tread * .55, profile.height));
          assert.ok(seatDistance(seat) > 0);
        }
      }
      assert.deepEqual(seatsInRow(block, stand.rows + 1), []);
    }
  }
});

test('El buscador normaliza códigos y rechaza ubicaciones inexistentes', () => {
  assert.equal(findSeat(' v b1 f5 a7 ')?.id, 'V-B01-F05-A07');
  assert.equal(findSeat('P-B99-F01-A01'), undefined);
  assert.equal(findSeat('N-B01-F00-A01'), undefined);
  assert.equal(findSeat('N-B01-F01-A99'), undefined);
  assert.equal(findSeat('A-B01-F01-A01 extra'), undefined);
});

test('La cámara toma el origen de cada localidad y gana altura y distancia al subir de fila', () => {
  const low = findSeat('A-B03-F01-A07')!, high = findSeat('A-B03-F11-A07')!;
  const adjacent = findSeat('A-B03-F01-A08')!, north = findSeat('N-B02-F04-A06')!;
  const lowPose = seatPose(low, 1.6), highPose = seatPose(high, 1.6);
  assert.equal(lowPose.position[1], eyeHeight(low));
  assert.ok(highPose.position[1] > lowPose.position[1]);
  assert.ok(seatDistance(high) > seatDistance(low));
  assert.notDeepEqual(lowPose.position, seatPose(adjacent, 1.6).position);
  assert.notDeepEqual(lowPose.position, seatPose(north, 1.6).position);
  assert.notEqual(seatBearing(low), seatBearing(north));
  assert.ok(seatPose(low, .8).fov > lowPose.fov);
  assert.deepEqual(lowPose.target, [0, .35, 0]);
});

test('Las cámaras de tribuna y de bloque miran a sus respectivos costados', () => {
  for (const stand of SECTORS) {
    const view = pose(stand.id, 1.6);
    const axis = stand.axis === 'x' ? 0 : 2;
    assert.equal(Math.sign(view.target[axis]), stand.side);
    assert.ok(Math.abs(view.position[axis]) < Math.abs(view.target[axis]));
  }
  const block = locations.find(stand => stand.id === 'norte')!.sections[0];
  const view = pose('block', 1.6, block);
  assert.ok(view.target[2] < -FIELD.length / 2);
  assert.ok(view.target[0] < 0);
});
