import { describe, expect, it } from "vitest";
import { buildStudyPlan, parseExamTargetDate } from "./study-plan";

describe("exam-date study plan engine", () => {
  it("validates YYYY-MM-DD dates strictly", () => {
    expect(parseExamTargetDate("2027-02-15")).toBe("2027-02-15");
    expect(parseExamTargetDate("invalid")).toBeNull();
    expect(parseExamTargetDate(null)).toBeNull();
  });

  it("classifies study phases and scales daily targets accurately", () => {
    const baseNow = new Date("2026-12-22T10:00:00");

    const finalWeek = buildStudyPlan({
      targetDateIso: "2026-12-27",
      now: baseNow,
      remainingUnits: 12,
      remainingFlashcards: 40,
      theoryPercentage: 72,
      weakTopicTitleHe: "הארקות והגנות",
    });
    expect(finalWeek.daysLeft).toBe(5);
    expect(finalWeek.phase).toBe("final-week");
    expect(finalWeek.dailyQuick10s).toBe(3);
    expect(finalWeek.tasks.some((t) => t.titleHe.includes("הארקות והגנות"))).toBe(true);

    const foundation = buildStudyPlan({
      targetDateIso: "2027-03-01",
      now: baseNow,
      remainingUnits: 30,
      remainingFlashcards: 60,
      theoryPercentage: 40,
    });
    expect(foundation.phase).toBe("foundation");
    expect(foundation.dailyQuick10s).toBe(1);
    expect(foundation.tasks).toHaveLength(4);
  });
});
