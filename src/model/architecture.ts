import * as T from 'three';
import { type Point } from './layout.ts';
import { MeshBatch, makeLineSegments, metal } from './mesh.ts';

function sign(label: string, width: number, height: number, position: Point, yaw: number, background: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = '#f4ebdf';
  ctx.font = 'bold 77px Arial Narrow, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 512, 69, 975);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const mesh = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map, side: T.DoubleSide }));
  mesh.rotation.y = yaw;
  mesh.position.set(...position);
  return mesh;
}

export function buildArchitecture() {
  const group = new T.Group(), building = new MeshBatch(), fixtures = new MeshBatch(), roofs = new MeshBatch();
  const red = '#a3232e', brick = '#963c3b', stone = '#c3b7a9', glass = '#526468';

  // Press room and low, straight metal eaves behind the center of Pacífico.
  building.box([-51.7, 3.94, 0], [3.8, 7.88, 43.2], stone);
  building.box([-51.2, 8.22, 0], [4.8, 2.5, 41.8], '#d0c7bc');
  building.box([-52.01, 8.82, 0], [6.65, 1.22, 15.5], '#c8bcb2');
  roofs.box([-51.5, 9.61, 0], [6.4, .33, 42.6], red);
  roofs.box([-51.8, 10.15, 0], [7.03, .31, 16.2], '#b6323c');
  for (let z = -19.4; z < 19.5; z += 3.24) {
    building.box([-48.76, 8.53, z + 1.2], [.08, .83, 2.63], glass);
    fixtures.box([-48.70, 8.03, z + 1.2], [.17, .10, 2.78], '#ebdfd1');
    building.box([-54.26, 6.6, z], [.11, .28, 1.85], brick);
  }
  for (let z = -20.5; z <= 20.5; z += .58) fixtures.box([-51.4, 9.79, z], [6.25, .065, .045], '#ad6867');
  group.add(sign('UNIÓN SAN FELIPE', 13.8, .85, [-48.65, 7.59, 0], Math.PI / 2, '#a42832'));

  // Matchday benches with clear sides and a warm red fascia, on the Pacífico touchline.
  for (const center of [-13.6, 13.6]) {
    building.box([-36.7, .16, center], [1.22, .32, 8.65], '#b4a69b');
    building.box([-36.66, 1.89, center], [1.13, .15, 8.82], '#ad2837');
    fixtures.box([-37.10, .68, center], [.09, 1.08, 8.65], '#a86b69');
    for (const z of [center - 4.3, center + 4.3]) {
      fixtures.box([-36.63, 1.02, z], [1.10, 1.73, .085], '#846a66');
      building.box([-36.62, .51, z], [1.10, .93, .095], '#c0a79c');
    }
    for (let seat = 0; seat < 12; seat++) {
      const z = center - 3.8 + seat * .69;
      building.box([-36.77, .56, z], [.37, .11, .54], seat % 2 ? red : '#e5ddd0');
      building.box([-36.95, .81, z], [.11, .42, .54], seat % 2 ? red : '#ded1c6');
    }
  }

  // Peripheral low walls, ticket windows and service blocks along the Maipú side.
  for (const side of [-1, 1]) {
    const x = side * 55.4;
    building.box([x, .52, 0], [.38, 1.04, 116], '#aa8d78');
    for (let z = -55; z <= 56; z += 6.2) building.box([x, .91, z], [.45, 1.82, .43], '#b19b8c');
    building.box([0, .45, side * 66.5], [85, .90, .40], '#b19b8c');
  }
  for (const z of [-29.8, 28.8]) {
    building.box([56, 1.67, z], [4.4, 3.34, 8.8], '#c9b3a0');
    roofs.box([56, 3.41, z], [5.1, .29, 9.5], red);
    building.box([58.24, 1.58, z], [.09, 1.09, 2.4], '#505458');
    fixtures.box([58.34, .96, z], [.25, .12, 2.55], '#9c6a58');
  }
  building.box([55.8, 1.72, .3], [2.65, 3.45, 11.8], '#ded0c2');
  roofs.box([55.9, 3.68, .3], [3.42, .34, 12.4], red);
  fixtures.box([57.17, 1.23, .3], [.13, 2.44, 6.9], '#533e3f');
  for (let z = -2.77; z < 3.3; z += .46) fixtures.box([57.3, 1.24, z], [.17, 2.38, .044], '#a78a7d');
  group.add(sign('ESTADIO MUNICIPAL', 10.7, .71, [57.3, 2.94, .3], Math.PI / 2, '#982c34'));

  const segments: [Point, Point][] = [];
  function fence(start: Point, end: Point, postCount: number) {
    const line = (ratio: number, y: number): Point => [T.MathUtils.lerp(start[0], end[0], ratio), y, T.MathUtils.lerp(start[2], end[2], ratio)];
    for (let i = 0; i <= postCount; i++) {
      const t = i / postCount;
      fixtures.beam(line(t, .05), line(t, 2.25), .044, '#9c6059');
    }
    for (const y of [.31, .89, 1.55, 2.2]) fixtures.beam(line(0, y), line(1, y), .019, '#a87469');
    for (let i = 1; i < postCount * 9; i++) segments.push([line(i / (postCount * 9), .3), line(i / (postCount * 9), 2.21)]);
  }
  for (const side of [-1, 1]) {
    fence([side * 38.05, 0, -50.5], [side * 38.05, 0, 50.5], 34);
    fence([-35.7, 0, side * 56.9], [35.7, 0, side * 56.9], 24);
  }

  for (const side of [-1, 1]) {
    const z = side * 57.3;
    building.box([side * 27, .44, z], [9.5, .84, .22], '#e6dbca');
    building.box([side * 17, .44, z], [9.1, .84, .22], side === 1 ? '#b23945' : '#627f82');
  }
  group.add(building.mesh(), fixtures.mesh(metal), roofs.mesh(), makeLineSegments(segments, 0xb7a194, .24));
  return group;
}
