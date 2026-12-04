import type { Data, SecRow } from '../lib/types';
import { COLS, cellText, type ColKey } from '../lib/sections';

interface Props {
  data: Data;
  rows: SecRow[];
  shown: number;
  selectedId: number | null;
  sortK: ColKey | null;
  sortDir: 1 | -1;
  onSort: (k: ColKey) => void;
  onPick: (row: SecRow) => void;
  onMore: () => void;
  onCopyCsv: () => void;
}

export default function SectionTable({
  data, rows, shown, selectedId, sortK, sortDir, onSort, onPick, onMore, onCopyCsv,
}: Props) {
  const grouped = !sortK;
  const visible = rows.slice(0, shown);
  const total = rows.length;
  const count =
    total === 0
      ? 'No sections match. Try clearing the search or the minimum properties.'
      : `${total} section${total === 1 ? '' : 's'}${total > shown ? `, showing ${shown}` : ''}`;

  let lastG = -1;
  const body: React.ReactNode[] = [];
  visible.forEach(x => {
    if (grouped && x.r.g !== lastG) {
      lastG = x.r.g;
      const g = data.groups[lastG];
      body.push(
        <tr key={`gh-${lastG}`} className="gh">
          <td colSpan={COLS.length}>
            {data.libs[g.lib].code}: {g.name}
          </td>
        </tr>,
      );
    }
    const avClass = x.r.av || '';
    body.push(
      <tr
        key={x.id}
        data-id={x.id}
        className={`${avClass}${selectedId === x.id ? ' on' : ''}`}
        onClick={() => onPick(x)}
      >
        {COLS.map(c => {
          if (c.k === 'n') return <td key={c.k} className="l nm">{x.dn}</td>;
          if (c.k === 'av') {
            const label = x.r.av === 'Special' ? 'Special' : x.r.av || '';
            return (
              <td key={c.k} className="l">
                <span className={`av ${avClass}`}>{label}</span>
              </td>
            );
          }
          return <td key={c.k}>{cellText(c, x)}</td>;
        })}
      </tr>,
    );
  });

  return (
    <div className="st-wrap">
      <div className="st-meta">
        <span className="st-count">{count}</span>
        <button type="button" className="btn btn-ghost" onClick={onCopyCsv}>Copy list as CSV</button>
      </div>
      <div className="st-scroll">
        <table className="st">
          <thead>
            <tr>
              {COLS.map(c => (
                <th
                  key={c.k}
                  className={c.l ? 'l' : ''}
                  aria-sort={sortK === c.k ? (sortDir > 0 ? 'ascending' : 'descending') : undefined}
                  onClick={() => onSort(c.k)}
                >
                  {c.h}
                  <small>{c.u || ' '}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{body}</tbody>
        </table>
      </div>
      {total > shown && (
        <button type="button" className="btn btn-ghost st-more" onClick={onMore}>
          Show more
        </button>
      )}
    </div>
  );
}
