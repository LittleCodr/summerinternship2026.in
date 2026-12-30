import type { ReactNode } from "react";

export default function Legal({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main id="main" className="wrap page">
      <h1 className="display">{title}</h1>
      <p className="muted" style={{ marginTop: 14 }}>Updated {updated}</p>
      <div className="prose" style={{ marginTop: 12, fontSize: "1.06rem" }}>{children}</div>
    </main>
  );
}
