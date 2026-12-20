"use client";

import { useSyncExternalStore } from "react";
import { recordStudyActivity } from "./user-preferences";
import {
  emptyExamJournal,
  EXAM_JOURNAL_STORAGE_KEY,
  parseExamJournal,
  type ExamAttemptRecord,
  type ExamJournalState,
} from "./licensing-exam";

const SERVER_JOURNAL: ExamJournalState = emptyExamJournal();
const SYSTEM_SYNC_EVENT = "sparky-system-store-sync";

let cachedRaw: string | null | undefined;
let cachedParsed: ExamJournalState = SERVER_JOURNAL;

function getClientSnapshot(): ExamJournalState {
  try {
    const raw = window.localStorage.getItem(EXAM_JOURNAL_STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedParsed = parseExamJournal(raw);
    }
    return cachedParsed;
  } catch {
    return SERVER_JOURNAL;
  }
}

function subscribe(listener: () => void): () => void {
  const onChange = () => {
    cachedRaw = undefined;
    listener();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === EXAM_JOURNAL_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SYSTEM_SYNC_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SYSTEM_SYNC_EVENT, onChange);
  };
}

export function useExamJournal(): ExamJournalState {
  return useSyncExternalStore(subscribe, getClientSnapshot, () => SERVER_JOURNAL);
}

export function appendExamAttempt(attempt: ExamAttemptRecord): void {
  const current = getClientSnapshot();
  const next: ExamJournalState = {
    version: 1,
    attempts: [attempt, ...current.attempts].slice(0, 60),
  };
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(EXAM_JOURNAL_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = next;
  } catch {
    cachedParsed = next;
  }
  window.dispatchEvent(new Event(SYSTEM_SYNC_EVENT));
  recordStudyActivity();
}

export function clearExamJournal(): void {
  const next = emptyExamJournal();
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(EXAM_JOURNAL_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = next;
  } catch {
    cachedParsed = next;
  }
  window.dispatchEvent(new Event(SYSTEM_SYNC_EVENT));
}
