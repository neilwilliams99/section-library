import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import TopBar from './components/TopBar';
import FilterBar from './components/FilterBar';
import SectionTable from './components/SectionTable';
import SectionSheet from './components/SectionSheet';
import Toast from './components/Toast';
import { buildRows, COLS, cellText, hit, toks, type ColKey } from './lib/sections';
import { loadState, saveState } from './lib/storage';
import type { Data, Requirements, SecRow, UiState } from './lib/types';

const PAGE = 250;

export default function App() {
  const [data, setData] = useState<Data | null>(null);
  const [loadMsg, setLoadMsg] = useState('Loading section data…');
  const [state, setState] = useState<UiState>(() => loadState());
  const [sortK, setSortK] = useState<ColKey | null>(null);
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [sel, setSel] = useState<SecRow | null>(null);
  const [shown, setShown] = useState(PAGE);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number>();

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('data.json');
        if (!res.body) {
          const text = await res.text();
          if (!cancelled) setData(JSON.parse(text) as Data);
          return;
        }
        const rd = res.body.getReader();
        const chunks: Uint8Array[] = [];
        let got = 0;
        for (;;) {
          const { done, value } = await rd.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            got += value.length;
            if (!cancelled) setLoadMsg(`Loading section data… ${Math.round(got / 1024)}KB`);
          }
        }
        const buf = new Uint8Array(got);
        let o = 0;
        for (const c of chunks) { buf.set(c, o); o += c.length; }
        const parsed = JSON.parse(new TextDecoder().decode(buf)) as Data;
        if (!cancelled) setData(parsed);
      } catch {
        if (!cancelled) setLoadMsg('Could not load the section data. Reload the page to try again.');
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const rowsAll = useMemo<SecRow[]>(() => (data ? buildRows(data) : []), [data]);

  // Validate persisted library indices once data lands.
  useEffect(() => {
    if (!data) return;
    const libs = state.libs.filter(i => i < data.libs.length);
    if (libs.length === 0) {
      setState(s => ({ ...s, libs: [0] }));
    } else if (libs.length !== state.libs.length) {
      setState(s => ({ ...s, libs }));
    }
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = useMemo<SecRow[]>(() => {
    if (!data) return [];
    const qt = toks(state.q);
    const R = state.req;
    const out = rowsAll.filter(x => {
      const g = data.groups[x.r.g];
      if (!state.libs.includes(g.lib)) return false;
      if (state.grp >= 0 && x.r.g !== state.grp) return false;
      const avKey = x.r.av || 'Common';
      if (!state.av[avKey as keyof UiState['av']]) return false;
      if (qt.length && !hit(x, qt)) return false;
      const v = x.v;
      if (R.Ix && !(v.Ix / 1e6 >= R.Ix)) return false;
      if (R.Zx && !(v.Zx != null && v.Zx / 1e3 >= R.Zx)) return false;
      if (R.Sx && !(v.Sx / 1e3 >= R.Sx)) return false;
      if (R.Iy && !(v.Iy / 1e6 >= R.Iy)) return false;
      if (R.A && !(v.A >= R.A)) return false;
      if (R.D && !(v.D > 0 && v.D <= R.D)) return false;
      return true;
    });

    if (sortK) {
      const k = sortK;
      const dir = sortDir;
      out.sort((a, b) => {
        const av = (k === 'n' || k === 'av' ? a.r[k] : (a.v as unknown as Record<string, number | null>)[k]) as unknown;
        const bv = (k === 'n' || k === 'av' ? b.r[k] : (b.v as unknown as Record<string, number | null>)[k]) as unknown;
        if (av == null) return 1;
        if (bv == null) return -1;
        if (typeof av === 'string' && typeof bv === 'string') {
          return av.localeCompare(bv, undefined, { numeric: true }) * dir;
        }
        return ((av as number) - (bv as number)) * dir;
      });
    }
    return out;
  }, [data, rowsAll, state, sortK, sortDir]);

  useEffect(() => { setShown(PAGE); }, [state, sortK, sortDir]);

  // First-time landing: pick a sensible default section once data lands.
  useEffect(() => {
    if (!data || sel) return;
    const start = rowsAll.find(x => x.r.n === '310 UB 40.4') ?? rows[0];
    if (start) setSel(start);
  }, [data, rowsAll, rows, sel]);

  const toastMsg = useCallback((m: string) => {
    setToast(m);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 1600);
  }, []);

  const copy = useCallback(async (txt: string) => {
    try {
      await navigator.clipboard.writeText(txt);
      toastMsg('Copied');
    } catch {
      toastMsg('Copy was blocked by the browser');
    }
  }, [toastMsg]);

  const patchState = useCallback((patch: Partial<UiState>) => {
    setState(s => ({ ...s, ...patch }));
  }, []);

  const setReq = useCallback((req: Requirements) => {
    setState(s => ({ ...s, req }));
  }, []);

  const onLightest = useCallback(() => {
    setSortK('m');
    setSortDir(1);
    // Pick the first row of the resorted list on the next render.
    queueMicrotask(() => {
      if (rows[0]) setSel(rows[0]);
    });
  }, [rows]);

  const onClearReq = useCallback(() => {
    setSortK(null);
    setSortDir(1);
    setState(s => ({ ...s, req: {} }));
  }, []);

  const onSort = useCallback((k: ColKey) => {
    if (sortK === k) {
      if (sortDir === 1) {
        setSortDir(-1);
      } else {
        setSortK(null);
        setSortDir(1);
      }
    } else {
      setSortK(k);
      setSortDir(1);
    }
  }, [sortK, sortDir]);

  const onCopyName = useCallback(() => {
    if (sel) copy(sel.r.n); // original name, including any *
  }, [sel, copy]);

  const onCopyProps = useCallback(() => {
    if (!sel) return;
    const lines = [
      `Section\t${sel.dn}`,
      ...COLS.slice(2).map(c => `${c.h} (${c.u})\t${cellText(c, sel)}`),
    ];
    copy(lines.join('\n'));
  }, [sel, copy]);

  const onCopyCsv = useCallback(() => {
    if (!data) return;
    const q = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
    const header = ['Library', 'Group', ...COLS.map(c => (c.u ? `${c.h} (${c.u})` : c.h))].map(q).join(',');
    const body = rows.map(x => {
      const g = data.groups[x.r.g];
      return [
        data.libs[g.lib].code,
        g.name,
        x.dn,
        x.r.av,
        ...COLS.slice(2).map(c => cellText(c, x)),
      ].map(q).join(',');
    });
    copy([header, ...body].join('\n'));
  }, [data, rows, copy]);

  const sub = data
    ? `${rowsAll.length} sections from ${data.libs.length} SPACE GASS 14.5 libraries`
    : loadMsg;

  return (
    <>
      <TopBar sub={sub} />
      <main className="page">
        {data ? (
          <>
            <FilterBar
              data={data}
              state={state}
              onState={patchState}
              onReq={setReq}
              onLightest={onLightest}
              onClear={() => {
                onClearReq();
                setState(s => ({ ...s, req: {} }));
              }}
            />
            <div className="split">
              <section className="card st-card">
                <SectionTable
                  data={data}
                  rows={rows}
                  shown={shown}
                  selectedId={sel ? sel.id : null}
                  sortK={sortK}
                  sortDir={sortDir}
                  onSort={onSort}
                  onPick={setSel}
                  onMore={() => setShown(n => Math.min(rows.length, n + PAGE))}
                  onCopyCsv={onCopyCsv}
                />
              </section>
              <section className="card sheet-card">
                <SectionSheet
                  data={data}
                  sel={sel}
                  onCopyName={onCopyName}
                  onCopyProps={onCopyProps}
                />
              </section>
            </div>
          </>
        ) : (
          <div className="loading">{loadMsg}</div>
        )}
      </main>
      <footer className="page-foot">
        <p>
          Source: SPACE GASS 14.5 standard section libraries (Aust300 is based on the Liberty Hot Rolled and Structural Steel Products 9th Edition).
          Values are as stored in SPACE GASS: A, I, J, Iw and plastic S. Elastic Z, r, mass and self-weight are derived here
          (Z = I/y for symmetric and singly symmetric shapes only; mass from A × 7850kg/m³ steel, 2700kg/m³ aluminium, 2500kg/m³ concrete;
          self-weight with g = 9.81m/s²). Check critical values against the manufacturer's current catalogue.
        </p>
        <p>
          Axes follow AS 4100: x is the horizontal axis (SPACE GASS z), y is the vertical axis (SPACE GASS y).
          For angles, zeds and rails the stored values are principal axis values.
        </p>
        <p className="foot-mono">
          // IKB Innovations · <a href="mailto:info@ikbeng.com">info@ikbeng.com</a> · engineering intelligence. built for industry.
        </p>
      </footer>
      <Toast msg={toast} />
    </>
  );
}
