"use client";

import { useSyncExternalStore } from "react";
import {
  ELECTRICAL_THEORY_STORAGE_KEY,
  emptyElectricalTheoryProgress,
  parseElectricalTheoryProgress,
  resetChapterAnswers,
  setChapterAnswer,
  type ElectricalTheoryChapterId,
  type ElectricalTheoryProgress,
} from "../../lib/electrical-theory-progress";

const SERVER_SNAPSHOT: ElectricalTheoryProgress = emptyElectricalTheoryProgress();

let cachedRaw: string | null | undefined;
let cachedParsed: ElectricalTheoryProgress = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function getClientSnapshot(): ElectricalTheoryProgress {
  try {
    const raw = window.localStorage.getItem(ELECTRICAL_THEORY_STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedParsed = parseElectricalTheoryProgress(raw);
    }
    return cachedParsed;
  } catch {
    return SERVER_SNAPSHOT;
  }
}

function getServerSnapshot(): ElectricalTheoryProgress {
  return SERVER_SNAPSHOT;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onSync = () => {
    cachedRaw = undefined;
    listener();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === ELECTRICAL_THEORY_STORAGE_KEY) {
      onSync();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("sparky-system-store-sync", onSync);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("sparky-system-store-sync", onSync);
  };
}

export function recordElectricalTheoryAnswer(
  chapterId: ElectricalTheoryChapterId,
  questionId: string,
  optionIndex: number,
) {
  const current = getClientSnapshot();
  const updated = setChapterAnswer(current, chapterId, questionId, optionIndex);
  if (updated === current) return;
  try {
    const serialized = JSON.stringify(updated);
    window.localStorage.setItem(ELECTRICAL_THEORY_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = updated;
  } catch {
    cachedParsed = updated;
  }
  notifyListeners();
}

export function clearElectricalTheoryChapter(chapterId: ElectricalTheoryChapterId) {
  const current = getClientSnapshot();
  const updated = resetChapterAnswers(current, chapterId);
  try {
    const serialized = JSON.stringify(updated);
    window.localStorage.setItem(ELECTRICAL_THEORY_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = updated;
  } catch {
    cachedParsed = updated;
  }
  notifyListeners();
}

export function useElectricalTheoryProgress(): ElectricalTheoryProgress {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
