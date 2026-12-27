/**
 * A sitting penguin, cut into thin horizontal slices so it can be turned.
 * Drawn for this site as a nod to Linux.
 *
 * x runs to the right, y runs down, z points at the viewer.
 */
export const MODEL_TOP = -1.06;
export const MODEL_BOTTOM = 1.2;
/** Numbers per sample: x, y, z, the surface normal, the material, then the place within an eye. */
export const STRIDE = 9;
export const COAT = 0;
export const PALE = 1;
export const BEAK = 2;
export const EYE = 3;

const FIRST_ROW = -1;
const LAST_ROW = 1;

/** One closed outline per part of the body that a slice passes through. */
export type Slice = Float32Array[];
export type Penguin = Slice[];

type Part = {
  steps: number;
  /** Half the thickness of the part at this height, from 0 (none) to 1. */
  size: (y: number) => number;
  /** The outline at this height, for a turn t around it. */
  point: (t: number, y: number) => [x: number, z: number];
  material: (x: number, y: number, z: number, t: number) => [kind: number, u: number, v: number];
};

const round = (y: number, center: number, radius: number) =>
  Math.sqrt(Math.max(0, 1 - ((y - center) / radius) ** 2));

/** Joins two sizes with a soft seam instead of a hard crease. */
function blend(a: number, b: number, k: number): number {
  if (a <= 0) return b;
  if (b <= 0) return a;
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + (h * h * k) / 4;
}

const bodyWidth = (y: number) => blend(0.34 * round(y, -0.62, 0.38), 0.55 * round(y, 0.34, 0.74), 0.26);
const bodyDepth = (y: number) => blend(0.34 * round(y, -0.62, 0.38), 0.47 * round(y, 0.34, 0.74), 0.24);

const body: Part = {
  steps: 260,
  size: bodyWidth,
  point: (t, y) => [bodyWidth(y) * Math.sin(t), bodyDepth(y) * Math.cos(t)],
  material: (x, y, z, t) => {
    if (z < 0) return [COAT, 0, 0];
    const u = Math.abs(x) - 0.098;
    const v = y + 0.715;
    if ((u / 0.088) ** 2 + (v / 0.12) ** 2 < 1) return [EYE, x < 0 ? -u : u, v];
    const turn = t > Math.PI ? t - Math.PI * 2 : t;
    return [(turn / 0.98) ** 2 + ((y - 0.38) / 0.66) ** 2 < 1 ? PALE : COAT, 0, 0];
  },
};

const wing = (side: 1 | -1): Part => {
  const size = (y: number) => round(y, 0.16, 0.52);
  // The shoulder starts inside the body and the tip hangs just clear of it.
  const center = (y: number) => 0.53 - (y < 0.16 ? 0.27 : 0.0) * ((0.16 - y) / 0.5) ** 2;
  return {
    steps: 72,
    size,
    point: (t, y) => [side * center(y) + 0.105 * size(y) * Math.sin(t), -0.02 + 0.23 * size(y) * Math.cos(t)],
    material: () => [COAT, 0, 0],
  };
};

const beak: Part = {
  steps: 72,
  size: (y) => round(y, -0.52, 0.095),
  point: (t, y) => {
    const size = round(y, -0.52, 0.095);
    return [0.19 * size * Math.sin(t), 0.3 + 0.25 * size * Math.cos(t)];
  },
  material: () => [BEAK, 0, 0],
};

const foot = (side: 1 | -1): Part => {
  const size = (y: number) => round(y, 0.9, 0.13);
  return {
    steps: 96,
    size,
    point: (t, y) => {
      const toes = Math.max(0, Math.cos(t)) * 0.035 * Math.cos((Math.sin(t) / 0.66) * Math.PI * 2);
      // Feet point slightly outwards.
      const x = 0.24 * size(y) * Math.sin(t);
      const z = size(y) * (0.34 * Math.cos(t) + toes);
      return [side * 0.3 + x + side * 0.2 * z, 0.34 + z];
    },
    material: () => [BEAK, 0, 0],
  };
};

const parts = [body, wing(-1), wing(1), beak, foot(-1), foot(1)];

function outline({ steps, point, material }: Part, y: number): Float32Array {
  const dt = 0.01;
  const dy = 0.004;
  const samples = new Float32Array((steps + 1) * STRIDE);
  for (let index = 0; index <= steps; index++) {
    const t = (index / steps) * Math.PI * 2;
    const [x, z] = point(t, y);
    const [ax, az] = point(t - dt, y);
    const [bx, bz] = point(t + dt, y);
    const [ux, uz] = point(t, y - dy);
    const [lx, lz] = point(t, y + dy);
    const xt = (bx - ax) / (2 * dt);
    const zt = (bz - az) / (2 * dt);
    const xy = (lx - ux) / (2 * dy);
    const zy = (lz - uz) / (2 * dy);
    const ny = zt * xy - xt * zy;
    const length = Math.hypot(zt, ny, xt) || 1;
    samples.set([x, y, z, -zt / length, ny / length, xt / length, ...material(x, y, z, t)], index * STRIDE);
  }
  return samples;
}

function build(rows: number): Penguin {
  return Array.from({ length: rows }, (_, row) => {
    const y = FIRST_ROW + ((LAST_ROW - FIRST_ROW) * row) / (rows - 1);
    return parts.filter((part) => part.size(y) > 0.05).map((part) => outline(part, y));
  });
}

let cache: { rows: number; model: Penguin } | null = null;

/** Returns the penguin with the given line density, reusing the last one built. */
export function getPenguin(rows: number): Penguin {
  if (cache?.rows !== rows) cache = { rows, model: build(rows) };
  return cache.model;
}
