import { useEffect, useRef, useState } from 'react';
import type { Data, UiState, Requirements } from '../lib/types';

interface Props {
  data: Data;
  state: UiState;
  onState: (patch: Partial<UiState>) => void;
  onReq: (req: Requirements) => void;
  onLightest: () => void;
  onClear: () => void;
}

const AV_OPTS: Array<keyof UiState['av']> = ['Common', 'Special', 'Obsolete'];
const AV_LABEL: Record<string, string> = { Common: 'Common', Special: 'Special order', Obsolete: 'Obsolete' };

export default function FilterBar({ data, state, onState, onReq, onLightest, onClear }: Props) {
  const [qLocal, setQLocal] = useState(state.q);
  const qTimer = useRef<number>();
  const reqTimer = useRef<number>();
  const [reqLocal, setReqLocal] = useState<Record<string, string>>({});

  useEffect(() => () => {
    window.clearTimeout(qTimer.current);
    window.clearTimeout(reqTimer.current);
  }, []);

  function toggleLib(i: number) {
    const has = state.libs.includes(i);
    let libs = has ? state.libs.filter(x => x !== i) : [...state.libs, i];
    if (libs.length === 0) libs = [i];
    onState({ libs });
  }

  function toggleAv(k: keyof UiState['av']) {
    onState({ av: { ...state.av, [k]: !state.av[k] } });
  }

  function onQ(v: string) {
    setQLocal(v);
    window.clearTimeout(qTimer.current);
    qTimer.current = window.setTimeout(() => onState({ q: v }), 120);
  }

  function onReqField(k: keyof Requirements, v: string) {
    const next = { ...reqLocal, [k]: v };
    setReqLocal(next);
    window.clearTimeout(reqTimer.current);
    reqTimer.current = window.setTimeout(() => {
      const out: Requirements = {};
      for (const key of ['Ix', 'Zx', 'Sx', 'Iy', 'A', 'D'] as const) {
        const n = parseFloat(next[key] ?? '');
        if (isFinite(n) && n > 0) out[key] = n;
      }
      onReq(out);
    }, 150);
  }

  function clearReq() {
    setReqLocal({});
    onClear();
  }

  const availableGroups = data.groups.map((g, i) => ({ g, i })).filter(o => state.libs.includes(o.g.lib));

  return (
    <section className="filter-bar" aria-label="Filters">
      <div className="fb-row" role="group" aria-label="Libraries">
        <span className="fb-lab">// libraries</span>
        {data.libs.map((l, i) => (
          <button
            key={i}
            type="button"
            className="chip"
            aria-pressed={state.libs.includes(i)}
            title={l.desc}
            onClick={() => toggleLib(i)}
          >
            {l.code}
          </button>
        ))}
      </div>

      <div className="fb-row">
        <input
          className="fb-inp fb-search"
          type="search"
          placeholder="Search, e.g. 150 RHS, 310UB40, 100,shs,4"
          autoComplete="off"
          value={qLocal}
          onChange={e => onQ(e.target.value)}
        />
        <select
          className="fb-inp fb-group"
          aria-label="Section group"
          value={state.grp}
          onChange={e => onState({ grp: Number(e.target.value) })}
        >
          <option value={-1}>All groups</option>
          {availableGroups.map(o => (
            <option key={o.i} value={o.i}>
              {data.libs[o.g.lib].code}: {o.g.name}
            </option>
          ))}
        </select>
        <span className="fb-lab fb-lab-inline">show</span>
        {AV_OPTS.map(k => (
          <button
            key={k}
            type="button"
            className="chip"
            aria-pressed={state.av[k]}
            onClick={() => toggleAv(k)}
          >
            {AV_LABEL[k]}
          </button>
        ))}
      </div>

      <details className="fb-more">
        <summary>Minimum properties — find the lightest section that works</summary>
        <div className="fb-req">
          <label>Ix ≥ <input className="fb-inp fb-num" inputMode="decimal" value={reqLocal.Ix ?? ''} onChange={e => onReqField('Ix', e.target.value)} /> 10⁶mm⁴</label>
          <label>Zx ≥ <input className="fb-inp fb-num" inputMode="decimal" value={reqLocal.Zx ?? ''} onChange={e => onReqField('Zx', e.target.value)} /> 10³mm³</label>
          <label>Sx ≥ <input className="fb-inp fb-num" inputMode="decimal" value={reqLocal.Sx ?? ''} onChange={e => onReqField('Sx', e.target.value)} /> 10³mm³</label>
          <label>Iy ≥ <input className="fb-inp fb-num" inputMode="decimal" value={reqLocal.Iy ?? ''} onChange={e => onReqField('Iy', e.target.value)} /> 10⁶mm⁴</label>
          <label>A ≥ <input className="fb-inp fb-num" inputMode="decimal" value={reqLocal.A ?? ''} onChange={e => onReqField('A', e.target.value)} /> mm²</label>
          <label>d ≤ <input className="fb-inp fb-num" inputMode="decimal" value={reqLocal.D ?? ''} onChange={e => onReqField('D', e.target.value)} /> mm</label>
          <button type="button" className="btn btn-primary" onClick={onLightest}>Sort lightest first</button>
          <button type="button" className="btn btn-ghost" onClick={clearReq}>Clear</button>
        </div>
      </details>
    </section>
  );
}
