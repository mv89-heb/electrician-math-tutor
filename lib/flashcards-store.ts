"use client";

import { useSyncExternalStore } from "react";
import { recordStudyActivity } from "./user-preferences";
import {
  emptyFlashcardsProgress,
  FLASHCARDS_STORAGE_KEY,
  parseFlashcardsProgress,
  type FlashcardsProgressState,
  type FlashcardStatus,
} from "./flashcards";

const SERVER_FLASHCARDS: FlashcardsProgressState = emptyFlashcardsProgress();
const SYSTEM_SYNC_EVENT = "sparky-system-store-sync";

let cachedRaw: string | null | undefined;
let cachedParsed: FlashcardsProgressState = SERVER_FLASHCARDS;

function getClientSnapshot(): FlashcardsProgressState {
  try {
    const raw = window.localStorage.getItem(FLASHCARDS_STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedParsed = parseFlashcardsProgress(raw);
    }
    return cachedParsed;
  } catch {
    return SERVER_FLASHCARDS;
  }
}

function subscribe(listener: () => void): () => void {
  const onChange = () => {
    cachedRaw = undefined;
    listener();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === FLASHCARDS_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SYSTEM_SYNC_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SYSTEM_SYNC_EVENT, onChange);
  };
}

export function useFlashcardsProgress(): FlashcardsProgressState {
  return useSyncExternalStore(subscribe, getClientSnapshot, () => SERVER_FLASHCARDS);
}

export function setFlashcardStatus(cardId: string, status: FlashcardStatus): void {
  const current = getClientSnapshot();
  const next: FlashcardsProgressState = {
    version: 1,
    statusById: { ...current.statusById, [cardId]: status },
    updatedAt: Date.now(),
  };
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(FLASHCARDS_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = next;
  } catch {
    cachedParsed = next;
  }
  window.dispatchEvent(new Event(SYSTEM_SYNC_EVENT));
  recordStudyActivity();
}

export function resetFlashcardsProgress(): void {
  const next = emptyFlashcardsProgress();
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(FLASHCARDS_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = next;
  } catch {
    cachedParsed = next;
  }
  window.dispatchEvent(new Event(SYSTEM_SYNC_EVENT));
}
