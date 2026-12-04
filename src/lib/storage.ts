import type { UiState } from './types';

const KEY = 'secLibState';

export const DEFAULT_STATE: UiState = {
  libs: [0],
  av: { Common: true, Special: false, Obsolete: false },
  q: '',
  grp: -1,
  req: {},
};

export function loadState(): UiState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const sv = JSON.parse(raw) as Partial<UiState>;
    return { ...DEFAULT_STATE, ...sv, av: { ...DEFAULT_STATE.av, ...(sv.av || {}) }, req: {} };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveState(s: UiState) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ libs: s.libs, av: s.av, grp: s.grp }));
  } catch {
    // ignore
  }
}
