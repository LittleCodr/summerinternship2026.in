/** Draws the hero's mountain layers as SVG path data. Deterministic, so server and client agree. */
function noise(seed: number) {
  const v = (n: number) => {
    const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    return v(i) * (1 - u) + v(i + 1) * u;
  };
}

export const W = 1600;
export const H = 900;
type Pt = [number, number];
const fmt = (p: Pt[]) => p.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join("L");

export function ridge(opts: { seed: number; base: number; amp: number; freq: number; rough: number; step: number; peaks?: [number, number, number][] }) {
  const n = noise(opts.seed);
  const pts: Pt[] = [];
  for (let x = -80; x <= W + 80; x += opts.step) {
    let y = 0;
    let a = 1;
    let f = opts.freq / W;
    for (let o = 0; o < 5; o++) {
      y += a * (1 - Math.abs(2 * n(x * f + o * 17.3) - 1));
      a *= opts.rough;
      f *= 2.1;
    }
    let lift = 0;
    for (const [px, ph, pw] of opts.peaks || []) lift = Math.max(lift, ph * Math.max(0, 1 - Math.abs(x - px) / pw));
    pts.push([x, opts.base - opts.amp * (y - 0.9) - lift]);
  }
  return pts;
}

export const area = (p: Pt[], floor = H + 60) => `M${fmt(p)}L${W + 80} ${floor}L-80 ${floor}Z`;

/** Shaded faces: from every real peak, a jagged spine runs downhill and the lee side goes dark. */
export function faces(p: Pt[], seed: number, minDrop: number, depth: number) {
  const n = noise(seed + 9);
  let d = "";
  let i = 1;
  while (i < p.length - 1) {
    if (p[i][1] < p[i - 1][1] && p[i][1] <= p[i + 1][1]) {
      let j = i + 1;
      while (j < p.length - 1 && p[j + 1][1] > p[j][1] - 3) j++;
      const drop = p[j][1] - p[i][1];
      if (drop > minDrop) {
        const spine: Pt[] = [];
        const steps = 9;
        const len = drop * depth;
        for (let k = steps; k > 0; k--) {
          const t = k / steps;
          const sway = (n(i + k * 1.7) - 0.42) * drop * 0.42;
          spine.push([p[i][0] - t * drop * 0.16 + sway * t, p[i][1] + len * t]);
        }
        d += `M${fmt([...p.slice(i, j + 1), ...spine])}Z`;
        i = j;
      }
    }
    i++;
  }
  return d;
}

/** Deodars along a ridge line. */
export function trees(p: Pt[], seed: number, every: number, min: number, max: number) {
  const n = noise(seed + 3);
  let d = "";
  for (let x = -40, k = 0; x < W + 40; k++) {
    const t = n(k * 2.3);
    const clump = n(x / 170 + 5);
    x += every * (0.45 + t * 1.1);
    if (clump < 0.34) continue;
    const idx = Math.min(p.length - 1, Math.max(0, Math.round((x + 80) / (p[1][0] - p[0][0]))));
    const h = min + (max - min) * n(k * 5.1 + 2) * (0.5 + clump * 0.7);
    const y = p[idx][1] + 5 + h * 0.13; // roots go below the snow line, so no light shows under the branches
    const w = h * 0.2;
    d += `M${Math.round(x)} ${Math.round(y - h)}`;
    for (let s = 1; s <= 4; s++) {
      const sy = y - h + (h * s) / 4.4;
      d += `L${Math.round(x + (w * s) / 4)} ${Math.round(sy)}L${Math.round(x + (w * s) / 8)} ${Math.round(sy - 2)}`;
    }
    d += `L${Math.round(x)} ${Math.round(y)}`;
    for (let s = 4; s >= 1; s--) {
      const sy = y - h + (h * s) / 4.4;
      d += `L${Math.round(x - (w * s) / 8)} ${Math.round(sy - 2)}L${Math.round(x - (w * s) / 4)} ${Math.round(sy)}`;
    }
    d += "Z";
  }
  return d;
}
