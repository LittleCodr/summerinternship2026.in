"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { setStatus, toast } from "@/lib/shelf";
import { track } from "@/lib/track";
import s from "./ui.module.css";

/** The tab opens at once. The button only shows that it heard you, so nobody taps twice. */
export default function ApplyButton({ id, title, org, href, className = "btn btn-accent", label = "Apply" }: { id: string; title: string; org: string; href: string; className?: string; label?: string }) {
  const [state, set] = useState<"idle" | "opening" | "opened">("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${className} ${s.apply}`}
      data-state={state}
      aria-label={`${label} for ${title} on InternshipsHub, opens in a new tab`}
      onClick={() => {
        if (state === "opening") return;
        track("apply_click", { item_id: id, item_name: title, organization: org, apply_url: href });
        set("opening");
        timers.current = [
          setTimeout(() => set("opened"), 900),
          setTimeout(() => toast("Sent your application?", { label: "Mark applied", run: () => { setStatus(id, "Applied", title); toast("Marked as applied"); } }), 1100),
          setTimeout(() => set("idle"), 3400),
        ];
      }}
    >
      <span className={s.stack}>
        <span className={s.label}>{label} <ArrowUpRight className="icon" /></span>
        <span className={s.busy} aria-hidden="true"><span className={s.spin} /></span>
        <span className={s.done} aria-hidden="true"><Check className="icon" strokeWidth={2.6} /> Opened</span>
      </span>
    </a>
  );
}
