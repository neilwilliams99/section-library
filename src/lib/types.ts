export interface Lib {
  code: string;
  label: string;
  desc: string;
}

export interface Group {
  lib: number;
  name: string;
}

export type Availability = 'Common' | 'Special' | 'Obsolete' | '';
export type Material = 'STEEL' | 'ALUMINIUM' | 'CONCRETE' | string;

export interface PointsPoly {
  p: [number, number][];
  neg?: boolean;
}

export interface Section {
  n: string;
  g: number;
  t: string;
  av: Availability;
  fab: string;
  m: Material;
  d: number[];
  p: number[];
  fy: number[];
  pts?: PointsPoly[];
}

export interface Data {
  libs: Lib[];
  groups: Group[];
  secs: Section[];
}

export interface Derived {
  D: number;
  B: number;
  A: number;
  J: number;
  Ix: number;
  Iy: number;
  Iw: number;
  Sx: number;
  Sy: number;
  Zx: number | null;
  Zy: number | null;
  rx: number | null;
  ry: number | null;
  m: number | null;
  w: number | null;
  al: number;
  Cy: number;
  Cz: number;
}

export interface SecRow {
  id: number;
  r: Section;
  v: Derived;
  key: string;
  dn: string;
  nums: string[];
}

export interface Requirements {
  Ix?: number;
  Zx?: number;
  Sx?: number;
  Iy?: number;
  A?: number;
  D?: number;
}

export interface AvailabilityFilter {
  Common: boolean;
  Special: boolean;
  Obsolete: boolean;
}

export interface UiState {
  libs: number[];
  av: AvailabilityFilter;
  q: string;
  grp: number;
  req: Requirements;
}
