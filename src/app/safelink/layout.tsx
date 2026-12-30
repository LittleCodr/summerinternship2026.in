import type { Metadata } from "next";
import s from "./layout.module.css";

// This page is unrelated to internships and must not be offered to search engines.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function SafelinkLayout({ children }: { children: React.ReactNode }) {
  return <div className={s.box}>{children}</div>;
}
