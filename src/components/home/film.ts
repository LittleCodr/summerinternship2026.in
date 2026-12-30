/**
 * The snow film, scrubbed by scroll. One dot per listing.
 * Act 1: it falls. Act 2: a 3D India flies in and the snow lands on it. Act 3: it drifts up against its deadline.
 */
import { crystalPath } from "@/lib/crystal";
import { MAP_H, MAP_W } from "@/lib/geo.mjs";
import type { MapData, MapPlace } from "@/lib/map";
import { createLand, onLand, rings, toMap, toScreen, type Cam } from "./land";

export type FilmData = {
  /** For every listing: index into the map's places, or -1 if it isn't tied to one */
  at: number[];
  /** For every listing: index into weeks */
  week: number[];
  weeks: { label: string; n: number }[];
  /** Which week to paint in the accent colour */
  hot: number;
};
type Box = [number, number, number, number];
type Crystal = MapPlace & { slot: number; sum: number; lead: string; ok: 1 | undefined; okSum: boolean; px: number; py: number; r: number; tx: number; ty: number; tr: number; spin: number };

/** When each part of act 2 and 3 happens, as a share of the film */
const T = { land: [0.1, 0.42], settle: [0.17, 0.4], grow: [0.27, 0.45], out: [0.72, 0.85], stack: [0.74, 0.9], axis: [0.87, 0.93], use: [0.38, 0.735] };

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const span = (p: number, [a, b]: number[]) => clamp((p - a) / (b - a));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t: number) => 1 - (1 - t) ** 3;
const hash = (n: number) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };

export type FilmEvents = { hot: (code: string | null, x: number, y: number) => void; press: (code: string | null, town?: string) => void; tip: (text: string, x: number, y: number) => void };
export type Film = ReturnType<typeof createFilm>;

export function createFilm(canvas: HTMLCanvasElement, glass: HTMLCanvasElement, tags: HTMLElement, data: FilmData, map: MapData, on: FilmEvents) {
  const ctx = canvas.getContext("2d")!;
  const slotOf = new Map(map.states.map((s, i) => [s.c, i]));
  const most = Math.max(...map.states.map((s) => s.n));
  const flakes = data.at.map((_, i) => ({ x: hash(i), y: hash(i + 0.5), size: 0.7 + hash(i + 0.25) ** 3 * 3.4, speed: 0.018 + hash(i + 0.7) * 0.04, phase: hash(i + 0.9) * 6.28, wait: hash(i + 0.33), cx: 0, cy: 0 }));
  const isBig = new Set(flakes.map((f, i) => [f, i] as const).filter(([f]) => f.size > 2.7).slice(0, 56).map(([, i]) => i));
  const art = Array.from({ length: 6 }, (_, k) => new Path2D(crystalPath(`film-${k}`)));
  const sprites = art.map((path) => {
    const c = document.createElement("canvas");
    c.width = c.height = 96;
    const g = c.getContext("2d")!;
    g.translate(48, 48); g.scale(0.46, 0.46);
    g.strokeStyle = "white"; g.lineWidth = 6; g.lineCap = "round";
    g.stroke(path);
    return c;
  });

  const sums = new Map<string, { n: number; ok: boolean }>();
  for (const p of map.places) { const k = p.lead || p.k, c = sums.get(k) || { n: 0, ok: false }; sums.set(k, { n: c.n + p.n, ok: c.ok || Boolean(p.ok) }); }
  const spots: Crystal[] = map.places.map((p) => ({ ...p, slot: slotOf.get(p.s)!, lead: p.lead || p.k, ok: p.ok, sum: p.lead ? 0 : sums.get(p.k)!.n, okSum: Boolean(sums.get(p.k)?.ok), px: p.x, py: p.y, r: 0, tx: p.x, ty: p.y, tr: 0, spin: 0 }));
  const spot = new Map(spots.map((c) => [c.k, c]));

  let w = 0, h = 0, dpr = 1, cell = 7, floor = 0, small = false, font = "sans-serif";
  let columns: { x: number; w: number; top: number }[] = [];
  let land: ReturnType<typeof createLand> = null;
  let shapes: { c: string; slot: number; rings: [number, number][][]; box: Box }[] = [];
  let parts: { name: string; rings: [number, number][][] }[] = [];
  const st = new Float32Array(36 * 4);
  const lift = new Float32Array(36), glow = new Float32Array(36), dim = new Float32Array(36);

  let open: string | null = null, hot: string | null = null, town: string | null = null, p = 0, last = 0;
  let cam: Cam = { x: MAP_W / 2, y: MAP_H / 2, s: 0.5, tilt: 1, yaw: 0, cx: 0, cy: 0 };
  let from: Cam = { ...cam }, move = 1;
  const lean = { x: 0, y: 0, tx: 0, ty: 0 };
  let named: { c: Crystal; el: HTMLElement; side: number; w: number }[] = [], namedFor = "";

  fetch("/geo/india.json").then((r) => r.json()).then((d: { s: [string, string, Box][] }) => {
    shapes = d.s.map(([c, path, box]) => ({ c, slot: slotOf.get(c)!, rings: rings(path), box }));
    land = createLand(glass, shapes);
  }).catch(() => {});

  /** The part of the screen the map may use, clear of the words */
  const room = () => (small ? { x: 6, y: 76, w: w - 12, h: h * 0.47 } : { x: Math.max(w * 0.4, 540), y: 84, w: w - Math.max(w * 0.4, 540) - 24, h: h - 120 });
  const settled = () => p > T.land[1] - 0.02 && p < T.use[1];

  /** Where the scroll alone puts the camera */
  function scrolled(): Cam {
    const b = room();
    const s = Math.min(b.w / 1010, b.h / (small ? 960 : 860));
    const a = out(span(p, T.land)), z = ease(span(p, T.out)), turn = span(p, [T.land[1], T.out[0]]);
    return {
      x: MAP_W / 2, y: MAP_H / 2,
      s: s * mix(2.1, 1, a) * mix(1, 0.8, z),
      tilt: mix(1.36, 0.86, a) - turn * 0.1 + z * 0.5,
      yaw: mix(-1.6, -0.3, a) + turn * 0.56 + z * 0.7,
      cx: b.x + b.w / 2, cy: b.y + b.h * 0.51 + (1 - a) * h * 0.75 + z * h * 1.05,
    };
  }
  function closeUp(code: string): Cam {
    const b = room(), q = shapes.find((x) => x.c === code)?.box || [0, 0, MAP_W, MAP_H];
    // Puducherry is four small places far apart, so go to the main two
    const [x0, y0, x1, y1] = code === "py" ? [474, 868, 502, 925] : q;
    const s = Math.min((b.w * 0.8) / (x1 - x0), (b.h * 0.86) / (y1 - y0));
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, s, tilt: 0.56, yaw: -0.1, cx: b.x + b.w / 2, cy: b.y + b.h * 0.53 };
  }

  /** Decide which crystals show and how big, then push apart any that touch */
  function arrange() {
    const s = open ? closeUp(open).s : scrolled().s || 1, u = small ? 0.62 : Math.min(1.1, Math.max(0.8, h / 860));
    const set = spots.filter((c) => (open ? c.s === open : c.sum));
    for (const c of spots) { const l = spot.get(c.lead)!; c.tr = 0; c.tx = l.x; c.ty = l.y; }
    for (const c of set) { c.tx = c.x; c.ty = c.y; c.tr = (open ? 12 + 3 * Math.sqrt(Math.min(c.n, 150)) : 6 + 2.05 * Math.sqrt(c.sum)) * u; }
    for (let i = 0; i < 80; i++) for (let a = 0; a < set.length; a++) {
      const A = set[a];
      for (let b = a + 1; b < set.length; b++) {
        const B = set[b], dx = B.tx - A.tx || 0.01, dy = B.ty - A.ty || 0.01, d = Math.hypot(dx, dy), want = (A.tr + B.tr + 2) / s;
        if (d >= want) continue;
        const k = ((want - d) / d) * 0.5, share = B.tr / (A.tr + B.tr);
        A.tx -= dx * k * share; A.ty -= dy * k * share; B.tx += dx * k * (1 - share); B.ty += dy * k * (1 - share);
      }
      A.tx += (A.x - A.tx) * 0.03; A.ty += (A.y - A.ty) * 0.03;
    }
  }

  function layout() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = w * dpr; canvas.height = h * dpr;
    small = w < 1000;
    font = getComputedStyle(canvas).fontFamily;
    namedFor = "";
    arrange();
    // Act 3. One column a week, stacked like a drift.
    const tight = w < 760;
    const left = tight ? 14 : Math.max(w * 0.36, 460), right = tight ? 14 : 48;
    const wide = (w - left - right) / data.weeks.length;
    const top = Math.max(...data.weeks.map((x) => x.n));
    const tall = tight ? h * 0.46 : h * 0.6;
    floor = tight ? h * 0.6 : h - 142;
    // The largest cell for which the tallest drift still fits its column and the height available
    cell = 14;
    while (cell > 1.6 && Math.ceil(top / Math.max(1, Math.floor((wide * 0.86) / cell))) * cell > tall) cell -= 0.1;
    const per = Math.max(1, Math.floor((wide * 0.86) / cell));
    columns = data.weeks.map((x, i) => ({ x: left + wide * i, w: wide, top: floor - Math.ceil(x.n / per) * cell }));
    const fill = new Map<number, number>();
    flakes.forEach((f, i) => {
      const wk = data.week[i], j = fill.get(wk) || 0;
      fill.set(wk, j + 1);
      f.cx = columns[wk].x + ((wide * 0.86) % cell) / 2 + (j % per) * cell + cell / 2;
      f.cy = floor - Math.floor(j / per) * cell - cell / 2;
    });
  }

  const high = (slot: number) => st[slot * 4];
  const at = (c: Crystal, up = 0) => toScreen(cam, h, c.px, c.py, high(c.slot) + up / cam.s);

  /** Town names sit beside their crystal. One that would cover another is left out; the panel has them all. */
  function label() {
    const key = `${open}|${w}|${h}`;
    const ready = settled() && move >= 1 && land;
    tags.dataset.on = ready ? "1" : "";
    if (!ready) { namedFor = ""; return; }
    if (namedFor !== key) {
      namedFor = key;
      const set = spots.filter((c) => c.tr).sort((a, b) => (open ? b.n - a.n : b.sum - a.sum));
      const size = small ? 13 : 15, taken: Box[] = set.filter((c) => c.tr > 9).map((c) => { const [x, y] = at(c); return [x - c.tr, y - c.tr * 0.8, x + c.tr, y + c.tr * 0.8]; });
      const count = taken.length;
      tags.textContent = "";
      named = [];
      for (const c of set) {
        if (named.length >= (open ? 16 : small ? 5 : 10)) break;
        const n = open ? c.n : c.sum, text = !open && c.sum > c.n ? `${c.name} area` : c.name, wide = (text.length + String(n).length + 1) * size * 0.57 + 6;
        const [x, y] = at(c);
        // The busiest places always get a name, even across a few small flakes
        const side = (n >= 60 ? [1, -1, 2, -2] : [1, -1]).find((d) => {
          const a = d > 0 ? x + c.tr + 4 : x - c.tr - 4 - wide, q: Box = [a, y - size * 0.7, a + wide, y + size * 0.7];
          if (a < 4 || a + wide > w - 4 || taken.some((t, i) => (Math.abs(d) < 2 || i >= count) && q[0] < t[2] && q[2] > t[0] && q[1] < t[3] && q[3] > t[1])) return false;
          taken.push(q);
          return true;
        });
        if (!side) continue;
        const el = document.createElement("span"), b = document.createElement("b");
        el.textContent = `${text} `; b.textContent = String(n); el.append(b);
        tags.append(el);
        named.push({ c, el, side, w: wide });
      }
    }
    for (const t of named) { const [x, y] = at(t.c); t.el.style.transform = `translate(${t.side > 0 ? x + t.c.tr + 4 : x - t.c.tr - 4}px, ${y}px) translate(${t.side > 0 ? 0 : -100}%, -50%)`; }
  }

  function draw(progress: number, t: number, drift: number) {
    if (!w) return;
    const dt = Math.min(0.05, Math.max(0, t - last)); last = t; p = progress;
    if (open && (p < T.use[0] - 0.04 || p > T.use[1])) on.press(null);
    const near = (rate: number) => 1 - Math.exp(-dt * rate);

    move = Math.min(1, move + dt / 1.25);
    lean.x += (lean.tx - lean.x) * near(5); lean.y += (lean.ty - lean.y) * near(5);
    const to = open ? closeUp(open) : scrolled(), q = ease(move);
    if (q < 1) {
      // Zoom at a steady rate towards a fixed point, the way a real camera pushes in
      const s = from.s * (to.s / from.s) ** q, flat = Math.abs(from.s - to.s) / to.s < 0.03;
      const g = flat ? q : (1 / from.s - 1 / s) / (1 / from.s - 1 / to.s);
      cam = { s, x: mix(from.x, to.x, g), y: mix(from.y, to.y, g), tilt: mix(from.tilt, to.tilt, q) - Math.sin(q * Math.PI) * 0.16, yaw: mix(from.yaw, to.yaw, q), cx: mix(from.cx, to.cx, q), cy: mix(from.cy, to.cy, q) };
    } else cam = to;
    cam.yaw += lean.x * 0.13; cam.tilt += lean.y * 0.08;

    const grow = out(span(p, T.grow));
    for (const s of map.states) {
      const i = slotOf.get(s.c)!, k = Math.sqrt(s.n / most), near8 = near(8);
      const px = open ? (s.c === open ? 26 : 5) : 8 + (small ? 40 : 96) * k ** 1.25 * grow + (hot === s.c ? 12 : 0);
      lift[i] += (px - lift[i]) * near8;
      glow[i] += (Number(hot === s.c) - glow[i]) * near(12);
      dim[i] += ((open && s.c !== open ? (hot === s.c ? 0.5 : 0.86) : 0) - dim[i]) * near8;
      st.set([lift[i] / cam.s, open === s.c ? 0.55 : k, glow[i], dim[i]], i * 4);
    }
    const shown = p > T.land[0] && p < T.out[1];
    glass.style.visibility = shown ? "" : "hidden";
    if (shown) land?.draw(cam, st, w, h, dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const settle = span(p, T.settle), stack = span(p, T.stack), dotC = cell * 0.42, leaving = 1 - span(p, [T.out[0], T.out[0] + 0.04]);

    const sky = room(), calm = ease(settle);
    // Crystals lie flat on the ice, so they turn and tilt with it
    const landed = ease(clamp(settle * 1.25 - 0.2)) * leaving;
    for (let i = 0; i < spots.length; i++) {
      const c = spots[i], go = near(6);
      c.px += (c.tx - c.px) * go; c.py += (c.ty - c.py) * go; c.r += (c.tr - c.r) * go;
      const r = c.r * landed;
      if (r < 0.6) continue;
      const up = 5 + Math.sin(t * 1.3 + i) * 1.6, [x, y] = at(c, up), [gx, gy] = at(c, 0);
      const spin = t * 0.16 * (i % 2 ? 1 : -1) + i, C = Math.cos(spin), S = Math.sin(spin), flat = Math.cos(cam.tilt), m = r / 88;
      for (const [ox, oy, ink, alpha] of [[gx, gy + 2, "#0a2342", 0.55], [x, y, (open ? c.ok : c.okSum) ? "#caf240" : "white", town && open && town !== c.k ? 0.35 : 1]] as const) {
        ctx.setTransform(dpr * m * C, dpr * m * S * flat, -dpr * m * S, dpr * m * C * flat, ox * dpr, oy * dpr);
        ctx.globalAlpha = alpha * Math.min(1, landed * 2);
        ctx.strokeStyle = ink; ctx.lineWidth = r < 14 ? 13 : 9; ctx.lineCap = "round";
        ctx.stroke(art[i % 6]);
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const white = new Path2D(), lime = new Path2D(), hotness = span(p, [T.axis[0], T.axis[1]]);
    flakes.forEach((f, i) => {
      const a = ease(clamp(settle * 1.7 - f.wait * 0.7)), b = ease(clamp(stack * 1.8 - f.wait * 0.8)), home = data.at[i];
      const free = home < 0;
      if (!free && a >= 1 && b <= 0) return; // it has become part of a crystal
      const fall = (((f.y + t * f.speed + drift * (0.3 + f.speed * 8)) % 1.12) + 1.12) % 1.12 - 0.06;
      const ax = f.x * (w + 80) - 40 + Math.sin(t * 0.5 + f.phase) * 16 * f.size * 0.5, ay = fall * h;
      // Work from home never lands. It keeps drifting over the map, clear of the words.
      let x = free ? mix(ax, sky.x + f.x * sky.w, calm) : ax, y = free && small ? mix(ay, fall * (sky.y + sky.h), calm) : ay, s = f.size;
      if (!free) {
        const c = spots[home], [bx, by] = at(c.sum ? c : spot.get(c.lead)!);
        x = mix(ax, bx, a); y = mix(ay, by, a); s = mix(f.size, 1.2, a);
      }
      if (b > 0) { x = mix(x, f.cx, b); y = mix(y, f.cy, b) - Math.sin(b * Math.PI) * 60 * f.wait; s = mix(s, dotC, b); }
      const still = free ? b : Math.max(a, b);
      if (isBig.has(i) && still < 0.9) {
        const z = s * 9 * (1 - still) + s * 2 * still;
        ctx.globalAlpha = (1 - still) * 0.9 + 0.1;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.12 * (i % 2 ? 1 : -1) + f.phase);
        ctx.drawImage(sprites[i % 6], -z / 2, -z / 2, z, z);
        ctx.restore();
        return;
      }
      const path = data.week[i] === data.hot && hotness > 0 ? lime : white;
      path.moveTo(x + s, y);
      path.arc(x, y, s, 0, 6.2832);
    });
    ctx.globalAlpha = 0.94;
    ctx.fillStyle = "white";
    ctx.fill(white);
    if (hotness > 0) { ctx.fill(lime); ctx.globalAlpha = hotness; ctx.fillStyle = "#caf240"; ctx.fill(lime); }
    if (hotness > 0) {
      const tight = w < 760;
      ctx.textAlign = "center";
      data.weeks.forEach((wk, i) => {
        const c = columns[i], mid = c.x + c.w * 0.43;
        ctx.fillStyle = i === data.hot ? "#caf240" : "white";
        ctx.font = `600 ${tight ? 11 : 15}px ${font}`;
        if (wk.n) ctx.fillText(String(wk.n), mid, c.top - 8);
        ctx.fillStyle = "#c3d4e6";
        ctx.font = `500 ${tight ? 10 : 14}px ${font}`;
        if (!tight || i % 2 === 0) ctx.fillText(wk.label, mid, floor + (tight ? 16 : 22));
      });
      ctx.fillStyle = "rgb(255 255 255 / .35)";
      ctx.fillRect(columns[0].x, floor + 2, columns.at(-1)!.x + columns[0].w * 0.86 - columns[0].x, 1);
    }
    ctx.globalAlpha = 1;
    label();
  }

  /** The tallest state under the pointer. Tiny ones get a generous margin. */
  function under(px: number, py: number) {
    if (!land || p < T.use[0] || p > T.use[1]) return null;
    const hits = shapes.filter((x) => { const [mx, my] = toMap(cam, h, px, py, high(x.slot)); return onLand(x.rings, mx, my); }).sort((a, b) => high(b.slot) - high(a.slot));
    if (!open) for (const c of ["dl", "ch", "ga", "py", "sk", "an", "ld", "dn"]) {
      const x = shapes.find((s) => s.c === c)!, far = c === "an" || c === "ld" ? 24 : 9;
      if (x.rings.some((r) => { const [a, b] = toScreen(cam, h, r[0][0], r[0][1], high(x.slot)); return Math.hypot(a - px, b - py) < far; })) return c;
    }
    return hits[0]?.c ?? null;
  }
  const local = (e: PointerEvent | MouseEvent): [number, number] => { const r = glass.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const crystalAt = (x: number, y: number) => (open ? spots.find((c) => c.s === open && (() => { const [a, b] = at(c); return Math.hypot(a - x, b - y) < Math.max(18, c.r); })()) : undefined);
  const over = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const [x, y] = local(e);
    lean.tx = (x / w) * 2 - 1; lean.ty = (y / h) * 2 - 1;
    const c = under(x, y), dot = crystalAt(x, y);
    glass.style.cursor = c || dot ? "pointer" : "";
    if (c !== hot) set(c === open ? null : c);
    if (!open) return on.tip("", 0, 0);
    if (dot) return on.tip(`${dot.name}, ${dot.n} ${dot.n === 1 ? "internship" : "internships"}`, x, y);
    if (c && c !== open) return on.tip(`Go to ${map.states[slotOf.get(c)!].name}`, x, y);
    const [mx, my] = toMap(cam, h, x, y, high(slotOf.get(open)!));
    on.tip(parts.find((d) => onLand(d.rings, mx, my))?.name || "", x, y);
  };
  const leave = () => { lean.tx = lean.ty = 0; set(null); on.tip("", 0, 0); };
  const press = (e: MouseEvent) => {
    const [x, y] = local(e), dot = crystalAt(x, y);
    if (dot) return on.press(open, dot.k);
    // The state lit up under a mouse is the one meant, even if it has since risen away from the pointer
    const c = hot ?? under(x, y);
    if (c && c !== open) on.press(c);
  };
  function set(c: string | null) {
    hot = c;
    const x = c && !open && shapes.find((s) => s.c === c);
    if (!x) return on.hot(null, 0, 0);
    const [a, b] = toScreen(cam, h, (x.box[0] + x.box[2]) / 2, x.box[1], high(x.slot));
    on.hot(c, a, b);
  }
  glass.addEventListener("pointermove", over);
  glass.addEventListener("pointerleave", leave);
  glass.addEventListener("click", press);

  function go(code: string | null) {
    if (code === open) return;
    from = { ...cam }; move = 0; open = code; town = null; hot = null; parts = [];
    on.hot(null, 0, 0); on.tip("", 0, 0);
    namedFor = "";
    arrange();
    if (!code) { land?.detail(-1, null); return; }
    fetch(`/geo/${code}.json`).then((r) => r.json()).then((d: [string, string][]) => {
      if (open !== code) return;
      parts = d.map(([name, path]) => ({ name, rings: rings(path) }));
      land?.detail(slotOf.get(code)!, parts.map((x) => x.rings));
    }).catch(() => {});
  }
  layout();
  return {
    layout, draw, go, highlight: set, town: (k: string | null) => { town = k; }, ready: () => Boolean(land),
    end() { glass.removeEventListener("pointermove", over); glass.removeEventListener("pointerleave", leave); glass.removeEventListener("click", press); },
  };
}
