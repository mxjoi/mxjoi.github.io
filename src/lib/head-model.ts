/**
 * A complete head and shoulders, described as a radius around a vertical axis
 * so it can be turned through a full circle. It depicts nobody in particular.
 *
 * x runs to the right, y runs down, z points at the viewer.
 */
export type HeadRow = {
  y: number;
  /** Six numbers per sample: x, y, z, then the surface normal. */
  samples: Float32Array;
};

export const HEAD_TOP = -1.1;
export const HEAD_BOTTOM = 0.92;
export const HEAD_SAMPLES = 160;

type Triple = [number, number, number];

const bump = (a: number, b: number, ca: number, cb: number, sa: number, sb: number) =>
  Math.exp(-(((a - ca) / sa) ** 2) - ((b - cb) / sb) ** 2);

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Joins two surfaces with a soft seam instead of a hard crease. */
function blend(a: number, b: number, k: number): number {
  if (a <= 0) return b;
  if (b <= 0) return a;
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + (h * h * k) / 4;
}

/** Distance from the axis to an ellipse, looking along the direction (dx, dz). */
function reach(dx: number, dz: number, cz: number, a: number, b: number): number {
  const p = dx ** 2 / a ** 2 + dz ** 2 / b ** 2;
  const q = (-2 * dz * cz) / b ** 2;
  const s = cz ** 2 / b ** 2 - 1;
  const root = q * q - 4 * p * s;
  return root < 0 ? 0 : Math.max(0, (-q + Math.sqrt(root)) / (2 * p));
}

function ellipsoid(dx: number, dz: number, y: number, [cy, cz]: [number, number], [rx, ry, rz]: Triple) {
  const t = 1 - ((y - cy) / ry) ** 2;
  if (t <= 0) return 0;
  const size = Math.sqrt(t);
  return reach(dx, dz, cz, rx * size, rz * size);
}

function radius(angle: number, y: number): number {
  const dx = Math.sin(angle);
  const dz = Math.cos(angle);

  let head = ellipsoid(dx, dz, y, [-0.47, -0.08], [0.42, 0.49, 0.53]);
  head = blend(head, ellipsoid(dx, dz, y, [-0.17, 0.07], [0.37, 0.55, 0.42]), 0.16);
  if (head > 0) {
    const front = smoothstep(0.25, 0.75, dz);
    if (front > 0) {
      const x = Math.abs(head * dx);
      const bridge = y > -0.42 ? Math.min(1, (y + 0.42) / 0.3) * (1 - smoothstep(-0.14, -0.045, y)) : 0;
      let face = 0.05 * bump(x, y, 0.15, -0.44, 0.13, 0.05); // brow
      face -= 0.095 * bump(x, y, 0.155, -0.335, 0.085, 0.06); // eye sockets
      face += 0.04 * bump(x, y, 0.155, -0.33, 0.05, 0.028); // eyelids
      face += 0.045 * bump(x, y, 0.235, -0.19, 0.09, 0.08); // cheekbones
      face += 0.17 * bridge * Math.exp(-((x / (0.04 + 0.035 * bridge)) ** 2)); // nose
      face += 0.03 * bump(x, y, 0.065, -0.115, 0.035, 0.035); // nostrils
      face += 0.045 * bump(x, y, 0, 0.035, 0.11, 0.022); // upper lip
      face -= 0.03 * bump(x, y, 0, 0.068, 0.12, 0.012); // mouth
      face += 0.045 * bump(x, y, 0, 0.1, 0.085, 0.024); // lower lip
      face -= 0.03 * bump(x, y, 0, 0.165, 0.1, 0.025);
      face += 0.06 * bump(x, y, 0, 0.255, 0.1, 0.06); // chin
      head += face * front;
    }
    const side = Math.abs(Math.atan2(dx, dz));
    head += 0.085 * bump(side, y, 1.68, -0.29, 0.15, 0.13); // ears
    head -= 0.035 * bump(side, y, 1.6, -0.28, 0.06, 0.06);
  }

  let body = 0;
  if (y > 0.02) {
    const width = 0.215 + 0.2 * Math.max(0, y - 0.4) ** 1.2;
    body = reach(dx, dz, -0.11, width, width * 1.05) * smoothstep(0.02, 0.12, y);
  }
  body = blend(body, ellipsoid(dx, dz, y, [0.78, -0.14], [0.52, 0.32, 0.26]), 0.18);
  body = blend(body, ellipsoid(dx, dz, y, [1.2, -0.12], [1.04, 0.7, 0.38]), 0.2);
  return blend(head, body, 0.06);
}

function build(rows: number): HeadRow[] {
  const da = 0.012;
  const dy = 0.006;
  const model: HeadRow[] = [];
  for (let row = 0; row < rows; row++) {
    const y = HEAD_TOP + ((HEAD_BOTTOM - HEAD_TOP) * row) / (rows - 1);
    if (radius(0, y) <= 0) continue;
    const samples = new Float32Array((HEAD_SAMPLES + 1) * 6);
    for (let index = 0; index <= HEAD_SAMPLES; index++) {
      const angle = (index / HEAD_SAMPLES) * Math.PI * 2;
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);
      const r = radius(angle, y);
      const ra = (radius(angle + da, y) - radius(angle - da, y)) / (2 * da);
      const ry = (radius(angle, y + dy) - radius(angle, y - dy)) / (2 * dy);
      const nx = r * sin - ra * cos;
      const nz = r * cos + ra * sin;
      const ny = -r * ry;
      const length = Math.hypot(nx, ny, nz) || 1;
      samples.set([r * sin, y, r * cos, nx / length, ny / length, nz / length], index * 6);
    }
    model.push({ y, samples });
  }
  return model;
}

let cache: { rows: number; model: HeadRow[] } | null = null;

/** Returns the head with the given line density, reusing the last one built. */
export function getHeadModel(rows: number): HeadRow[] {
  if (cache?.rows !== rows) cache = { rows, model: build(rows) };
  return cache.model;
}
