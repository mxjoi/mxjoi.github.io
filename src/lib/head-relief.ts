/**
 * A head and shoulders described as a depth map, sampled on horizontal rows.
 * It stands in for the profile photograph and depicts nobody in particular.
 */
export type ReliefPoint = {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
};

export type ReliefRow = { y: number; points: (ReliefPoint | null)[] };

export const RELIEF_TOP = -1.12;
export const RELIEF_BOTTOM = 1.2;

const COLUMNS = 150;
const HALF_WIDTH = 1.12;

const bump = (x: number, y: number, cx: number, cy: number, sx: number, sy: number) =>
  Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);

function ellipsoid(
  x: number,
  y: number,
  [cx, cy, cz]: [number, number, number],
  [rx, ry, rz]: [number, number, number],
): number {
  const t = 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2;
  return t > 0 ? cz + rz * Math.sqrt(t) : -Infinity;
}

/** Joins two surfaces with a soft seam instead of a hard crease. */
function blend(a: number, b: number, k = 0.07): number {
  if (a === -Infinity) return b;
  if (b === -Infinity) return a;
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + (h * h * k) / 4;
}

function depth(x: number, y: number): number {
  const ax = Math.abs(x);
  let head = ellipsoid(x, y, [0, -0.47, -0.02], [0.44, 0.49, 0.48]);
  head = blend(head, ellipsoid(x, y, [0, -0.18, 0.03], [0.4, 0.55, 0.44]), 0.2);
  if (head > -Infinity) {
    head += 0.055 * bump(ax, y, 0.15, -0.44, 0.13, 0.05); // brow
    head -= 0.1 * bump(ax, y, 0.155, -0.335, 0.085, 0.06); // eye sockets
    head += 0.035 * bump(ax, y, 0.155, -0.33, 0.05, 0.028); // eyelids
    head += 0.05 * bump(ax, y, 0.235, -0.19, 0.09, 0.08); // cheekbones
    const bridge = y > -0.42 && y < -0.08 ? (y + 0.42) / 0.34 : 0;
    head += 0.17 * bridge * Math.exp(-((x / (0.04 + 0.035 * bridge)) ** 2)); // nose
    head += 0.04 * bump(ax, y, 0.065, -0.105, 0.035, 0.035); // nostrils
    head += 0.045 * bump(x, y, 0, 0.035, 0.11, 0.022); // upper lip
    head -= 0.03 * bump(x, y, 0, 0.068, 0.12, 0.01); // mouth
    head += 0.045 * bump(x, y, 0, 0.1, 0.085, 0.024); // lower lip
    head -= 0.03 * bump(x, y, 0, 0.165, 0.1, 0.025);
    head += 0.06 * bump(x, y, 0, 0.255, 0.1, 0.06); // chin
  }
  const ear = ellipsoid(ax, y, [0.435, -0.29, -0.12], [0.055, 0.14, 0.1]);

  let neck = -Infinity;
  if (y > 0.05) {
    const radius = 0.235 + 0.2 * Math.max(0, y - 0.38) ** 1.2;
    const t = 1 - (x / radius) ** 2;
    if (t > 0) neck = -0.14 + 0.25 * Math.sqrt(t);
  }
  let shoulders = ellipsoid(x, y, [0, 1.2, -0.2], [1.04, 0.7, 0.42]);
  shoulders = blend(shoulders, ellipsoid(x, y, [0, 0.76, -0.22], [0.5, 0.32, 0.26]), 0.2);

  return Math.max(blend(head, ear, 0.03), blend(neck, shoulders, 0.16));
}

function build(rows: number): ReliefRow[] {
  const step = 0.006;
  return Array.from({ length: rows }, (_, row) => {
    const y = RELIEF_TOP + ((RELIEF_BOTTOM - RELIEF_TOP) * row) / (rows - 1);
    const points = Array.from({ length: COLUMNS }, (_, column) => {
      const x = -HALF_WIDTH + (2 * HALF_WIDTH * column) / (COLUMNS - 1);
      const z = depth(x, y);
      if (z === -Infinity) return null;
      const sample = (dx: number, dy: number) => {
        const value = depth(x + dx, y + dy);
        return value === -Infinity ? z - 0.05 : value;
      };
      const gx = (sample(step, 0) - sample(-step, 0)) / (2 * step);
      const gy = (sample(0, step) - sample(0, -step)) / (2 * step);
      const length = Math.hypot(gx, gy, 1);
      return { x, y, z, nx: -gx / length, ny: -gy / length, nz: 1 / length };
    });
    return { y, points };
  });
}

let cache: ReliefRow[] = [];

/** Returns the relief with the given number of scan lines, reusing the last one built. */
export function getHeadRelief(rows: number): ReliefRow[] {
  if (cache.length !== rows) cache = build(rows);
  return cache;
}
