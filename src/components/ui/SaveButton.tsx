"use client";

import { useId, useRef } from "react";
import { crystalPath } from "@/lib/crystal";
import { toggleSaved, useShelf } from "@/lib/shelf";
import s from "./ui.module.css";

/** Sends the listing's own flake across the page to the saved counter. */
function fly(from: Element, seed: string) {
  const target = document.getElementById("saved-target");
  if (!target || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = `position:fixed;z-index:95;left:0;top:0;width:56px;height:56px;margin:-28px;color:var(--heart);pointer-events:none`;
  el.innerHTML = `<svg viewBox="-100 -100 200 200"><path d="${crystalPath(seed)}" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>`;
  document.body.append(el);
  const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2;
  const x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
  const lift = Math.min(y0, y1) - 90;
  const frames = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12, u = 1 - t;
    const x = u * u * x0 + 2 * u * t * ((x0 + x1) / 2) + t * t * x1;
    const y = u * u * y0 + 2 * u * t * lift + t * t * y1;
    return { transform: `translate(${x}px,${y}px) rotate(${t * 240}deg) scale(${0.5 + Math.sin(t * Math.PI) * 0.8 - t * 0.2})` };
  });
  el.animate(frames, { duration: 720, easing: "cubic-bezier(.45,0,.35,1)" }).onfinish = () => {
    el.remove();
    target.animate([{ transform: "scale(1)" }, { transform: "scale(1.28)" }, { transform: "scale(0.94)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
  };
}

export default function SaveButton({ id, title, className = "" }: { id: string; title: string; className?: string }) {
  const clip = useId();
  const ref = useRef<HTMLButtonElement>(null);
  const saved = useShelf().savedIds.includes(id);
  return (
    <button
      ref={ref}
      type="button"
      className={`${s.heart} ${className}`}
      aria-pressed={saved}
      aria-label={`Save ${title}`}
      onClick={() => {
        const el = ref.current!;
        delete el.dataset.pop;
        if (!toggleSaved(id, title)) return;
        void el.offsetWidth; // restart the slosh on a quick second save
        el.dataset.pop = "";
        fly(el, id);
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <clipPath id={clip}>
          <path d="M12 20.7 4.2 13a5 5 0 0 1 7.1-7.1l.7.8.7-.8A5 5 0 0 1 19.8 13Z" />
        </clipPath>
        <g clipPath={`url(#${clip})`}>
          <g className={s.liquid}>
            <path className={s.wave} d="M-20 4q4-2 8 0t8 0 8 0 8 0 8 0 8 0 8 0V34H-20Z" />
          </g>
        </g>
        <path className={s.outline} d="M12 20.7 4.2 13a5 5 0 0 1 7.1-7.1l.7.8.7-.8A5 5 0 0 1 19.8 13Z" />
      </svg>
      <span className={s.bits} aria-hidden="true">
        {[0, 60, 120, 180, 240, 300].map((a) => <i key={a} style={{ "--a": `${a}deg` } as React.CSSProperties} />)}
      </span>
    </button>
  );
}
