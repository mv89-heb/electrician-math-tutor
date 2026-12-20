import { describe, expect, it } from "vitest";
import { ELECTRICAL_THEORY_CHAPTER_ORDER } from "./electrical-theory-progress";
import {
  buildSprintDeck,
  evaluateFourStepCalculation,
  FOUR_STEP_EXERCISES,
  getExerciseLecturerTwist,
  getExerciseSanityCheck,
  getExerciseThreeColumns,
  getExerciseUnitProof,
  getExerciseWhatIf,
  getFourStepExercisesByChapter,
  parseCompletedFourStepIds,
  parsePersonalTraps,
} from "./four-step-practice";

describe("four-step-practice engine", () => {
  it("covers all 9 electrical theory chapters with at least 3 exercises each", () => {
    for (const chapterId of ELECTRICAL_THEORY_CHAPTER_ORDER) {
      const items = getFourStepExercisesByChapter(chapterId);
      expect(items.length, `chapter ${chapterId}`).toBeGreaterThanOrEqual(3);
    }
    expect(getFourStepExercisesByChapter("all").length).toBe(FOUR_STEP_EXERCISES.length);
  });

  it("ensures every exercise has unique id, valid symbol bank, and exactly 1 correct option per step", () => {
    const seenIds = new Set<string>();
    for (const ex of FOUR_STEP_EXERCISES) {
      expect(seenIds.has(ex.id)).toBe(false);
      seenIds.add(ex.id);

      const bankSymbols = new Set(ex.symbolBank.map((s) => s.symbol));
      for (const target of ex.targets) {
        expect(bankSymbols.has(target.correctSymbol), `${ex.id} missing ${target.correctSymbol}`).toBe(true);
      }

      expect(ex.formulaOptions.filter((f) => f.isCorrect).length, `${ex.id} formula`).toBe(1);
      expect(ex.unitTrapOptions.filter((u) => u.isCorrect).length, `${ex.id} unitTrap`).toBe(1);
      expect(ex.isolationOptions.filter((i) => i.isCorrect).length, `${ex.id} isolation`).toBe(1);
      expect(Number.isFinite(ex.expectedValue)).toBe(true);
      expect(getExerciseSanityCheck(ex).length).toBeGreaterThan(10);
      expect(getExerciseWhatIf(ex).questionHe.length).toBeGreaterThan(10);
      expect(getExerciseWhatIf(ex).answerHe.length).toBeGreaterThan(5);
      expect(getExerciseUnitProof(ex).length).toBeGreaterThan(10);
      expect(getExerciseLecturerTwist(ex).answerHe.length).toBeGreaterThan(10);
      expect(getExerciseThreeColumns(ex)).toHaveLength(4);
    }
  });

  it("builds a 5-question cross-chapter sprint deck when chapterId is all", () => {
    const deck = buildSprintDeck("all", 5);
    expect(deck).toHaveLength(5);
    expect(new Set(deck.map((d) => d.chapterId)).size).toBe(5);
  });

  it("evaluates calculations accurately and detects common unit-trap mistakes", () => {
    const chargeEx = FOUR_STEP_EXERCISES.find((e) => e.id === "fs-2-1")!;
    expect(evaluateFourStepCalculation(chargeEx, "1080").status).toBe("correct");
    expect(evaluateFourStepCalculation(chargeEx, "1,080").status).toBe("correct");

    const forgotMinutes = evaluateFourStepCalculation(chargeEx, "18");
    expect(forgotMinutes.status).toBe("wrong");
    expect(forgotMinutes.messageHe).toContain("דקות");

    expect(evaluateFourStepCalculation(chargeEx, "").status).toBe("empty");
    expect(evaluateFourStepCalculation(chargeEx, "abc").status).toBe("invalid");
  });

  it("safely parses persisted completion IDs and personal traps", () => {
    expect(parseCompletedFourStepIds(null)).toEqual([]);
    expect(parseCompletedFourStepIds("not-json")).toEqual([]);
    expect(parseCompletedFourStepIds(JSON.stringify(["fs-1-1", "fs-1-1", "non-existent"]))).toEqual([
      "fs-1-1",
    ]);

    expect(parsePersonalTraps(null)).toEqual([]);
    expect(
      parsePersonalTraps(
        JSON.stringify([
          { id: "t1", chapterNumber: 2, noteHe: "להמיר דקות לשניות", createdAt: 1 },
          { id: "bad", chapterNumber: "x", noteHe: "" },
        ]),
      ),
    ).toHaveLength(1);
  });
});
