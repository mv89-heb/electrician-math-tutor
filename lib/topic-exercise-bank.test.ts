import { describe, expect, it } from "vitest";
import { ELECTRICAL_THEORY_CHAPTER_ORDER } from "./electrical-theory-progress";
import {
  ALL_TOPIC_EXERCISES,
  buildExerciseMcqOptions,
  evaluateTopicExerciseAnswer,
  getExercisesByDifficulty,
  getExercisesForTopic,
  getTopicBankStats,
  parseTopicBankProgress,
  recordTopicExerciseSolved,
  emptyTopicBankProgress,
} from "./topic-exercise-bank";

describe("topic-exercise-bank (450 graded exercises across 9 topics)", () => {
  it("provides at least 50 distinct, valid exercises for every single one of the 9 topics", () => {
    expect(ALL_TOPIC_EXERCISES.length).toBe(450);

    const globalIds = new Set<string>();

    for (const chapterId of ELECTRICAL_THEORY_CHAPTER_ORDER) {
      const list = getExercisesForTopic(chapterId);
      expect(list.length).toBeGreaterThanOrEqual(50);

      // Strict difficulty distribution: 15 L1, 20 L2, 15 L3
      expect(getExercisesByDifficulty(chapterId, 1).length).toBe(15);
      expect(getExercisesByDifficulty(chapterId, 2).length).toBe(20);
      expect(getExercisesByDifficulty(chapterId, 3).length).toBe(15);

      const promptsInTopic = new Set<string>();

      for (let i = 0; i < list.length; i++) {
        const ex = list[i];
        expect(ex.indexInTopic).toBe(i + 1);
        expect(globalIds.has(ex.id)).toBe(false);
        globalIds.add(ex.id);

        expect(promptsInTopic.has(ex.promptHe)).toBe(false);
        promptsInTopic.add(ex.promptHe);

        expect(Number.isFinite(ex.expectedValue)).toBe(true);
        expect(ex.unitOptions).toContain(ex.correctUnit);
        expect(ex.analogyHintHe.trim().length).toBeGreaterThan(10);
        expect(ex.formulaHintHe.trim().length).toBeGreaterThan(2);
        expect(ex.solutionStepsHe.length).toBeGreaterThanOrEqual(1);
        expect(ex.subtopicHe.trim().length).toBeGreaterThan(3);

        // Exercises should progress monotonically in difficulty (L1 -> L2 -> L3)
        if (i > 0) {
          expect(ex.difficulty).toBeGreaterThanOrEqual(list[i - 1].difficulty);
        }
      }
    }
  });

  it("evaluates correct answers, wrong units, common mistakes, and invalid input accurately", () => {
    const ch2 = getExercisesForTopic("ohms-law");
    const first = ch2[0]; // 230 / 23 = 10 A

    expect(evaluateTopicExerciseAnswer(first, String(first.expectedValue), first.correctUnit).status).toBe("correct");
    expect(evaluateTopicExerciseAnswer(first, String(first.expectedValue), "V").status).toBe("wrong-unit");
    expect(evaluateTopicExerciseAnswer(first, "", first.correctUnit).status).toBe("empty");
    expect(evaluateTopicExerciseAnswer(first, "abc", first.correctUnit).status).toBe("invalid");

    // Common mistake diagnostic (multiplying U * R instead of dividing)
    const mistake = first.commonMistakes[0];
    const mistakeRes = evaluateTopicExerciseAnswer(first, String(mistake.wrongValue), first.correctUnit);
    expect(mistakeRes.status).toBe("wrong");
    expect(mistakeRes.messageHe).toContain("אבחון טעות");
  });

  it("persists and summarizes solved exercises per topic and difficulty", () => {
    let prog = emptyTopicBankProgress();
    prog = recordTopicExerciseSolved(prog, "ch2-01");
    prog = recordTopicExerciseSolved(prog, "ch2-20");
    prog = recordTopicExerciseSolved(prog, "ch2-40");

    const parsed = parseTopicBankProgress(JSON.stringify(prog));
    expect(parsed.solvedIds).toEqual(["ch2-01", "ch2-20", "ch2-40"]);

    const stats = getTopicBankStats("ohms-law", parsed.solvedIds);
    expect(stats.total).toBe(50);
    expect(stats.solved).toBe(3);
    expect(stats.byDifficulty[1].solved).toBe(1);
    expect(stats.byDifficulty[2].solved).toBe(1);
    expect(stats.byDifficulty[3].solved).toBe(1);
  });

  it("builds 4 unique deterministic multiple-choice options with exactly 1 correct answer for all 450 exercises", () => {
    const positionCounts = [0, 0, 0, 0];
    for (const ex of ALL_TOPIC_EXERCISES) {
      const optsA = buildExerciseMcqOptions(ex);
      const optsB = buildExerciseMcqOptions(ex);
      expect(optsA).toEqual(optsB);
      expect(optsA).toHaveLength(4);
      const labels = new Set(optsA.map((o) => o.label));
      expect(labels.size).toBe(4);
      const correctIdx = optsA.findIndex((o) => o.isCorrect);
      expect(correctIdx).toBeGreaterThanOrEqual(0);
      expect(optsA.filter((o) => o.isCorrect)).toHaveLength(1);
      positionCounts[correctIdx]++;
    }
    // Correct answers should not always sit in the same position
    for (const c of positionCounts) {
      expect(c).toBeGreaterThan(50);
    }
  });
});
