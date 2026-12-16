export type Point = [x: number, y: number, z: number];
export type SectorId = 'pacifico' | 'preferencial' | 'andes' | 'norte' | 'sur';

export const FIELD = { width: 68, length: 105 } as const;
export const NORTH_BEARING = 18;

export interface Stand {
  id: SectorId;
  label: string;
  name: string;
  axis: 'x' | 'z';
  side: -1 | 1;
  spans: readonly (readonly [start: number, end: number, blocks: number])[];
  front: number;
  rows: number;
  tread: number;
  rise: number;
  base: number;
  fixedSeats: boolean;
  standing: boolean;
  detail: string;
}

export const SECTORS: readonly Stand[] = [
  {
    id: 'pacifico', label: 'Pacífico', name: 'Tribuna Pacífico', axis: 'x', side: -1,
    spans: [[-50.5, -15.8, 2], [15.8, 50.5, 2]], front: 39.7, rows: 14, tread: .73, rise: .42, base: .81,
    fixedSeats: false, standing: false, detail: 'Las gradas roja y blanca flanquean Preferencial en el costado poniente.',
  },
  {
    id: 'preferencial', label: 'Preferencial', name: 'Preferencial', axis: 'x', side: -1,
    spans: [[-15.8, 15.8, 2]], front: 39.7, rows: 14, tread: .73, rise: .42, base: .81,
    fixedSeats: true, standing: false, detail: 'Butacas en el centro de Pacífico, por delante del volumen de prensa.',
  },
  {
    id: 'andes', label: 'Andes', name: 'Tribuna Andes', axis: 'x', side: 1,
    spans: [[-50.2, 50.2, 5]], front: 41.0, rows: 12, tread: .72, rise: .39, base: .75,
    fixedSeats: false, standing: false, detail: 'Gradas del costado oriente frente a Pacífico.',
  },
  {
    id: 'norte', label: 'Norte', name: 'Galería Norte', axis: 'z', side: -1,
    spans: [[-36.1, 36.1, 4]], front: 58.1, rows: 10, tread: .72, rise: .35, base: .58,
    fixedSeats: false, standing: true, detail: 'Puntos de observación de pie detrás del arco norte.',
  },
  {
    id: 'sur', label: 'Sur', name: 'Galería Sur', axis: 'z', side: 1,
    spans: [[-36.1, 36.1, 4]], front: 58.4, rows: 9, tread: .72, rise: .35, base: .54,
    fixedSeats: false, standing: true, detail: 'Puntos de observación de pie detrás del arco sur.',
  },
];

export const STAND_BY_ID = new Map(SECTORS.map(stand => [stand.id, stand]));

export function standPoint(stand: Stand, along: number, depth: number, height: number): Point {
  return stand.axis === 'x' ? [stand.side * depth, height, along] : [along, height, stand.side * depth];
}

export function facing(stand: Stand) {
  return stand.axis === 'x' ? -stand.side * Math.PI / 2 : stand.side < 0 ? 0 : Math.PI;
}

export function step(stand: Stand, row: number) {
  return { depth: stand.front + (row - 1) * stand.tread, height: stand.base + (row - 1) * stand.rise };
}

export function focusPoint(stand: Stand): Point {
  const span = stand.id === 'pacifico' ? stand.spans[1] : stand.spans[0];
  const elevation = step(stand, Math.ceil(stand.rows * .54));
  return standPoint(stand, (span[0] + span[1]) / 2, elevation.depth, elevation.height);
}
