"use client";

import React, { createContext, useContext, useState, useCallback, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Info, Snowflake, X } from "lucide-react";
import { logFirebaseEvent } from "@/lib/firebase";

export type UserProfile = {
  name: string;
  email: string;
  college: string;
  branch: string;
  alertsEnabled: boolean;
};

export type ApplicationStatus = "Saved" | "Applied" | "Interviewing";

export type ToastItem = {
  id: string;
  message: string;
  type?: "success" | "info";
};

export type NotificationItem = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  read: boolean;
};

type PersistedState = {
  savedIds: string[];
  recentlyViewedIds: string[];
  appliedMap: Record<string, ApplicationStatus>;
  profile: UserProfile;
  readNotifIds: string[];
};

const DEFAULT_PROFILE: UserProfile = {
  name: "",
  email: "",
  college: "",
  branch: "Computer Science",
  alertsEnabled: true,
};

const DEFAULT_PERSISTED: PersistedState = {
  savedIds: [],
  recentlyViewedIds: [],
  appliedMap: {},
  profile: DEFAULT_PROFILE,
  readNotifIds: [],
};

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    title: "55 New PSU, Ministry & AI Startup Listings Added",
    subtitle: "IOCL, DEA Ministry of Finance, Krutrim, JNCASR & more live now.",
    href: "/#explorer",
    read: false,
  },
  {
    id: "n2",
    title: "Winter Deadlines Extended Through Jan 15, 2027",
    subtitle: "IIT, NIT, Accenture, Zerodha & Postman roles open for applications.",
    href: "/institutes",
    read: false,
  },
  {
    id: "n3",
    title: "2026 Cold-Email & ATS Resume Blueprints Ready",
    subtitle: "Explore updated guides in the Resources Directory.",
    href: "/resources",
    read: false,
  },
];

const STORAGE_KEY = "wi2026_user_state_v1";
const storeListeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: PersistedState = DEFAULT_PERSISTED;

function getClientSnapshot(): PersistedState {
  if (typeof window === "undefined") return DEFAULT_PERSISTED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      if (raw) {
        const p = JSON.parse(raw);
        cachedParsed = {
          savedIds: Array.isArray(p.savedIds) ? p.savedIds : [],
          recentlyViewedIds: Array.isArray(p.recentlyViewedIds) ? p.recentlyViewedIds : [],
          appliedMap: p.appliedMap && typeof p.appliedMap === "object" ? p.appliedMap : {},
          profile: p.profile && typeof p.profile === "object" ? { ...DEFAULT_PROFILE, ...p.profile } : DEFAULT_PROFILE,
          readNotifIds: Array.isArray(p.readNotifIds) ? p.readNotifIds : [],
        };
      } else {
        cachedParsed = DEFAULT_PERSISTED;
      }
    }
  } catch {
    return cachedParsed;
  }
  return cachedParsed;
}

function getServerSnapshot(): PersistedState {
  return DEFAULT_PERSISTED;
}

function subscribeStore(listener: () => void) {
  storeListeners.add(listener);
  return () => {
    storeListeners.delete(listener);
  };
}

function updateStore(updater: (prev: PersistedState) => PersistedState) {
  const current = getClientSnapshot();
  const next = updater(current);
  cachedParsed = next;
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    }
  } catch {
    // Ignore storage quota errors
  }
  storeListeners.forEach((l) => l());
}

type UXContextValue = {
  savedIds: string[];
  recentlyViewedIds: string[];
  appliedMap: Record<string, ApplicationStatus>;
  profile: UserProfile;
  notifications: NotificationItem[];
  unreadCount: number;
  isProfileModalOpen: boolean;
  setIsProfileModalOpen: (v: boolean) => void;
  toggleSave: (id: string, title?: string) => void;
  isSaved: (id: string) => boolean;
  recordView: (id: string) => void;
  markApplied: (id: string, status: ApplicationStatus, title?: string) => void;
  updateProfile: (next: UserProfile) => void;
  markAllNotificationsRead: () => void;
  showToast: (message: string, type?: "success" | "info") => void;
};

const UXContext = createContext<UXContextValue | null>(null);

export function UserExperienceProvider({ children }: { children: React.ReactNode }) {
  const store = useSyncExternalStore(subscribeStore, getClientSnapshot, getServerSnapshot);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const showToast = useCallback((message: string, type: "success" | "info" = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const toggleSave = useCallback(
    (id: string, title?: string) => {
      let exists = false;
      updateStore((prev) => {
        exists = prev.savedIds.includes(id);
        return {
          ...prev,
          savedIds: exists ? prev.savedIds.filter((x) => x !== id) : [id, ...prev.savedIds],
        };
      });
      logFirebaseEvent(exists ? "bookmark_remove" : "bookmark_add", {
        item_id: id,
        item_name: title || id,
      });
      showToast(
        exists
          ? "Removed from Saved Opportunities"
          : `Saved "${title ? title.slice(0, 36) : "opportunity"}" to your list`,
        exists ? "info" : "success"
      );
    },
    [showToast]
  );

  const isSaved = useCallback((id: string) => store.savedIds.includes(id), [store.savedIds]);

  const recordView = useCallback((id: string) => {
    updateStore((prev) => {
      if (prev.recentlyViewedIds[0] === id) return prev;
      return {
        ...prev,
        recentlyViewedIds: [id, ...prev.recentlyViewedIds.filter((x) => x !== id)].slice(0, 12),
      };
    });
  }, []);

  const markApplied = useCallback(
    (id: string, status: ApplicationStatus, title?: string) => {
      updateStore((prev) => ({
        ...prev,
        appliedMap: { ...prev.appliedMap, [id]: status },
      }));
      logFirebaseEvent("application_status_update", {
        item_id: id,
        status,
        item_name: title || id,
      });
      showToast(`Marked "${title ? title.slice(0, 32) : "opportunity"}" as ${status}`, "success");
    },
    [showToast]
  );

  const updateProfile = useCallback(
    (next: UserProfile) => {
      updateStore((prev) => ({ ...prev, profile: next }));
      logFirebaseEvent("profile_updated", {
        branch: next.branch,
        alerts_enabled: next.alertsEnabled,
      });
      showToast("Profile & alert preferences saved", "success");
    },
    [showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    updateStore((prev) => ({
      ...prev,
      readNotifIds: DEFAULT_NOTIFICATIONS.map((n) => n.id),
    }));
  }, []);

  const notifications = DEFAULT_NOTIFICATIONS.map((n) => ({
    ...n,
    read: store.readNotifIds.includes(n.id),
  }));
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <UXContext.Provider
      value={{
        savedIds: store.savedIds,
        recentlyViewedIds: store.recentlyViewedIds,
        appliedMap: store.appliedMap,
        profile: store.profile,
        notifications,
        unreadCount,
        isProfileModalOpen,
        setIsProfileModalOpen,
        toggleSave,
        isSaved,
        recordView,
        markApplied,
        updateProfile,
        markAllNotificationsRead,
        showToast,
      }}
    >
      {children}

      {/* Global Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-24 lg:bottom-6 right-4 sm:right-6 z-[250] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#09264B]/95 text-[#F8FBFF] border border-white/15 shadow-2xl backdrop-blur-md text-xs sm:text-sm font-medium"
            >
              {toast.type === "info" ? (
                <Info className="w-4 h-4 text-[#3986D8] shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#19B889] shrink-0" />
              )}
              <span className="flex-1 leading-snug">{toast.message}</span>
              <Snowflake className="w-3.5 h-3.5 text-sky-300/60 shrink-0" />
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="p-0.5 text-white/50 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </UXContext.Provider>
  );
}

export function useUserExperience() {
  const ctx = useContext(UXContext);
  if (!ctx) {
    throw new Error("useUserExperience must be used inside UserExperienceProvider");
  }
  return ctx;
}
