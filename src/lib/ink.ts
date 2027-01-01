/**
 * Night mode as spilled ink. The next theme is revealed through a shape that grows from the point you pressed:
 * a wobbling pool, drips that run down ahead of it, and a few splashed drops that the pool swallows.
 * The shape is a clip-path on the browser's own view transition, so the page underneath stays the real page.
 */
import { flushSync } from "react-dom";

const FRAMES = 44;
const MS = 1250;
const n = (v: number) => Math.round(v * 10) / 10;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Smooth closed outline through points on a wobbling circle */
function pool(x: number, y: number, r: number, wave: (a: number) => number) {
  const N = 26;
  const p = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const q = r * wave(a);
    return [x + Math.cos(a) * q, y + Math.sin(a) * q];
  });
  const at = (i: number) => p[(i + N) % N];
  let d = `M${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < N; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return d + "Z";
}

/** A drip: wide where it leaves the pool, thin in the neck, round and heavy at the tip. Same winding as the pool, so they merge. */
function drip(x: number, top: number, tip: number, w: number) {
  const len = Math.max(0.1, tip - top);
  const k = clamp(len / (w * 3));
  const neck = mix(w, w * 0.56, k);
  const base = w * mix(1, 2.6, k);
  const head = tip - w;
  const mid = top + len * 0.42;
  return `M${n(x + base)} ${n(top)}C${n(x + neck)} ${n(top + len * 0.1)} ${n(x + neck)} ${n(mid)} ${n(x + neck)} ${n(mid)}`
    + `C${n(x + neck)} ${n(mid + len * 0.2)} ${n(x + w)} ${n(head - w * 0.9)} ${n(x + w)} ${n(head)}`
    + `C${n(x + w)} ${n(head + w * 0.56)} ${n(x + w * 0.56)} ${n(tip)} ${n(x)} ${n(tip)}`
    + `C${n(x - w * 0.56)} ${n(tip)} ${n(x - w)} ${n(head + w * 0.56)} ${n(x - w)} ${n(head)}`
    + `C${n(x - w)} ${n(head - w * 0.9)} ${n(x - neck)} ${n(mid + len * 0.2)} ${n(x - neck)} ${n(mid)}`
    + `C${n(x - neck)} ${n(mid)} ${n(x - neck)} ${n(top + len * 0.1)} ${n(x - base)} ${n(top)}Z`;
}

const drop = (x: number, y: number, r: number) => {
  const k = r * 0.5523;
  return `M${n(x + r)} ${n(y)}C${n(x + r)} ${n(y + k)} ${n(x + k)} ${n(y + r)} ${n(x)} ${n(y + r)}C${n(x - k)} ${n(y + r)} ${n(x - r)} ${n(y + k)} ${n(x - r)} ${n(y)}C${n(x - r)} ${n(y - k)} ${n(x - k)} ${n(y - r)} ${n(x)} ${n(y - r)}C${n(x + k)} ${n(y - r)} ${n(x + r)} ${n(y - k)} ${n(x + r)} ${n(y)}Z`;
};

/** Every frame has the same commands in the same order, which is what lets the browser blend between them. */
export function inkFrames(x: number, y: number, W: number, H: number, rnd: () => number = Math.random): string[] {
  const far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
  const unit = Math.min(1, Math.max(0.55, W / 1300));
  const waves = [2, 3, 5, 7].map((k) => ({ k, p: rnd() * 6.28, a: 0.075 / Math.sqrt(k), s: (rnd() - 0.5) * 5 }));
  const nDrips = Math.round(mix(6, 15, clamp((W - 360) / 1000)));
  // Spread across the screen, uneven on purpose, and each with its own weight and speed
  const drips = Array.from({ length: nDrips }, (_, i) => ({
    x: ((i + 0.2 + rnd() * 0.6) / nDrips) * W, w: (9 + rnd() * 17) * unit, run: (0.18 + rnd() * 0.5) * H, v: 0.8 + rnd() * 0.7,
  }));
  const drops = Array.from({ length: 11 }, () => {
    const a = 0.1 + rnd() * 2.94; // mostly downwards and sideways
    return { dx: Math.cos(a), dy: Math.sin(a), d: (70 + rnd() * 250) * unit, r: (3 + rnd() * 10) * unit, at: 0.04 + rnd() * 0.12 };
  });
  return Array.from({ length: FRAMES + 1 }, (_, f) => {
    const t = f / FRAMES;
    // A bead lands and sits for a moment, then the pool lets go
    const bead = 24 * unit * clamp(t / 0.12) * (1 + 0.25 * Math.sin(clamp(t / 0.2) * Math.PI));
    const go = clamp((t - 0.13) / 0.87);
    const r = bead + (far * 1.16 - bead) * (go < 0.5 ? 2.6 * go ** 2.4 : 1 - (1 - 2.6 * 0.5 ** 2.4) * (2 * (1 - go)) ** 1.7);
    const wave = (a: number) => 1 + waves.reduce((sum, w) => sum + w.a * Math.sin(w.k * a + w.p + w.s * t), 0) * clamp(t * 6);
    let d = pool(x, y, r, wave);
    for (const q of drips) {
      const dx = q.x - x;
      // Only hang from the underside. Up the steep sides, a drip's wide base would stick out of the pool.
      const reach = Math.abs(dx) + q.w * 2.6;
      const wet = r * 0.74 > reach;
      const edge = wet ? y + Math.sqrt((r * 0.9) ** 2 - reach * reach) * 0.94 : y;
      // Before the pool reaches a drip it waits as a dot inside the pool
      const ran = wet ? clamp((r * 0.74 - reach) / (far * 0.42)) ** 0.8 * q.v : 0;
      d += ran > 0 ? drip(q.x, edge - q.w * 1.5, edge + q.run * Math.min(1, ran * 1.7), q.w * clamp(ran * 8)) : drip(x, y - 1, y + 1, 0.5);
    }
    for (const q of drops) {
      const p = clamp((t - q.at) / 0.34);
      const e = 1 - (1 - p) ** 3;
      d += drop(x + q.dx * q.d * e, y + q.dy * q.d * e + 90 * unit * p * p, q.r * clamp(p * 5) + 0.1);
    }
    return `path("${d}")`;
  });
}

const subs = new Set<() => void>();
export const onTheme = (l: () => void) => (subs.add(l), () => void subs.delete(l));
export const isDark = () => document.documentElement.dataset.theme === "dark";

/** The phone browser's own bar follows the site's theme, not the phone's */
export const paintBar = () => document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", isDark() ? "#0b1a2b" : "#a3c3e8"));

function swap(dark: boolean) {
  const root = document.documentElement;
  // Colours must land at once, or the ink would reveal a page that is still fading
  root.dataset.swap = "";
  root.dataset.theme = dark ? "dark" : "light";
  try { sessionStorage.setItem("theme", dark ? "dark" : "light"); } catch { /* storage blocked */ }
  paintBar();
  flushSync(() => subs.forEach((l) => l()));
  requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.swap));
}

let running: ViewTransition | null = null;

export function spillTheme(x: number, y: number) {
  const dark = !isDark();
  const root = document.documentElement;
  running?.skipTransition();
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return swap(dark);
  root.dataset.ink = "";
  const vt = document.startViewTransition(() => swap(dark));
  running = vt;
  vt.ready.then(() => {
    root.animate({ clipPath: inkFrames(x, y, innerWidth, innerHeight) }, { duration: MS, easing: "linear", fill: "both", pseudoElement: "::view-transition-new(root)" });
  }).catch(() => { /* skipped: the new theme is simply there */ });
  vt.finished.finally(() => { if (running === vt) { running = null; delete root.dataset.ink; } });
}
