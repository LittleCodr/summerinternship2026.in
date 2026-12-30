import { Fragment } from "react";

/** The data uses **bold** markers. Everything else is plain text. */
export default function Rich({ text }: { text: string }) {
  return text.split(/\*\*(.+?)\*\*/g).map((t, i) => (i % 2 ? <strong key={i} style={{ fontWeight: 620 }}>{t}</strong> : <Fragment key={i}>{t}</Fragment>));
}
