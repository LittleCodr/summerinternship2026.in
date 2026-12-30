"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import Closes from "@/components/Closes";
import SaveButton from "@/components/ui/SaveButton";
import { loadAll, useAll } from "@/lib/catalog-client";
import { daysLeft, has, isDated } from "@/lib/listing";
import { useNow, useShelf } from "@/lib/shelf";
import p from "@/app/pages.module.css";

/** Open internships in the field and city from the profile. Shows nothing until one of them is chosen. */
export default function Matches({ title }: { title: string }) {
  const { profile, savedIds } = useShelf();
  const all = useAll(), now = useNow();
  const field = profile?.field, city = profile?.city;
  useEffect(() => { if (field || city) loadAll().catch(() => {}); }, [field, city]);
  const list = useMemo(() => {
    if (!all || now === null || !(field || city)) return [];
    const score = (x: (typeof all)[number]) => (city && x.city === city ? 2 : 0) + (x.ok ? 1 : 0);
    const when = (d: string) => (isDated(d) ? d : "9999");
    return all.filter((x) => !has(x, "l") && !savedIds.includes(x.id) && (daysLeft(x.deadline, now) ?? 99) >= 0 && (!field || x.domain === field) && (!city || x.city === city || x.mode === "Remote"))
      .sort((a, b) => score(b) - score(a) || when(a.deadline).localeCompare(when(b.deadline))).slice(0, 6);
  }, [all, now, field, city, savedIds]);
  if (!(field || city)) return null;
  return (
    <section className={p.stack} aria-label={title}>
      <h2 className="title">{title}</h2>
      {!all ? <p className={p.fine}>Finding matches…</p> : !list.length ? <p className={p.fine}>Nothing open matches both right now. Try another field or city.</p> : list.map((x) => (
        <div key={x.id} className={p.savedRow}>
          <div><h3><Link href={`/internships/${x.id}`}>{x.title}</Link></h3><p>{x.org}, {x.loc}</p><p className="nums"><b>{x.stipend}</b>, <Closes deadline={x.deadline} /></p></div>
          <SaveButton id={x.id} title={x.title} />
        </div>
      ))}
    </section>
  );
}
