import { describe, expect, it } from "vitest";
import {
  ELECTRIC_CHARACTERS,
  evaluateBessMission,
  evaluateCosPhiMission,
  evaluateHeatMission,
  evaluateOhmMission,
  parsePlaygroundProgress,
  PLAYGROUND_MISSIONS,
} from "./electric-playground";

describe("electric-playground (מגרש המשחקים והדמויות)", () => {
  it("defines 6 cartoon characters and 6 complete missions with valid exam bridge quizzes", () => {
    expect(ELECTRIC_CHARACTERS).toHaveLength(6);
    expect(PLAYGROUND_MISSIONS).toHaveLength(6);

    for (let i = 0; i < PLAYGROUND_MISSIONS.length; i++) {
      const m = PLAYGROUND_MISSIONS[i];
      expect(m.order).toBe(i + 1);
      expect(m.bridgeQuiz.options).toHaveLength(4);
      expect(new Set(m.bridgeQuiz.options).size).toBe(4);
      expect(m.bridgeQuiz.correctIndex).toBeGreaterThanOrEqual(0);
      expect(m.bridgeQuiz.correctIndex).toBeLessThanOrEqual(3);
    }
  });

  it("evaluates all interactive playground physics missions accurately", () => {
    expect(evaluateOhmMission(12, 10).status).toBe("low");
    expect(evaluateOhmMission(24, 10).status).toBe("win");
    expect(evaluateOhmMission(48, 10).status).toBe("burnt");

    expect(evaluateHeatMission(20, 1.5).safe).toBe(false);
    expect(evaluateHeatMission(10, 6).safe).toBe(true);

    expect(evaluateCosPhiMission(60, 0).win).toBe(false);
    expect(evaluateCosPhiMission(60, 50).win).toBe(true);

    expect(evaluateBessMission(100, 1).win).toBe(false);
    expect(evaluateBessMission(100, 0.5).win).toBe(true);
  });

  it("sanitizes stored playground progress safely", () => {
    const parsed = parsePlaygroundProgress(
      JSON.stringify({
        completedMissionIds: ["ohm-bulb", "ohm-bulb", "invalid-id"],
        solvedBridgeIds: ["bess-battery"],
      }),
    );
    expect(parsed.completedMissionIds).toEqual(["ohm-bulb"]);
    expect(parsed.solvedBridgeIds).toEqual(["bess-battery"]);
  });
});
