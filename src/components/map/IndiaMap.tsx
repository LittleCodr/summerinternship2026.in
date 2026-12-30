"use client";

import { ArrowLeft, BadgeCheck, MapPin } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { gsap as Gsap } from "gsap";
import { loadAll, useAll } from "@/lib/catalog-client";
import { crystalPath } from "@/lib/crystal";
import { MAP_H, MAP_W, project } from "@/lib/geo.mjs";
import { daysLeft, type Lite } from "@/lib/listing";
import type { MapData, MapPlace, MapState } from "@/lib/map";
import { useNow } from "@/lib/shelf";
import Closes from "../Closes";
import { Thumb } from "../ui/Photo";
import s from "./IndiaMap.module.css";

type Box = [number, number, number, number];
type Outline = { s: [string, string, Box][] };
type Flake = MapPlace & { sum: number; el: SVGGElement | null; cx: number; cy: number; r: number; o: number; dy: number; rot: number };

const HOME: Box = [0, 0, MAP_W, MAP_H];
const SHAPES = Array.from({ length: 6 }, (_, i) => crystalPath(`map-${i}`));
/** Places too small to press on a map of the whole country get a round target on top */
const SPOTS: [string, number, number, number][] = [
  ["dl", 28.64, 77.1, 13], ["ch", 30.73, 76.78, 12], ["py", 11.93, 79.8, 13], ["dn", 20.24, 72.98, 12], ["dn", 20.72, 70.98, 12], ["ga", 15.35, 74.02, 15],
  ["ld", 10.8, 72.6, 30], ["ld", 8.28, 73.05, 14], ["an", 12.3, 92.85, 34], ["an", 7.7, 93.6, 34], ["sk", 27.55, 88.45, 15],
];
/** Puducherry is four small places far apart, so go to the main one */
const FRAME: Record<string, Box> = { py: (([a, b], [c, d]) => [a, b, c, d] as Box)(project(79.45, 12.1), project(80.0, 10.78)) };

const slugOf = (hash: string) => decodeURIComponent(hash.replace(/^#/, ""));

export default function IndiaMap({ data, id = "map", as: H = "h2" }: { data: MapData; id?: string; as?: "h1" | "h2" }) {
  const { states, places } = data;
  const byCode = useMemo(() => new Map(states.map((x) => [x.c, x])), [states]);
  const most = Math.max(...states.map((x) => x.n));

  const root = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const backBtn = useRef<HTMLButtonElement>(null);
  const engine = useRef<{ go: (c: string | null, jump?: boolean) => void; spin: (c: string | null) => void } | null>(null);
  const lastLink = useRef<string | null>(null);

  const [outline, setOutline] = useState<Outline | null>(null);
  const [broken, setBroken] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  const [town, setTown] = useState<string | null>(null);
  const [detail, setDetail] = useState<{ c: string; d: [string, string][] } | null>(null);
  const [from, setFrom] = useState<[number, number]>([0, 0]);
  const state = open ? byCode.get(open)! : null;

  // Fetch the outline shortly before the map scrolls into view
  useEffect(() => {
    const load = () => fetch("/geo/india.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(setOutline).catch(() => setBroken(true));
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: "900px 0px" });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  // The camera and the flakes. Everything that moves each frame is written straight to the DOM.
  useEffect(() => {
    if (!outline) return;
    const el = svg.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = new Map(outline.s.map(([c, , b]) => [c, FRAME[c] || b]));
    const sum = new Map<string, number>();
    for (const p of places) { const k = p.lead || p.k; sum.set(k, (sum.get(k) || 0) + p.n); }
    const flakes: Flake[] = places.map((p) => ({ ...p, sum: p.lead ? 0 : sum.get(p.k)!, el: el.querySelector(`[data-flake="${p.k}"]`), cx: p.x, cy: p.y, r: 0, o: 0, dy: 0, rot: 0 }));
    const find = new Map(flakes.map((f) => [f.k, f]));
    const cam = { x: 0, y: 0, w: MAP_W, h: MAP_H };
    let W = 0, HH = 0, k = 1, gone = false, now: string | null = null, seen = calm, g: typeof Gsap | null = null;
    let stop = () => {};

    /** Fits a box into the space, leaving room for labels */
    const fit = (b: Box, state: boolean) => {
      const px = state ? Math.min(90, W * 0.12) : 10, top = state ? Math.max(40, HH * 0.075) : 14, bottom = state ? Math.max(48, HH * 0.09) : 22;
      const scale = Math.min((W - 2 * px) / (b[2] - b[0]), (HH - top - bottom) / (b[3] - b[1]));
      const w = W / scale, h = HH / scale;
      return { x: (b[0] + b[2]) / 2 - w / 2, y: (b[1] + b[3]) / 2 - h / 2 - ((top - bottom) / 2) / scale, w, h };
    };
    const draw = () => {
      if (!W) return;
      k = cam.w / W;
      el.setAttribute("viewBox", `${cam.x} ${cam.y} ${cam.w} ${cam.h}`);
      el.style.setProperty("--k", String(k));
      for (const f of flakes) {
        if (!f.el) continue;
        if (f.o < 0.01) { f.el.style.display = "none"; continue; }
        f.el.style.display = "";
        f.el.style.opacity = String(f.o);
        f.el.setAttribute("transform", `translate(${f.cx} ${f.cy + f.dy * k}) rotate(${f.rot}) scale(${(f.r * k) / 88})`);
      }
    };
    /** Where each flake rests and how big it is for a given view. Close ones push each other apart. */
    const rest = (c: string | null, scale: number) => {
      const u = Math.min(1, Math.max(0.56, W / 720));
      const set = flakes.filter((f) => (c ? f.s === c : f.sum)).map((f) => {
        const n = c ? f.n : f.sum;
        return { f, n, x: f.x, y: f.y, r: (c ? 11 + 3.1 * Math.sqrt(Math.min(n, 150)) : 5.4 + 1.95 * Math.sqrt(n)) * u };
      });
      const gap = c ? 5 : 1.5;
      for (let i = 0; i < 90; i++) for (let a = 0; a < set.length; a++) {
        const A = set[a];
        for (let b = a + 1; b < set.length; b++) {
          const B = set[b], dx = (B.x - A.x) / scale || 0.1, dy = (B.y - A.y) / scale || 0.1, d = Math.hypot(dx, dy), want = A.r + B.r + gap;
          if (d >= want) continue;
          const push = ((want - d) / d) * 0.5 * scale, share = B.r / (A.r + B.r);
          A.x -= dx * push * share; A.y -= dy * push * share; B.x += dx * push * (1 - share); B.y += dy * push * (1 - share);
        }
        A.x += (A.f.x - A.x) * 0.03; A.y += (A.f.y - A.y) * 0.03;
      }
      return set;
    };
    /** Town names, biggest first. A name that would cover something is left out; the panel lists every town. */
    const name = (set: ReturnType<typeof rest>, c: string | null, to: { x: number; y: number }, scale: number) => {
      const layer = labels.current!;
      const taken: Box[] = set.map(({ x, y, r }) => { const X = (x - to.x) / scale, Y = (y - to.y) / scale; return [X - r, Y - r, X + r, Y + r]; });
      const size = c ? 15 : 14, out: string[] = [];
      let left = c ? 40 : W < 520 ? 5 : 11;
      [...set].sort((a, b) => b.n - a.n).forEach(({ f, x, y, r, n }) => {
        if (!left) return;
        // A flake that holds several towns is named after the biggest, so say it covers more than that town
        const title = !c && n > f.n ? `${f.name} area` : f.name;
        const X = (x - to.x) / scale, Y = (y - to.y) / scale, text = `${title} ${n}`, w = text.length * size * 0.56 + 6, h = size * 1.35;
        const spots: Box[] = [[X + r + 3, Y - h / 2, 0, 0], [X - r - 3 - w, Y - h / 2, 0, 0], [X - w / 2, Y + r + 1, 0, 0], [X - w / 2, Y - r - 1 - h, 0, 0]];
        // The busiest places always get a name, even if it has to cross a small flake
        for (const [a, b, over] of n >= 30 ? [...spots, ...spots.map((t): Box => [t[0], t[1], 1, 0])] : spots) {
          const q: Box = [a, b, a + w, b + h];
          if (q[0] < 2 || q[1] < 2 || q[2] > W - 2 || q[3] > HH - 2 || taken.some((t) => (!over || t[2] - t[0] > 30) && q[0] < t[2] && q[2] > t[0] && q[1] < t[3] && q[3] > t[1])) continue;
          taken.push(q); left--;
          out.push(`<span style="left:${a.toFixed(1)}px;top:${b.toFixed(1)}px;font-size:${size}px">${title} <b>${n}</b></span>`);
          return;
        }
      });
      layer.innerHTML = out.join("");
    };

    const go = (c: string | null, jump = false) => {
      const to = fit(c ? box.get(c)! : HOME, Boolean(c));
      const scale = to.w / W;
      const set = rest(c, scale);
      const target = new Map(set.map((t) => [t.f.k, t]));
      const first = !seen;
      now = c;
      stop();
      labels.current!.dataset.on = "";
      labels.current!.innerHTML = "";
      const done = () => { name(set, c, to, scale); labels.current!.dataset.on = "1"; };
      if (jump || calm || !g) {
        Object.assign(cam, to);
        for (const f of flakes) { const t = target.get(f.k); Object.assign(f, t ? { cx: t.x, cy: t.y, r: t.r, o: 1, dy: 0 } : { o: 0 }); }
        draw(); done();
        return;
      }
      seen = true;
      const a = { ...cam }, at = { t: 0 };
      const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = to.x + to.w / 2, by = to.y + to.h / 2;
      const far = Math.hypot(bx - ax, by - ay) / Math.max(a.w, to.w);
      const same = Math.abs(a.w - to.w) / to.w < 0.02;
      const tl = g.timeline({ onUpdate: draw, onComplete: done });
      if (!first) {
        // Zooming at a steady rate, towards a fixed point, is what a real camera push looks like
        tl.to(at, { t: 1, duration: c ? 1.15 : 0.95, ease: "power3.inOut", onUpdate: () => {
          const rise = 1 + Math.sin(at.t * Math.PI) * (now && a.w < MAP_W * 0.8 ? far * 0.5 : 0);
          const w = a.w * (to.w / a.w) ** at.t, p = same ? at.t : (a.w - w) / (a.w - to.w);
          cam.w = w * rise; cam.h = (cam.w * HH) / W;
          cam.x = ax + (bx - ax) * p - cam.w / 2; cam.y = ay + (by - ay) * p - cam.h / 2;
        } }, 0);
      } else Object.assign(cam, to);
      for (const f of flakes) {
        const t = target.get(f.k);
        const i = Math.max(0, set.indexOf(t!));
        if (!t) { tl.to(f, { o: 0, r: 0, duration: 0.35, ease: "power2.in" }, 0); continue; }
        if (first) {
          Object.assign(f, { cx: t.x, cy: t.y, r: t.r, o: 0, dy: -HH * (0.35 + ((i * 37) % 50) / 100), rot: -140 - ((i * 53) % 120) });
          const when = ((i * 29) % 70) / 60;
          tl.to(f, { o: 1, duration: 0.3 }, when).to(f, { dy: 0, rot: 0, duration: 1.5, ease: "power2.out" }, when);
        } else if (f.o < 0.05) {
          // A town that was folded into a bigger one flies out of it
          const lead = find.get(f.lead || f.k)!;
          Object.assign(f, { cx: lead.cx, cy: lead.cy, r: 0, dy: 0, rot: -120 });
          tl.to(f, { cx: t.x, cy: t.y, r: t.r, o: 1, rot: 0, duration: 0.8, ease: "power3.out" }, (c ? 0.55 : 0.4) + Math.min(i, 9) * 0.035);
        } else tl.to(f, { cx: t.x, cy: t.y, r: t.r, o: 1, dy: 0, rot: "+=60", duration: c ? 1.15 : 0.95, ease: "power3.inOut" }, 0);
      }
      stop = () => tl.kill();
    };
    const spin = (c: string | null) => {
      if (!c || !g || calm || now) return;
      const set = flakes.filter((f) => f.s === c && f.o > 0.5);
      if (set.length) g.to(set, { rot: "+=60", duration: 0.9, ease: "power3.out", stagger: 0.03, onUpdate: draw });
    };
    const size = () => { W = el.clientWidth; HH = el.clientHeight; };
    size();
    Object.assign(cam, fit(HOME, false));
    draw();
    engine.current = { go, spin };

    const ro = new ResizeObserver(() => { const w = W, h = HH; size(); if (W && (Math.abs(W - w) > 1 || Math.abs(HH - h) > 1) && seen) go(now, true); else if (W && !seen) { Object.assign(cam, fit(HOME, false)); draw(); } });
    ro.observe(el);
    if (calm) go(null, true);
    let io: IntersectionObserver | null = null;
    import("gsap").then((m) => {
      if (gone) return;
      g = m.gsap;
      if (calm || seen) return;
      io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io!.disconnect(); if (!seen) go(now); } }, { threshold: 0.3 });
      io.observe(el);
    });
    return () => { gone = true; stop(); io?.disconnect(); ro.disconnect(); engine.current = null; };
  }, [outline, places]);

  const enter = useCallback((c: string, e?: { x: number; y: number } | null, push = true) => {
    const b = outline?.s.find((o) => o[0] === c)?.[2];
    setFrom(e ? [e.x, e.y] : b ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] : [0, 0]);
    setOpen(c); setTown(null); setHot(null);
    engine.current?.go(c);
    loadAll().catch(() => {});
    fetch(`/geo/${c}.json`).then((r) => (r.ok ? r.json() : [])).then((d) => setDetail({ c, d })).catch(() => {});
    if (push) history.pushState(history.state, "", `#${byCode.get(c)!.slug}`);
  }, [outline, byCode]);
  const leave = useCallback((push = true) => {
    setOpen(null); setTown(null); setHot(null);
    engine.current?.go(null);
    if (push) history.pushState(history.state, "", location.pathname + location.search);
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-state="${lastLink.current}"]`)?.focus({ preventScroll: true }));
  }, []);

  // A link such as /#kerala opens straight onto that state, and the back button steps out again
  const openRef = useRef(open);
  useEffect(() => { openRef.current = open; });
  useEffect(() => {
    if (!outline) return;
    const sync = () => {
      const hit = states.find((x) => x.slug === slugOf(location.hash));
      if (hit && hit.c !== openRef.current) enter(hit.c, null, false);
      else if (!hit && openRef.current) leave(false);
    };
    if (states.some((x) => x.slug === slugOf(location.hash))) requestAnimationFrame(sync);
    addEventListener("popstate", sync);
    return () => removeEventListener("popstate", sync);
  }, [outline, states, enter, leave]);
  useEffect(() => {
    if (states.some((x) => x.slug === slugOf(location.hash))) root.current?.scrollIntoView({ block: "start" });
  }, [states]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) leave(); };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open, leave]);
  // Move focus with the view, but only for people who came in by keyboard or the list
  useEffect(() => { if (open && lastLink.current === open) backBtn.current?.focus({ preventScroll: true }); }, [open]);

  const point = (c: string | null) => {
    setHot(c);
    engine.current?.spin(c);
    const b = c && outline?.s.find((o) => o[0] === c)?.[2], el = svg.current, box = card.current;
    if (!b || !el || !box) return;
    const m = el.getScreenCTM()!, r = el.getBoundingClientRect();
    const x = (b[0] + b[2]) / 2 * m.a + m.e - r.left, y = b[1] * m.d + m.f - r.top;
    const half = 130;
    box.style.left = `${Math.max(half + 4, Math.min(r.width - half - 4, x))}px`;
    const above = y > 150;
    box.style.top = `${above ? y - 10 : b[3] * m.d + m.f - r.top + 14}px`;
    box.dataset.below = above ? "" : "1";
  };
  const press = (c: string) => (e: MouseEvent<SVGElement>) => {
    const m = svg.current!.getScreenCTM()!.inverse();
    lastLink.current = null;
    if (c !== open) enter(c, { x: e.clientX * m.a + m.e, y: e.clientY * m.d + m.f });
  };
  const district = (name: string) => (e: MouseEvent<SVGPathElement>) => {
    const t = tip.current!, r = svg.current!.getBoundingClientRect();
    const inside = places.filter((p) => p.s === open && !p.k.startsWith("all-") && e.currentTarget.isPointInFill(new DOMPoint(p.x, p.y)));
    const n = inside.reduce((a, p) => a + p.n, 0);
    t.textContent = n ? `${name}, ${n} ${n === 1 ? "internship" : "internships"}` : name;
    t.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top - 16}px) translate(-50%, -100%)`;
    t.dataset.on = name ? "1" : "";
  };
  const neighbour = (c: string) => (e: MouseEvent<SVGPathElement>) => {
    if (!open || c === open) return;
    const t = tip.current!, r = svg.current!.getBoundingClientRect();
    t.textContent = `Go to ${byCode.get(c)!.name}`;
    t.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top - 16}px) translate(-50%, -100%)`;
    t.dataset.on = "1";
  };
  const hush = () => { if (tip.current) tip.current.dataset.on = ""; };

  const land = useMemo(() => outline?.s.map(([, d]) => d).join(""), [outline]);
  const hotState = hot && !open ? byCode.get(hot) : null;
  const ready = detail?.c === open ? detail : null;

  return (
    <section ref={root} id={id} className={s.map} aria-labelledby={`${id}-title`} data-open={open ? "" : undefined}>
      <div className={`wrap ${s.grid}`}>
        <div className={s.sheet}>
          <svg ref={svg} viewBox={HOME.join(" ")} aria-hidden="true" data-ready={outline ? "" : undefined} onPointerLeave={() => { if (!open) setHot(null); hush(); }}>
            {outline && <>
              <defs>{SHAPES.map((d, i) => <path key={i} id={`${id}-f${i}`} d={d} />)}</defs>
              <path className={s.side} d={land} />
              <g className={s.land}>
                {outline.s.map(([c, d]) => (
                  <path key={c} d={d} style={{ "--t": Math.sqrt(byCode.get(c)!.n / most) } as CSSProperties} data-none={byCode.get(c)!.n ? undefined : ""}
                    data-hot={hot === c ? "" : undefined} data-on={open === c ? "" : undefined}
                    onPointerEnter={(e) => { if (e.pointerType === "mouse") point(c); }} onPointerMove={(e) => { if (e.pointerType === "mouse") neighbour(c)(e); }} onPointerLeave={hush} onClick={press(c)} />
                ))}
              </g>
              {!open && <g className={s.spots}>{SPOTS.map(([c, lat, lng, r], i) => { const [x, y] = project(lng, lat); return <circle key={i} cx={x} cy={y} r={r} onPointerEnter={(e) => { if (e.pointerType === "mouse") point(c); }} onClick={press(c)} />; })}</g>}
              {ready && (
                <g key={ready.c} className={s.parts} data-islands={ready.c === "ld" ? "" : undefined}>
                  <path className={s.partSide} d={ready.d.map(([, d]) => d).join("")} />
                  {ready.d.map(([n, d], i) => {
                    const [, x, y] = /^M(-?[\d.]+) (-?[\d.]+)/.exec(d) || [0, 0, 0];
                    const b = outline.s.find((o) => o[0] === ready.c)![2];
                    const far = Math.hypot(+x - from[0], +y - from[1]) / Math.max(1, Math.hypot(b[2] - b[0], b[3] - b[1]));
                    return <path key={i} d={d} style={{ animationDelay: `${Math.round(280 + Math.min(1, far) * 620)}ms` }} onPointerMove={district(n)} onPointerLeave={hush} />;
                  })}
                </g>
              )}
              <g className={s.flakes}>
                {places.map((p, i) => (
                  <g key={p.k} data-flake={p.k} data-ok={p.ok} data-dim={town && town !== p.k ? "" : undefined} style={{ display: "none" }} data-press={open === p.s ? "" : undefined}
                    onClick={open === p.s ? () => setTown(town === p.k ? null : p.k) : undefined}>
                    <circle r="112" /><use href={`#${id}-f${i % 6}`} />
                  </g>
                ))}
              </g>
            </>}
          </svg>
          <div ref={labels} className={s.labels} aria-hidden="true" />
          <div ref={tip} className={s.tip} aria-hidden="true" />
          <div ref={card} className={s.card} data-on={hotState ? "1" : undefined} aria-hidden="true">
            {hotState && <>
              {hotState.img && <Thumb id={hotState.img} />}
              <div><b>{hotState.name}</b><span className="nums">{hotState.n ? `${hotState.n} ${hotState.n === 1 ? "internship" : "internships"}` : "Nothing yet"}</span></div>
              {hotState.best && <p>{hotState.best.title}<span>{hotState.best.org}</span></p>}
            </>}
          </div>
          {broken && <p className={s.broken}>The map couldn’t load. The list of states still works.</p>}
        </div>

        <div className={s.panel}>
          {state ? (
            <StatePanel key={state.c} id={`${id}-title`} state={state} places={places.filter((p) => p.s === state.c)} town={town} setTown={setTown} onBack={() => leave()} backRef={backBtn} />
          ) : (
            <div className={s.all}>
              <H id={`${id}-title`} className="title">Zoom in on your state</H>
              <p className={s.say}>{data.onMap} internships, settled where the work is. Pick a state and its own map opens.</p>
              <ul className={s.key}>
                <li><svg viewBox="-100 -100 200 200" aria-hidden="true"><path d={SHAPES[1]} /></svg>Bigger flakes hold more internships</li>
                <li data-ok=""><svg viewBox="-100 -100 200 200" aria-hidden="true"><path d={SHAPES[2]} /></svg>Lime means at least one was checked on the official site</li>
              </ul>
              <ul className={`${s.states} nums`} onPointerLeave={() => setHot(null)}>
                {[...states].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)).map((x) => (
                  <li key={x.c}>
                    <a href={x.href || `#${x.slug}`} data-state={x.c} data-hot={hot === x.c ? "" : undefined} data-none={x.n ? undefined : ""} data-ok={x.ok ? "" : undefined}
                      onPointerEnter={(e) => { if (e.pointerType === "mouse") point(x.c); }} onFocus={() => point(x.c)} onBlur={() => setHot(null)}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || !outline) return;
                        e.preventDefault();
                        lastLink.current = x.c;
                        enter(x.c);
                        const top = svg.current!.getBoundingClientRect().top;
                        if (top < 0) root.current!.scrollIntoView({ block: "start", behavior: "smooth" });
                      }}
                    ><span>{x.name}</span><b>{x.n}</b></a>
                  </li>
                ))}
              </ul>
              <p className={s.far}>Can’t move? <Link href="/remote-internships" prefetch={false}>{data.remote} can be done from home</Link></p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const SHOW = 6;
function StatePanel({ id, state, places, town, setTown, onBack, backRef }: { id: string; state: MapState; places: MapPlace[]; town: string | null; setTown: (k: string | null) => void; onBack: () => void; backRef: React.RefObject<HTMLButtonElement | null> }) {
  const all = useAll();
  const now = useNow();
  const [failed, setFailed] = useState(false);
  const keys = useMemo(() => new Set(places.map((p) => p.k)), [places]);
  const items = useMemo(() => {
    if (!all) return null;
    const open = (x: Lite) => now === null || (daysLeft(x.deadline, now) ?? 1) >= 0;
    const date = (x: Lite) => (/^\d{4}/.test(x.deadline) ? x.deadline : "9999");
    return all.filter((x) => !x.flags.includes("l") && x.at?.split(" ").some((k) => (town ? k === town : keys.has(k))) && open(x))
      .sort((a, b) => Number(Boolean(b.ok)) - Number(Boolean(a.ok)) || date(a).localeCompare(date(b)) || b.pay - a.pay);
  }, [all, keys, town, now]);
  const load = () => { setFailed(false); loadAll().catch(() => setFailed(true)); };
  useEffect(() => { loadAll().catch(() => setFailed(true)); }, []);
  const shown = town ? places.find((p) => p.k === town)! : null;

  return (
    <div className={s.one}>
      <button ref={backRef} type="button" className={`btn btn-sm ${s.back}`} onClick={onBack}><ArrowLeft className="icon" />All of India</button>
      <h2 id={id} className="title" aria-live="polite">{state.name}</h2>
      {state.n === 0 ? (
        <div className={s.empty}>
          <p>We haven’t found an internship here that we could trace to a real source. When we do, it will land on this map.</p>
          <Link href="/remote-internships" className="btn btn-accent">See internships from home</Link>
        </div>
      ) : <>
        <p className={s.say}>
          {state.n} {state.n === 1 ? "internship" : "internships"}{places.length > 1 ? ` in ${places.length} places` : ""}.
          {state.ok > 0 && ` ${state.ok === state.n && state.n > 1 ? "All" : state.ok} checked on the official site.`}
        </p>
        {places.length > 1 && (
          <div className={`${s.towns} nums`} role="group" aria-label="Places">
            {places.slice(0, 14).map((p) => <button key={p.k} type="button" aria-pressed={town === p.k} onClick={() => setTown(town === p.k ? null : p.k)}>{p.name}<b>{p.n}</b></button>)}
          </div>
        )}
        {failed && !all ? <div className={s.empty}><p>The listings didn’t load. Check your connection and try again.</p><button type="button" className="btn btn-accent" onClick={load}>Try again</button></div> : (
          <ul className={s.rows} key={town || "all"} aria-busy={!items}>
            {!items ? Array.from({ length: Math.min(SHOW, state.n) }, (_, i) => <li key={i} className={s.wait} />) : items.slice(0, SHOW).map((x, i) => (
              <li key={x.id} style={{ "--i": i } as CSSProperties}>
                <Link href={`/internships/${x.id}`} prefetch={false}>
                  <Thumb id={x.img} />
                  <span><b>{x.title}</b><small>{x.org}</small></span>
                  <span className={s.end}>
                    {x.ok ? <em><BadgeCheck className="icon" />Checked</em> : <em data-plain=""><MapPin className="icon" />{x.loc.split(/[,(/]/)[0].trim()}</em>}
                    <Closes deadline={x.deadline} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {items && items.length > SHOW && state.href && <Link href={state.href} className="btn btn-accent">See all {state.n} in {state.name}</Link>}
        {items?.length === 0 && <p className={s.say}>The dates for {shown ? shown.name : "these"} have passed. New ones appear here as they open.</p>}
      </>}
    </div>
  );
}
