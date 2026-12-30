"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { loadBody } from "@/lib/catalog-client";
import { applyUrl, domainHue, formatDate, type Block, type Lite } from "@/lib/listing";
import { closeQuick } from "@/lib/quick";
import { track } from "@/lib/track";
import ApplyButton from "./ui/ApplyButton";
import Photo from "./ui/Photo";
import SaveButton from "./ui/SaveButton";
import ui from "./ui/ui.module.css";
import s from "./QuickLook.module.css";

export default function QuickLook({ x, from }: { x: Lite; from: Element | null }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [body, setBody] = useState<{ d: string; b: Block[] } | null | "error">(null);
  const [waited, setWaited] = useState(false);

  /** Expands out of the card that was tapped, and folds back into it. */
  const fold = useCallback((dir: "open" | "close") => {
    const el = ref.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = from?.getBoundingClientRect();
    if (calm || !a || !a.width) return null;
    const b = el.getBoundingClientRect();
    const start = {
      transform: `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${a.width / b.width}, ${a.height / b.height})`,
      opacity: 0.35,
    };
    const end = { transform: "none", opacity: 1 };
    return dir === "open"
      ? el.animate([start, end], { duration: 460, easing: "cubic-bezier(.22,1,.36,1)" })
      : el.animate([end, { ...start, opacity: 0 }], { duration: 230, easing: "cubic-bezier(.5,0,.8,.4)" });
  }, [from]);

  const close = useCallback(() => {
    const anim = fold("close");
    const done = () => { ref.current?.close(); closeQuick(); };
    if (anim) anim.onfinish = done;
    else done();
  }, [fold]);

  useEffect(() => {
    const el = ref.current!;
    if (!el.open) { el.showModal(); fold("open"); }
    document.documentElement.style.overflow = "hidden";
    track("quick_look", { item_id: x.id, item_name: x.title });
    let live = true;
    const t = setTimeout(() => live && setWaited(true), 60);
    loadBody(x.id).then((b) => live && setBody(b || "error"), () => live && setBody("error"));
    return () => { live = false; clearTimeout(t); document.documentElement.style.overflow = ""; };
  }, [x, fold]);

  return (
    <dialog
      ref={ref} className={s.dialog} aria-labelledby="ql-title" style={{ "--h": domainHue(x.domain) } as CSSProperties}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={(e) => { if (e.target === ref.current) close(); }}
    >
      <button type="button" className={s.close} onClick={close} aria-label="Close quick look"><X className="icon" strokeWidth={2.4} /></button>
      <div className={s.art}><Photo id={x.img} /><p>{x.org}</p></div>
      <div className={s.side}>
        <div className={s.scroll} tabIndex={0} role="region" aria-label="Details">
          <h2 id="ql-title">{x.title}</h2>
          <dl className={`${s.facts} nums`}>
            <div><dt>Stipend</dt><dd>{x.stipend}</dd></div>
            <div><dt>Closes</dt><dd>{formatDate(x.deadline, true)}</dd></div>
            <div><dt>Where</dt><dd>{x.loc}</dd></div>
            <div><dt>How long</dt><dd>{x.dur}</dd></div>
            <div><dt>Open to</dt><dd>{x.elig === "All / Open" ? "All students" : `${x.elig}s`}</dd></div>
            {x.posted && <div><dt>Posted</dt><dd>{formatDate(x.posted, true)}</dd></div>}
          </dl>
          <div className={s.text} aria-busy={body === null}>
            {body === null ? (
              waited && <div className={ui.bones} aria-label="Loading details">{[92, 100, 84, 96, 60].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}</div>
            ) : body === "error" ? (
              <p>The full description didn&apos;t load. <Link className="link" href={`/internships/${x.id}`} onClick={closeQuick}>Open the full page</Link> instead.</p>
            ) : (
              <div className={waited ? ui.reveal : undefined}>
                {body.b.slice(0, 3).map((b, i) => (
                  <section key={i}>
                    <h3>{b.title}</h3>
                    {b.content && <p>{b.content.replace(/\*\*/g, "")}</p>}
                    {b.list && <ul>{b.list.slice(0, 6).map((l, j) => <li key={j}>{l}</li>)}</ul>}
                  </section>
                ))}
                {!body.b.length && <p>{body.d}</p>}
              </div>
            )}
          </div>
        </div>
        <div className={s.bar}>
          <SaveButton id={x.id} title={x.title} />
          <Link href={`/internships/${x.id}`} className="btn btn-quiet" onClick={closeQuick}>Full page</Link>
          <ApplyButton id={x.id} title={x.title} org={x.org} href={applyUrl(x)} />
        </div>
      </div>
    </dialog>
  );
}
