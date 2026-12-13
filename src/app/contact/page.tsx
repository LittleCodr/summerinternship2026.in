"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MessageSquare, Send, Globe, Headphones, CheckCircle2 } from "lucide-react";
import { useUserExperience } from "@/components/UserExperienceProvider";

export default function Contact() {
  const { showToast } = useUserExperience();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [intent, setIntent] = useState("General Exploration");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) return;
    setSent(true);
    showToast("Message received — we'll reply shortly", "success");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <main className="min-h-screen pt-32 pb-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#DCEBFA] mb-6 shadow-sm">
            <Headphones className="w-4 h-4 text-[#3986D8]" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#102D55]">
              Support & Partnerships
            </span>
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-bold text-[#102D55] mb-4 tracking-tight">
            Let&apos;s Shape the <span className="italic text-gradient">Future Together.</span>
          </h1>
          <p className="text-base sm:text-xl text-[#7188A5] max-w-2xl mx-auto font-medium">
            Listing corrections, placement cell partnerships, or feedback for the 2026 cycle.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <a
              href="mailto:support@summerinternship2026.in"
              className="flex items-center gap-4 p-5 glass-frost rounded-3xl hover:border-[#3986D8] transition-all"
            >
              <div className="w-12 h-12 bg-[#EDF5FF] border border-[#DCEBFA] rounded-2xl flex items-center justify-center text-[#3986D8] shrink-0">
                <Mail className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#7188A5]">
                  Email Hub
                </div>
                <div className="text-base font-bold text-[#102D55] truncate">
                  support@summerinternship2026.in
                </div>
              </div>
            </a>

            <div className="flex items-center gap-4 p-5 glass-frost rounded-3xl">
              <div className="w-12 h-12 bg-[#EDF5FF] border border-[#DCEBFA] rounded-2xl flex items-center justify-center text-[#3986D8] shrink-0">
                <Globe className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#7188A5]">
                  HQ Location
                </div>
                <div className="text-base font-bold text-[#102D55]">
                  Varanasi / Bangalore, India
                </div>
              </div>
            </div>

            <div className="p-8 bg-gradient-to-br from-[#102D55] to-[#09264B] rounded-3xl text-white">
              <MessageSquare className="w-8 h-8 mb-4 text-[#DCEBFA]/60" />
              <h2 className="font-serif text-2xl font-bold mb-2">
                Institutional Partnerships
              </h2>
              <p className="text-sm text-[#DCEBFA]/80 leading-relaxed">
                Part of an IIT/NIT/IIIT placement cell or research lab? Reach out to feature your verified student fellowships directly.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 glass-frost rounded-[32px] p-7 sm:p-10">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#102D55] mb-6">
              Drop a Message
            </h2>

            {sent ? (
              <div className="py-12 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#19B889] mx-auto" />
                <h3 className="font-serif text-2xl font-bold text-[#102D55]">
                  Thank you for reaching out
                </h3>
                <p className="text-sm text-[#7188A5]">
                  We&apos;ve logged your inquiry and will respond to your email shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="frost-pill-btn px-5 py-2.5 rounded-full text-xs font-semibold mt-2"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#102D55] mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aryan Sharma"
                      className="w-full bg-white/90 border border-[#DCEBFA] rounded-2xl px-4 py-3 text-sm font-medium text-[#102D55] outline-none focus:border-[#3986D8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#102D55] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. aryan@iit.ac.in"
                      className="w-full bg-white/90 border border-[#DCEBFA] rounded-2xl px-4 py-3 text-sm font-medium text-[#102D55] outline-none focus:border-[#3986D8]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#102D55] mb-1.5">
                    Inquiry Type
                  </label>
                  <select
                    value={intent}
                    onChange={(e) => setIntent(e.target.value)}
                    className="w-full bg-white/90 border border-[#DCEBFA] rounded-2xl px-4 py-3 text-sm font-medium text-[#102D55] outline-none focus:border-[#3986D8]"
                  >
                    <option>General Exploration</option>
                    <option>Listing Correction</option>
                    <option>Institutional Partnership</option>
                    <option>Career Guidance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#102D55] mb-1.5">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    className="w-full bg-white/90 border border-[#DCEBFA] rounded-2xl px-4 py-3 text-sm font-medium text-[#102D55] outline-none focus:border-[#3986D8] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full frost-pill-btn py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2"
                >
                  Send Message <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
