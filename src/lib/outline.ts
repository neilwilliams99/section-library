import type { Section } from './types';

export interface PolyShape {
  pts?: [number, number][];
  rect?: [number, number, number, number, number];
  circ?: [number, number, number];
  neg?: boolean;
}

export interface Outline {
  P: PolyShape[];
  L: [number, number][][];
  tw: number;
}

export function outline(r: Section): Outline {
  const [D, Bt, Bb, , , Tt, Tb, Tw, , Rr] = r.d;
  const t = r.t;
  const P: PolyShape[] = [];
  const L: [number, number][][] = [];
  const poly = (a: [number, number][]) => P.push({ pts: a });

  switch (t) {
    case 'IShape': {
      const w = Tw / 2;
      poly([
        [-Bb / 2, 0], [Bb / 2, 0], [Bb / 2, Tb], [w, Tb],
        [w, D - Tt], [Bt / 2, D - Tt], [Bt / 2, D], [-Bt / 2, D],
        [-Bt / 2, D - Tt], [-w, D - Tt], [-w, Tb], [-Bb / 2, Tb],
      ]);
      break;
    }
    case 'Channel':
      poly([
        [0, 0], [Bb, 0], [Bb, Tb], [Tw, Tb],
        [Tw, D - Tt], [Bt, D - Tt], [Bt, D], [0, D],
      ]);
      break;
    case 'BeamTee':
    case 'ColumnTee': {
      const w = Tw / 2;
      poly([
        [-w, 0], [w, 0], [w, D - Tt], [Bt / 2, D - Tt],
        [Bt / 2, D], [-Bt / 2, D], [-Bt / 2, D - Tt], [-w, D - Tt],
      ]);
      break;
    }
    case 'EqualAngle':
    case 'UnequalAngle':
    case 'RoundedAngle': {
      const b = t === 'EqualAngle' ? D : Bb;
      const tt = Tw || Tb;
      poly([[0, 0], [b, 0], [b, tt], [tt, tt], [tt, D], [0, D]]);
      break;
    }
    case 'RectangularTube':
    case 'SquareTube': {
      const b = t === 'SquareTube' ? D : Bt;
      P.push({ rect: [-b / 2, 0, b, D, Rr || 0] });
      P.push({ rect: [-b / 2 + Tw, Tw, b - 2 * Tw, D - 2 * Tw, Math.max((Rr || 0) - Tw, 0)], neg: true });
      break;
    }
    case 'RectangularBar':
    case 'SquareBar': {
      const b = t === 'SquareBar' ? D : Bt;
      P.push({ rect: [-b / 2, 0, b, D, 0] });
      break;
    }
    case 'CircularTube':
      P.push({ circ: [0, D / 2, D / 2] });
      P.push({ circ: [0, D / 2, D / 2 - Tw], neg: true });
      break;
    case 'CircularBar':
      P.push({ circ: [0, D / 2, D / 2] });
      break;
    case 'Cee':
      L.push([[Bb, Tb], [Bb, 0], [0, 0], [0, D], [Bt, D], [Bt, D - Tt]]);
      break;
    case 'CeeBackToBack':
      L.push([[Bt, Tt], [Bt, 0], [0, 0], [0, D], [Bt, D], [Bt, D - Tt]]);
      L.push([[-Bt, Tt], [-Bt, 0], [0, 0], [0, D], [-Bt, D], [-Bt, D - Tt]]);
      break;
    case 'Zed':
      L.push([[-Bb, Tb], [-Bb, 0], [0, 0], [0, D], [Bt, D], [Bt, D - Tt]]);
      break;
    case 'TopHat': {
      const bw = (r.d[4] || Bt) / 2; // Bbw at index 4
      L.push([[-Bb / 2, 0], [-bw, 0], [-Bt / 2, D], [Bt / 2, D], [bw, 0], [Bb / 2, 0]]);
      break;
    }
    case 'LSB':
    case 'LSBBackToBack': {
      const s = t === 'LSB' ? [1] : [1, -1];
      for (const k of s) {
        L.push([[0, 0], [0, D]]);
        L.push([[0, 0], [k * Bt, 0], [k * Bt, Tt], [0, Tt]]);
        L.push([[0, D], [k * Bt, D], [k * Bt, D - Tt], [0, D - Tt]]);
      }
      break;
    }
    case 'PointsShape':
      for (const s of r.pts || []) {
        P.push({ pts: s.p.map(([y, z]) => [z, y] as [number, number]), neg: s.neg });
      }
      break;
  }
  return { P, L, tw: Tw || Tb || 1 };
}
