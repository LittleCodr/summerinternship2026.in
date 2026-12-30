"use client";

/** Files people can take away: deadlines for a calendar app, and their list as a spreadsheet. */
import type { Lite } from "./listing";
import { STAGES, type Shelf } from "./shelf";
import { SITE_URL } from "./site";

function save(name: string, type: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/** All-day events on each deadline, with a nudge two days before */
export function saveCalendar(list: { id: string; title: string; deadline: string }[]) {
  const esc = (t: string) => t.replace(/([,;\\])/g, "\\$1").replace(/\r?\n/g, " "), made = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const events = list.flatMap(({ id, title, deadline }) => {
    const next = new Date(Date.parse(`${deadline.slice(0, 10)}T00:00:00Z`) + 86400000).toISOString(), page = `${SITE_URL}/internships/${id}`;
    return [
      "BEGIN:VEVENT", `UID:${id}@summerinternship2026.in`, `DTSTAMP:${made}`, `DTSTART;VALUE=DATE:${deadline.slice(0, 10).replace(/-/g, "")}`, `DTEND;VALUE=DATE:${next.slice(0, 10).replace(/-/g, "")}`,
      `SUMMARY:${esc(`Apply by today: ${title}`)}`, `URL:${page}`, `DESCRIPTION:${page}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P2D", `DESCRIPTION:${esc(`Two days left: ${title}`)}`, "END:VALARM", "END:VEVENT",
    ];
  });
  save(list.length === 1 ? "deadline.ics" : "deadlines.ics", "text/calendar", ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//summerinternship2026.in//Deadlines//EN", ...events, "END:VCALENDAR"].join("\r\n"));
}

export function saveSheet(list: Lite[], shelf: Shelf) {
  // A leading = + - or @ would run as a formula in Excel
  const cell = (v: string) => `"${(/^[=+\-@\t]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const day = (t?: number) => (t ? new Date(t + 5.5 * 3600000).toISOString().slice(0, 10) : "");
  const rows = list.map((x) => [x.title, x.org, x.loc, x.stipend, x.deadline, STAGES.find((s) => s.key === (shelf.appliedMap[x.id] || ""))?.label || "To do", day(shelf.appliedAt?.[x.id]), shelf.notes?.[x.id] || "", `${SITE_URL}/internships/${x.id}`]);
  // The mark at the start tells Excel the file holds more than plain English letters, such as ₹
  save("my-internships.csv", "text/csv", "\ufeff" + [["Internship", "Organisation", "Place", "Stipend", "Closes", "Stage", "Applied on", "Note", "Link"], ...rows].map((r) => r.map(cell).join(",")).join("\r\n"));
}
