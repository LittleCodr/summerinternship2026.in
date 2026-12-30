import type { Metadata } from "next";
import { pageMeta, SUPPORT_EMAIL } from "@/lib/site";
import s from "../pages.module.css";
import ContactForm from "./ContactForm";

export const metadata: Metadata = pageMeta({
  title: "Contact Winter Internships 2026",
  description: "Report a wrong deadline or stipend, suggest an internship, or get in touch from a placement cell or research lab.",
  path: "/contact",
});

export default function Contact() {
  return (
    <main id="main" className="wrap page">
      <h1 className="display">Say hello</h1>
      <div className={s.two}>
        <div className="prose" style={{ fontSize: "1.12rem" }}>
          <p>Spotted a wrong date, a closed role or a dead link? Tell us which listing and what it should say.</p>
          <p>If you&apos;re in a placement cell or a research lab, send the details of your internship and where students should apply.</p>
          <h2>Email</h2>
          <p><a className="link" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
          <h2>Where we are</h2>
          <p>Varanasi and Bengaluru, India</p>
        </div>
        <ContactForm />
      </div>
    </main>
  );
}
