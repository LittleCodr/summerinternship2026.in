"use client";

import { Check, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import s from "./ui.module.css";

export function Toggle({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={on} className={s.toggle} onClick={() => onChange(!on)}>
      <span className={s.track}><span className={s.knob} /></span>
      {children}
    </button>
  );
}

export function Tabs({ value, options, onChange, label }: { value: string; options: { key: string; label: string; count?: number }[]; onChange: (k: string) => void; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const place = useCallback((animate: boolean) => {
    const b = box.current, p = pill.current;
    const on = b?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!b || !p || !on) return;
    const left = on.offsetLeft;
    const right = b.offsetWidth - left - on.offsetWidth;
    if (animate) p.dataset.dir = left >= (parseFloat(p.style.left) || 0) ? "1" : "-1";
    else delete p.dataset.dir;
    p.style.left = `${left}px`;
    p.style.right = `${right}px`;
    const scroller = b.parentElement;
    if (animate && scroller && scroller.scrollWidth > scroller.clientWidth)
      scroller.scrollTo({ left: left - scroller.clientWidth / 2 + on.offsetWidth / 2, behavior: "smooth" });
  }, []);
  const first = useRef(true);
  useLayoutEffect(() => {
    place(!first.current);
    first.current = false;
  }, [value, place]);
  useEffect(() => {
    const ro = new ResizeObserver(() => place(false));
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, [place]);
  return (
    <div ref={box} className={s.tabs} role="group" aria-label={label}>
      <span ref={pill} className={s.pill} aria-hidden="true" />
      {options.map((o) => (
        <button key={o.key} type="button" aria-pressed={value === o.key} onClick={() => onChange(o.key)}>
          {o.label}{o.count !== undefined && <em className="nums">{o.count}</em>}
        </button>
      ))}
    </div>
  );
}

export type Option = { value: string; label: string; hint?: string };

/** A listbox that grows out of its own trigger, above or below, whichever side has room. */
export function Menu({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState<React.CSSProperties>({});
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value);

  const show = () => {
    const r = btn.current!.getBoundingClientRect();
    const below = innerHeight - r.bottom > 300 || r.top < 300;
    const width = Math.max(240, r.width);
    const left = Math.min(Math.max(12, r.left), innerWidth - width - 12);
    const ox = r.left + r.width / 2 - left;
    setPos({ left, width, transformOrigin: `${ox}px ${below ? "-8px" : "calc(100% + 8px)"}`, ...(below ? { top: r.bottom + 8 } : { bottom: innerHeight - r.top + 8 }) });
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setClosing(false);
    setOpen(true);
  };
  const hide = useCallback((focus = true) => {
    setClosing(true);
    if (focus) btn.current?.focus();
    setTimeout(() => { setOpen(false); setClosing(false); }, 150);
  }, []);
  const pick = (i: number) => { onChange(options[i].value); hide(); };

  useEffect(() => {
    if (!open) return;
    list.current?.focus({ preventScroll: true });
    const away = (e: Event) => {
      if (list.current?.contains(e.target as Node) || btn.current?.contains(e.target as Node)) return;
      hide(false);
    };
    addEventListener("pointerdown", away);
    addEventListener("scroll", away, { capture: true, passive: true });
    addEventListener("resize", away);
    return () => {
      removeEventListener("pointerdown", away);
      removeEventListener("scroll", away, { capture: true });
      removeEventListener("resize", away);
    };
  }, [open, hide]);
  useEffect(() => {
    if (open) list.current?.querySelector("[data-active]")?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  return (
    <>
      <button
        ref={btn} type="button" className={s.trigger} data-set={value ? "" : undefined}
        aria-haspopup="listbox" aria-expanded={open && !closing} aria-controls={open ? id : undefined}
        onClick={() => (open ? hide() : show())}
        onKeyDown={(e) => { if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); show(); } }}
      >
        <span className="sr">{label}: </span>{value && current ? current.label : label}
        <ChevronDown className="icon" aria-hidden="true" />
      </button>
      {open && createPortal(
        <div
          ref={list} id={id} role="listbox" tabIndex={-1} aria-label={label} aria-activedescendant={`${id}-${active}`}
          className={s.menu} style={pos} data-closing={closing ? "" : undefined}
          onKeyDown={(e) => {
            const n = options.length;
            if (e.key === "ArrowDown") setActive((a) => (a + 1) % n);
            else if (e.key === "ArrowUp") setActive((a) => (a - 1 + n) % n);
            else if (e.key === "Home") setActive(0);
            else if (e.key === "End") setActive(n - 1);
            else if (e.key === "Enter" || e.key === " ") pick(active);
            else if (e.key === "Escape") hide();
            else if (e.key === "Tab") return hide(false);
            else if (e.key.length === 1) {
              const k = options.findIndex((o, i) => i > active && o.label.toLowerCase().startsWith(e.key.toLowerCase()));
              const j = k >= 0 ? k : options.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()));
              if (j >= 0) setActive(j);
            } else return;
            e.preventDefault();
          }}
        >
          {options.map((o, i) => (
            <div key={o.value} id={`${id}-${i}`} role="option" aria-selected={o.value === value} data-active={i === active ? "" : undefined} onPointerMove={() => setActive(i)} onClick={() => pick(i)}>
              {o.label}
              {o.value === value ? <Check className="icon" strokeWidth={2.6} aria-hidden="true" /> : o.hint && <small className="nums">{o.hint}</small>}
            </div>
          ))}
        </div>,
        document.body
      )}
    </>
  );
}

/** Press and hold to confirm. Let go early and it drains back. */
export function HoldButton({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const viaHold = useRef(false);
  const start = () => {
    viaHold.current = true;
    if (timer.current) return;
    setHolding(true);
    timer.current = setTimeout(() => { stop(); onConfirm(); }, 1100);
  };
  const stop = () => {
    clearTimeout(timer.current);
    timer.current = undefined;
    setHolding(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button" className={`btn btn-sm ${s.hold}`} data-label={label} data-holding={holding ? "" : undefined}
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onBlur={stop} onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); start(); } }}
      onKeyUp={stop}
      onClick={() => {
        // Screen readers and voice control send a click with no press, so ask instead
        if (!viaHold.current && confirm(`${label.replace(/^Hold to /, "").replace(/^./, (c) => c.toUpperCase())}?`)) onConfirm();
        viaHold.current = false;
      }}
    >
      {label}
    </button>
  );
}

/** Leans towards the pointer. Give the label data-lean and it leans further. */
export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <span
      ref={ref} className={s.magnet}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = ref.current!;
        const r = el.getBoundingClientRect();
        const ox = parseFloat(el.style.getPropertyValue("--mx")) || 0;
        const oy = parseFloat(el.style.getPropertyValue("--my")) || 0;
        el.dataset.on = "";
        el.style.setProperty("--mx", String((e.clientX - (r.left - ox + r.width / 2)) * 0.2));
        el.style.setProperty("--my", String((e.clientY - (r.top - oy + r.height / 2)) * 0.28));
      }}
      onPointerLeave={() => {
        const el = ref.current!;
        delete el.dataset.on;
        el.style.setProperty("--mx", "0");
        el.style.setProperty("--my", "0");
      }}
    >
      {children}
    </span>
  );
}

/** Point at any element with data-key inside the area and a card follows the cursor, swinging with its speed. */
export function PreviewArea({ children, render, className }: { children: ReactNode; render: (key: string) => ReactNode; className?: string }) {
  const [key, setKey] = useState<string | null>(null);
  const [shown, setShown] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const m = useRef({ x: 0, y: 0, cx: 0, cy: 0, tilt: 0, raf: 0, live: false });

  const loop = useCallback(function run() {
    const p = m.current;
    const vx = (p.x - p.cx) * 0.16;
    p.cx += vx;
    p.cy += (p.y - p.cy) * 0.16;
    p.tilt += (Math.max(-16, Math.min(16, vx * 0.9)) - p.tilt) * 0.14;
    if (card.current) card.current.style.transform = `translate(${p.cx}px, ${p.cy}px) rotate(${p.tilt}deg)`;
    if (p.live || Math.abs(p.tilt) > 0.05) p.raf = requestAnimationFrame(run);
    else p.raf = 0;
  }, []);
  useEffect(() => () => cancelAnimationFrame(m.current.raf), []);

  return (
    <div
      className={className}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = (e.target as Element).closest<HTMLElement>("[data-key]");
        const p = m.current;
        const h = card.current?.offsetHeight || 220;
        p.x = e.clientX + 28 + 300 > innerWidth ? e.clientX - 328 : e.clientX + 28;
        p.y = Math.min(Math.max(12, e.clientY - h * 0.7), innerHeight - h - 12);
        if (!el) { p.live = false; return setShown(false); }
        if (!p.live) { if (!shown) { p.cx = p.x; p.cy = p.y; } p.live = true; }
        if (!p.raf) p.raf = requestAnimationFrame(loop);
        setKey(el.dataset.key!);
        setShown(true);
      }}
      onPointerLeave={() => { m.current.live = false; setShown(false); }}
    >
      {children}
      <div ref={card} className={s.preview} data-show={shown ? "" : undefined} aria-hidden="true">
        <div className={s.previewCard}>{key && render(key)}</div>
      </div>
    </div>
  );
}
