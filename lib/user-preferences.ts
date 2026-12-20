"use client";

import { useSyncExternalStore } from "react";

export type ThemeMode = "light" | "dark";
export type FontScale = "normal" | "large" | "xlarge";

export type AccessibilityPrefs = {
  theme: ThemeMode;
  fontScale: FontScale;
  highContrast: boolean;
};

export type StudyStreakState = {
  version: 1;
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string | null; // YYYY-MM-DD local date
  activeDates: string[];         // last 30 unique active dates
};

export const PREFS_STORAGE_KEY = "sparky-ui-prefs-v1";
export const STREAK_STORAGE_KEY = "sparky-study-streak-v1";
const PREFS_SYNC_EVENT = "sparky-prefs-sync";

const DEFAULT_PREFS: AccessibilityPrefs = {
  theme: "light",
  fontScale: "normal",
  highContrast: false,
};

const DEFAULT_STREAK: StudyStreakState = {
  version: 1,
  currentStreak: 0,
  bestStreak: 0,
  lastActiveDate: null,
  activeDates: [],
};

let cachedPrefsRaw: string | null | undefined;
let cachedPrefs: AccessibilityPrefs = DEFAULT_PREFS;

function parsePrefs(raw: string | null): AccessibilityPrefs {
  if (!raw) return DEFAULT_PREFS;
  try {
    const p = JSON.parse(raw) as Partial<AccessibilityPrefs>;
    return {
      theme: p.theme === "dark" ? "dark" : "light",
      fontScale: p.fontScale === "large" || p.fontScale === "xlarge" ? p.fontScale : "normal",
      highContrast: Boolean(p.highContrast),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function getPrefsSnapshot(): AccessibilityPrefs {
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw !== cachedPrefsRaw) {
      cachedPrefsRaw = raw;
      cachedPrefs = parsePrefs(raw);
    }
    return cachedPrefs;
  } catch {
    return DEFAULT_PREFS;
  }
}

function subscribePrefs(listener: () => void): () => void {
  const onChange = () => {
    cachedPrefsRaw = undefined;
    listener();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === PREFS_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(PREFS_SYNC_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(PREFS_SYNC_EVENT, onChange);
  };
}

export function useAccessibilityPrefs(): AccessibilityPrefs {
  return useSyncExternalStore(subscribePrefs, getPrefsSnapshot, () => DEFAULT_PREFS);
}

export function updateAccessibilityPrefs(patch: Partial<AccessibilityPrefs>): void {
  const next: AccessibilityPrefs = { ...getPrefsSnapshot(), ...patch };
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(PREFS_STORAGE_KEY, serialized);
    cachedPrefsRaw = serialized;
    cachedPrefs = next;
  } catch {
    cachedPrefs = next;
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PREFS_SYNC_EVENT));
  }
}

/* =========================================================================
   DAILY STUDY STREAK TRACKER
   ========================================================================= */

function localDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function daysBetween(olderIso: string, newerIso: string): number {
  const a = new Date(`${olderIso}T00:00:00`).getTime();
  const b = new Date(`${newerIso}T00:00:00`).getTime();
  return Math.round((b - a) / 86_400_000);
}

let cachedStreakRaw: string | null | undefined;
let cachedStreak: StudyStreakState = DEFAULT_STREAK;

function parseStreak(raw: string | null): StudyStreakState {
  if (!raw) return DEFAULT_STREAK;
  try {
    const p = JSON.parse(raw) as Partial<StudyStreakState>;
    if (p.version !== 1) return DEFAULT_STREAK;
    return {
      version: 1,
      currentStreak: typeof p.currentStreak === "number" ? p.currentStreak : 0,
      bestStreak: typeof p.bestStreak === "number" ? p.bestStreak : 0,
      lastActiveDate: typeof p.lastActiveDate === "string" ? p.lastActiveDate : null,
      activeDates: Array.isArray(p.activeDates)
        ? p.activeDates.filter((d): d is string => typeof d === "string").slice(-30)
        : [],
    };
  } catch {
    return DEFAULT_STREAK;
  }
}

function getStreakSnapshot(): StudyStreakState {
  try {
    const raw = window.localStorage.getItem(STREAK_STORAGE_KEY);
    if (raw !== cachedStreakRaw) {
      cachedStreakRaw = raw;
      cachedStreak = parseStreak(raw);
    }
    return cachedStreak;
  } catch {
    return DEFAULT_STREAK;
  }
}

function subscribeStreak(listener: () => void): () => void {
  const onChange = () => {
    cachedStreakRaw = undefined;
    listener();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STREAK_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(PREFS_SYNC_EVENT, onChange);
  window.addEventListener("sparky-system-store-sync", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(PREFS_SYNC_EVENT, onChange);
    window.removeEventListener("sparky-system-store-sync", onChange);
  };
}

export function useStudyStreak(): StudyStreakState {
  return useSyncExternalStore(subscribeStreak, getStreakSnapshot, () => DEFAULT_STREAK);
}

export function recordStudyActivity(now = new Date()): void {
  if (typeof window === "undefined") return;
  const today = localDateKey(now);
  const cur = getStreakSnapshot();
  if (cur.lastActiveDate === today) return;

  const diff = cur.lastActiveDate ? daysBetween(cur.lastActiveDate, today) : null;
  const nextStreak = diff === 1 ? cur.currentStreak + 1 : 1;
  const nextBest = Math.max(cur.bestStreak, nextStreak);
  const activeDates = [...new Set([...cur.activeDates, today])].slice(-30);

  const next: StudyStreakState = {
    version: 1,
    currentStreak: nextStreak,
    bestStreak: nextBest,
    lastActiveDate: today,
    activeDates,
  };

  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STREAK_STORAGE_KEY, serialized);
    cachedStreakRaw = serialized;
    cachedStreak = next;
  } catch {
    cachedStreak = next;
  }
  window.dispatchEvent(new Event(PREFS_SYNC_EVENT));
}
