"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Snowflake, CheckCircle2, ArrowRight } from "lucide-react";
import { logFirebaseEvent } from "@/lib/firebase";

export default function WaitlistModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    logFirebaseEvent("waitlist_signup", { source: "navbar_waitlist" });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setEmail("");
      onClose();
    }, 1800);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[220] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="waitlist-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0F2747]/45 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative w-full max-w-md glass-frost rounded-3xl p-8 text-center"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close waitlist dialog"
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-primary/10 text-primary/60 hover:text-primary transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-2xl frost-pill-btn mx-auto mb-5 flex items-center justify-center">
              <Snowflake className="w-6 h-6 text-white" />
            </div>

            {submitted ? (
              <div className="py-4 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-sky-600 mx-auto" />
                <h3 id="waitlist-title" className="font-serif text-2xl font-bold text-primary">
                  You&apos;re on the Winter List
                </h3>
                <p className="text-sm text-primary/70">
                  We&apos;ll notify you immediately when new IIT, NIT, and corporate roles drop.
                </p>
              </div>
            ) : (
              <>
                <h3 id="waitlist-title" className="font-serif text-2xl font-bold text-primary mb-2">
                  Join the 2026 Alert Waitlist
                </h3>
                <p className="text-sm text-[#355276] mb-6 leading-relaxed">
                  Get instant alerts for verified IIT, NIT, PSU, and Tier-1 corporate internship drops before deadlines close.
                </p>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <input
                    ref={inputRef}
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@college.edu"
                    className="w-full px-4 py-3.5 rounded-2xl bg-white/85 border border-white text-sm font-medium text-primary placeholder:text-primary/40 shadow-inner outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full frost-pill-btn py-3.5 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-transform hover:scale-[1.01] active:scale-[0.98]"
                  >
                    Notify Me First <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
