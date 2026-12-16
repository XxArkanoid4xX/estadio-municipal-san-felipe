import * as T from 'three';
import { blockBounds, locations } from '../data/locations.ts';
import { facing, standPoint, step, type Point, type SectorId, type Stand } from './layout.ts';
import { MeshBatch, mergedBoxes, metal } from './mesh.ts';

function strip(batch: MeshBatch, stand: Stand, start: number, end: number, depth: number, y: number, tread: number, height: number, color: string) {
  const size: Point = stand.axis === 'x' ? [tread, height, end - start] : [end - start, height, tread];
  batch.box(standPoint(stand, (start + end) / 2, depth + tread / 2, y - height / 2), size, color);
}

function terraceColor(stand: Stand, row: number) {
  if (stand.id === 'preferencial') return '#b5aba2';
  if (stand.id === 'pacifico') return row <= 4 || row >= 8 && row <= 10 ? '#b12632' : '#e0d9cd';
  if (stand.id === 'andes') return row <= 3 || row >= 9 ? '#a95348' : '#cabda9';
  return stand.id === 'norte' ? '#bdad96' : '#ad9485';
}

export function buildStands() {
  const group = new T.Group(), edges = new MeshBatch(), rails = new MeshBatch();
  const highlights = new Map<SectorId, T.Mesh>();
  const hitMeshes: T.Mesh[] = [];

  for (const stand of locations) {
    const tiers = new MeshBatch(), accent = new MeshBatch();
    const top = step(stand, stand.rows);
    const gaps = new Set<number>();

    for (const block of stand.sections) {
      const [start, end] = blockBounds(block);
      gaps.add(block.start);
      gaps.add(block.end);
      for (let row = 1; row <= stand.rows; row++) {
        const { depth, height } = step(stand, row);
        strip(tiers, stand, start, end, depth, height, stand.tread + .015, height, terraceColor(stand, row));
        strip(edges, stand, start, end, depth + .01, height + .008, .052, .026, '#d2bfb0');
      }
    }

    for (const along of gaps) {
      for (let row = 1; row <= stand.rows; row++) {
        const { depth, height } = step(stand, row);
        strip(tiers, stand, along - .63, along + .63, depth, height - stand.rise / 2, stand.tread * .5, height - stand.rise / 2, '#a69279');
        strip(tiers, stand, along - .63, along + .63, depth + stand.tread / 2, height, stand.tread / 2, height, '#bc9a66');
        strip(edges, stand, along - .59, along + .59, depth + .04, height - stand.rise / 2 + .014, .075, .025, '#e7bb60');
      }

      if (stand.id !== 'preferencial' || Math.abs(along) < 1) {
        const near = standPoint(stand, along, stand.front + .19, stand.base + 1);
        const far = standPoint(stand, along, top.depth + .44, top.height + 1);
        rails.beam(near, far, .034, '#a49787');
        for (let row = 1; row <= stand.rows; row += 3) {
          const stair = step(stand, row);
          rails.beam(standPoint(stand, along, stair.depth + .4, stair.height),
            standPoint(stand, along, stair.depth + .4, stair.height + .92), .032, '#938878');
        }
      }
    }

    for (const [start, end] of stand.spans) {
      strip(accent, stand, start + .4, end - .4, stand.front + .05, stand.base + .045, .16, .035, '#ffbc6e');
      strip(accent, stand, start + .4, end - .4, top.depth + .18, top.height + .035, .13, .04, '#ffbc6e');
      rails.beam(standPoint(stand, start, top.depth + .65, top.height + .89),
        standPoint(stand, end, top.depth + .65, top.height + .89), .035, '#9e9080');
      for (let along = start; along <= end; along += 3.4) {
        rails.beam(standPoint(stand, along, top.depth + .65, top.height - .02),
          standPoint(stand, along, top.depth + .65, top.height + .9), .029, '#8d7f71');
      }
    }

    const mesh = tiers.mesh();
    mesh.userData.sector = stand.id;
    hitMeshes.push(mesh);
    const highlight = accent.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false);
    highlight.visible = false;
    highlights.set(stand.id, highlight);
    group.add(mesh, highlight);

    if (stand.fixedSeats) {
      const seats = stand.seats.flat(2);
      const geometry = mergedBoxes([
        { size: [.45, .085, .41], position: [0, .34, .04] },
        { size: [.46, .36, .085], position: [0, .51, -.17], pitch: -.13 },
        { size: [.08, .31, .15], position: [0, .16, -.02] },
      ]);
      if (geometry) {
        const chairs = new T.InstancedMesh(geometry, new T.MeshStandardMaterial({ roughness: .7 }), seats.length);
        const transform = new T.Object3D();
        const tint = new T.Color();
        seats.forEach((seat, index) => {
          transform.position.set(...seat.position);
          transform.rotation.y = facing(stand);
          transform.updateMatrix();
          chairs.setMatrixAt(index, transform.matrix);
          chairs.setColorAt(index, tint.set((seat.number * 13 + seat.row * 19 + seat.block.number * seat.number) % 17 < 4 ? '#ad2535' : '#ebe0d3'));
        });
        chairs.instanceMatrix.needsUpdate = true;
        chairs.receiveShadow = true;
        group.add(chairs);
      }
    }
  }

  group.add(edges.mesh(undefined, false), rails.mesh(metal, false));
  return { group, highlights, hitMeshes };
}
