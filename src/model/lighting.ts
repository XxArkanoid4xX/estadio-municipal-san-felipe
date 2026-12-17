import * as T from 'three';
import { artificialPower, type SolarReading } from './solar.ts';
import { MeshBatch, metal } from './mesh.ts';

export type LightMode = 'day' | 'night';

export function buildLighting(shadows: boolean) {
  const group = new T.Group(), steel = new MeshBatch(), lens = new MeshBatch();
  const ambient = new T.HemisphereLight('#e0edff', '#ac8b6d', 1.72);
  const sun = new T.DirectionalLight('#ffe8c8', 2.3);
  sun.position.set(-85, 112, 62);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(shadows ? 1536 : 1024);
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
      const light = new T.SpotLight('#e5eeff', 0, 165, .79, .91, 1.49);
      light.position.set(face, y, z);
      light.target.position.set(-side * 9, 0, z * .61);
      light.castShadow = side * z > 0;
      if (light.castShadow) {
        light.shadow.mapSize.setScalar(shadows ? 1024 : 512);
        light.shadow.camera.near = 2.5;
        light.shadow.camera.far = 130;
        light.shadow.normalBias = 0.095;
        light.shadow.bias = -.00027;
        light.shadow.intensity = .67;
      }
      group.add(light, light.target);
      floodlights.push(light);
    }
  }

  group.add(steel.mesh(metal), lens.mesh(glow, false), ambient, sun, sun.target);

  function setMode(mode: LightMode, light?: SolarReading) {
    const power = light ? artificialPower(light.altitude) : mode === 'night' ? 1 : 0;
    const daylight = light ? T.MathUtils.smoothstep(light.altitude, -7, 14) : 1 - power;
    ambient.color.set('#b9c7e2').lerp(new T.Color('#e0edff'), daylight);
    ambient.groundColor.set('#57545f').lerp(new T.Color('#ac8b6d'), daylight);
    ambient.intensity = T.MathUtils.lerp(1.09, 1.72, daylight);
    if (light) sun.position.set(...light.direction).multiplyScalar(152);
    else sun.position.set(-85, 112, 62);
    sun.visible = light ? light.altitude > 0 : mode === 'day';
    sun.intensity = light ? 2.78 * Math.pow(Math.max(0, light.direction[1]), .52) : 2.3;
    sun.color.set(light && light.altitude < 15 ? '#ffd4ae' : '#ffe8c8');
    sun.shadow.needsUpdate = sun.visible;
    glow.emissiveIntensity = 3.4 * power;
    for (const projector of floodlights) {
      projector.visible = power > .002;
      projector.intensity = (projector.castShadow ? 840 : 720) * power;
    }
  }
  return { group, setMode };
}
