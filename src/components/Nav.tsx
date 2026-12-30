"use client";

import { Heart, Search, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { useAccount } from "@/lib/account";
import { loadAll, useAll } from "@/lib/catalog-client";
import { setFilters } from "@/lib/explore";
import { applyFilters, NO_FILTERS } from "@/lib/listing";
import { useNow, useShelf } from "@/lib/shelf";
import { track } from "@/lib/track";
import Crystal from "./ui/Crystal";
import { Thumb } from "./ui/Photo";
import SkyButton from "./ui/SkyButton";
import s from "./Nav.module.css";

export type NavHub = { slug: string; name: string; count: number; group: string };

const LINKS = [
  ["/internships-by-state", "Map"],
  ["/institutes", "Institutes"],
  ["/companies", "Companies"],
  ["/remote-internships", "Remote"],
  ["/paid-internships", "Paid"],
  ["/resources", "Guides"],
] as const;

function SearchBox({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(-1);
  const [failed, setFailed] = useState(false);
  const all = useAll();
  const now = useNow();
  const dq = useDeferredValue(q.trim());
  const id = useId();
  const hits = useMemo(() => (all && dq ? applyFilters(all, { ...NO_FILTERS, q: dq }, now) : []), [all, dq, now]);
  const top = hits.slice(0, 6);

  useEffect(() => {
    if (dq.length < 2 || !all) return;
    const t = setTimeout(() => track("search", { search_term: dq, result_count: hits.length }), 900);
    return () => clearTimeout(t);
  }, [dq, all, hits.length]);

  const expand = () => {
    setOpen(true);
    loadAll().catch(() => setFailed(true));
    requestAnimationFrame(() => input.current?.focus());
  };
  const close = () => { setOpen(false); setQ(""); setAt(-1); };
  const expandRef = useRef(expand);
  useEffect(() => { expandRef.current = expand; });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); expandRef.current(); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  const seeAll = () => {
    const term = q.trim();
    close();
    if (location.pathname === "/") setFilters({ ...NO_FILTERS, q: term }, { scroll: true });
    else router.push(`/?q=${encodeURIComponent(term)}`);
  };

  return (
    <form
      role="search" className={s.search} data-open={open ? "" : undefined}
      onSubmit={(e) => {
        e.preventDefault();
        if (at >= 0 && top[at]) { router.push(`/internships/${top[at].id}`); close(); }
        else if (q.trim()) seeAll();
      }}
      onBlur={(e) => { if (open && !e.currentTarget.contains(e.relatedTarget) && !q) setOpen(false); }}
    >
      <button type={open ? "submit" : "button"} className={`${s.round} ${s.go}`} aria-label={open ? "Search" : "Open search"} onClick={(e) => { if (!open) { e.preventDefault(); expand(); } }}>
        <Search strokeWidth={2.2} />
      </button>
      <input
        ref={input} value={q} tabIndex={open ? 0 : -1} aria-hidden={!open} placeholder="Role, company or city" autoComplete="off" enterKeyHint="search"
        role="combobox" aria-label="Search internships" aria-expanded={open && !!dq} aria-controls={id} aria-autocomplete="list" aria-activedescendant={at >= 0 ? `${id}-${at}` : undefined}
        onChange={(e) => { setQ(e.target.value); setAt(-1); }}
        onKeyDown={(e) => {
          if (e.key === "Escape") close();
          else if (e.key === "ArrowDown") { e.preventDefault(); setAt((a) => Math.min(top.length - 1, a + 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setAt((a) => Math.max(-1, a - 1)); }
        }}
      />
      <button type="button" className={`${s.round} ${s.shut}`} tabIndex={open ? 0 : -1} aria-label="Close search" onClick={close}><X strokeWidth={2.2} /></button>
      {open && dq && (
        <div className={s.results}>
          <div id={id} role="listbox" aria-label="Matching internships">
            {top.map((x, i) => (
              <Link key={x.id} id={`${id}-${i}`} role="option" aria-selected={i === at} href={`/internships/${x.id}`} prefetch={false} className={s.hit} data-active={i === at ? "" : undefined} onPointerMove={() => setAt(i)} onClick={close}>
                <Thumb id={x.img} />
                <span><b>{x.title}</b><small>{x.org}</small></span>
                <small>{x.pay ? x.stipend.replace(" a month", "") : x.mode}</small>
              </Link>
            ))}
          </div>
          {failed && !all ? <p className={s.note}>Search couldn&apos;t load. Check your connection and try again.</p>
            : !all ? <p className={s.note}>Loading listings…</p>
            : hits.length === 0 ? <p className={s.note}>Nothing matches “{dq}”. Try a city, a skill or a company name.</p>
            : <button type="button" className="btn btn-quiet btn-sm" style={{ width: "100%", marginTop: 6 }} onClick={seeAll}>See all {hits.length} matches</button>}
        </div>
      )}
    </form>
  );
}

export default function Nav({ hubs }: { hubs: NavHub[] }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const saved = useShelf().savedIds.length;
  const { user } = useAccount();
  const who = user && (user.name || user.email);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menu) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setMenu(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); trigger.current?.focus(); } };
    addEventListener("pointerdown", away);
    addEventListener("keydown", key);
    return () => { removeEventListener("pointerdown", away); removeEventListener("keydown", key); };
  }, [menu]);

  const close = () => setMenu(false);
  const groups: [string, string][] = [["type", "By type"], ["field", "By field"]];

  return (
    <header className={s.header}>
      <div className={`wrap ${s.bar}`}>
        <div ref={box} className={s.logo} data-open={menu ? "" : undefined}>
          <div className={s.lift}>
            <div className={s.panel} id="site-menu">
              <nav className={s.big} aria-label="Main">
                <Link href="/" onClick={close}>Home</Link>
                <Link href="/#listings" onClick={close}>All internships</Link>
                <Link href="/internships-by-state" onClick={close}>By state</Link>
                <Link href="/institutes" onClick={close}>Institutes</Link>
                <Link href="/companies" onClick={close}>Companies</Link>
                <Link href="/resources" onClick={close}>Guides</Link>
                <Link href="/saved" onClick={close}>Saved</Link>
                <Link href="/account" onClick={close}>{user ? "Account" : "Sign in"}</Link>
                <Link href="/about" onClick={close}>About</Link>
                <Link href="/contact" onClick={close}>Contact</Link>
              </nav>
              <div className={s.hubs}>
                {groups.map(([g, title]) => (
                  <nav key={g} aria-label={title}>
                    <h2>{title}</h2>
                    <ul>
                      {hubs.filter((h) => h.group === g).map((h) => (
                        <li key={h.slug}><Link href={`/${h.slug}`} prefetch={false} onClick={close}>{h.name}<span className="nums">{h.count}</span></Link></li>
                      ))}
                    </ul>
                  </nav>
                ))}
              </div>
            </div>
          </div>
          <button ref={trigger} type="button" className={s.trigger} aria-expanded={menu} aria-controls="site-menu" aria-label={menu ? "Close menu" : "Winter Internships, open menu"} onClick={() => setMenu(!menu)}>
            <span className={s.mark}><Crystal seed="winter-internships" width={9} /></span>
            Winter Internships
            <span className={s.lines} aria-hidden="true"><i /><i /></span>
          </button>
        </div>

        <div className={s.tools} data-search={search ? "" : undefined}>
          <nav className={s.links} aria-label="Popular">
            {LINKS.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>)}
          </nav>
          <SearchBox open={search} setOpen={setSearch} />
          <SkyButton className={`${s.round} ${s.theme}`} />
          <Link href="/saved" id="saved-target" className={`${s.round} ${s.saved}`} aria-label={`Saved internships, ${saved}`}>
            <Heart strokeWidth={2.2} />
            {saved > 0 && <span className={`${s.count} nums`} aria-hidden="true">{saved}</span>}
          </Link>
          <Link href="/account" className={`${s.round} ${s.me}`} aria-label={who ? `Your account, ${who}` : "Sign in"}>
            {who ? <span aria-hidden="true">{[...who][0].toUpperCase()}</span> : <UserRound strokeWidth={2.2} />}
          </Link>
        </div>
      </div>
    </header>
  );
}
