"use client";

import { Bell, BellRing, Check, Share2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { openSheet, useAccount } from "@/lib/account";
import { closesLabel, daysLeft, formatDate } from "@/lib/listing";
import { recordView, setStatus, STAGES, toast, useNow, useShelf, type Status } from "@/lib/shelf";
import { track } from "@/lib/track";
import Note from "./Note";
import { Tabs } from "./ui/controls";
import s from "./ListingTools.module.css";

export function RecordView({ id }: { id: string }) {
  useEffect(() => recordView(id), [id]);
  return null;
}

/** Emails before the deadline. Signed-out visitors are asked to sign in first and come straight back here. */
export function Remind({ id, title, deadline }: { id: string; title: string; deadline: string }) {
  const { reminders } = useAccount();
  const now = useNow();
  const mine = reminders?.[id];
  if (now !== null && (daysLeft(deadline, now) ?? 0) < 0) return null;
  return (
    <button type="button" className="btn btn-quiet btn-sm" title={mine ? `${closesLabel(deadline, now)}. Next email on ${formatDate(mine.next)}` : undefined} onClick={() => openSheet({ kind: "remind", id, title, deadline })}>
      {mine ? <BellRing className="icon" /> : <Bell className="icon" />} {mine ? "Reminder set" : "Remind me"}
    </button>
  );
}

export function Share({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button" className="btn btn-quiet btn-sm"
      onClick={async () => {
        const url = location.origin + location.pathname;
        track("share_internship", { item_name: title });
        try {
          if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ title, url });
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch (e) {
          if ((e as Error).name !== "AbortError") toast("Couldn't copy the link. Copy it from the address bar.");
        }
      }}
    >
      <span className="swap">
        <Share2 className="icon" data-off={copied ? "" : undefined} />
        <Check className="icon" strokeWidth={2.6} data-off={copied ? undefined : ""} />
      </span>
      <span aria-live="polite">{copied ? "Copied" : "Share"}</span>
    </button>
  );
}

export function StatusPicker({ id, title }: { id: string; title: string }) {
  const { appliedMap: { [id]: status }, savedIds } = useShelf();
  // The usual three fit in one line. The last two show once there has been an interview.
  const late = status === "Interviewing" || status === "Offer" || status === "Rejected";
  return (
    <div className={s.status}>
      <p>Where are you with this one?</p>
      <Tabs
        label="Your progress" value={status && status !== "Saved" ? status : ""}
        options={late ? STAGES.slice(1) : STAGES.slice(0, 3)}
        onChange={(k) => { setStatus(id, (k || null) as Status | null, title); if (k) toast(k === "Offer" ? "Congratulations! Marked as an offer." : `Moved to ${STAGES.find((x) => x.key === k)!.label} in Saved`); }}
      />
      {(savedIds.includes(id) || status) && <Note id={id} title={title} />}
    </div>
  );
}

/** Phones: once the main Apply button has scrolled away, a slim bar keeps it in reach. */
export function ApplyBar({ title, pay, children }: { title: string; pay: string; children: ReactNode }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const aside = document.querySelector("main aside");
    if (!aside) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(aside);
    return () => io.disconnect();
  }, []);
  return <div className={s.bar} data-show={show ? "" : undefined}><p><b>{title}</b><span className="nums">{pay}</span></p>{children}</div>;
}
