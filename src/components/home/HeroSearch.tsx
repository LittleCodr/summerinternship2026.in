"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { loadAll } from "@/lib/catalog-client";
import { setFilters } from "@/lib/explore";
import { NO_FILTERS } from "@/lib/listing";
import { track } from "@/lib/track";
import { Magnetic, Menu, type Option } from "../ui/controls";
import s from "./Stage.module.css";

export default function HeroSearch({ cities, links }: { cities: Option[]; links: [string, string][] }) {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  return (
    <>
      <form
        role="search" className={s.find}
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) track("search", { search_term: q.trim() });
          setFilters({ ...NO_FILTERS, q: q.trim(), city }, { scroll: true });
        }}
      >
        <label>
          <Search className="icon" strokeWidth={2.2} aria-hidden="true" />
          <span className="sr">Role, skill or company</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => void loadAll().catch(() => {})} placeholder="Role, skill or company" enterKeyHint="search" autoComplete="off" />
        </label>
        <span className={s.city0}><Menu label="Anywhere" value={city} options={cities} onChange={setCity} /></span>
        <Magnetic><button className="btn btn-accent"><span data-lean>Search</span></button></Magnetic>
      </form>
      <div className={s.quick}>
        {links.map(([href, label]) => <Link key={href} href={href} prefetch={false}>{label}</Link>)}
      </div>
    </>
  );
}
