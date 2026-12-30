/** The 3D land: India as slabs of ice, one per state, drawn with plain WebGL. */
import earcut from "earcut";

type Pt = [number, number];
type Shape = { slot: number; rings: Pt[][] };
/** Looks at (x, y) on the map from above, tilted back and turned. (cx, cy) is where that point lands on screen. */
export type Cam = { x: number; y: number; s: number; tilt: number; yaw: number; cx: number; cy: number };

const SLOTS = 36;
const LENS = 1.7;

export function rings(d: string): Pt[][] {
  return d.split("z").filter(Boolean).map((part) => {
    const v = (part.match(/-?\d*\.?\d+/g) || []).map(Number);
    let x = 0, y = 0;
    const out: Pt[] = [];
    for (let i = 0; i + 1 < v.length; i += 2) { x += v[i]; y += v[i + 1]; out.push([x, y]); }
    return out;
  }).filter((r) => r.length > 2);
}
const area = (r: Pt[]) => r.reduce((a, [x, y], i) => { const [p, q] = r[(i || r.length) - 1]; return a + p * y - x * q; }, 0) / 2;
export const inside = (r: Pt[], x: number, y: number) => {
  let hit = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) hit = !hit;
  return hit;
};
/** Odd number of rings around a point means it is on land, so holes work themselves out */
export const onLand = (rs: Pt[][], x: number, y: number) => rs.reduce((n, r) => n + Number(inside(r, x, y)), 0) % 2 === 1;

function mesh(shapes: Shape[]) {
  const tri: number[] = [], line: number[] = [];
  for (const { slot, rings: rs } of shapes) {
    const sign = Math.sign(area(rs.reduce((a, b) => (Math.abs(area(b)) > Math.abs(area(a)) ? b : a))));
    const outer = rs.filter((r) => Math.sign(area(r)) === sign), holes = rs.filter((r) => Math.sign(area(r)) !== sign);
    for (const o of outer) {
      const mine = holes.filter((h) => inside(o, h[0][0], h[0][1]));
      const flat = [o, ...mine].flat();
      let at = o.length;
      const cuts = mine.map((h) => { const c = at; at += h.length; return c; });
      for (const i of earcut(flat.flat(), cuts)) tri.push(flat[i][0], flat[i][1], 1, slot, 0, 0);
    }
    for (const r of rs) {
      const out = Math.sign(area(r));
      r.forEach(([x, y], i) => {
        const [u, v] = r[(i + 1) % r.length], len = Math.hypot(u - x, v - y) || 1;
        const nx = ((v - y) / len) * out, ny = (-(u - x) / len) * out;
        for (const [a, b, z] of [[x, y, 0], [u, v, 0], [x, y, 1], [x, y, 1], [u, v, 0], [u, v, 1]]) tri.push(a, b, z, slot, nx, ny);
        line.push(x, y, 1, slot, 0, 0, u, v, 1, slot, 0, 0);
      });
    }
  }
  return { tri: new Float32Array(tri), line: new Float32Array(line) };
}

const VERT = `
attribute vec4 a; attribute vec2 n;
uniform vec4 st[${SLOTS}]; uniform vec4 eye; uniform vec4 turn; uniform vec2 view; uniform vec2 shiftc; uniform vec3 shift;
varying vec4 v; varying vec3 q;
void main() {
  vec4 k = st[int(a.w + .5)];
  float z = a.z * k.x * (1. - step(.5, shift.z)) + shift.x;
  vec2 d = a.xy + vec2(shift.y) - eye.xy;
  float rx = d.x * turn.x - d.y * turn.y, ry = d.x * turn.y + d.y * turn.x;
  float yy = ry * turn.z - z * turn.w, w = eye.z - ry * turn.w - z * turn.z;
  float F = eye.w, near = eye.z * .08, far = eye.z * 6.;
  gl_Position = vec4((shiftc.x * w + F * rx) / view.x, -(shiftc.y * w + F * yy) / view.y, ((far + near) * w - 2. * far * near) / (far - near), w);
  vec2 m = vec2(n.x * turn.x - n.y * turn.y, n.x * turn.y + n.y * turn.x);
  v = k; q = vec3(m, a.z);
}`;
const FRAG = `
precision mediump float;
varying vec4 v; varying vec3 q; uniform vec4 ink;
void main() {
  if (ink.a > 0.) { gl_FragColor = vec4(ink.rgb * ink.a, ink.a); return; }
  vec3 c = mix(vec3(.175, .345, .56), vec3(.3, .63, .96), v.y);
  c = mix(c, vec3(.82, .92, 1.), v.z * .42);
  float side = step(.01, dot(q.xy, q.xy));
  float lit = .36 + .26 * max(0., dot(q.xy, normalize(vec2(-.75, .66)))) + .12 * q.z;
  c = mix(c, c * lit, side);
  c = mix(c, vec3(.085, .2, .36), v.w);
  gl_FragColor = vec4(c, 1.);
}`;

export function createLand(canvas: HTMLCanvasElement, states: Shape[]) {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: true });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const u = { st: U("st"), eye: U("eye"), turn: U("turn"), view: U("view"), shift: U("shift"), shiftc: U("shiftc"), ink: U("ink") };
  const A = gl.getAttribLocation(prog, "a"), NN = gl.getAttribLocation(prog, "n");
  gl.enableVertexAttribArray(A); gl.enableVertexAttribArray(NN);
  type Buf = { b: WebGLBuffer; n: number };
  const load = (d: Float32Array): Buf => { const b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return { b, n: d.length / 6 }; };
  const paint = (m: Buf, mode: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
    gl.vertexAttribPointer(A, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(NN, 2, gl.FLOAT, false, 24, 16);
    gl.drawArrays(mode, 0, m.n);
  };
  const make = (s: Shape[]) => { const m = mesh(s); return { tri: load(m.tri), line: load(m.line) }; };
  // One mesh per state, so a state can be swapped for its detailed outline
  const base = states.map((s) => ({ slot: s.slot, ...make([s]) }));
  let fine: { slot: number; tri: Buf; line: Buf } | null = null;
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return {
    /** Swap one state for its districts, or put the plain one back */
    detail(slot: number, shapes: Pt[][][] | null) {
      if (fine) { gl.deleteBuffer(fine.tri.b); gl.deleteBuffer(fine.line.b); }
      fine = shapes ? { slot, ...make(shapes.filter((r) => r.length).map((r) => ({ slot, rings: r }))) } : null;
    },
    /** st holds four numbers a state: height in map units, how much work, hover, dimmed */
    draw(cam: Cam, st: Float32Array, w: number, h: number, dpr: number) {
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const F = LENS * h, D = F / cam.s;
      gl.uniform4fv(u.st, st);
      gl.uniform4f(u.eye, cam.x, cam.y, D, F);
      gl.uniform4f(u.turn, Math.cos(cam.yaw), Math.sin(cam.yaw), Math.cos(cam.tilt), Math.sin(cam.tilt));
      gl.uniform2f(u.view, w / 2, h / 2);
      gl.uniform2f(u.shiftc, cam.cx - w / 2, cam.cy - h / 2);
      const all = [...base.filter((b) => b.slot !== fine?.slot), ...(fine ? [fine] : [])];
      // Shadow on the ground
      gl.depthMask(false);
      gl.uniform3f(u.shift, -26 / cam.s, 16 / cam.s, 1);
      gl.uniform4f(u.ink, 0.02, 0.07, 0.15, 0.5);
      gl.disable(gl.BLEND);
      all.forEach((b) => paint(b.tri, gl.TRIANGLES));
      gl.enable(gl.BLEND);
      gl.depthMask(true);
      gl.uniform3f(u.shift, 0, 0, 0);
      gl.uniform4f(u.ink, 0, 0, 0, 0);
      all.forEach((b) => paint(b.tri, gl.TRIANGLES));
      gl.uniform3f(u.shift, 0.6 / cam.s, 0, 0);
      gl.uniform4f(u.ink, 0.86, 0.94, 1, 0.42);
      all.forEach((b) => paint(b.line, gl.LINES));
    },
    end() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}

/** Where a point on the map, z above the ground, lands on screen */
export function toScreen(c: Cam, h: number, x: number, y: number, z: number): [number, number, number] {
  const F = LENS * h, C = Math.cos(c.yaw), S = Math.sin(c.yaw), dx = x - c.x, dy = y - c.y;
  const rx = dx * C - dy * S, ry = dx * S + dy * C;
  const k = F / Math.max(1e-3, F / c.s - ry * Math.sin(c.tilt) - z * Math.cos(c.tilt));
  return [c.cx + rx * k, c.cy + (ry * Math.cos(c.tilt) - z * Math.sin(c.tilt)) * k, k];
}
/** The point on the map under the pointer, at height z */
export function toMap(c: Cam, h: number, px: number, py: number, z: number): Pt {
  const F = LENS * h, D = F / c.s, u = (px - c.cx) / F, v = (py - c.cy) / F, C = Math.cos(c.tilt), S = Math.sin(c.tilt);
  const ry = (v * (D - z * C) + z * S) / (C + v * S), rx = u * (D - ry * S - z * C);
  const yc = Math.cos(c.yaw), ys = Math.sin(c.yaw);
  return [c.x + rx * yc + ry * ys, c.y - rx * ys + ry * yc];
}
