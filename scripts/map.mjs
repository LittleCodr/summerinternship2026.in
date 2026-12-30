/**
 * Makes the map files in public/geo from the open district outlines of India.
 * Only needed when the outlines change: node scripts/map.mjs <districts.json> <path to mapshaper>
 * Source: github.com/datta07/INDIAN-SHAPEFILES (MIT), with each feature tagged { st: "kl", n: "Kollam" }.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MAP_H, MAP_W, project } from "../src/lib/geo.mjs";
import { STATES } from "../src/lib/states.mjs";

const [src, mapshaper] = process.argv.slice(2);
const out = new URL("../public/geo/", import.meta.url);
const tmp = mkdtempSync(join(tmpdir(), "map-"));
mkdirSync(out, { recursive: true });
const run = (...args) => execFileSync(mapshaper, args, { stdio: "inherit", env: { ...process.env, NODE_OPTIONS: "--max-old-space-size=6000" } });
// Islands and city-sized places keep more detail, because the map zooms in much further on them
const small = ["dl", "ch", "ga", "py", "dn", "ld", "sk", "tr", "an"];
const isSmall = `${JSON.stringify(small)}.includes(st)`;
run(src, "-filter", `!${isSmall}`, "-simplify", "weighted", "interval=1500", "keep-shapes", "-clean", "-o", join(tmp, "d.json"));
run(src, "-filter", isSmall, "-simplify", "weighted", "interval=160", "keep-shapes", "-clean", "-o", join(tmp, "small.json"));
run(src, "-simplify", "weighted", "2.2%", "keep-shapes", "-clean", "-dissolve", "st", "-simplify", "weighted", "16%", "keep-shapes", "-o", join(tmp, "s.json"));

const load = (f) => { const g = JSON.parse(readFileSync(join(tmp, f), "utf8")); return g.features || g.geometries; };
const rings = (g) => (g.type === "Polygon" ? [g.coordinates] : g.coordinates).flat();
function shape(g, dp) {
  const q = 10 ** dp, round = (v) => Math.round(v * q) / q;
  const box = [1e9, 1e9, -1e9, -1e9];
  let d = "";
  for (const ring of rings(g)) {
    let px = 0, py = 0, part = "", n = 0;
    ring.slice(0, -1).forEach(([lng, lat], i) => {
      const [x, y] = project(lng, lat).map(round);
      box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
      if (i && x === px && y === py) return;
      part += i ? `${n++ ? " " : "l"}${round(x - px)} ${round(y - py)}` : `M${x} ${y}`;
      px = x; py = y;
    });
    d += `${part}z`;
  }
  return { d: d.replace(/ -/g, "-"), box: box.map((v) => Math.round(v * 100) / 100) };
}

const states = load("s.json").map((f) => ({ c: f.properties.st, ...shape(f.geometry, 1) }));
const missing = STATES.filter((s) => !states.some((x) => x.c === s.code)).map((s) => s.code);
if (missing.length) throw new Error(`No outline for ${missing}`);
const byState = new Map();
for (const f of [...load("d.json"), ...load("small.json")]) {
  if (!f.geometry) continue;
  const l = byState.get(f.properties.st) || [];
  const { d, box } = shape(f.geometry, small.includes(f.properties.st) ? 2 : 1);
  l.push([f.properties.n, d, box]);
  byState.set(f.properties.st, l);
}
for (const [c, l] of byState) {
  writeFileSync(new URL(`${c}.json`, out), JSON.stringify(l.map(([n, d]) => [n, d])));
  // Frame each state on its detailed outline
  const b = l.reduce((a, [, , x]) => [Math.min(a[0], x[0]), Math.min(a[1], x[1]), Math.max(a[2], x[2]), Math.max(a[3], x[3])], [1e9, 1e9, -1e9, -1e9]);
  states.find((s) => s.c === c).box = b;
}
writeFileSync(new URL("india.json", out), JSON.stringify({ w: MAP_W, h: MAP_H, s: states.map(({ c, d, box }) => [c, d, box]) }));
const all = states.map((s) => s.box);
console.log("bounds", Math.min(...all.map((b) => b[0])), Math.min(...all.map((b) => b[1])), Math.max(...all.map((b) => b[2])), Math.max(...all.map((b) => b[3])));
