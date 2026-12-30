"use client";

import { useSyncExternalStore } from "react";
import {
  emptyTopicBankProgress,
  parseTopicBankProgress,
  recordTopicExerciseSolved,
  TOPIC_BANK_EVENT,
  TOPIC_BANK_STORAGE_KEY,
  type TopicBankProgress,
} from "../../lib/topic-exercise-bank";

const EMPTY_SERVER_SNAPSHOT: TopicBankProgress = emptyTopicBankProgress();
let cachedRaw: string | null | undefined;
let cachedParsed: TopicBankProgress = EMPTY_SERVER_SNAPSHOT;

function getSnapshot(): TopicBankProgress {
  if (typeof window === "undefined") return EMPTY_SERVER_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(TOPIC_BANK_STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedParsed = parseTopicBankProgress(raw);
    }
    return cachedParsed;
  } catch {
    return EMPTY_SERVER_SNAPSHOT;
  }
}

function subscribe(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === TOPIC_BANK_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(TOPIC_BANK_EVENT, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(TOPIC_BANK_EVENT, listener);
  };
}

export function useTopicBankProgress(): TopicBankProgress {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_SERVER_SNAPSHOT);
}

export function markTopicExerciseSolved(exerciseId: string): void {
  if (typeof window === "undefined") return;
  try {
    const current = parseTopicBankProgress(window.localStorage.getItem(TOPIC_BANK_STORAGE_KEY));
    const next = recordTopicExerciseSolved(current, exerciseId);
    if (next === current) return;
    window.localStorage.setItem(TOPIC_BANK_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(TOPIC_BANK_EVENT));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function clearTopicExerciseProgress(chapterPrefix?: string): void {
  if (typeof window === "undefined") return;
  try {
    const current = parseTopicBankProgress(window.localStorage.getItem(TOPIC_BANK_STORAGE_KEY));
    const next: TopicBankProgress = chapterPrefix
      ? {
          version: 1,
          solvedIds: current.solvedIds.filter((id) => !id.startsWith(chapterPrefix)),
          updatedAt: Date.now(),
        }
      : emptyTopicBankProgress();
    window.localStorage.setItem(TOPIC_BANK_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(TOPIC_BANK_EVENT));
  } catch {
    // Ignore storage errors
  }
}
