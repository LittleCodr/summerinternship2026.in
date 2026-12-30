"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Confirm, SignIn } from "@/components/Sheet";
import { HoldButton, Toggle } from "@/components/ui/controls";
import Matches from "@/components/Matches";
import ui from "@/components/ui/ui.module.css";
import { DEFAULT_DAYS, deleteMyData, explain, openSheet, removeReminder, setAlerts, setReminder, signOutHere, startAccount, sync, useAccount } from "@/lib/account";
import { loadAll, useAll } from "@/lib/catalog-client";
import { daysLeft, DOMAINS, formatDate, isDated } from "@/lib/listing";
import { readShelf, setProfile, toast, useNow, useShelf } from "@/lib/shelf";
import p from "../pages.module.css";
import s from "./account.module.css";

const LEVELS = ["Class 11 or 12", "Diploma or ITI", "Undergraduate", "Postgraduate", "PhD", "Graduated"];

export default function Account({ cities }: { cities: { key: string; name: string }[] }) {
  const { state, user, sync: status, reminders } = useAccount();
  const [checked, setChecked] = useState(false);
  useEffect(() => { startAccount().catch(() => {}).finally(() => setChecked(true)); }, []);

  if (!checked || state === "unknown") return <><h1 className="display">Account</h1><div className={`${p.stack} ${ui.bones}`} aria-label="Loading your account">{[60, 88, 72].map((w, i) => <i key={i} style={{ width: `${w}%`, height: 26 }} />)}</div></>;
  if (state === "out" || !user) return (
    <div className={p.two} style={{ marginTop: 0 }}>
      <div>
        <h1 className="display">Take your list with you</h1>
        <ul className={s.why}>
          <li>Your saved internships and progress, the same on your phone and laptop</li>
          <li>An email before the ones you choose close</li>
          <li>Internships that match your field and city</li>
        </ul>
        <p className={p.fine}>Anything you&apos;ve saved in this browser moves into your account when you sign in. You can keep using the site without one.</p>
      </div>
      <div className={p.panel}><SignIn /></div>
    </div>
  );

  const leave = async () => {
    try { await signOutHere(); } catch {
      if (!confirm("Your latest changes haven't reached your account. Sign out and lose them?")) return;
      await signOutHere(true);
    }
    toast("Signed out. Your list is safe in your account.");
  };
  return (
    <>
      <div className={p.savedHead}>
        <div><h1 className="display">{user.name ? `Hi, ${user.name.split(" ")[0]}` : "Your account"}</h1><p className={s.email}>{user.email}</p></div>
        <button type="button" className="btn btn-line btn-sm" onClick={() => leave().catch((e) => toast(explain(e) || ""))}>Sign out</button>
      </div>
      <p className={s.sync} role="status">
        {status === "busy" ? "Syncing your list…" : status === "done" ? "Your list is synced." : status === "later" ? "Your latest changes are saved on this device and will reach your account tomorrow." : <>Your list didn&apos;t sync. <button type="button" className="link" onClick={() => sync().catch(() => {})}>Try again</button></>}
      </p>
      <div className={p.two}>
        <div>
          <Reminders reminders={reminders} verified={user.verified} />
          <Matches title="Matches for you" />
          <Weekly verified={user.verified} />
        </div>
        <ProfileForm cities={cities} name={user.name} />
      </div>
      <section className={p.stack}>
        <h2 className="sub">Delete my data</h2>
        <p className="muted" style={{ maxWidth: "60ch", marginBottom: 14 }}>Removes your saved list, profile and reminders from this site on every device, and signs you out. Your InternshipsHub account stays.</p>
        <HoldButton label="Hold to delete my data" onConfirm={() => deleteMyData().then(() => toast("Your data on this site is deleted"), (e) => toast(explain(e) || ""))} />
      </section>
    </>
  );
}

function Reminders({ reminders, verified }: { reminders: ReturnType<typeof useAccount>["reminders"]; verified: boolean }) {
  const auto = Boolean(useShelf().profile?.auto);
  const all = useAll(), now = useNow();
  const list = Object.entries(reminders || {}).sort(([, a], [, b]) => a.next.localeCompare(b.next));
  const turn = async (on: boolean) => {
    setProfile({ auto: on });
    if (!on) return toast("New saves won't get a reminder. The ones below stay.");
    const have = await loadAll().catch(() => all || []);
    const shelf = readShelf();
    const open = new Set(have.filter((x) => isDated(x.deadline) && (daysLeft(x.deadline, now ?? Date.now()) ?? 0) > 1).map((x) => x.id));
    const ids = shelf.savedIds.filter((id) => open.has(id) && !reminders?.[id] && (shelf.appliedMap[id] || "Saved") === "Saved");
    if (ids.length) await setReminder(ids, DEFAULT_DAYS).catch((e) => { if (e.code !== "too-late") toast(explain(e) || ""); });
  };
  return (
    <section>
      <h2 className="title">Reminders</h2>
      {!verified ? <div className={s.gap}><Confirm /></div> : (
        <>
          <div className={s.gap}><Toggle on={auto} onChange={(on) => void turn(on)}>Email me a week and a day before anything I save closes</Toggle></div>
          {reminders === null ? <p className={p.fine}>We couldn&apos;t load your reminders. Refresh the page to try again.</p>
            : !list.length ? <p className={p.fine}>No reminders yet. Press Remind me on any internship with a closing date.</p>
            : list.map(([id, r]) => (
              <div key={id} className={p.savedRow}>
                <div><h3><Link href={`/internships/${id}`}>{r.title}</Link></h3><p>{r.org}</p><p>Closes {formatDate(r.deadline, true)}, next email {formatDate(r.next)}</p></div>
                <div className={p.acts}>
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => openSheet({ kind: "remind", id, title: r.title, deadline: r.deadline })}>Change</button>
                  <button type="button" className="btn btn-quiet btn-sm" aria-label={`Remove the reminder for ${r.title}`} onClick={() => removeReminder([id]).then(() => toast("Reminder removed"), (e) => toast(explain(e) || ""))}>Remove</button>
                </div>
              </div>
            ))}
          {list.length > 0 && <p className={p.fine}>Marking one as applied stops its reminder.</p>}
        </>
      )}
    </section>
  );
}

function Weekly({ verified }: { verified: boolean }) {
  const { alerts } = useAccount();
  const { profile } = useShelf();
  const [busy, setBusy] = useState(false);
  if (!verified) return null;
  if (!profile?.field && !profile?.city) return <p className={p.fine}>Choose a field or city in your profile to see matches here, and to get new ones by email.</p>;
  return (
    <div className={s.gap}>
      <Toggle on={alerts} onChange={(on) => {
        if (busy) return;
        setBusy(true);
        setAlerts(on).then(() => toast(on ? "We'll email you when new ones match, at most once a week" : "Weekly email turned off"), (e) => toast(explain(e) || "")).finally(() => setBusy(false));
      }}>Email me new matches, at most once a week</Toggle>
    </div>
  );
}

/** Starts over only when the saved answers change, for example from another device. A sync must not wipe what is being typed. */
function ProfileForm(props: { cities: { key: string; name: string }[]; name: string }) {
  const { name, college, level, field, city } = useShelf().profile || {};
  return <Profile key={JSON.stringify([name, college, level, field, city])} {...props} />;
}

function Profile({ cities, name }: { cities: { key: string; name: string }[]; name: string }) {
  const profile = useShelf().profile || {};
  const { alerts } = useAccount();
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), text = (k: string) => String(f.get(k) || "").trim();
    setProfile({ name: text("name"), college: text("college"), level: text("level"), field: text("field"), city: text("city") });
    toast("Profile saved");
    // The weekly email follows the new field and city
    if (alerts) setAlerts(Boolean(text("field") || text("city"))).catch((e) => toast(explain(e) || ""));
  };
  return (
    <form className={`${p.panel} ${p.form}`} onSubmit={save}>
      <h2 className="title">Profile</h2>
      <label>Name<input className="field" name="name" autoComplete="name" maxLength={60} defaultValue={profile.name || name} /></label>
      <label>College<input className="field" name="college" autoComplete="organization" maxLength={120} defaultValue={profile.college} /></label>
      <label>Studying<select className="field" name="level" defaultValue={profile.level || ""}><option value="">Choose one</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
      <label>Field you want<select className="field" name="field" defaultValue={profile.field || ""}><option value="">Any field</option>{DOMAINS.map((d) => <option key={d.key} value={d.key}>{d.short}</option>)}</select></label>
      <label>City<select className="field" name="city" defaultValue={profile.city || ""}><option value="">Anywhere</option>{cities.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}</select></label>
      <button className="btn btn-accent">Save profile</button>
    </form>
  );
}
