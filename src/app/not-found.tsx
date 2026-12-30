import type { Metadata } from "next";
import Link from "next/link";
import Crystal from "@/components/ui/Crystal";
import s from "./pages.module.css";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main id="main" className="wrap page">
      <div className={s.empty} style={{ marginTop: 0 }}>
        <Crystal seed="melted" width={7} />
        <h1 className="display">This one melted</h1>
        <p className="lead">The page has moved or the listing has been taken down.</p>
        <div className={s.acts}>
          <Link href="/#listings" className="btn btn-accent">Browse internships</Link>
          <Link href="/companies" className="btn btn-quiet">Companies</Link>
          <Link href="/institutes" className="btn btn-quiet">Institutes</Link>
        </div>
      </div>
    </main>
  );
}
