"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { loadAll, useAll, useProgress } from "@/lib/catalog-client";
import { readUrl, setFilters, useFilters } from "@/lib/explore";
import { applyFilters, DOMAINS, KINDS, NO_FILTERS, type Filters, type Lite } from "@/lib/listing";
import { useNow } from "@/lib/shelf";
import { track } from "@/lib/track";
import Card, { cardStyles } from "./Card";
import { Menu, Tabs, Toggle, type Option } from "./ui/controls";
import s from "./Explorer.module.css";

const STEP = 12;

const FIELDS: Option[] = [{ value: "", label: "Any field" }, ...DOMAINS.map((d) => ({ value: d.key, label: d.short }))];
const PAY: Option[] = [
  { value: "", label: "Any stipend" }, { value: "paid", label: "Paid" }, { value: "10000", label: "₹10,000 or more" },
  { value: "25000", label: "₹25,000 or more" }, { value: "50000", label: "₹50,000 or more" }, { value: "unpaid", label: "Unpaid, certificate" },
];
const TIME: Option[] = [
  { value: "", label: "Any length" }, { value: "4-8 Weeks", label: "4 to 8 weeks" }, { value: "2-3 Months", label: "2 to 3 months" },
  { value: "3-6 Months", label: "3 to 6 months" }, { value: "6+ Months", label: "6 months or more" },
];
const CLOSES: Option[] = [
  { value: "", label: "Any deadline" }, { value: "7", label: "Within a week" }, { value: "20", label: "Within 20 days" },
  { value: "45", label: "Within 45 days" }, { value: "rolling", label: "Open until filled" },
];
const LEVEL: Option[] = [{ value: "", label: "Any student" }, { value: "Undergraduate", label: "Undergraduates" }, { value: "Postgraduate", label: "Postgraduates" }];
const MODE: Option[] = [{ value: "", label: "Anywhere or on site" }, { value: "On-site", label: "On site" }, { value: "Hybrid", label: "Hybrid" }, { value: "Remote", label: "Remote" }];
const SORT: Option[] = [{ value: "closing", label: "Closing first" }, { value: "pay", label: "Highest stipend" }, { value: "new", label: "Newest" }];

function UrlSync() {
  const params = useSearchParams();
  const key = params.toString();
  const landed = useRef(false);
  useEffect(() => {
    // Only a real navigation reaches here: filter changes use replaceState with the same filters
    if (key && readUrl(new URLSearchParams(key))) void loadAll().catch(() => {});
    else return;
    // A shared, filtered link opens on its results, unless Back already restored a position
    if (landed.current) return;
    landed.current = true;
    const t = setTimeout(() => { if (scrollY < 50) document.getElementById("listings")?.scrollIntoView({ behavior: "instant" }); }, 60);
    return () => clearTimeout(t);
  }, [key]);
  return null;
}

/** Hover zoom: the flake grows from wherever the pointer is. */
export function ZoomGrid({ children }: { children: ReactNode }) {
  return (
    <div
      className={cardStyles.grid}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const flake = (e.target as Element).closest("[data-card]")?.querySelector<SVGElement>("svg");
        if (!flake) return;
        const card = flake.closest("[data-card]")!;
        const r = card.getBoundingClientRect();
        flake.style.setProperty("--ox", `${((e.clientX - r.left) / r.width) * 100}%`);
        flake.style.setProperty("--oy", `${Math.min(100, ((e.clientY - r.top) / 176) * 100)}%`);
      }}
    >
      {children}
    </div>
  );
}

export default function Explorer({ first, total, leads, size, cities }: { first: Lite[]; total: number; leads: number; size: number; cities: Option[] }) {
  const f = useFilters();
  const all = useAll();
  const progress = useProgress();
  const now = useNow();
  const [shown, setShown] = useState(STEP);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  // The bar only needs a backdrop once cards are passing under it
  useEffect(() => {
    const el = bar.current!;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-stuck", e.intersectionRatio < 1 && e.boundingClientRect.top < 90), { rootMargin: "-77px 0px 0px", threshold: [0.9, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const dq = useDeferredValue(f);
  const filtered = useMemo(() => (all ? applyFilters(all, dq, now) : null), [all, dq, now]);
  const [seenFilters, setSeen] = useState(f);
  if (seenFilters !== f) { setSeen(f); setShown(STEP); }

  const active = JSON.stringify({ ...f, sort: "" }) !== JSON.stringify({ ...NO_FILTERS, sort: "" });
  const needsAll = active || f.sort !== NO_FILTERS.sort;
  const list = filtered ? filtered.slice(0, shown) : needsAll ? [] : first;
  const count = filtered ? filtered.length : needsAll ? null : total;

  // Fetch the index shortly before it is needed, never during first paint
  useEffect(() => {
    if (all) return;
    if (needsAll) { loadAll(size).then(() => setFailed(false), () => setFailed(true)); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); loadAll(size).catch(() => {}); } }, { rootMargin: "200px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, [all, needsAll, size]);

  const set = (next: Partial<Filters>) => {
    setFilters(next);
    const [k, v] = Object.entries(next)[0];
    if (k !== "q") track("filter_select", { filter_value: `${k}_${v}` });
  };
  const menu = (k: keyof Filters, label: string, options: Option[]) => <Menu label={label} value={String(f[k])} options={options} onChange={(v) => set({ [k]: v })} />;

  const on: [string, Partial<Filters>][] = [];
  if (f.q) on.push([`“${f.q}”`, { q: "" }]);
  if (f.kind) on.push([KINDS.find((k) => k.key === f.kind)!.label, { kind: "" }]);
  for (const [k, opts] of [["domain", FIELDS], ["city", cities], ["mode", MODE], ["pay", PAY], ["duration", TIME], ["closes", CLOSES], ["level", LEVEL]] as const)
    if (f[k]) on.push([opts.find((o) => o.value === f[k])?.label || String(f[k]), { [k]: "" }]);

  const showMore = async () => {
    if (!all) {
      setBusy(true);
      try { await loadAll(size); setFailed(false); } catch { setFailed(true); }
      setBusy(false);
    }
    setShown((n) => n + STEP);
  };

  return (
    <section ref={box} id="listings" className={`wrap ${s.box}`} aria-labelledby="listings-title">
      <span id="explorer" />{/* older links point at /#explorer */}
      <Suspense fallback={null}><UrlSync /></Suspense>
      <div className={s.top}>
        <h2 id="listings-title" className="title">Open internships</h2>
        <label className={s.find}>
          <Search className="icon" strokeWidth={2.2} aria-hidden="true" />
          <span className="sr">Search the listings</span>
          <input type="search" value={f.q} placeholder="Try “design Mumbai” or “ISRO”" autoComplete="off" onChange={(e) => set({ q: e.target.value })} />
          {f.q && <button type="button" className={s.wipe} aria-label="Clear search" onClick={() => set({ q: "" })}><X className="icon" strokeWidth={2.4} /></button>}
        </label>
      </div>

      <div ref={bar} className={s.bar}>
        <div className={`fade-x ${s.strip}`}>
          <Tabs label="Type of internship" value={f.kind} onChange={(kind) => set({ kind })} options={KINDS.map((k) => ({ key: k.key, label: k.label }))} />
        </div>
        <div className={`fade-x ${s.more}`}>
          {menu("domain", "Field", FIELDS)}
          {menu("city", "City", cities)}
          {menu("mode", "Work mode", MODE)}
          {menu("pay", "Stipend", PAY)}
          {menu("duration", "Length", TIME)}
          {menu("closes", "Deadline", CLOSES)}
          {menu("level", "Level", LEVEL)}
        </div>
      </div>

      <div className={s.state}>
        <p className="nums" role="status">
          {count === null ? (failed ? "The full list didn't load." : "Loading the full list…") : `${count} ${count === 1 ? "internship" : "internships"}`}
          {active && <> <button type="button" className="link" style={{ marginLeft: 10 }} onClick={() => setFilters({ ...NO_FILTERS, sort: f.sort })}>Clear filters</button></>}
        </p>
        <div className={s.chips} style={{ alignItems: "center", gap: 18 }}>
          <Toggle on={f.leads} onChange={(leads) => set({ leads })}>Include {leads} with no named employer</Toggle>
          <Menu label="Sort" value={f.sort} options={SORT} onChange={(sort) => set({ sort })} />
        </div>
      </div>

      {failed && !all && needsAll ? (
        <div className={s.none}>
          <h3 className="sub">The listings didn&apos;t load</h3>
          <p>Your connection may have dropped. Your filters are still set.</p>
          <button type="button" className="btn btn-ink" onClick={() => { setFailed(false); loadAll(size).catch(() => setFailed(true)); }}>Try again</button>
        </div>
      ) : count === 0 ? (
        <div className={s.none}>
          <h3 className="sub">No internships match all of that</h3>
          <p>Drop one of these and more will show up.</p>
          <div className={s.chips}>
            {on.map(([label, clear]) => <button key={label} type="button" className="btn btn-line btn-sm" onClick={() => set(clear)}>{label} <X className="icon" strokeWidth={2.4} /></button>)}
            {!f.leads && <button type="button" className="btn btn-line btn-sm" onClick={() => set({ leads: true })}>Include ones with no named employer</button>}
          </div>
        </div>
      ) : (
        <ZoomGrid>
          {list.map((x, i) => (
            <div key={x.id} className={i >= STEP ? s.enter : undefined} style={{ "--i": i % STEP, display: "grid" } as CSSProperties}><Card x={x} /></div>
          ))}
        </ZoomGrid>
      )}

      {count !== null && list.length > 0 && list.length < count && (
        <div className={s.next}>
          <p className="muted small nums">{list.length} of {count}</p>
          <div className={s.slot}>
            <button type="button" className={s.load} data-busy={busy ? "" : undefined} style={{ "--p": progress } as CSSProperties} onClick={showMore} aria-busy={busy}>
              <i aria-hidden="true" /><span>Show {Math.min(STEP, count - list.length)} more</span>
            </button>
          </div>
          <Link className="link small" href="/companies">Or browse by company</Link>
        </div>
      )}
    </section>
  );
}
