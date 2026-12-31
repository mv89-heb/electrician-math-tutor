import { describe, expect, it } from "vitest";
import { LICENSING_QUESTION_BANK } from "./licensing-exam";
import {
  buildDailyStudyPlan,
  EMPTY_MISTAKE_BANK,
  getLicensingMistakeQuestions,
  parseLastStudyLocation,
  parseMistakeBank,
  parseStudyGoal,
  recordLicensingMistake,
  recordTheoryMistake,
  resolveLicensingMistake,
  resolveTheoryMistake,
  STUDY_GOALS,
} from "./study-experience";

describe("study-experience (מטרת למידה, בנק טעויות ואימון יומי 10 דק׳)", () => {
  it("parses study goals safely and builds 10-minute daily plans for every track", () => {
    expect(parseStudyGoal("beginner")).toBe("beginner");
    expect(parseStudyGoal("exam-81")).toBe("exam-81");
    expect(parseStudyGoal("unknown")).toBe("course");

    for (const track of Object.keys(STUDY_GOALS) as Array<keyof typeof STUDY_GOALS>) {
      const steps = buildDailyStudyPlan({ goal: track, mistakesCount: 4, weakTopicTitleHe: "הארקות" });
      expect(steps).toHaveLength(3);
      const totalMinutes = steps.reduce((sum, s) => sum + s.minutes, 0);
      expect(totalMinutes).toBe(10);
    }
  });

  it("tracks and resolves licensing and theory mistakes cleanly", () => {
    const sampleId = LICENSING_QUESTION_BANK[0].id;
    let state = recordLicensingMistake(EMPTY_MISTAKE_BANK, sampleId);
    state = recordLicensingMistake(state, sampleId); // idempotent
    state = recordTheoryMistake(state, "ch2-01");

    expect(state.licensingIds).toEqual([sampleId]);
    expect(state.theoryExerciseIds).toEqual(["ch2-01"]);
    expect(getLicensingMistakeQuestions(state.licensingIds)).toHaveLength(1);

    state = resolveLicensingMistake(state, sampleId);
    state = resolveTheoryMistake(state, "ch2-01");
    expect(state.licensingIds).toHaveLength(0);
    expect(state.theoryExerciseIds).toHaveLength(0);
    expect(state.resolvedCount).toBe(2);

    const reparsed = parseMistakeBank(JSON.stringify(state));
    expect(reparsed).toEqual(state);
  });

  it("validates stored last study location safely", () => {
    expect(parseLastStudyLocation(JSON.stringify({ href: "/playground", labelHe: "מגרש משחקים" }))?.href).toBe(
      "/playground",
    );
    expect(parseLastStudyLocation(JSON.stringify({ href: "https://evil.com", labelHe: "bad" }))).toBeNull();
  });
});
