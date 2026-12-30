"use client";

import { ArrowLeft, BadgeCheck, MapPin } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type CSSProperties, type RefObject } from "react";
import { loadAll, useAll } from "@/lib/catalog-client";
import { daysLeft, type Lite } from "@/lib/listing";
import type { MapPlace, MapState } from "@/lib/map";
import { useNow } from "@/lib/shelf";
import Closes from "../Closes";
import { Thumb } from "../ui/Photo";
import s from "./IndiaMap.module.css";

/** One state: its places, and the internships to look at first */
export default function StatePanel({ show = 6, id, state, places, town, setTown, onBack, backRef }: { show?: number; id: string; state: MapState; places: MapPlace[]; town: string | null; setTown: (k: string | null) => void; onBack: () => void; backRef: RefObject<HTMLButtonElement | null> }) {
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
            {!items ? Array.from({ length: Math.min(show, state.n) }, (_, i) => <li key={i} className={s.wait} />) : items.slice(0, show).map((x, i) => (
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
        {items && items.length > show && state.href && <Link href={state.href} className="btn btn-accent">See all {state.n} in {state.name}</Link>}
        {items?.length === 0 && <p className={s.say}>The dates for {shown ? shown.name : "these"} have passed. New ones appear here as they open.</p>}
      </>}
    </div>
  );
}
