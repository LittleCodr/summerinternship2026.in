"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ApplyButton from "@/components/ui/ApplyButton";
import { HoldButton, Menu, Tabs } from "@/components/ui/controls";
import Crystal from "@/components/ui/Crystal";
import SaveButton from "@/components/ui/SaveButton";
import ui from "@/components/ui/ui.module.css";
import Closes from "@/components/Closes";
import Note from "@/components/Note";
import { useAccount } from "@/lib/account";
import { loadAll, useAll } from "@/lib/catalog-client";
import { saveCalendar, saveSheet } from "@/lib/export";
import { applyUrl, daysLeft, formatDate, isDated, type Lite } from "@/lib/listing";
import { clearShelf, setStatus, STAGES, toast, useNow, useShelf, type Status } from "@/lib/shelf";
import s from "../pages.module.css";

export default function SavedList() {
  const shelf = useShelf();
  const { state, sync } = useAccount();
  const all = useAll();
  const now = useNow(), ready = now !== null;
  const [view, setView] = useState("all");
  const [failed, setFailed] = useState(false);
  const ids = useMemo(() => [...new Set([...shelf.savedIds, ...Object.keys(shelf.appliedMap)])], [shelf]);
  const need = ids.length + shelf.recentlyViewedIds.length > 0;
  useEffect(() => { if (need && !all) loadAll().catch(() => setFailed(true)); }, [need, all]);

  const byId = useMemo(() => new Map((all || []).map((x) => [x.id, x])), [all]);
  const pick = (list: string[]) => list.map((i) => byId.get(i)).filter((x): x is Lite => !!x);
  const when = (x: Lite) => (isDated(x.deadline) ? x.deadline : "9999");
  const saved = pick(ids).sort((a, b) => when(a).localeCompare(when(b)));
  const seen = pick(shelf.recentlyViewedIds).filter((x) => !ids.includes(x.id)).slice(0, 8);
  const stage = (x: Lite) => { const st = shelf.appliedMap[x.id]; return st && st !== "Saved" ? st : ""; };
  const count = (k: string) => saved.filter((x) => stage(x) === k).length;
  const views = [{ key: "all", label: "All", count: saved.length }, ...STAGES.map((t) => ({ ...t, count: count(t.key) })).filter((t) => t.count)];
  // The last one in a stage may have just moved out of it
  const shown = views.some((v) => v.key === view) ? view : "all";
  const dated = saved.filter((x) => stage(x) === "" && ready && (daysLeft(x.deadline, now) ?? -1) >= 0);
  const gone = all ? ids.length - saved.length : 0;

  return (
    <>
      <div className={s.savedHead}>
        <h1 className="display">Saved</h1>
        {ids.length > 0 && <HoldButton label="Hold to clear all" onConfirm={() => { clearShelf(); toast("Saved list cleared"); }} />}
      </div>
      {!ready || (need && !all && !failed) ? (
        <div className={`${s.stack} ${ui.bones}`} aria-label="Loading your list">{[70, 92, 60, 84].map((w, i) => <i key={i} style={{ width: `${w}%`, height: 26 }} />)}</div>
      ) : failed && !all ? (
        <div className={s.empty}><h2 className="sub">Your list is safe, but it didn&apos;t load</h2><p className="muted">Check your connection and try again.</p><button type="button" className="btn btn-ink" onClick={() => { setFailed(false); loadAll().catch(() => setFailed(true)); }}>Try again</button></div>
      ) : saved.length === 0 ? (
        <div className={s.empty}>
          <Crystal seed="nothing-saved" width={7} />
          <h2 className="sub">Nothing saved yet</h2>
          <p className="muted">Tap the heart on any internship and it will wait for you here, sorted by deadline.</p>
          <Link href="/#listings" className="btn btn-accent">Browse internships</Link>
        </div>
      ) : (
        <section className={s.stack} aria-label="Saved internships">
          {views.length > 2 && <div className={s.views}><Tabs label="Show" value={shown} options={views} onChange={setView} /></div>}
          {saved.filter((x) => shown === "all" || stage(x) === shown).map((x) => {
            const st = stage(x), at = shelf.appliedAt?.[x.id];
            return (
              <div key={x.id} className={s.savedRow}>
                <div>
                  <h3><Link href={`/internships/${x.id}`}>{x.title}</Link></h3>
                  <p>{x.org}, {x.loc}</p>
                  <p className="nums"><b>{x.stipend}</b>, <Closes deadline={x.deadline} />{at && st ? `. You applied on ${formatDate(new Date(at + 5.5 * 3600000).toISOString())}` : ""}</p>
                  <Note id={x.id} title={x.title} />
                </div>
                <div className={s.acts}>
                  <Menu label="To do" value={st} options={STAGES.map((t) => ({ value: t.key, label: t.label }))} onChange={(k) => setStatus(x.id, (k || null) as Status | null, x.title)} />
                  <SaveButton id={x.id} title={x.title} />
                  {!st && <ApplyButton id={x.id} title={x.title} org={x.org} href={applyUrl(x)} className="btn btn-accent btn-sm" />}
                </div>
              </div>
            );
          })}
          <div className={`${s.acts} ${s.take}`}>
            {dated.length > 0 && <button type="button" className="btn btn-quiet btn-sm" onClick={() => { saveCalendar(dated); toast("Open the file to add your deadlines"); }}>Add {dated.length === 1 ? "the deadline" : `${dated.length} deadlines`} to my calendar</button>}
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => saveSheet(saved, shelf)}>Download as a spreadsheet</button>
          </div>
          {gone > 0 && <p className={s.fine}>{gone} saved {gone === 1 ? "listing is" : "listings are"} no longer on the site.</p>}
        </section>
      )}
      {seen.length > 0 && (
        <section className={s.stack}>
          <h2 className="sub">You looked at these too</h2>
          {seen.map((x) => (
            <div key={x.id} className={s.savedRow}>
              <div><h3><Link href={`/internships/${x.id}`}>{x.title}</Link></h3><p>{x.org}, <Closes deadline={x.deadline} /></p></div>
              <SaveButton id={x.id} title={x.title} />
            </div>
          ))}
        </section>
      )}
      {state === "in" ? (
        <p className={s.fine}>{sync === "later" ? "Your latest changes are saved on this device and will reach your account tomorrow." : sync === "failed" ? "Your latest changes are on this device but haven't reached your account yet. We'll keep trying." : "Synced with your account, so it's the same on every device you sign in on."} <Link className="link" href="/account">Your account</Link></p>
      ) : (
        <p className={s.fine}>This list is kept in this browser only. <Link className="link" href="/account">Sign in</Link> to have it on every device and get an email before things close.</p>
      )}
    </>
  );
}
