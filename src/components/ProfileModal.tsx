"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Bell, Bookmark, CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useUserExperience, type UserProfile } from "./UserExperienceProvider";

function ProfileModalForm({
  initialProfile,
  savedCount,
  appliedCount,
  viewedCount,
  onSaveProfile,
  onClose,
}: {
  initialProfile: UserProfile;
  savedCount: number;
  appliedCount: number;
  viewedCount: number;
  onSaveProfile: (next: UserProfile) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<UserProfile>(initialProfile);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: 16 }}
      transition={{ duration: 0.18 }}
      className="relative w-full max-w-lg glass-frost rounded-3xl p-6 sm:p-8"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close profile dialog"
        className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#102D55]/10 text-[#102D55]/70"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="flex items-center gap-3.5 mb-6">
        <div className="w-12 h-12 rounded-2xl frost-pill-btn flex items-center justify-center">
          <User className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 id="profile-modal-title" className="font-serif text-2xl font-bold text-[#102D55]">
            {initialProfile.name ? `Hi, ${initialProfile.name}` : "Candidate Profile"}
          </h3>
          <p className="text-xs font-medium text-[#7188A5]">
            Personalize alerts, track applications & manage saved roles
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <Link
          href="/saved"
          onClick={onClose}
          className="p-3 rounded-2xl bg-white/80 border border-[#DCEBFA] text-center hover:border-[#3986D8] transition-colors"
        >
          <div className="text-xl font-bold text-[#102D55]">{savedCount}</div>
          <div className="text-[11px] font-semibold text-[#7188A5]">Saved</div>
        </Link>
        <Link
          href="/saved"
          onClick={onClose}
          className="p-3 rounded-2xl bg-white/80 border border-[#DCEBFA] text-center hover:border-[#3986D8] transition-colors"
        >
          <div className="text-xl font-bold text-[#19B889]">{appliedCount}</div>
          <div className="text-[11px] font-semibold text-[#7188A5]">Applied</div>
        </Link>
        <Link
          href="/saved"
          onClick={onClose}
          className="p-3 rounded-2xl bg-white/80 border border-[#DCEBFA] text-center hover:border-[#3986D8] transition-colors"
        >
          <div className="text-xl font-bold text-[#3986D8]">{viewedCount}</div>
          <div className="text-[11px] font-semibold text-[#7188A5]">Viewed</div>
        </Link>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#102D55] mb-1">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Aarav Verma"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/85 border border-[#DCEBFA] text-sm font-medium text-[#102D55] outline-none focus:border-[#3986D8]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#102D55] mb-1">Alert Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@iitb.ac.in"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/85 border border-[#DCEBFA] text-sm font-medium text-[#102D55] outline-none focus:border-[#3986D8]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#102D55] mb-1">Institute / College</label>
            <input
              type="text"
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              placeholder="e.g. NIT Trichy"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/85 border border-[#DCEBFA] text-sm font-medium text-[#102D55] outline-none focus:border-[#3986D8]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#102D55] mb-1">Primary Branch</label>
            <select
              value={form.branch}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/85 border border-[#DCEBFA] text-sm font-medium text-[#102D55] outline-none focus:border-[#3986D8]"
            >
              <option>Computer Science</option>
              <option>Electronics & Electrical</option>
              <option>Mechanical & Aerospace</option>
              <option>Chemical & Materials</option>
              <option>Data Science & Math</option>
              <option>Management / Finance / Law</option>
            </select>
          </div>
        </div>

        <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#EDF5FF] border border-[#DCEBFA] cursor-pointer">
          <span className="flex items-center gap-2.5 text-sm font-semibold text-[#102D55]">
            <Bell className="w-4 h-4 text-[#3986D8]" />
            Deadline & new drop notifications
          </span>
          <input
            type="checkbox"
            checked={form.alertsEnabled}
            onChange={(e) => setForm({ ...form, alertsEnabled: e.target.checked })}
            className="w-4 h-4 accent-[#102D55]"
          />
        </label>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 frost-pill-btn py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" /> Save Preferences
          </button>
          <Link
            href="/saved"
            onClick={onClose}
            className="px-4 py-3 rounded-xl bg-white border border-[#DCEBFA] text-sm font-semibold text-[#102D55] hover:border-[#3986D8] flex items-center gap-1.5"
          >
            <Bookmark className="w-4 h-4 text-[#3986D8]" /> Workspace <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </form>
    </motion.div>
  );
}

export default function ProfileModal() {
  const {
    profile,
    updateProfile,
    savedIds,
    appliedMap,
    recentlyViewedIds,
    isProfileModalOpen,
    setIsProfileModalOpen,
  } = useUserExperience();

  useEffect(() => {
    if (!isProfileModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsProfileModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isProfileModalOpen, setIsProfileModalOpen]);

  const appliedCount = Object.values(appliedMap).filter(
    (v) => v === "Applied" || v === "Interviewing"
  ).length;

  return (
    <AnimatePresence>
      {isProfileModalOpen && (
        <div
          className="fixed inset-0 z-[220] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsProfileModalOpen(false)}
            className="absolute inset-0 bg-[#09264B]/60 backdrop-blur-md"
          />
          <ProfileModalForm
            key={JSON.stringify(profile)}
            initialProfile={profile}
            savedCount={savedIds.length}
            appliedCount={appliedCount}
            viewedCount={recentlyViewedIds.length}
            onSaveProfile={updateProfile}
            onClose={() => setIsProfileModalOpen(false)}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
