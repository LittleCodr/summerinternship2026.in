/**
 * The snow film, drawn live on a canvas and scrubbed by scroll. One dot per listing.
 * Act 1: it falls. Act 2: it settles over the cities. Act 3: it drifts up against its deadline.
 */
import { crystalPath } from "@/lib/crystal";

export type FilmData = {
  /** For every listing: index into cities, or -1 for remote, -2 for anywhere in India */
  at: number[];
  /** For every listing: index into weeks */
  week: number[];
  cities: { key: string; name: string; lat: number; lng: number; n: number }[];
  weeks: { label: string; n: number }[];
  /** Which week to paint in the accent colour */
  hot: number;
};

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const hash = (n: number) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };

export function createFilm(canvas: HTMLCanvasElement, data: FilmData, place: (key: string, x: number, y: number) => void) {
  const ctx = canvas.getContext("2d")!;
  const N = data.at.length;
  const flakes = Array.from({ length: N }, (_, i) => ({
    x: hash(i), y: hash(i + 0.5), size: 0.7 + hash(i + 0.25) ** 3 * 3.4, speed: 0.018 + hash(i + 0.7) * 0.04, phase: hash(i + 0.9) * 6.28, wait: hash(i + 0.33),
    bx: 0, by: 0, cx: 0, cy: 0,
  }));
  const big = flakes.map((f, i) => [f, i] as const).filter(([f]) => f.size > 2.7).slice(0, 56);
  const isBig = new Set(big.map(([, i]) => i));
  const sprites = Array.from({ length: 6 }, (_, k) => {
    const c = document.createElement("canvas");
    c.width = c.height = 96;
    const g = c.getContext("2d")!;
    g.translate(48, 48);
    g.scale(0.46, 0.46);
    g.strokeStyle = "white";
    g.lineWidth = 6;
    g.lineCap = "round";
    g.stroke(new Path2D(crystalPath(`film-${k}`)));
    return c;
  });
  let w = 0, h = 0, dpr = 1, r = 3, cell = 7, floor = 0, small = false, font = "sans-serif";
  let columns: { x: number; w: number; top: number }[] = [];

  function layout() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    small = w < 760;
    font = getComputedStyle(canvas).fontFamily;

    // Act 2. Real positions, then circles push apart until none overlap (a Dorling cartogram).
    const box = small ? { x: 0.04 * w, y: 76, w: 0.92 * w, h: h * 0.58 } : { x: Math.max(w * 0.36, 460), y: 84, w: w * 0.6 - 20, h: h - 150 };
    const k = Math.min(box.w / 27, box.h / 27);
    const ox = box.x + (box.w - 27 * k) / 2, oy = box.y + (box.h - 27 * k) / 2;
    const gap = k * (small ? 0.2 : 0.165);
    r = Math.max(1.15, gap * 0.52);
    const label = small ? 13 : 17;
    const nodes = [
      ...data.cities.map((c, i) => ({ i, key: c.key, name: c.name, x: ox + (c.lng - 68.5) * k * 0.94, y: oy + (35 - c.lat) * k, n: c.n })),
      { i: -1, key: "remote", name: "Remote", x: ox + 0.6 * k, y: oy + 22.2 * k, n: data.at.filter((a) => a === -1).length },
      { i: -2, key: "india", name: "Several cities", x: ox + 22 * k, y: oy + 20.5 * k, n: data.at.filter((a) => a === -2).length },
    ].map((n) => ({ ...n, hx: n.x, hy: n.y, r: gap * Math.sqrt(n.n) + 3, tag: n.n >= 8 }));
    for (let step = 0; step < 220; step++) {
      for (let a = 0; a < nodes.length; a++) {
        for (let b = a + 1; b < nodes.length; b++) {
          const A = nodes[a], B = nodes[b];
          // A labelled city also needs room for two lines of text underneath
          const la = A.tag ? label : 0, lb = B.tag ? label : 0;
          const dx = B.x - A.x || 0.01, dy = B.y + lb - (A.y + la) || 0.01;
          const want = A.r + B.r + la + lb + 4;
          const d = Math.hypot(dx, dy);
          if (d < want) {
            const push = ((want - d) / d) * 0.5;
            const share = B.n / (A.n + B.n);
            A.x -= dx * push * share * 1.6; A.y -= dy * push * share * 1.6;
            B.x += dx * push * (1 - share) * 1.6; B.y += dy * push * (1 - share) * 1.6;
          }
        }
        const n = nodes[a];
        n.x += (n.hx - n.x) * 0.03;
        n.y += (n.hy - n.y) * 0.03;
        const half = Math.max(n.r, n.tag ? n.name.length * (small ? 3.7 : 4.4) : 0) + 8; // the label may be wider than the cluster
        n.x = Math.min(w - half - 6, Math.max(small ? half : box.x + n.r - 40, n.x));
        n.y = Math.min(box.y + box.h - n.r - (n.tag ? 34 : 4), Math.max(box.y + n.r, n.y));
      }
    }
    const seen = new Map<number, number>();
    const where = new Map(nodes.map((n) => [n.i, n]));
    flakes.forEach((f, i) => {
      const n = where.get(data.at[i])!;
      const j = seen.get(data.at[i]) || 0;
      seen.set(data.at[i], j + 1);
      const rad = gap * Math.sqrt(j + 0.4);
      f.bx = n.x + Math.cos(j * GOLDEN) * rad;
      f.by = n.y + Math.sin(j * GOLDEN) * rad;
    });
    nodes.forEach((n) => { if (n.tag) place(n.key, n.x, n.y + n.r + 3); });

    // Act 3. One column a week, stacked like a drift.
    const left = small ? 14 : Math.max(w * 0.36, 460), right = small ? 14 : 48;
    const span = (w - left - right) / data.weeks.length;
    const most = Math.max(...data.weeks.map((x) => x.n));
    const room = small ? h * 0.46 : h * 0.6;
    floor = small ? h * 0.6 : h - 142;
    // The largest cell for which the tallest drift still fits its column and the height available
    cell = 14;
    while (cell > 1.6 && Math.ceil(most / Math.max(1, Math.floor((span * 0.86) / cell))) * cell > room) cell -= 0.1;
    const per = Math.max(1, Math.floor((span * 0.86) / cell));
    columns = data.weeks.map((x, i) => ({ x: left + span * i, w: span, top: floor - Math.ceil(x.n / per) * cell }));
    const fill = new Map<number, number>();
    flakes.forEach((f, i) => {
      const wk = data.week[i];
      const j = fill.get(wk) || 0;
      fill.set(wk, j + 1);
      f.cx = columns[wk].x + ((span * 0.86) % cell) / 2 + (j % per) * cell + cell / 2;
      f.cy = floor - Math.floor(j / per) * cell - cell / 2;
    });
  }

  function draw(p: number, t: number, drift: number) {
    if (!w) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const settle = clamp((p - 0.16) / 0.26);
    const stack = clamp((p - 0.6) / 0.24);
    const dotC = cell * 0.42;
    const white = new Path2D(), lime = new Path2D();
    const hotness = clamp((p - 0.78) / 0.08);
    flakes.forEach((f, i) => {
      const a = ease(clamp(settle * 1.7 - f.wait * 0.7));
      const b = ease(clamp(stack * 1.8 - f.wait * 0.8));
      let x: number, y: number, s: number;
      if (a < 1) {
        const fall = (((f.y + t * f.speed + drift * (0.3 + f.speed * 8)) % 1.12) + 1.12) % 1.12 - 0.06;
        const sx = f.x * (w + 80) - 40 + Math.sin(t * 0.5 + f.phase) * 16 * f.size * 0.5;
        x = sx + (f.bx - sx) * a;
        y = fall * h + (f.by - fall * h) * a;
        s = f.size + (r - f.size) * a;
      } else {
        x = f.bx + (f.cx - f.bx) * b;
        y = f.by + (f.cy - f.by) * b - Math.sin(b * Math.PI) * 60 * f.wait;
        s = r + (dotC - r) * b;
      }
      if (isBig.has(i) && a < 0.9) {
        const q = s * 9 * (1 - a) + s * 2 * a;
        ctx.globalAlpha = (1 - a) * 0.9 + 0.1;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * 0.12 * (i % 2 ? 1 : -1) + f.phase);
        ctx.drawImage(sprites[i % 6], -q / 2, -q / 2, q, q);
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
    if (hotness > 0) {
      ctx.fill(lime);
      ctx.globalAlpha = hotness;
      ctx.fillStyle = "#caf240";
      ctx.fill(lime);
    }
    const axis = clamp((p - 0.76) / 0.08);
    if (axis > 0) {
      ctx.globalAlpha = axis;
      ctx.textAlign = "center";
      data.weeks.forEach((wk, i) => {
        const c = columns[i], mid = c.x + c.w * 0.43;
        const hot = i === data.hot;
        ctx.fillStyle = hot ? "#caf240" : "white";
        ctx.font = `600 ${small ? 11 : 15}px ${font}`;
        if (wk.n) ctx.fillText(String(wk.n), mid, c.top - 8);
        ctx.fillStyle = "#c3d4e6";
        ctx.font = `500 ${small ? 10 : 14}px ${font}`;
        if (!small || i % 2 === 0) ctx.fillText(wk.label, mid, floor + (small ? 16 : 22));
      });
      ctx.fillStyle = "rgb(255 255 255 / .35)";
      ctx.fillRect(columns[0].x, floor + 2, columns.at(-1)!.x + columns[0].w * 0.86 - columns[0].x, 1);
    }
    ctx.globalAlpha = 1;
  }
  layout();
  return { layout, draw };
}
