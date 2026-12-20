import { describe, expect, it } from "vitest";
import { computeLicensingReadiness, getRemediationLinkForTopic } from "./readiness";

describe("licensed electrician readiness & remediation engine", () => {
  it("computes weighted readiness score and recommends Quick 10 for beginners", () => {
    const res = computeLicensingReadiness({
      theoryPct: 0,
      examAvgPct: 0,
      examAttempts: 0,
      flashcardsPct: 0,
      unitsPct: 0,
      mathPct: 0,
    });
    expect(res.score).toBe(0);
    expect(res.nextActionHref).toBe("/exam-prep?tab=sims");
  });

  it("prioritizes weak topic remediation when exam journal identifies a weak topic", () => {
    const res = computeLicensingReadiness({
      theoryPct: 80,
      examAvgPct: 60,
      examAttempts: 2,
      flashcardsPct: 70,
      unitsPct: 60,
      mathPct: 80,
      weakTopic: { topicId: "wet-rooms", shortTitle: "חדר רטוב" },
    });
    expect(res.score).toBeGreaterThan(50);
    expect(res.nextActionTitle).toContain("חדר רטוב");
  });

  it("maps every licensing topic to a valid internal remediation link", () => {
    for (const id of [
      "regulations",
      "earthing",
      "wet-rooms",
      "cables-panels",
      "motors-control",
      "measurements-faults",
      "pv-solar",
      "ev-charging",
    ] as const) {
      const link = getRemediationLinkForTopic(id);
      expect(link.href.startsWith("/")).toBe(true);
      expect(link.label.length).toBeGreaterThan(5);
    }
  });
});
