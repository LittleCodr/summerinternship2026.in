"use client";

import { CalendarPlus, Check, Share2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { recordView, setStatus, toast, useShelf, type Status } from "@/lib/shelf";
import { SITE_URL } from "@/lib/site";
import { track } from "@/lib/track";
import { Tabs } from "./ui/controls";
import s from "./ListingTools.module.css";

export function RecordView({ id }: { id: string }) {
  useEffect(() => recordView(id), [id]);
  return null;
}

/** A real reminder: an all-day event on the deadline that nudges you two days before. */
export function AddToCalendar({ title, deadline, path }: { title: string; deadline: string; path: string }) {
  return (
    <button
      type="button" className="btn btn-quiet btn-sm"
      onClick={() => {
        const day = deadline.replace(/-/g, "");
        const next = new Date(Date.parse(`${deadline}T00:00:00Z`) + 86400000).toISOString().slice(0, 10).replace(/-/g, "");
        const esc = (t: string) => t.replace(/([,;\\])/g, "\\$1");
        const lines = [
          "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//summerinternship2026.in//Deadlines//EN", "BEGIN:VEVENT",
          `UID:${path.split("/").pop()}@summerinternship2026.in`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,
          `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`, `SUMMARY:${esc(`Apply by today: ${title}`)}`, `URL:${SITE_URL}${path}`, `DESCRIPTION:${SITE_URL}${path}`,
          "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P2D", `DESCRIPTION:${esc(`Two days left: ${title}`)}`, "END:VALARM", "END:VEVENT", "END:VCALENDAR",
        ];
        const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
        const a = Object.assign(document.createElement("a"), { href: url, download: "deadline.ics" });
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        toast("Open the file to add the deadline");
        track("deadline_calendar", { item_name: title });
      }}
    >
      <CalendarPlus className="icon" /> Remind me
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
  const status = useShelf().appliedMap[id];
  return (
    <div className={s.status}>
      <p>Where are you with this one?</p>
      <Tabs
        label="Your progress" value={status === "Applied" || status === "Interviewing" ? status : ""}
        options={[{ key: "", label: "To do" }, { key: "Applied", label: "Applied" }, { key: "Interviewing", label: "Interview" }]}
        onChange={(k) => { setStatus(id, (k || null) as Status | null, title); if (k) toast(`Marked as ${k === "Applied" ? "applied" : "interviewing"} in Saved`); }}
      />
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
