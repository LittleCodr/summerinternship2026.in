"use client";

import { useState } from "react";
import { NOTE_MAX, setNote, useShelf } from "@/lib/shelf";
import s from "./ListingTools.module.css";

/** A private note, saved on this device as you type, and synced once you pause. */
export default function Note({ id, title }: { id: string; title: string }) {
  const note = useShelf().notes?.[id] || "";
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" className={`link ${s.note}`} aria-label={`${note ? "Edit" : "Add"} your note on ${title}`} onClick={() => setOpen(true)}>{note || "Add a note"}</button>;
  return (
    <textarea
      className={`field ${s.noteBox}`} rows={3} maxLength={NOTE_MAX} defaultValue={note} autoFocus aria-label={`Your note on ${title}`} placeholder="Contact, test date, what to send…"
      onChange={(e) => setNote(id, e.target.value)} onBlur={() => setOpen(false)}
      onKeyDown={(e) => { if (e.key === "Escape" || (e.key === "Enter" && (e.metaKey || e.ctrlKey))) e.currentTarget.blur(); }}
    />
  );
}
