import { describe, expect, it } from "vitest";
import {
  applySystemBackup,
  clearAllSystemProgress,
  createSystemBackup,
  parseSystemBackupJson,
} from "./system-backup";
import { ELECTRICAL_THEORY_STORAGE_KEY } from "./electrical-theory-progress";
import { EXAM_JOURNAL_STORAGE_KEY } from "./licensing-exam";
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

    const exported = createSystemBackup(src);
    expect(exported.schema).toBe("sparky-full-backup-v1");
    expect(exported.mathLearning.completed).toEqual(["zero-1", "zero-2"]);
    expect(exported.subjectProgress.completedUnitIds).toEqual(["physics:matter-charge"]);
    expect(exported.electricalTheory.answersByChapter.electrostatics).toEqual({ q1: 0 });
    expect(exported.examJournal?.attempts).toHaveLength(1);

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

    clearAllSystemProgress(dst);
    const cleared = createSystemBackup(dst);
    expect(cleared.mathLearning.completed).toEqual([]);
    expect(cleared.subjectProgress.completedUnitIds).toEqual([]);
    expect(cleared.electricalTheory.answersByChapter.electrostatics).toEqual({});
    expect(cleared.examJournal?.attempts).toEqual([]);
  });

  it("rejects invalid JSON or unknown backup schemas", () => {
    expect(parseSystemBackupJson("not-json").ok).toBe(false);
    expect(parseSystemBackupJson(JSON.stringify({ schema: "other-app" })).ok).toBe(false);
  });
});
