import { Clock, MapPin } from "lucide-react";
import { ViewTransition, type CSSProperties } from "react";
import { applyUrl, domainHue, formatDate, type Lite } from "@/lib/listing";
import Closes from "./Closes";
import QuickLookButton from "./QuickLookButton";
import ApplyButton from "./ui/ApplyButton";
import Crystal from "./ui/Crystal";
import HoverLink from "./ui/HoverLink";
import SaveButton from "./ui/SaveButton";
import s from "./Card.module.css";

const hue = (x: Lite) => ({ "--h": domainHue(x.domain) }) as CSSProperties;
const who = (x: Lite) => (x.elig === "All / Open" ? "Open to all students" : x.elig === "Undergraduate" ? "Undergraduates" : "Postgraduates");

export default function Card({ x }: { x: Lite }) {
  return (
    <article className={s.card} style={hue(x)} data-card={x.id}>
      <div className={s.plate}>
        <ViewTransition name={`flake-${x.id}`} default="none" share="auto">
          <Crystal seed={x.id} className={s.flake} width={3.4} />
        </ViewTransition>
        <div className={`${s.face} ${s.front}`}><p className={s.org}>{x.org}</p></div>
        <div className={`${s.face} ${s.back}`}>
          <dl>
            <div><dt>Who can apply</dt><dd>{who(x)}</dd></div>
            <div><dt>Field</dt><dd>{x.domain}</dd></div>
            {x.posted && <div><dt>Posted</dt><dd>{formatDate(x.posted)}</dd></div>}
          </dl>
        </div>
      </div>
      <SaveButton id={x.id} title={x.title} className={s.save} />
      <div className={s.body}>
        <h3 className={s.name}><HoverLink href={`/internships/${x.id}`}>{x.title}</HoverLink></h3>
        <p className={`${s.pay} nums`} data-none={x.pay ? undefined : ""}>{x.stipend}</p>
        <div className={s.meta}>
          <span><MapPin className="icon" /><b>{x.mode === "On-site" || /remote|hybrid/i.test(x.loc) ? x.loc : `${x.loc}, ${x.mode.toLowerCase()}`}</b></span>
          <span><Clock className="icon" /><b>{x.dur}</b></span>
        </div>
        <div className={s.end}>
          <Closes deadline={x.deadline} className={s.closes} />
          <div>
            <QuickLookButton x={x} />
            <ApplyButton id={x.id} title={x.title} org={x.org} href={applyUrl(x)} className="btn btn-accent btn-sm" />
          </div>
        </div>
      </div>
    </article>
  );
}

export function Row({ x, as: H = "h3" }: { x: Lite; as?: "h3" | "h4" }) {
  return (
    <li className={s.row} style={hue(x)}>
      <Crystal seed={x.id} width={5} />
      <div>
        <H><HoverLink href={`/internships/${x.id}`}>{x.title}</HoverLink></H>
        <p>{x.org}</p>
      </div>
      <p className={s.place}>{x.loc}</p>
      <p className="nums">{x.stipend}</p>
      <Closes deadline={x.deadline} className={s.closes} />
      <SaveButton id={x.id} title={x.title} />
    </li>
  );
}
export const cardStyles = s;
