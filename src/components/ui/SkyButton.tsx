"use client";

import { useEffect, useSyncExternalStore } from "react";
import { isDark, onTheme, paintBar, spillTheme } from "@/lib/ink";
import s from "./SkyButton.module.css";

/** Sun that is eclipsed into a moon. Pressing it spills the other theme over the page from that exact point. */
export default function SkyButton({ className = "" }: { className?: string }) {
  const dark = useSyncExternalStore(onTheme, isDark, () => false);
  useEffect(paintBar, []);
  return (
    <button
      type="button" role="switch" aria-checked={dark} aria-label="Night mode" title="Night mode" className={`${s.sky} ${className}`}
      onClick={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        // From the keyboard there is no pointer, so it starts at the middle of the button
        const key = e.detail === 0;
        spillTheme(key ? b.left + b.width / 2 : e.clientX, key ? b.top + b.height / 2 : e.clientY);
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <mask id="sky-moon"><rect width="24" height="24" fill="#fff" /><circle className={s.shade} r="4.3" fill="#000" /></mask>
        <circle className={s.disc} cx="12" cy="12" r="4.6" fill="currentColor" mask="url(#sky-moon)" />
        <g className={s.rays} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M12 2.4v1.9" transform={`rotate(${a} 12 12)`} />)}
        </g>
        <circle className={s.star} cx="18.6" cy="6" r="1.25" fill="currentColor" />
      </svg>
    </button>
  );
}
