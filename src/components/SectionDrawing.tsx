import { useEffect, useRef, useState } from 'react';
import type { Section } from '../lib/types';
import { outline } from '../lib/outline';
import { f } from '../lib/format';

interface Props {
  section: Section | null;
}

export default function SectionDrawing({ section }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const W = size.w;
  const H = size.h;

  let content: React.ReactNode = null;
  if (!section) {
    content = W && H ? (
      <text x={W / 2} y={H / 2} textAnchor="middle">
        No section selected
      </text>
    ) : null;
  } else if (W && H) {
    const o = outline(section);
    const xs: number[] = [];
    const ys: number[] = [];
    for (const p of o.P) {
      if (p.pts) for (const [a, b] of p.pts) { xs.push(a); ys.push(b); }
      if (p.rect) { const [x, y, w, h] = p.rect; xs.push(x, x + w); ys.push(y, y + h); }
      if (p.circ) { const [x, y, rr] = p.circ; xs.push(x - rr, x + rr); ys.push(y - rr, y + rr); }
    }
    for (const l of o.L) for (const [a, b] of l) { xs.push(a); ys.push(b); }

    if (!xs.length) {
      content = (
        <text x={W / 2} y={H / 2} textAnchor="middle">
          No geometry stored for this section
        </text>
      );
    } else {
      const x0 = Math.min(...xs), x1 = Math.max(...xs);
      const y0 = Math.min(...ys), y1 = Math.max(...ys);
      const mL = 24, mR = 64, mT = 24, mB = 48;
      const sw = x1 - x0 || 1;
      const sh = y1 - y0 || 1;
      const k = Math.min((W - mL - mR) / sw, (H - mT - mB) / sh);
      const ox = mL + ((W - mL - mR) - sw * k) / 2;
      const oy = mT + ((H - mT - mB) - sh * k) / 2;
      const X = (a: number) => ox + (a - x0) * k;
      const Y = (b: number) => oy + (y1 - b) * k;

      let d = '';
      for (const p of o.P) {
        if (p.pts) {
          d += 'M' + p.pts.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join('L') + 'Z';
        }
        if (p.rect) {
          const [x, y, w, h, rr] = p.rect;
          const r = Math.min(rr * k, (w * k) / 2, (h * k) / 2);
          const xa = X(x), xb = X(x + w), ya = Y(y + h), yb = Y(y);
          d += r > 0.5
            ? `M${xa + r} ${ya}H${xb - r}A${r} ${r} 0 0 1 ${xb} ${ya + r}V${yb - r}A${r} ${r} 0 0 1 ${xb - r} ${yb}H${xa + r}A${r} ${r} 0 0 1 ${xa} ${yb - r}V${ya + r}A${r} ${r} 0 0 1 ${xa + r} ${ya}Z`
            : `M${xa} ${ya}H${xb}V${yb}H${xa}Z`;
        }
        if (p.circ) {
          const [x, y, rr] = p.circ;
          const cx = X(x), cy = Y(y), R = rr * k;
          d += `M${cx - R} ${cy}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z`;
        }
      }

      const lw = Math.max(o.tw * k, 1.6);
      const lines = o.L.map((l, i) => (
        <path
          key={i}
          d={`M${l.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join('L')}`}
          fill="none"
          stroke="var(--steel)"
          strokeWidth={lw.toFixed(2)}
          strokeLinejoin="miter"
        />
      ));

      const dD = y1 - y0;
      const dB = x1 - x0;
      const DimX1 = X(x1) + 16;

      content = (
        <>
          <defs>
            <marker id="ar" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 1L7 4L0 7Z" fill="var(--co2)" />
            </marker>
          </defs>
          {d && (
            <path d={d} fill="var(--steel)" fillRule="evenodd" stroke="var(--ink)" strokeWidth="1" />
          )}
          {lines}
          <line
            x1={DimX1} y1={Y(y1)} x2={DimX1} y2={Y(y0)}
            stroke="var(--co2)" strokeWidth="1"
            markerStart="url(#ar)" markerEnd="url(#ar)"
          />
          <text x={DimX1 + 8} y={(Y(y1) + Y(y0)) / 2 + 4}>{f(dD, 4)}</text>
          <line
            x1={X(x0)} y1={Y(y0) + 16} x2={X(x1)} y2={Y(y0) + 16}
            stroke="var(--co2)" strokeWidth="1"
            markerStart="url(#ar)" markerEnd="url(#ar)"
          />
          <text x={(X(x0) + X(x1)) / 2} y={Y(y0) + 34} textAnchor="middle">{f(dB, 4)}</text>
        </>
      );
    }
  }

  return (
    <div className="fig" ref={ref}>
      <svg role="img" aria-label="Section drawing">{content}</svg>
    </div>
  );
}
