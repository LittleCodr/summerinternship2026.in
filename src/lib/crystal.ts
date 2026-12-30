/**
 * Every listing has its own snow crystal, grown from its id. The same id always grows
 * the same crystal, so a listing is recognisable on a card, in quick look and on its page.
 */
function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/** Path data for a crystal inside a 200 x 200 box centred on 0,0. */
export function crystalPath(seed: string): string {
  const r = rng(seed);
  const reach = 78 + r() * 14;
  const n = 3 + Math.floor(r() * 3);
  const lean = (50 + r() * 16) * (Math.PI / 180);
  const arm: number[][] = [[0, 0, reach, 0]];
  for (let i = 0; i < n; i++) {
    const at = reach * (0.24 + (0.66 * i) / (n - 1));
    const len = (10 + r() * 22) * (1 - (at / reach) * 0.42);
    const dx = Math.cos(lean) * len;
    const dy = Math.sin(lean) * len;
    arm.push([at, 0, at + dx, dy], [at, 0, at + dx, -dy]);
    if (r() > 0.55 && len > 15) {
      const m = 0.58;
      arm.push([at + dx * m, dy * m, at + dx * m + len * 0.32, dy * m], [at + dx * m, -dy * m, at + dx * m + len * 0.32, -dy * m]);
    }
  }
  const core = 9 + r() * 13;
  const plate = r() > 0.4 ? core + 9 + r() * 12 : 0;
  let d = "";
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3 - Math.PI / 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const p = (x: number, y: number) => `${Math.round(x * c - y * s)} ${Math.round(x * s + y * c)}`;
    for (const [x1, y1, x2, y2] of arm) d += `M${p(x1, y1)}L${p(x2, y2)}`;
  }
  for (const rad of [core, plate]) {
    if (!rad) continue;
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 - Math.PI / 2;
      d += `${k ? "L" : "M"}${Math.round(Math.cos(a) * rad)} ${Math.round(Math.sin(a) * rad)}`;
    }
    d += "Z";
  }
  return d;
}
