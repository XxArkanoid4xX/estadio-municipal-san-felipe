import * as T from 'three';
import { MeshBatch, metal } from './mesh.ts';

export type LightMode = 'day' | 'night';

export function buildLighting(shadows: boolean) {
  const group = new T.Group(), steel = new MeshBatch(), lens = new MeshBatch();
  const ambient = new T.HemisphereLight('#e0edff', '#ac8b6d', 1.72);
  const sun = new T.DirectionalLight('#ffe8c8', 2.3);
  sun.position.set(-85, 112, 62);
  sun.castShadow = shadows;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -77, right: 77, top: 86, bottom: -86, near: 1, far: 260 });
  sun.shadow.bias = -.0002;
  sun.shadow.normalBias = .08;
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  const glow = new T.MeshStandardMaterial({ vertexColors: true, emissive: '#dbe8ff', emissiveIntensity: 0, roughness: .49 });
  const floodlights: T.SpotLight[] = [];

  for (const side of [-1, 1]) {
    for (const z of [-34.3, 34.3]) {
      const x = side * (side < 0 ? 52.3 : 51.75);
      const base = 1.52, height = 24.35;
      steel.box([x, .47, z], [2.73, .94, 2.55], '#918a82');
      const corner = (level: number, i: number): [number, number, number] => {
        const step = base * (1 - level / 15 * .66);
        return [x + (i === 0 || i === 3 ? -1 : 1) * step / 2, .95 + height * level / 15, z + (i < 2 ? -1 : 1) * step / 2];
      };
      for (let level = 0; level < 15; level++) {
        for (let i = 0; i < 4; i++) {
          const next = (i + 1) % 4;
          steel.beam(corner(level, i), corner(level + 1, i), .053, '#645e56');
          steel.beam(corner(level, i), corner(level, next), .037, '#796c60');
          steel.beam(corner(level, level % 2 ? next : i), corner(level + 1, level % 2 ? i : next), .029, '#71685d');
        }
      }
      const y = 25.68, face = x - side * .37;
      steel.box([x, y, z], [.64, 2.38, 3.12], '#675f58');
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 5; col++) {
          const offset = (col - 2) * .58;
          lens.box([face, y + (row - 1) * .64, z + offset], [.20, .44, .46], '#ede9da');
        }
      }
      const light = new T.SpotLight('#e5eeff', 0, 165, .82, .87, 1.55);
      light.position.set(face, y, z);
      light.target.position.set(-side * 8, .05, z * .44);
      group.add(light, light.target);
      floodlights.push(light);
    }
  }

  group.add(steel.mesh(metal), lens.mesh(glow, false), ambient, sun, sun.target);

  function setMode(mode: LightMode) {
    const night = mode === 'night';
    ambient.intensity = night ? 1.07 : 1.72;
    ambient.color.set(night ? '#b2c6fa' : '#e0edff');
    ambient.groundColor.set(night ? '#514b64' : '#ac8b6d');
    sun.intensity = night ? .26 : 2.3;
    sun.color.set(night ? '#acbce8' : '#ffe8c8');
    for (const light of floodlights) light.intensity = night ? 820 : 0;
    glow.emissiveIntensity = night ? 3.4 : 0;
  }
  return { group, setMode };
}
