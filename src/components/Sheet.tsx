"use client";

import { CalendarPlus, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  checkConfirmed, DEFAULT_DAYS, explain, openSheet, removeReminder, sendConfirmation, sendReset, setReminder, signInEmail, signInGoogle, signUpEmail, startAccount, useAccount, type Sheet as SheetData,
} from "@/lib/account";
import { daysLeft, formatDate } from "@/lib/listing";
import { readShelf, toast, toggleSaved, useNow } from "@/lib/shelf";
import { SITE_URL } from "@/lib/site";
import { track } from "@/lib/track";
import s from "./Sheet.module.css";

export default function Sheet({ sheet }: { sheet: NonNullable<SheetData> }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { state } = useAccount();
  const close = useCallback(() => { ref.current?.close(); openSheet(null); }, []);
  useEffect(() => {
    const el = ref.current!;
    if (!el.open) el.showModal();
    startAccount().catch(() => {});
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, []);
  const asking = sheet.kind === "sign-in" || state !== "in";
  return (
    <dialog ref={ref} className={s.sheet} aria-labelledby="sheet-title" onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => { if (e.target === ref.current) close(); }}>
      <div className={s.in}>
        <button type="button" className={s.close} onClick={close} aria-label="Close"><X className="icon" strokeWidth={2.4} /></button>
        {asking ? (
          <>
            <SignIn why={sheet.kind === "remind" ? "We'll email you before it closes, and keep your saved list on every device." : sheet.why} done={() => { if (sheet.kind === "sign-in") { close(); sheet.then?.(); } }} />
            {sheet.kind === "remind" && <Calendar title={sheet.title} deadline={sheet.deadline} id={sheet.id} />}
          </>
        ) : sheet.kind === "remind" && <Remind {...sheet} close={close} />}
      </div>
    </dialog>
  );
}

export function SignIn({ why, done }: { why?: string; done?: () => void }) {
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [busy, setBusy] = useState<"" | "google" | "email">("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState("");
  const [email, setEmail] = useState("");
  const run = async (kind: "google" | "email", work: () => Promise<void>) => {
    setBusy(kind); setError(null);
    try { await work(); } catch (e) { setError(explain(e)); } finally { setBusy(""); }
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), password = String(f.get("password") || ""), to = email.trim();
    run("email", async () => {
      if (mode === "reset") { await sendReset(to); return setSent(to); }
      if (mode === "up") await signUpEmail(to, password, String(f.get("name")).trim());
      else await signInEmail(to, password);
      done?.();
    });
  };
  const turn = (m: typeof mode) => { setMode(m); setError(null); setSent(""); };

  return (
    <div className={s.stack}>
      <h2 id="sheet-title">{mode === "up" ? "Create your account" : mode === "reset" ? "Reset your password" : "Sign in"}</h2>
      {mode === "reset" ? <p className="muted">We&apos;ll email you a link to choose a new one.</p> : why && <p className="muted">{why}</p>}
      {sent ? (
        <p role="status">If {sent} has an account, a link is on its way. Check your spam folder too.</p>
      ) : (
        <>
          {mode !== "reset" && (
            <>
              <button type="button" className={`btn btn-line ${s.wide}`} disabled={!!busy} onClick={() => run("google", async () => { await signInGoogle(); done?.(); })}>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-7.9Z" /><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7a6.6 6.6 0 0 1-9.9-3.5H2.2v2.8A11 11 0 0 0 12 23Z" /><path fill="#FBBC05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.200a11 11 0 0 0 0 9.900Z" /><path fill="#EA4335" d="M12 5.400c1.600 0 3.100.600 4.200 1.600l3.200-3.100A11 11 0 0 0 2.200 7.100l3.600 2.800A6.600 6.600 0 0 1 12 5.400Z" /></svg>
                {busy === "google" ? "Waiting for Google…" : "Continue with Google"}
              </button>
              <p className={s.or}>or use your email</p>
            </>
          )}
          <form className={s.stack} onSubmit={submit}>
            {mode === "up" && <label>Name<input className="field" name="name" autoComplete="name" required maxLength={60} /></label>}
            <label>Email<input className="field" type="email" name="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            {mode !== "reset" && <label>Password<input className="field" type="password" name="password" autoComplete={mode === "up" ? "new-password" : "current-password"} minLength={mode === "up" ? 8 : undefined} required aria-describedby={mode === "up" ? "pw-help" : undefined} />{mode === "up" && <small id="pw-help">At least 8 characters</small>}</label>}
            {error && <p className={s.error} role="alert">{error}</p>}
            <button className={`btn btn-accent ${s.wide}`} disabled={!!busy}>{busy === "email" ? "One moment…" : mode === "up" ? "Create account" : mode === "reset" ? "Email me a link" : "Sign in"}</button>
          </form>
        </>
      )}
      <div className={s.links}>
        {mode === "in" ? <><button type="button" className="link" onClick={() => turn("up")}>Create an account</button><button type="button" className="link" onClick={() => turn("reset")}>Forgot your password?</button></> : <button type="button" className="link" onClick={() => turn("in")}>Back to sign in</button>}
      </div>
      {mode !== "reset" && <p className={s.small}>The same account works on InternshipsHub. By continuing you agree to the <Link className="link" href="/terms" onClick={() => openSheet(null)}>terms</Link> and <Link className="link" href="/privacy" onClick={() => openSheet(null)}>privacy policy</Link>.</p>}
    </div>
  );
}

/** Reminders only go to an address its owner has confirmed. */
export function Confirm({ children }: { children?: React.ReactNode }) {
  const { user } = useAccount();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const act = async (work: () => Promise<string>) => { setBusy(true); try { setNote(await work()); } catch (e) { setNote(explain(e) || ""); } finally { setBusy(false); } };
  // Coming back from the email app is the usual moment for this to have changed
  useEffect(() => {
    const look = () => { checkConfirmed().catch(() => {}); };
    addEventListener("focus", look);
    return () => removeEventListener("focus", look);
  }, []);
  return (
    <div className={s.stack}>
      {children}
      <p>We need to know {user?.email} is yours before we send reminders to it. Open the link in the email from support@internshipshub.in, then come back here.</p>
      <div className={s.row}>
        <button type="button" className="btn btn-accent" disabled={busy} onClick={() => act(async () => ((await checkConfirmed()) ? "" : "It isn't confirmed yet. Open the link in the email first."))}>I&apos;ve confirmed it</button>
        <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => act(async () => { await sendConfirmation(); return "Sent. Check your spam folder if it isn't there in a minute."; })}>Send the email again</button>
      </div>
      <p className={s.small} role="status">{note}</p>
    </div>
  );
}

const CHOICES: [number, string][] = [[14, "2 weeks before"], [7, "A week before"], [3, "3 days before"], [1, "The day before"], [0, "On the day"]];

function Remind({ id, title, deadline, close }: { id: string; title: string; deadline: string; close: () => void }) {
  const { user, reminders } = useAccount();
  const now = useNow();
  const left = now === null ? 0 : daysLeft(deadline, now) ?? 0;
  const open = CHOICES.filter(([d]) => d < left);
  const mine = reminders?.[id];
  const [picked, setPicked] = useState<number[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const usual = open.map(([d]) => d).filter((d) => DEFAULT_DAYS.includes(d));
  const days = (picked ?? mine?.days ?? (usual.length ? usual : open.map(([d]) => d).slice(0, 1))).filter((d) => d < left);
  const run = async (work: () => Promise<unknown>, say: string) => {
    setBusy(true); setError(null);
    try { await work(); toast(say); close(); } catch (e) { setError(explain(e)); setBusy(false); }
  };
  const head = <><h2 id="sheet-title">Remind me</h2><p className="muted">{title} closes on {formatDate(deadline, true)}.</p></>;
  const cal = <Calendar title={title} deadline={deadline} id={id} />;

  if (!open.length) return <div className={s.stack}>{head}<p>It closes too soon for an email reminder, so apply now if you can.</p>{cal}</div>;
  if (!user?.verified) return <><Confirm>{head}</Confirm>{cal}</>;
  return (
    <div className={s.stack}>
      {head}
      <fieldset className={s.days}>
        <legend>Email {user.email}</legend>
        {open.map(([d, label]) => (
          <label key={d}><input type="checkbox" checked={days.includes(d)} onChange={(e) => setPicked(e.target.checked ? [...days, d] : days.filter((x) => x !== d))} /><span>{label}</span></label>
        ))}
      </fieldset>
      {error && <p className={s.error} role="alert">{error}</p>}
      <div className={s.row}>
        <button type="button" className="btn btn-accent" disabled={busy || !days.length} onClick={() => run(async () => {
          await setReminder([id], days);
          if (!readShelf().savedIds.includes(id)) toggleSaved(id, title);
          track("deadline_reminder", { item_id: id });
        }, `We'll email you. ${title} is in Saved too.`)}>{busy ? "Saving…" : mine ? "Update reminder" : "Set reminder"}</button>
        {mine && <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => run(() => removeReminder([id]), "Reminder removed")}>Remove it</button>}
      </div>
      {cal}
    </div>
  );
}

/** An all-day event on the deadline that nudges two days before. Needs no account. */
function Calendar({ id, title, deadline }: { id: string; title: string; deadline: string }) {
  return (
    <button type="button" className={`link ${s.cal}`} onClick={() => {
      const day = deadline.replace(/-/g, "");
      const next = new Date(Date.parse(`${deadline}T00:00:00Z`) + 86400000).toISOString().slice(0, 10).replace(/-/g, "");
      const esc = (t: string) => t.replace(/([,;\\])/g, "\\$1"), page = `${SITE_URL}/internships/${id}`;
      const lines = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//summerinternship2026.in//Deadlines//EN", "BEGIN:VEVENT",
        `UID:${id}@summerinternship2026.in`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,
        `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`, `SUMMARY:${esc(`Apply by today: ${title}`)}`, `URL:${page}`, `DESCRIPTION:${page}`,
        "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P2D", `DESCRIPTION:${esc(`Two days left: ${title}`)}`, "END:VALARM", "END:VEVENT", "END:VCALENDAR",
      ];
      const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
      Object.assign(document.createElement("a"), { href: url, download: "deadline.ics" }).click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast("Open the file to add the deadline");
      track("deadline_calendar", { item_name: title });
    }}><CalendarPlus className="icon" /> Add it to my calendar instead</button>
  );
}
