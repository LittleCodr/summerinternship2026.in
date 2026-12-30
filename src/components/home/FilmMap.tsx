"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { loadAll } from "@/lib/catalog-client";
import type { MapData } from "@/lib/map";
import StatePanel from "../map/StatePanel";
import m from "../map/IndiaMap.module.css";
import { Thumb } from "../ui/Photo";
import type { Film, FilmData } from "./film";
import s from "./Stage.module.css";

/** The film that is showing. StageMotion plays it as you scroll. */
export const stage: { film: Film | null } = { film: null };

export default function FilmMap({ data, map }: { data: FilmData; map: MapData }) {
  const glass = useRef<HTMLCanvasElement>(null), dots = useRef<HTMLCanvasElement>(null), tags = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null), tip = useRef<HTMLDivElement>(null), back = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  const [town, setTown] = useState<string | null>(null);
  const [few, setFew] = useState(false);
  const came = useRef<HTMLElement | null>(null);

  const go = (c: string | null) => {
    stage.film?.go(c);
    setOpen(c); setTown(null);
    if (c) { loadAll().catch(() => {}); setFew(innerWidth < 1000 || innerHeight < 760); }
  };
  const pick = (k: string | null) => { stage.film?.town(k); setTown(k); };
  const act = useRef({ go, pick, town });
  useEffect(() => { act.current = { go, pick, town }; });

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false;
    Promise.all([import("./film"), document.fonts.ready]).then(([{ createFilm }]) => {
      if (gone) return;
      stage.film = createFilm(dots.current!, glass.current!, tags.current!, data, map, {
        hot(c, x, y) {
          setHot(c);
          const el = card.current!;
          if (!c) return;
          const below = y < 230, wide = el.parentElement!.clientWidth;
          el.dataset.below = below ? "1" : "";
          el.style.left = `${Math.max(140, Math.min(wide - 140, x))}px`;
          el.style.top = `${below ? y + 70 : y - 12}px`;
        },
        press(c, k) {
          if (k) return act.current.pick(act.current.town === k ? null : k);
          came.current = null;
          act.current.go(c);
        },
        tip(text, x, y) {
          const el = tip.current!;
          el.dataset.on = text ? "1" : "";
          if (!text) return;
          el.textContent = text;
          el.style.transform = `translate(${x}px, ${y - 16}px) translate(-50%, -100%)`;
        },
      });
    });
    return () => { gone = true; stage.film?.end(); stage.film = null; };
  }, [data, map]);

  const leave = () => { go(null); requestAnimationFrame(() => came.current?.focus({ preventScroll: true })); };
  useEffect(() => {
    if (!open) return;
    if (came.current) back.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) { act.current.go(null); requestAnimationFrame(() => came.current?.focus({ preventScroll: true })); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  const enter = (c: string) => (e: MouseEvent<HTMLElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !stage.film?.ready()) return;
    e.preventDefault();
    came.current = e.currentTarget;
    go(c);
  };
  const top = [...map.states].sort((a, b) => b.n - a.n).slice(0, 6);
  const now = hot && !open ? map.states.find((x) => x.c === hot) : null;
  const state = open ? map.states.find((x) => x.c === open)! : null;

  return (
    <>
      <canvas ref={glass} aria-hidden="true" />
      <canvas ref={dots} aria-hidden="true" />
      <div ref={tags} className={m.labels} aria-hidden="true" />
      <div ref={tip} className={m.tip} aria-hidden="true" />
      <div ref={card} className={m.card} data-on={now ? "1" : undefined} aria-hidden="true">
        {now && <>
          {now.img && <Thumb id={now.img} />}
          <div><b>{now.name}</b><span className="nums">{now.n ? `${now.n} ${now.n === 1 ? "internship" : "internships"}` : "Nothing yet"}</span></div>
          {now.best && <p>{now.best.title}<span>{now.best.org}</span></p>}
        </>}
      </div>
      <div className={s.caps}>
        <div className={s.cap} data-cap="1" data-away={open ? "" : undefined}>
          <h2 className="title"><span className="rise"><span>They settle </span></span><span className="rise"><span>where the work is.</span></span></h2>
          <p>The taller the state, the more internships it has. Pick one to go in.</p>
          <p className={s.hint}><i aria-hidden="true" />Lime markers include one we checked on the official site</p>
          <div className={`${s.picks} nums`}>
            {top.map((x) => (
              <a key={x.c} href={x.href} data-hot={hot === x.c ? "" : undefined} onClick={enter(x.c)}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") stage.film?.highlight(x.c); }} onPointerLeave={() => stage.film?.highlight(null)}
                onFocus={() => stage.film?.highlight(x.c)} onBlur={() => stage.film?.highlight(null)}>{x.name}<b>{x.n}</b></a>
            ))}
            <Link href="/internships-by-state" prefetch={false}>All {map.states.length} states</Link>
          </div>
        </div>
      </div>
      {state && <div className={s.panel}><StatePanel key={state.c} id="film-state" show={few ? 3 : 5} state={state} places={map.places.filter((x) => x.s === state.c)} town={town} setTown={pick} onBack={leave} backRef={back} /></div>}
    </>
  );
}
