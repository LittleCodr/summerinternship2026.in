/** Server-side view of the listings. Import this from server components and route handlers only. */
import { ALL_INTERNSHIPS, SUMMER_COPIES, orgHref, type EnrichedInternship } from "./internships";
import { cityOf } from "./cities";
import type { Lite } from "./listing";
import { photoFor } from "./photos";
import { placesOf } from "./places";

function tidyStipend(s: string): string {
  const t = (s || "").trim();
  if (!t || /not disclosed/i.test(t)) return "Not disclosed";
  if (/^(industry standard|competitive stipend|as per organi[sz]ation norms)$/i.test(t)) return "Stipend not stated";
  if (/^(available|provided|paid|stipend (provided|available))$/i.test(t)) return "Paid, amount not stated";
  if (/^unpaid/i.test(t)) return "Unpaid, certificate";
  return t
    .replace(/\bINR\s*/g, "₹")
    .replace(/\s*[-–]\s*₹?(?=\d)/g, "–")
    .replace(/\s*\/\s*month/i, " a month")
    .replace(/\s*\/\s*year/i, " a year");
}

/** Monthly rupees only. Dollar grants and yearly totals must not be sorted or filtered as if they were monthly. */
export function monthlyRupees(i: EnrichedInternship): number {
  return /[$]|usd|year|annum|lpa/i.test(i.stipend || "") ? 0 : i.stipendValue;
}

function applyOf(i: EnrichedInternship): string | undefined {
  const fallback = `https://internshipshub.in/internships/${i.id}`;
  const url =
    i.applyUrl && i.applyUrl !== "WAITING_FOR_URL"
      ? i.applyUrl
      : `https://internshipshub.in/internships/${i.hubSlug || ""}`;
  return url === fallback ? undefined : url;
}

/** "Zoho – Intern at Zoho 2026" next to the word Zoho says it three times. Keep the role. */
export function roleTitle(title: string, org: string): string {
  const esc = org.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const t = title.trim()
    .replace(new RegExp(`^${esc}\\s*[–—:|-]\\s*`, "i"), "")
    .replace(new RegExp(`\\s*[–—|-]\\s*${esc}(?=\\s*(20\\d\\d(-\\d+)?)?$)`, "i"), "")
    .replace(/\s*[–—|(-]?\s*20\d\d(?:[-–]\d{2,4})?\)?$/, "")
    .trim();
  return t.length > 7 ? t[0].toUpperCase() + t.slice(1) : title.trim();
}

export function toLite(i: EnrichedInternship): Lite {
  const unpaid = /unpaid|self-funded/i.test(i.stipend || "") && !i.stipendValue;
  const flags = [
    i.isIIT && "i", i.isNIT && "n", i.isIIIT && "t", i.isGovt && "g", i.isResearch && "r",
    i.isCorporate && !i.isSearchLead && "c", i.isWinter && "w", i.isSearchLead && "l",
    // Only call it paid when an amount or the word itself is there, not "industry standard"
    !unpaid && (i.stipendValue > 0 || /\bpaid\b|provided|available|grant|honorarium|fellowship/i.test(i.stipend || "")) && "p",
    unpaid && "u",
  ].filter(Boolean).join("");
  const city = i.normalizedWorkMode === "Remote" ? "" : cityOf(i.location);
  return {
    id: i.id,
    title: roleTitle(i.title, i.organization) + (SUMMER_COPIES.has(i.id) ? " (Summer)" : ""),
    org: i.isSearchLead ? "Several local employers" : i.organization.trim(),
    orgHref: i.isSearchLead ? "" : orgHref(i),
    img: photoFor(i.isSearchLead ? "" : i.organization.trim(), city, i.id),
    loc: i.location,
    city,
    cat: i.category,
    domain: i.domain,
    mode: i.normalizedWorkMode,
    stipend: i.checkedAt ? i.stipend : tidyStipend(i.stipend),
    pay: monthlyRupees(i),
    dur: i.normalizedDuration.replace(/(\d)\s*-\s*(?=\d)/g, "$1–"),
    durB: i.durationBucket,
    elig: i.eligibility,
    deadline: i.deadline,
    posted: i.datePosted || i.checkedAt || "",
    flags,
    at: (i.normalizedWorkMode !== "Remote" && placesOf(i.location, i.places).join(" ")) || undefined,
    ok: i.checkedAt,
    apply: applyOf(i),
  };
}

export const ALL_LITE: Lite[] = ALL_INTERNSHIPS.map(toLite);
/** Named employers only. Search leads point at a search, not at a job. */
export const LISTINGS: Lite[] = ALL_LITE.filter((x) => !x.flags.includes("l"));

const dl = (x: Lite) => (/^\d{4}/.test(x.deadline) ? x.deadline : "9999");
export const byDeadline = (a: Lite, b: Lite) => dl(a).localeCompare(dl(b)) || b.pay - a.pay;

/** The most recent edit in the data. Used for sitemap dates, so they only move when content does. */
export const DATA_UPDATED: string = ALL_INTERNSHIPS.reduce(
  (max, i) => ((i.updatedAt || i.datePosted || "") > max ? (i.updatedAt || i.datePosted || "") : max),
  "2026-01-01"
);
