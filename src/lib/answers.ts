/** Plain answers for the list pages, worked out from the listings on the page. Every figure here can be counted by the reader. */
import { cityName } from "./cities";
import { median, rupees, tally, type Hub } from "./hubs";
import { formatDate, has, isDated, type Lite } from "./listing";
import { DATA_UPDATED } from "./catalog";

export type Answer = { q: string; a: string };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const join = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);
const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function answers(h: Hub, items: Lite[]): Answer[] {
  if (items.length < 5) return [];
  const out: Answer[] = [];
  const place = h.group === "city" || h.group === "state" ? h.h1.replace("Internships in ", "") : "";
  const orgs = tally(items, (x) => x.org);
  const many = orgs.filter(([, c]) => c > 1).slice(0, 4);
  const updated = formatDate(DATA_UPDATED, true);

  out.push({
    q: place ? `Which organisations offer internships in ${place}?` : `Who offers ${h.name}?`,
    a: orgs.length === 1 ? `All ${items.length} on this page are at ${orgs[0][0]}.`
      : `${orgs.length} organisations are on this page. ${many.length ? `${join(many.map(([o, c]) => `${o} (${c})`))} ${many.length > 1 ? "have" : "has"} the most.` : `${join(orgs.slice(0, 4).map(([o]) => o))} are among them.`} The list was last updated on ${updated}.`,
  });

  const paid = items.filter((x) => x.pay > 0).sort((a, b) => b.pay - a.pay);
  const unpaid = items.filter((x) => has(x, "u")).length;
  if (paid.length) {
    const top = paid[0];
    out.push({
      q: place ? `How much do internships in ${place} pay?` : `How much do ${h.name} pay?`,
      a: `${paid.length === items.length ? "All of them give" : `${paid.length} of the ${items.length} give`} a monthly figure${paid.length > 2 ? `, and the middle one is ${rupees(median(paid.map((x) => x.pay)))}` : ""}. The highest is ${rupees(top.pay)} a month at ${top.org}. ${unpaid ? `${n(unpaid, "says it is", "say they are")} unpaid. ` : ""}${paid.length < items.length ? "Where no amount is given, ask before you accept." : ""}`.trim(),
    });
  } else out.push({ q: place ? `Are internships in ${place} paid?` : `Are ${h.name} paid?`, a: `None of these ${items.length} listings gives a monthly amount${unpaid ? `, and ${n(unpaid, "says it is", "say they are")} unpaid` : ""}. Ask about pay in your first message.` });

  const dated = items.filter((x) => isDated(x.deadline));
  if (dated.length) {
    const months = tally(dated, (x) => x.deadline.slice(0, 7)).filter(([, c]) => c >= Math.max(2, dated.length / 20)).slice(0, 2).map(([k, c]) => `${c} in ${MONTHS[+k.slice(5) - 1]} ${k.slice(0, 4)}`);
    const open = items.length - dated.length;
    out.push({ q: place ? `When is the last date to apply in ${place}?` : `When is the last date for ${h.name}?`, a: `It differs for each one. ${dated.length === 1 ? `Only one gives a closing date: ${formatDate(dated[0].deadline, true)}.` : `The earliest closing date is ${formatDate(dated.map((x) => x.deadline).sort()[0], true)}.${months.length ? ` By month, ${months.length > 1 ? join(months.map((m) => m.replace(" in ", " close in "))) : `most close in ${months[0].replace(/^\d+ in /, "")}`}.` : ""}`}${open ? ` ${n(open, "has", "have")} no fixed closing date.` : ""}` });
  }

  const remote = items.filter((x) => x.mode === "Remote"), hybrid = items.filter((x) => x.mode === "Hybrid").length;
  if (h.slug !== "remote-internships" && !place) out.push({
    q: `Can I do ${h.name} from home?`,
    a: remote.length ? `${remote.length === items.length ? "All of them are" : n(remote.length, "is", "are")} fully remote${remote.length > 3 ? ", including ones at" : ", at"} ${join([...new Set(remote.map((x) => x.org))].slice(0, 3))}.${hybrid ? ` ${n(hybrid, "more is", "more are")} hybrid.` : ""}${remote.length + hybrid < items.length ? " The rest are on site." : ""}`
      : hybrid ? `None is fully remote. ${n(hybrid, "is", "are")} hybrid, which means some days in the office.` : "No. All of these need you to be there in person.",
  });
  if (!place && h.slug !== "remote-internships") {
    const cities = tally(items.filter((x) => x.city), (x) => x.city).slice(0, 5);
    if (cities.length > 2) out.push({ q: `Which cities have the most ${h.name}?`, a: `${join(cities.map(([k, c]) => `${cityName(k)} (${c})`))}.` });
  } else if (place) {
    const kinds = [["i", "IITs"], ["n", "NITs"], ["g", "government bodies"], ["r", "research centres"], ["c", "companies"]].map(([f, name]) => ({ name, c: items.filter((x) => has(x, f)).length })).filter((k) => k.c).sort((a, b) => b.c - a.c).slice(0, 3);
    if (kinds.length > 1) out.push({ q: `What kinds of internships are there in ${place}?`, a: `${cap(join(kinds.map((k) => `${k.name} have ${k.c}`)))}. Some count in more than one group.${hybrid + remote.length ? ` ${n(hybrid + remote.length, "can", "can")} be done partly or fully from home.` : ""}` });
  }
  const ok = items.filter((x) => x.ok);
  if (ok.length && h.slug !== "checked-internships") out.push({ q: "Have these listings been checked?", a: `We read the terms of ${ok.length === items.length ? "all of them" : `${ok.length} of the ${items.length}`} on the organisation's own website or job page, and those show the date we did. ${ok.length < items.length ? "For the others, confirm the dates and pay with the organisation before you apply. " : ""}No genuine internship asks for money to give you an offer.` });
  return out;
}
