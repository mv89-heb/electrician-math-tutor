import { describe, expect, it } from "vitest";
import { createDefaultPanelCircuits, evaluatePanelDesign } from "./panel-builder";

describe("single-line electrical panel builder engine", () => {
  it("approves a balanced 3×40A residential panel with EV, RCD, and SPD", () => {
    const result = evaluatePanelDesign({
      supplyId: "3x40",
      earthing: "TN-C-S",
      includeSpd: true,
      includeMainRcd: true,
      demandFactor: 0.75,
      circuits: createDefaultPanelCircuits(),
    });

    expect(result.isWithinSupply).toBe(true);
    expect(result.maxPhaseCurrentA).toBeLessThanOrEqual(40);
    expect(result.issues.some((i) => i.severity === "error")).toBe(false);
  });

  it("flags 3-phase loads on single-phase supply and missing RCD", () => {
    const result = evaluatePanelDesign({
      supplyId: "1x25",
      earthing: "TT",
      includeSpd: false,
      includeMainRcd: false,
      demandFactor: 0.85,
      circuits: createDefaultPanelCircuits(),
    });

    expect(result.isWithinSupply).toBe(false);
    expect(result.issues.filter((i) => i.severity === "error").length).toBeGreaterThanOrEqual(2);
  });
});
