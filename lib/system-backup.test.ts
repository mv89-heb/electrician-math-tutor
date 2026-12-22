import { describe, expect, it } from "vitest";
import {
  applySystemBackup,
  clearAllSystemProgress,
  createSystemBackup,
  parseSystemBackupJson,
  STUDY_STREAK_STORAGE_KEY,
} from "./system-backup";
import { BOOKMARKS_STORAGE_KEY } from "./bookmarks";
import { ELECTRICAL_THEORY_STORAGE_KEY } from "./electrical-theory-progress";
import { FULL_EXAM_HISTORY_KEY } from "./full-exam-50";
import { EXAM_JOURNAL_STORAGE_KEY } from "./licensing-exam";
import { EXAM_TARGET_DATE_STORAGE_KEY } from "./study-plan";
import { SUBJECT_PROGRESS_STORAGE_KEY } from "./subject-progress";

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe("system-backup roundtrip", () => {
  it("exports, parses, restores and clears all 3 progress domains cleanly", () => {
    const src = createMemoryStorage();
    src.setItem(
      "electrician-math-learning",
      JSON.stringify({ version: 7, currentIndex: 2, attempts: 4, completed: ["zero-1", "zero-2"] }),
    );
    src.setItem(
      SUBJECT_PROGRESS_STORAGE_KEY,
      JSON.stringify({ version: 1, completedUnitIds: ["physics:matter-charge"], updatedAt: 12345 }),
    );
    src.setItem(
      ELECTRICAL_THEORY_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        answersByChapter: {
          electrostatics: { q1: 0 },
          "ohms-law": {},
          "dc-circuits": {},
          "power-energy": {},
          "ac-circuits": {},
          "three-phase": {},
          transients: {},
          "power-factor-drop": {},
          electromagnetism: {},
        },
        updatedAt: 999,
      }),
    );
    src.setItem(
      EXAM_JOURNAL_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        attempts: [
          {
            id: "a1",
            timestamp: 5000,
            mode: "quick10",
            label: "Quick 10",
            score: 8,
            total: 10,
            percentage: 80,
            passed: true,
            durationSeconds: 180,
            byTopic: [{ topicId: "earthing", correct: 2, total: 2 }],
          },
        ],
      }),
    );
    src.setItem(
      FULL_EXAM_HISTORY_KEY,
      JSON.stringify([
        {
          id: "f1",
          dateIso: "2026-12-21T12:00:00.000Z",
          correct: 44,
          total: 50,
          percentage: 88,
          elapsedMinutes: 112,
          weakestChapter: 6,
        },
      ]),
    );
    src.setItem(
      STUDY_STREAK_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        currentStreak: 4,
        bestStreak: 7,
        lastActiveDate: "2026-12-21",
        activeDates: ["2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21"],
      }),
    );
    src.setItem(
      BOOKMARKS_STORAGE_KEY,
      JSON.stringify([
        {
          id: "ruling-ic-1",
          title: "ועדת הפירושים: איסור הוצאת איפוס",
          subtitle: "הארקות",
          href: "/exam-prep?tab=regs",
          category: "ועדת הפירושים",
          savedAt: 1234,
        },
      ]),
    );
    src.setItem(EXAM_TARGET_DATE_STORAGE_KEY, "2027-02-15");

    const exported = createSystemBackup(src);
    expect(exported.schema).toBe("sparky-full-backup-v1");
    expect(exported.mathLearning.completed).toEqual(["zero-1", "zero-2"]);
    expect(exported.subjectProgress.completedUnitIds).toEqual(["physics:matter-charge"]);
    expect(exported.electricalTheory.answersByChapter.electrostatics).toEqual({ q1: 0 });
    expect(exported.examJournal?.attempts).toHaveLength(1);
    expect(exported.fullExamHistory).toHaveLength(1);
    expect(exported.studyStreak?.currentStreak).toBe(4);
    expect(exported.bookmarks).toHaveLength(1);
    expect(exported.examTargetDate).toBe("2027-02-15");

    const parsed = parseSystemBackupJson(JSON.stringify(exported));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const dst = createMemoryStorage();
    applySystemBackup(dst, parsed.payload);

    const restored = createSystemBackup(dst);
    expect(restored.mathLearning.completed).toEqual(["zero-1", "zero-2"]);
    expect(restored.subjectProgress.completedUnitIds).toEqual(["physics:matter-charge"]);
    expect(restored.electricalTheory.answersByChapter.electrostatics).toEqual({ q1: 0 });
    expect(restored.examJournal?.attempts).toHaveLength(1);
    expect(restored.fullExamHistory?.[0]?.percentage).toBe(88);
    expect(restored.studyStreak?.bestStreak).toBe(7);
    expect(restored.bookmarks?.[0]?.id).toBe("ruling-ic-1");
    expect(restored.examTargetDate).toBe("2027-02-15");

    clearAllSystemProgress(dst);
    const cleared = createSystemBackup(dst);
    expect(cleared.mathLearning.completed).toEqual([]);
    expect(cleared.subjectProgress.completedUnitIds).toEqual([]);
    expect(cleared.electricalTheory.answersByChapter.electrostatics).toEqual({});
    expect(cleared.examJournal?.attempts).toEqual([]);
    expect(cleared.fullExamHistory).toEqual([]);
    expect(cleared.studyStreak?.currentStreak).toBe(0);
    expect(cleared.bookmarks).toEqual([]);
    expect(cleared.examTargetDate).toBeNull();
  });

  it("rejects invalid JSON or unknown backup schemas", () => {
    expect(parseSystemBackupJson("not-json").ok).toBe(false);
    expect(parseSystemBackupJson(JSON.stringify({ schema: "other-app" })).ok).toBe(false);
  });
});
