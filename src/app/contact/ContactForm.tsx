"use client";

import { useState } from "react";
import { toast } from "@/lib/shelf";
import { SUPPORT_EMAIL } from "@/lib/site";
import s from "../pages.module.css";

const TOPICS = ["Something on a listing is wrong", "Add an internship", "Placement cell or lab", "Something else"];

/** There is no mail server behind this site, so the form writes the email and the visitor's own mail app sends it. */
export default function ContactForm() {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [text, setText] = useState("");
  return (
    <form
      className={`${s.panel} ${s.form}`}
      onSubmit={(e) => {
        e.preventDefault();
        location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(text)}`;
        toast("Opening your mail app", { label: "Copy address", run: () => { navigator.clipboard?.writeText(SUPPORT_EMAIL).then(() => toast("Address copied"), () => toast(SUPPORT_EMAIL)); } });
      }}
    >
      <label>What&apos;s it about?
        <select className="field" value={topic} onChange={(e) => setTopic(e.target.value)}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
      </label>
      <label>Your message
        <textarea className="field" rows={6} required value={text} onChange={(e) => setText(e.target.value)} placeholder="If it's about a listing, paste its link here" />
      </label>
      <button className="btn btn-accent">Write the email</button>
      <p className="small muted">This opens your mail app with the message filled in. Press send there.</p>
    </form>
  );
}
