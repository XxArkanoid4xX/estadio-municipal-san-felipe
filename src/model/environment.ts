import * as T from 'three';
import { MeshBatch } from './mesh.ts';
import type { Point } from './layout.ts';

function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function buildHills(rand: () => number) {
  const geometry = new T.PlaneGeometry(1640, 1640, 90, 90);
  geometry.rotateX(-Math.PI / 2);
  const vertex = geometry.attributes.position;
  const tones: number[] = [];
  const earth = new T.Color('#9c927e'), foothill = new T.Color('#887459');
  const distant = new T.Color('#89909c'), snow = new T.Color('#c5c7c5');
  const color = new T.Color();
  for (let i = 0; i < vertex.count; i++) {
    const x = vertex.getX(i), z = vertex.getZ(i);
    const radius = Math.hypot(x, z);
    const angle = Math.atan2(z, x);
    const near = T.MathUtils.smoothstep(radius, 215, 470);
    const far = T.MathUtils.smoothstep(radius, 475, 740);
    const slopes = 13 + 17 * Math.cos(angle * 5 + .8) + 18 * Math.sin(angle * 8) + rand() * 10;
    const ridge = 53 + 27 * Math.sin(angle * 4 + .45) + 30 * Math.cos(angle * 7.1) + rand() * 13;
    const y = -.27 + near * Math.max(0, slopes) * (1 - far) + far * Math.max(6, ridge);
    vertex.setY(i, y);
    color.copy(earth).lerp(foothill, near).lerp(distant, far);
    if (y > 80) color.lerp(snow, T.MathUtils.smoothstep(y, 80, 110) * .7);
    color.multiplyScalar(.94 + rand() * .12);
    tones.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(tones, 3));
  geometry.computeVertexNormals();
  return new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }));
}

export function buildEnvironment() {
  const rand = random(12974), group = new T.Group(), ground = new MeshBatch(), town = new MeshBatch();
  ground.box([0, -.24, 0], [390, .19, 370], '#9c927e');
  ground.box([0, -.24, 0], [127, .39, 143], '#b8a488');
  for (const side of [-1, 1]) {
    ground.box([side * 36.9, -.055, 0], [3.8, .10, 115.9], '#62814b');
    ground.box([0, -.055, side * 56.985], [70, .10, 1.97], '#62814b');
  }
  ground.box([63.35, -.14, 0], [12.5, .13, 365], '#6a6b66');
  ground.box([0, -.15, 72.25], [378, .13, 7.8], '#76736d');
  ground.box([0, -.15, -78], [375, .12, 8.1], '#77746e');
  for (const x of [56.75, 70.15]) ground.box([x, -.068, 0], [1.71, .10, 346], '#b7aba0');
  for (const z of [-73.1, -65.8, 67.4, 77.0]) ground.box([2, -.068, z], [125, .10, 1.24], '#c1ad9b');
  for (let z = -165; z <= 165; z += 7.8) ground.box([63.6, -.065, z], [.125, .013, 2.75], '#c6bd9e');
  // Meeting of the access on Maipú with the Santo Domingo walkway.
  ground.box([54.6, -.028, 6.4], [5.9, .13, 27], '#c1ab8f');
  ground.box([51.5, .023, 6.4], [1.35, .09, 27], '#aaa083');
  for (const base of [7.1, 63.8]) {
    for (let i = -4; i <= 4; i++) ground.box([63.35 + i * 1.14, -.064, base], [.47,.013,2.8], '#e0d0b1');
  }
  for (let i = -4; i <= 4; i++) ground.box([44.4, -.067, 72.25 + i * .75], [3.55,.013,.32], '#e0d0b1');
  ground.box([-86, -.11, 45], [37, .15, 39], '#7f885b');
  town.box([82.5, 2.6, -2.1], [16, 5.2, 39], '#c6b8a2');
  town.box([82.5, 5.45, -2.1], [16.75, .5, 39.6], '#607d97');

  const plaster = ['#cbbba5', '#c5b4a4', '#bda593', '#dad0bd', '#aa9584'];
  const tile = ['#90766a', '#86584e', '#a48e7d', '#bead97'];
  for (let x = -167; x <= 164; x += 14.7) {
    for (let z = -151; z <= 153; z += 14.8) {
      if (Math.abs(x) < 67 && Math.abs(z) < 82 || Math.abs(x - 64) < 9 || Math.abs(z - 72) < 7
        || Math.abs(z + 78) < 8 || x > 68 && x < 99 && Math.abs(z) < 28 || x < -70 && x > -109 && z > 23 && z < 69
        || rand() < .28) continue;
      const height = 2.7 + rand() * 4, width = 6.3 + rand() * 5.7, length = 5.5 + rand() * 7;
      const xx = x + (rand() - .5) * 3.2, zz = z + (rand() - .5) * 3.2;
      town.box([xx, height / 2, zz], [width, height, length], plaster[Math.floor(rand() * plaster.length)]);
      const roof = tile[Math.floor(rand() * tile.length)];
      if (rand() < .54) {
        const x0 = xx - (width + .35) / 2, x1 = xx + (width + .35) / 2;
        const z0 = zz - (length + .35) / 2, z1 = zz + (length + .35) / 2;
        const top = height + Math.min(width, length) * .14;
        town.quad([x0, height, z0], [x0, height, z1], [xx, top, z1], [xx, top, z0], roof);
        town.quad([xx, top, z0], [xx, top, z1], [x1, height, z1], [x1, height, z0], roof);
        town.quad([x0, height, z0], [xx, top, z0], [x1, height, z0], [x1, height, z0], '#a08a78');
        town.quad([x1, height, z1], [xx, top, z1], [x0, height, z1], [x0, height, z1], '#ad9b88');
      } else {
        town.box([xx, height + .13, zz], [width + .35, .26, length + .35], roof);
      }
    }
  }

  const trees: Point[] = [];
  for (let z = -55; z <= 59; z += 7) {
    trees.push([-57.8 - rand() * 4.8, 0, z]);
    if (Math.abs(z) > 10 && rand() > .12) trees.push([52.9 + rand() * 2, 0, z + 2]);
  }
  for (let x = -51; x <= 49; x += 6.1) {
    trees.push([x, 0, -70.6 + rand() * 2.1]);
    if (rand() > .32) trees.push([x, 0, 64.7 + rand() * 1.2]);
  }
  const canopy = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ roughness: 1, flatShading: true }), trees.length * 2);
  const transform = new T.Object3D();
  for (const [index, [x, , z]] of trees.entries()) {
    const height = 2.3 + rand() * 3.5;
    town.box([x, height * .29, z], [.2, height * .59, .20], '#6d5444');
    for (let crown = 0; crown < 2; crown++) {
      transform.position.set(x + (crown - .5) * height * .33, height * (.72 + crown * .12), z);
      transform.scale.set(height * .45, height * .54, height * .42);
      transform.rotation.y = rand() * 6;
      transform.updateMatrix();
      const instance = index * 2 + crown;
      canopy.setMatrixAt(instance, transform.matrix);
      canopy.setColorAt(instance, new T.Color().setHSL(.22 + rand() * .05, .16 + rand() * .16, .24 + rand() * .11));
    }
  }
  canopy.receiveShadow = true;
  canopy.castShadow = true;
  group.add(buildHills(rand), ground.mesh(undefined, false), town.mesh(undefined, false), canopy);
  return group;
}
