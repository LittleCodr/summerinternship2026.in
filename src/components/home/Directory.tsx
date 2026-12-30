"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { PreviewArea } from "../ui/controls";
import Crystal from "../ui/Crystal";
import s from "./Directory.module.css";

export type Org = { href: string; name: string; n: number; hue: number; seed: string; role: string; pay: string; loc: string };
export type Group = { title: string; text: string; href: string; cta: string; orgs: Org[] };

/** Link preview: a peek at the organisation before you click. */
export function OrgPeek({ o }: { o: Org }) {
  return (
    <>
      <div className={s.peek} style={{ "--h": o.hue } as CSSProperties}><Crystal seed={o.seed} width={3.4} /></div>
      <div className={s.about}><b>{o.role}</b><span>{o.pay}</span><span>{o.loc}</span></div>
    </>
  );
}

export default function Directory({ groups }: { groups: Group[] }) {
  const all = new Map(groups.flatMap((g) => g.orgs).map((o) => [o.href, o]));
  return (
    <PreviewArea className={`wrap ${s.box}`} render={(k) => { const o = all.get(k); return o && <OrgPeek o={o} />; }}>
      {groups.map((g) => (
        <section key={g.title} className={s.group}>
          <div className={s.head}>
            <h2 className="title">{g.title}</h2>
            <p>{g.text}</p>
            <Link href={g.href} className="btn btn-line btn-sm">{g.cta}</Link>
          </div>
          <ul className={s.list}>
            {g.orgs.map((o) => (
              <li key={o.href}><Link href={o.href} prefetch={false} data-key={o.href}><span>{o.name}</span><span className="nums">{o.n} open</span></Link></li>
            ))}
          </ul>
        </section>
      ))}
    </PreviewArea>
  );
}
