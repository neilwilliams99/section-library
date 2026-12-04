/**
 * Neil's number format: no thousands separators, no space between number and unit.
 * `sig` significant figures (default 3), max 6 decimal places.
 */
export function f(v: number | null | undefined, sig = 3): string {
  if (v == null || !isFinite(v)) return '';
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= Math.pow(10, sig)) return String(Math.round(v));
  let d = sig - 1 - Math.floor(Math.log10(a));
  d = Math.max(0, Math.min(d, 6));
  return String(+v.toFixed(d));
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Scientific-ish format: value shown as mantissa × 10^p unit. */
export function sc(v: number | null | undefined, p: number, u: string): string {
  if (v == null || !isFinite(v)) return '';
  if (p) return `${f(v / Math.pow(10, p), 4)}×10${SUP[p]}${u}`;
  return `${f(v, 4)}${u}`;
}
