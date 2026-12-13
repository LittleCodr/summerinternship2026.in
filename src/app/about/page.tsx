"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Target, ShieldCheck, Globe, Snowflake } from "lucide-react";
import { getPlatformStats } from "@/lib/internships";

export default function About() {
  const stats = useMemo(() => getPlatformStats(), []);

  return (
    <main className="min-h-screen pt-32 pb-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#DCEBFA] mb-6 shadow-sm">
            <Snowflake className="w-4 h-4 text-[#3986D8]" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#102D55]">
              Our Genesis
            </span>
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-bold text-[#102D55] mb-5 tracking-tight">
            The Standard for <span className="italic text-gradient">Elite Talent.</span>
          </h1>
          <p className="text-base sm:text-xl text-[#7188A5] max-w-2xl mx-auto font-medium leading-relaxed">
            Bridging India&apos;s brightest minds with verified IIT, NIT, PSU, ministry, and corporate opportunities for the 2026 cycle.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {[
            {
              icon: Target,
              title: "High-Signal Curation",
              desc: "Every listing is vetted for eligibility clarity, genuine application links, and real career value.",
            },
            {
              icon: ShieldCheck,
              title: "Transparency First",
              desc: "Direct portal references, clear stipend bands, and actively updated deadlines across all 540+ roles.",
            },
            {
              icon: Globe,
              title: "National Reach",
              desc: "From research labs at IIT Bombay and JNCASR to ministries in New Delhi and AI startups in Bengaluru.",
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="p-8 glass-frost rounded-3xl"
            >
              <div className="w-12 h-12 bg-[#EDF5FF] border border-[#DCEBFA] rounded-2xl flex items-center justify-center mb-5 text-[#3986D8]">
                <item.icon className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-[#102D55] mb-2">{item.title}</h2>
              <p className="text-sm text-[#7188A5] leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        <section className="bg-gradient-to-br from-[#102D55] to-[#09264B] p-8 sm:p-14 rounded-[36px] text-white shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-center">
            <div className="lg:col-span-2 space-y-5">
              <h2 className="font-serif text-3xl sm:text-4xl font-bold">
                Why we built WinterInternships.in
              </h2>
              <p className="text-[#DCEBFA]/85 text-sm sm:text-base leading-relaxed">
                Traditional internship portals bury serious opportunities under noisy spam and expired links. We built a structured, real-time discovery engine spanning India&apos;s top academic institutes, government fellowships, PSUs, and technology companies.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-4">
                <div>
                  <div className="text-3xl font-extrabold text-white">{stats.total}</div>
                  <div className="text-xs text-[#DCEBFA]/70 font-medium">Verified Listings</div>
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-white">{stats.uniqueOrganizations}</div>
                  <div className="text-xs text-[#DCEBFA]/70 font-medium">Institutes & Companies</div>
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-[#19B889]">2026</div>
                  <div className="text-xs text-[#DCEBFA]/70 font-medium">Active Cycle</div>
                </div>
              </div>
            </div>

            <div className="bg-white/10 border border-white/15 rounded-3xl p-8 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center mb-4">
                <Snowflake className="w-9 h-9 text-[#DCEBFA]" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#DCEBFA]/75">
                LittleCodr Ecosystem
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
