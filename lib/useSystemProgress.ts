"use client";

import { useSyncExternalStore } from "react";
import { emptyLearningState, loadLearningState, saveLearningState, type LearningState } from "./learning";
import {
  emptySubjectProgress,
  parseSubjectProgress,
  setUnitCompleted,
  SUBJECT_PROGRESS_STORAGE_KEY,
  type SubjectProgress,
} from "./subject-progress";
import { MATH_LEARNING_STORAGE_KEY } from "./system-backup";

export const MOTION_PREF_STORAGE_KEY = "sparky-motion-enabled-v1";
const SYSTEM_SYNC_EVENT = "sparky-system-store-sync";

function dispatchSyncEvent() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SYSTEM_SYNC_EVENT));
  }
}

/* =========================================================================
   1. LEARNING STATE STORE (Math)
   ========================================================================= */
const SERVER_LEARNING: LearningState = emptyLearningState;
let cachedLearningRaw: string | null | undefined;
let cachedLearningParsed: LearningState = SERVER_LEARNING;

function getLearningClientSnapshot(): LearningState {
  try {
    const raw = window.localStorage.getItem(MATH_LEARNING_STORAGE_KEY);
    if (raw !== cachedLearningRaw) {
      cachedLearningRaw = raw;
      cachedLearningParsed = loadLearningState(window.localStorage);
    }
    return cachedLearningParsed;
  } catch {
    return SERVER_LEARNING;
  }
}

function subscribeLearning(listener: () => void): () => void {
  const onChange = () => {
    cachedLearningRaw = undefined;
    listener();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === MATH_LEARNING_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SYSTEM_SYNC_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SYSTEM_SYNC_EVENT, onChange);
  };
}

export function useLearningProgress(): LearningState {
  return useSyncExternalStore(subscribeLearning, getLearningClientSnapshot, () => SERVER_LEARNING);
}

export function writeLearningProgress(next: LearningState): void {
  try {
    saveLearningState(window.localStorage, next);
    cachedLearningRaw = window.localStorage.getItem(MATH_LEARNING_STORAGE_KEY);
    cachedLearningParsed = next;
  } catch {
    cachedLearningParsed = next;
  }
  dispatchSyncEvent();
}

/* =========================================================================
   2. SUBJECT PROGRESS STORE (54 Units)
   ========================================================================= */
const SERVER_SUBJECT: SubjectProgress = emptySubjectProgress;
let cachedSubjectRaw: string | null | undefined;
let cachedSubjectParsed: SubjectProgress = SERVER_SUBJECT;

function getSubjectClientSnapshot(): SubjectProgress {
  try {
    const raw = window.localStorage.getItem(SUBJECT_PROGRESS_STORAGE_KEY);
    if (raw !== cachedSubjectRaw) {
      cachedSubjectRaw = raw;
      cachedSubjectParsed = parseSubjectProgress(raw);
    }
    return cachedSubjectParsed;
  } catch {
    return SERVER_SUBJECT;
  }
}

function subscribeSubject(listener: () => void): () => void {
  const onChange = () => {
    cachedSubjectRaw = undefined;
    listener();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === SUBJECT_PROGRESS_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SYSTEM_SYNC_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SYSTEM_SYNC_EVENT, onChange);
  };
}

export function useSubjectProgressStore(): SubjectProgress {
  return useSyncExternalStore(subscribeSubject, getSubjectClientSnapshot, () => SERVER_SUBJECT);
}

export function toggleSubjectUnitCompleted(progressKey: string, completed: boolean): void {
  const current = getSubjectClientSnapshot();
  const next = setUnitCompleted(current, progressKey, completed);
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(SUBJECT_PROGRESS_STORAGE_KEY, serialized);
    cachedSubjectRaw = serialized;
    cachedSubjectParsed = next;
  } catch {
    cachedSubjectParsed = next;
  }
  dispatchSyncEvent();
}

export function notifyAllSystemProgressStores(): void {
  cachedLearningRaw = undefined;
  cachedSubjectRaw = undefined;
  dispatchSyncEvent();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("sparky-four-step-store-change"));
    window.dispatchEvent(new Event("sparky-error-analytics-change"));
    window.dispatchEvent(new Event("sparky-full-exam-50-history-change"));
    window.dispatchEvent(new Event("sparky-bookmarks-change"));
    window.dispatchEvent(new Event("sparky-exam-target-date-change"));
    window.dispatchEvent(new Event("sparky-prefs-sync"));
  }
}

/* =========================================================================
   3. GLOBAL MOTION PREFERENCE STORE (Respects prefers-reduced-motion)
   ========================================================================= */
let cachedMotion: boolean | undefined;

export function getGlobalMotionEnabled(): boolean {
  if (typeof window === "undefined") return true;
  if (cachedMotion !== undefined) return cachedMotion;
  try {
    const saved = window.localStorage.getItem(MOTION_PREF_STORAGE_KEY);
    if (saved === "0") {
      cachedMotion = false;
      return false;
    }
    if (saved === "1") {
      cachedMotion = true;
      return true;
    }
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    cachedMotion = !reduced;
    return cachedMotion;
  } catch {
    return true;
  }
}

function subscribeMotion(listener: () => void): () => void {
  const onChange = () => {
    cachedMotion = undefined;
    listener();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === MOTION_PREF_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SYSTEM_SYNC_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SYSTEM_SYNC_EVENT, onChange);
  };
}

export function useGlobalMotionEnabled(): boolean {
  return useSyncExternalStore(subscribeMotion, getGlobalMotionEnabled, () => true);
}

export function setGlobalMotionEnabled(enabled: boolean): void {
  cachedMotion = enabled;
  try {
    window.localStorage.setItem(MOTION_PREF_STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    // ignore storage errors
  }
  if (typeof document !== "undefined") {
    document.documentElement.dataset.motion = enabled ? "on" : "paused";
  }
  dispatchSyncEvent();
}
