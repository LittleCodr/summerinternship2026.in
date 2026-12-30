"use client";

import { dismiss, useToasts } from "@/lib/shelf";

export default function Toaster() {
  const toasts = useToasts();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          <span>{t.text}</span>
          {t.action && (
            <button type="button" className="btn btn-accent btn-sm" onClick={() => { dismiss(t.id); t.action!.run(); }}>{t.action.label}</button>
          )}
        </div>
      ))}
    </div>
  );
}
