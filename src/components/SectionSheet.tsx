import type { Data, SecRow } from '../lib/types';
import { DK, DIM_LABELS } from '../lib/sections';
import { f, sc } from '../lib/format';
import SectionDrawing from './SectionDrawing';

interface Props {
  data: Data;
  sel: SecRow | null;
  onCopyName: () => void;
  onCopyProps: () => void;
}

type KvItem = [string, string, string];

function Kv({ items }: { items: KvItem[] }) {
  const filled = items.filter(i => i[2] !== '' && i[2] != null);
  return (
    <div className="kv">
      {filled.map(([k, d, v], i) => (
        <div key={i} className="kv-row">
          <div className="k">{k}</div>
          <div className="d">{d}</div>
          <div className="v">{v}</div>
        </div>
      ))}
    </div>
  );
}

const PRINCIPAL_SHAPES = new Set(['EqualAngle', 'UnequalAngle', 'RoundedAngle', 'Zed', 'PointsShape']);

export default function SectionSheet({ data, sel, onCopyName, onCopyProps }: Props) {
  if (!sel) {
    return (
      <aside className="sheet" aria-live="polite">
        <h2>Pick a section</h2>
        <p className="sub">Click any row to see it drawn with every property.</p>
        <SectionDrawing section={null} />
      </aside>
    );
  }

  const { r, v } = sel;
  const g = data.groups[r.g];
  const fab =
    r.fab === 'Cold_Formed' ? 'Cold formed' :
    r.fab === 'Hot_Rolled' ? 'Hot rolled / solid' :
    r.fab || '';
  const avLabel = r.av || 'Availability not stated';
  const subBits = [`${data.libs[g.lib].code}: ${g.name}`, avLabel, fab].filter(Boolean);

  const dims: KvItem[] = DK.map((k, i) => [
    k,
    DIM_LABELS[k],
    r.d[i] ? `${f(r.d[i], 4)}mm` : '',
  ]);

  const props: KvItem[] = [
    ['m', 'Mass per metre', v.m != null ? `${f(v.m, 4)}kg/m` : ''],
    ['w', 'Self-weight', v.w != null ? `${f(v.w, 3)}kN/m` : ''],
    ['A', 'Gross area', sc(v.A, 0, 'mm²')],
    ['Ix', 'Second moment, x axis (SG Izp)', sc(v.Ix, 6, 'mm⁴')],
    ['Zx', 'Elastic modulus, x (derived)', sc(v.Zx, 3, 'mm³')],
    ['Sx', 'Plastic modulus, x (SG Szp)', sc(v.Sx, 3, 'mm³')],
    ['rx', 'Radius of gyration, x', sc(v.rx, 0, 'mm')],
    ['Iy', 'Second moment, y axis (SG Iyp)', sc(v.Iy, 6, 'mm⁴')],
    ['Zy', 'Elastic modulus, y (derived)', sc(v.Zy, 3, 'mm³')],
    ['Sy', 'Plastic modulus, y (SG Syp)', sc(v.Sy, 3, 'mm³')],
    ['ry', 'Radius of gyration, y', sc(v.ry, 0, 'mm')],
    ['J', 'Torsion constant', sc(v.J, 3, 'mm⁴')],
    ['Iw', 'Warping constant', v.Iw ? sc(v.Iw, 9, 'mm⁶') : ''],
    ['α', 'Principal axis angle', v.al ? `${f(v.al, 4)}°` : ''],
    ['Cy', 'Centroid offset (SG Cy)', v.Cy ? `${f(v.Cy, 4)}mm` : ''],
    ['Cz', 'Centroid offset (SG Cz)', v.Cz ? `${f(v.Cz, 4)}mm` : ''],
  ];

  const [fy, fyw, fu, fyH, fuH] = r.fy;
  const matName = r.m ? r.m.charAt(0) + r.m.slice(1).toLowerCase() : '';
  const mat: KvItem[] = [
    ['', 'Material', matName],
    ['fy', 'Yield stress (SPACE GASS default)', fy ? `${f(fy, 4)}MPa` : ''],
    ['fyw', 'Web yield stress', fyw ? `${f(fyw, 4)}MPa` : ''],
    ['fu', 'Tensile strength', fu ? `${f(fu, 4)}MPa` : ''],
    ['fy', 'Higher grade option', fyH ? `${f(fyH, 4)}MPa / fu ${f(fuH, 4)}MPa` : ''],
  ];

  const note = PRINCIPAL_SHAPES.has(r.t)
    ? 'Ix and Iy for this shape are principal axis values (n-n and p-p). Elastic Z is not derived for it.'
    : v.Zx == null
      ? 'Elastic Z is not derived for this shape.'
      : 'Drawing is schematic, to scale, without root radii.';

  return (
    <aside className="sheet" aria-live="polite">
      <h2>{sel.dn}</h2>
      <p className="sub">{subBits.join(' · ')}</p>
      <SectionDrawing section={r} />
      <div className="sheet-acts">
        <button type="button" className="btn btn-primary" title="Copies the exact name SPACE GASS uses, including any *" onClick={onCopyName}>
          Copy SPACE GASS name
        </button>
        <button type="button" className="btn btn-ghost" onClick={onCopyProps}>
          Copy properties
        </button>
      </div>
      <h3>Dimensions</h3>
      <Kv items={dims} />
      <h3>Section properties</h3>
      <Kv items={props} />
      <h3>Material</h3>
      <Kv items={mat} />
      <p className="sheet-note">{note}</p>
    </aside>
  );
}
