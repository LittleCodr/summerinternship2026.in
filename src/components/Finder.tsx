"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { OrgPeek } from "./home/Directory";
import { PreviewArea } from "./ui/controls";
import s from "./Finder.module.css";

function FromUrl({ onQuery }: { onQuery: (q: string) => void }) {
  const q = useSearchParams().get("q") || "";
  useEffect(() => { if (q) onQuery(q); }, [q, onQuery]);
  return null;
}

/** Filters a list that the server already rendered, so the full directory is in the page for search engines and slow phones. */
export default function Finder({ total, noun, children }: { total: number; noun: string; children: ReactNode }) {
  const [q, setQ] = useState("");
  const [n, setN] = useState(total);
  const box = useRef<HTMLDivElement>(null);
  const run = useCallback((next: string) => {
    setQ(next);
    const words = next.toLowerCase().split(/\s+/).filter(Boolean);
    let hits = 0;
    box.current!.querySelectorAll<HTMLElement>("section").forEach((sec) => {
      let any = false;
      sec.querySelectorAll("li").forEach((li) => {
        const text = li.textContent!.toLowerCase();
        const on = words.every((w) => text.includes(w));
        li.hidden = !on;
        if (on) { any = true; hits++; }
      });
      sec.hidden = !any;
    });
    setN(hits);
  }, []);
  return (
    <>
      <Suspense fallback={null}><FromUrl onQuery={run} /></Suspense>
      <label className={s.find}>
        <Search className="icon" strokeWidth={2.2} aria-hidden="true" />
        <span className="sr">Find {noun}</span>
        <input type="search" value={q} onChange={(e) => run(e.target.value)} placeholder={`Find one of ${total} ${noun}`} autoComplete="off" />
      </label>
      <p className="sr" role="status">{q ? `${n} ${noun} found` : ""}</p>
      <PreviewArea render={(key) => { const [hue, seed, role, pay, loc, name] = key.split("|"); return <OrgPeek o={{ hue: +hue, seed, role, pay, loc, name, href: "", n: 0 }} />; }}>
        <div ref={box}>{children}</div>
      </PreviewArea>
      {q && n === 0 && <p className={`${s.none} lead`}>No {noun} match “{q}”. Try a shorter name, or <button type="button" className="link" onClick={() => run("")}>show all {total}</button>.</p>}
    </>
  );
}
