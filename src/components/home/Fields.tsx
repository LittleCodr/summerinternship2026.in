"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import Crystal from "../ui/Crystal";
import s from "./Fields.module.css";

export type Field = { key: string; name: string; hue: number; slug: string; n: number; typical: string; top: string; orgs: { name: string; href: string }[] };

/** Pick a colour and it sweeps across the panel from the swatch you pressed. */
export default function Fields({ fields }: { fields: Field[] }) {
  const [[at, was], pick] = useState<[number, number]>([0, 0]);
  const [turn, setTurn] = useState(0);
  const [origin, setOrigin] = useState(["10%", "90%"]);
  const panel = useRef<HTMLDivElement>(null);
  const f = fields[at];
  return (
    <section className={`wrap ${s.box}`} aria-labelledby="fields-title">
      <div ref={panel} className={s.panel}>
        {turn > 0 && <Coat f={fields[was]} />}
        <Coat key={turn} f={f} fresh={turn > 0} at={origin} />
        <div className={s.text}>
          <h2 id="fields-title" className="title">Pick a field, see what’s falling.</h2>
          <div>
            <p key={at} className={s.name} aria-live="polite">{f.name}</p>
            <div className={s.sw} role="group" aria-label="Field" style={{ marginTop: 16 }}>
              {fields.map((x, i) => (
                <button
                  key={x.key} type="button" aria-pressed={i === at} aria-label={x.name} title={x.name} style={{ "--h": x.hue } as CSSProperties}
                  onClick={(e) => {
                    if (i === at) return;
                    const p = panel.current!.getBoundingClientRect(), b = e.currentTarget.getBoundingClientRect();
                    setOrigin([`${b.left - p.left + b.width / 2}px`, `${b.top - p.top + b.height / 2}px`]);
                    pick([i, at]);
                    setTurn(turn + 1);
                  }}
                />
              ))}
            </div>
          </div>
        </div>
        <div className={s.card}>
          <dl key={at} className={`${s.facts} nums`} style={{ marginTop: 0 }}>
            <div><dt>Open now</dt><dd>{f.n}</dd></div>
            <div><dt>Typical stipend</dt><dd>{f.typical}</dd></div>
            <div style={{ gridColumn: "1 / -1" }}><dt>Highest stated</dt><dd>{f.top}</dd></div>
          </dl>
          <div key={`w${at}`} className={s.who}>{f.orgs.map((o) => <Link key={o.href} href={o.href} prefetch={false}>{o.name}</Link>)}</div>
          <Link href={`/${f.slug}`} className="btn" style={{ width: "100%", background: "oklch(0.27 0.06 252)", color: "white" }}>See all {f.n}</Link>
        </div>
      </div>
    </section>
  );
}

function Coat({ f, fresh, at }: { f: Field; fresh?: boolean; at?: string[] }) {
  return (
    <div className={s.coat} data-new={fresh ? "" : undefined} style={{ "--h": f.hue, "--sx": at?.[0], "--sy": at?.[1] } as CSSProperties} aria-hidden="true">
      <Crystal seed={`field-${f.key}`} width={1.6} />
    </div>
  );
}
