"use client";

import { useSyncExternalStore } from "react";
import {
  EMPTY_MISTAKE_BANK,
  LAST_STUDY_EVENT,
  LAST_STUDY_STORAGE_KEY,
  MISTAKE_BANK_EVENT,
  MISTAKE_BANK_STORAGE_KEY,
  parseLastStudyLocation,
  parseMistakeBank,
  parseStudyGoal,
  recordLicensingMistake,
  recordTheoryMistake,
  resolveLicensingMistake,
  resolveTheoryMistake,
  STUDY_GOAL_EVENT,
  STUDY_GOAL_STORAGE_KEY,
  type LastStudyLocation,
  type MistakeBankState,
  type StudyGoalTrack,
} from "./study-experience";

// --- Study Goal Store ---
let cachedGoalRaw: string | null | undefined;
let cachedGoalParsed: StudyGoalTrack = "course";

function getGoalSnapshot(): StudyGoalTrack {
  try {
    const raw = window.localStorage.getItem(STUDY_GOAL_STORAGE_KEY);
    if (raw !== cachedGoalRaw) {
      cachedGoalRaw = raw;
      cachedGoalParsed = parseStudyGoal(raw);
    }
    return cachedGoalParsed;
  } catch {
    return "course";
  }
}

function subscribeGoal(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(STUDY_GOAL_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(STUDY_GOAL_EVENT, listener);
  };
}

export function useStudyGoal(): StudyGoalTrack {
  return useSyncExternalStore(subscribeGoal, getGoalSnapshot, () => "course");
}

export function writeStudyGoal(goal: StudyGoalTrack) {
  try {
    window.localStorage.setItem(STUDY_GOAL_STORAGE_KEY, goal);
    window.dispatchEvent(new Event(STUDY_GOAL_EVENT));
  } catch {
    // Ignore storage errors
  }
}

// --- Mistake Bank Store ---
let cachedMistakeRaw: string | null | undefined;
let cachedMistakeParsed: MistakeBankState = EMPTY_MISTAKE_BANK;

function getMistakeSnapshot(): MistakeBankState {
  try {
    const raw = window.localStorage.getItem(MISTAKE_BANK_STORAGE_KEY);
    if (raw !== cachedMistakeRaw) {
      cachedMistakeRaw = raw;
      cachedMistakeParsed = parseMistakeBank(raw);
    }
    return cachedMistakeParsed;
  } catch {
    return EMPTY_MISTAKE_BANK;
  }
}

function subscribeMistakes(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(MISTAKE_BANK_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(MISTAKE_BANK_EVENT, listener);
  };
}

function updateMistakeBank(updater: (prev: MistakeBankState) => MistakeBankState) {
  try {
    const prev = getMistakeSnapshot();
    const next = updater(prev);
    if (next === prev) return;
    window.localStorage.setItem(MISTAKE_BANK_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(MISTAKE_BANK_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function useMistakeBank(): MistakeBankState {
  return useSyncExternalStore(subscribeMistakes, getMistakeSnapshot, () => EMPTY_MISTAKE_BANK);
}

export function trackLicensingAnswerInMistakeBank(questionId: string, isCorrect: boolean) {
  updateMistakeBank((prev) =>
    isCorrect ? resolveLicensingMistake(prev, questionId) : recordLicensingMistake(prev, questionId),
  );
}

export function trackTheoryAnswerInMistakeBank(exerciseId: string, isCorrect: boolean) {
  updateMistakeBank((prev) =>
    isCorrect ? resolveTheoryMistake(prev, exerciseId) : recordTheoryMistake(prev, exerciseId),
  );
}

export function clearMistakeBank() {
  updateMistakeBank(() => EMPTY_MISTAKE_BANK);
}

// --- Last Study Location Store ---
let cachedLastRaw: string | null | undefined;
let cachedLastParsed: LastStudyLocation | null = null;

function getLastStudySnapshot(): LastStudyLocation | null {
  try {
    const raw = window.localStorage.getItem(LAST_STUDY_STORAGE_KEY);
    if (raw !== cachedLastRaw) {
      cachedLastRaw = raw;
      cachedLastParsed = parseLastStudyLocation(raw);
    }
    return cachedLastParsed;
  } catch {
    return null;
  }
}

function subscribeLastStudy(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(LAST_STUDY_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(LAST_STUDY_EVENT, listener);
  };
}

export function useLastStudyLocation(): LastStudyLocation | null {
  return useSyncExternalStore(subscribeLastStudy, getLastStudySnapshot, () => null);
}

export function recordLastStudyLocation(href: string, labelHe: string) {
  try {
    const payload: LastStudyLocation = { href, labelHe, updatedAt: Date.now() };
    window.localStorage.setItem(LAST_STUDY_STORAGE_KEY, JSON.stringify(payload));
    window.dispatchEvent(new Event(LAST_STUDY_EVENT));
  } catch {
    // Ignore storage errors
  }
}
