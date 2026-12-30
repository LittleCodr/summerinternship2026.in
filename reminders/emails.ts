/** The two emails this service sends, and sending them through Brevo. */
export const SITE = "https://summerinternship2026.in";
export type Due = { id: string; title: string; org: string; deadline: string; left: number };

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const longDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const closes = (left: number) => (left <= 0 ? "closes today" : left === 1 ? "closes tomorrow" : `closes in ${left} days`);
const button = (href: string, text: string) => `<a href="${esc(href)}" style="display:inline-block;padding:12px 22px;border-radius:24px;background:#caf240;color:#172b45;font-weight:600;text-decoration:none">${text}</a>`;

const page = (subject: string, body: string, foot: string) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;background:#eef3f8;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;color:#172b45">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 14px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px"><tr><td style="padding:30px 28px">${body}</td></tr></table>
    <p style="max-width:520px;margin:18px auto 0;color:#4d5f76;font-size:13px">${foot}</p>
  </td></tr></table>
</body></html>`;

export function reminderEmail(name: string, due: Due[], stop: string) {
  const one = due.length === 1;
  const subject = one ? `${due[0].title} ${closes(due[0].left)}` : `${due.length} internships you chose close soon`;
  const rows = due.map((d) => `
      <tr><td style="padding:18px 0;border-top:1px solid #dbe4ee">
        <p style="margin:0;font-size:18px;line-height:1.3;font-weight:600"><a href="${SITE}/internships/${encodeURIComponent(d.id)}" style="color:#1d4f8f;text-decoration:none">${esc(d.title)}</a></p>
        ${d.org ? `<p style="margin:4px 0 0;color:#4d5f76">${esc(d.org)}</p>` : ""}
        <p style="margin:4px 0 0">${closes(d.left).replace("c", "C")}, ${longDate(d.deadline)}</p>
      </td></tr>`).join("");
  return {
    subject,
    htmlContent: page(subject, `
      <p style="margin:0 0 18px">${name ? `Hi ${esc(name.split(" ")[0])}, you` : "You"} asked us to remind you before ${one ? "this closes" : "these close"}.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
      <p style="margin:22px 0 0">${button(`${SITE}/account`, "See all your reminders")}</p>
      <p style="margin:22px 0 0;color:#4d5f76;font-size:14px">Dates can change, so check the official page before you apply.</p>`,
      `Sent by InternshipsHub because you set a reminder on summerinternship2026.in. <a href="${esc(stop)}" style="color:#4d5f76">Stop all reminders</a>`),
    headers: { "List-Unsubscribe": `<${stop}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}

export type Match = { id: string; t: string; o: string; by: string };
export function matchEmail(name: string, list: Match[], total: number, stop: string) {
  const subject = total === 1 ? `New for you: ${list[0].t}` : `${total} new internships for you`;
  const rows = list.map((d) => `
      <tr><td style="padding:16px 0;border-top:1px solid #dbe4ee">
        <p style="margin:0;font-size:18px;line-height:1.3;font-weight:600"><a href="${SITE}/internships/${encodeURIComponent(d.id)}" style="color:#1d4f8f;text-decoration:none">${esc(d.t)}</a></p>
        <p style="margin:4px 0 0;color:#4d5f76">${esc(d.o)}${/^\d{4}-\d{2}-\d{2}/.test(d.by) ? `, closes ${longDate(d.by.slice(0, 10))}` : ""}</p>
      </td></tr>`).join("");
  return {
    subject,
    htmlContent: page(subject, `
      <p style="margin:0 0 18px">${name ? `Hi ${esc(name.split(" ")[0])}, ` : ""}${name ? "these" : "These"} were added since our last email and match your field and city.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
      <p style="margin:22px 0 0">${button(`${SITE}/account`, total > list.length ? `See all ${total}` : "See your matches")}</p>`,
      `Sent by InternshipsHub because you asked for new matches on summerinternship2026.in, at most once a week. <a href="${esc(stop)}" style="color:#4d5f76">Stop these emails</a>`),
    headers: { "List-Unsubscribe": `<${stop}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}

export function confirmEmail(link: string) {
  const subject = "Confirm your email for deadline reminders";
  return {
    subject,
    htmlContent: page(subject, `
      <p style="margin:0 0 20px">Confirm this address and we can remind you before internships you choose on summerinternship2026.in close.</p>
      <p style="margin:0">${button(link, "Confirm my email")}</p>`, "If you didn't ask for this, ignore this email and nothing more will be sent."),
  };
}

export async function send(env: { BREVO_API_KEY?: string; MAIL_FROM?: string }, to: { email: string; name?: string }, mail: { subject: string; htmlContent: string; headers?: Record<string, string> }) {
  if (!env.BREVO_API_KEY) throw new Error("BREVO_API_KEY is not set");
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: "InternshipsHub", email: env.MAIL_FROM || "support@internshipshub.in" }, to: [to.name ? to : { email: to.email }], ...mail }),
  });
  if (!res.ok) throw new Error(`Brevo refused the email (${res.status}): ${(await res.text()).slice(0, 200)}`);
}
