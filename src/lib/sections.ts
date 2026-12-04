import type { Section, Derived, SecRow, Data } from './types';

export const DK = ['D', 'Bt', 'Bb', 'Btw', 'Bbw', 'Tt', 'Tb', 'Tw', 'Hf', 'Rr'] as const;

export const DIM_LABELS: Record<string, string> = {
  D: 'Depth d',
  Bt: 'Top flange width',
  Bb: 'Bottom flange / leg',
  Btw: 'Top web spacing',
  Bbw: 'Bottom web spacing',
  Tt: 'Top flange thickness / lip',
  Tb: 'Bottom flange thickness / lip',
  Tw: 'Web or wall thickness t',
  Hf: 'Flange height',
  Rr: 'Root or corner radius',
};

export const DENS: Record<string, number> = {
  STEEL: 7850,
  ALUMINIUM: 2700,
  CONCRETE: 2500,
};

export const G = 9.81;

const SYMMETRIC_TUBES = new Set(['RectangularTube', 'RectangularBar', 'CeeBackToBack', 'LSBBackToBack']);

export function derive(r: Section): Derived {
  const [D, Bt, Bb] = r.d;
  const [A, J, Iy, Ix, Iw, Sy, Sx, al, Cy, Cz] = r.p;
  const t = r.t;
  let Zx: number | null = null;
  let Zy: number | null = null;
  let B = Math.max(Bt, Bb);

  if (t === 'SquareTube' || t === 'SquareBar' || t === 'CircularTube' || t === 'CircularBar') {
    B = D;
    Zx = Ix / (D / 2);
    Zy = Iy / (D / 2);
  } else if (t === 'IShape' && Bt === Bb) {
    Zx = Ix / (D / 2);
    Zy = Iy / (B / 2);
  } else if (SYMMETRIC_TUBES.has(t)) {
    if (t.includes('BackToBack')) B = 2 * Bt;
    Zx = Ix / (D / 2);
    Zy = B ? Iy / (B / 2) : null;
  } else if (((t === 'Channel' || t === 'Cee' || t === 'LSB') && Bt === Bb) || t === 'LSB') {
    Zx = Ix / (D / 2);
    Zy = B > Cz ? Iy / (B - Cz) : null;
  } else if (t === 'BeamTee' || t === 'ColumnTee') {
    Zx = Cy > 0 ? Ix / Math.max(Cy, D - Cy) : null;
    Zy = Iy / (Bt / 2);
  }

  const dens = DENS[r.m];
  const m = dens ? (A * dens) / 1e6 : null;
  return {
    D,
    B,
    A,
    J,
    Ix,
    Iy,
    Iw,
    Sx,
    Sy,
    Zx,
    Zy,
    rx: A ? Math.sqrt(Ix / A) : null,
    ry: A ? Math.sqrt(Iy / A) : null,
    m,
    w: m != null ? (m * G) / 1000 : null,
    al,
    Cy,
    Cz,
  };
}

export const norm = (s: string): string => s.toLowerCase().replace(/\*/g, 'x').replace(/[\s\-\/_,]/g, '');
export const disp = (s: string): string => s.replace(/\s*\*\s*/g, 'x');
export const toks = (s: string): string[] => s.toLowerCase().replace(/\*/g, 'x').split(/[\s,;]+/).filter(Boolean);

/** A number token must equal one of the section's dimensions (40 also finds 40.4);
 *  anything else matches part of the name. */
export function hit(x: SecRow, qt: string[]): boolean {
  for (const t of qt) {
    if (/^\d+(\.\d+)?$/.test(t)) {
      if (!x.nums.some(n => n === t || n.startsWith(t + '.'))) return false;
    } else if (!x.key.includes(norm(t))) {
      return false;
    }
  }
  return true;
}

export function buildRows(data: Data): SecRow[] {
  return data.secs.map((r, id) => ({
    id,
    r,
    v: derive(r),
    key: norm(r.n),
    dn: disp(r.n),
    nums: r.n
      .toLowerCase()
      .replace(/\*/g, 'x')
      .split(/[^0-9.]+/)
      .filter(n => /\d/.test(n))
      .map(n => n.replace(/^\.+|\.+$/g, '')),
  }));
}

export type ColKey = 'n' | 'av' | 'm' | 'D' | 'B' | 'A' | 'Ix' | 'Zx' | 'Sx' | 'rx' | 'Iy' | 'Zy' | 'Sy' | 'ry' | 'J' | 'Iw';

export interface Col {
  k: ColKey;
  h: string;
  u: string;
  l?: boolean;
  s?: number;
  dp?: number;
}

export const COLS: Col[] = [
  { k: 'n', h: 'Section', u: '', l: true },
  { k: 'av', h: 'Avail.', u: '', l: true },
  { k: 'm', h: 'Mass', u: 'kg/m', s: 1, dp: 3 },
  { k: 'D', h: 'd', u: 'mm', s: 1 },
  { k: 'B', h: 'b', u: 'mm', s: 1 },
  { k: 'A', h: 'A', u: 'mm²', s: 1 },
  { k: 'Ix', h: 'Ix', u: '10⁶mm⁴', s: 1e6 },
  { k: 'Zx', h: 'Zx', u: '10³mm³', s: 1e3 },
  { k: 'Sx', h: 'Sx', u: '10³mm³', s: 1e3 },
  { k: 'rx', h: 'rx', u: 'mm', s: 1 },
  { k: 'Iy', h: 'Iy', u: '10⁶mm⁴', s: 1e6 },
  { k: 'Zy', h: 'Zy', u: '10³mm³', s: 1e3 },
  { k: 'Sy', h: 'Sy', u: '10³mm³', s: 1e3 },
  { k: 'ry', h: 'ry', u: 'mm', s: 1 },
  { k: 'J', h: 'J', u: '10³mm⁴', s: 1e3 },
  { k: 'Iw', h: 'Iw', u: '10⁹mm⁶', s: 1e9 },
];

import { f } from './format';

export function cellText(c: Col, x: SecRow): string {
  const v = (x.v as unknown as Record<string, number | null>)[c.k];
  if (v == null || v === 0) return '';
  return f(v / (c.s ?? 1), c.dp ?? 3);
}
