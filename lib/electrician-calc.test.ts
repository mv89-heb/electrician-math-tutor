import { describe, expect, it } from "vitest";
import {
  calculateVoltageDrop,
  convertSiPrefix,
  solveOhmPower,
  solveThreePhaseCurrentFromPowerKw,
  solveThreePhaseFromCurrent,
} from "./electrician-calc";

describe("electrician-calc engine", () => {
  it("converts SI engineering prefixes accurately", () => {
    expect(convertSiPrefix(5, "k", "base")).toBeCloseTo(5000, 6);
    expect(convertSiPrefix(250, "m", "base")).toBeCloseTo(0.25, 6);
    expect(convertSiPrefix(20, "u", "m")).toBeCloseTo(0.02, 6);
    expect(convertSiPrefix(1.5, "M", "k")).toBeCloseTo(1500, 6);
  });

  it("solves Ohm's Law and DC Power from any 2 positive inputs", () => {
    const fromVI = solveOhmPower({ v: 230, i: 10 });
    expect(fromVI.ok).toBe(true);
    if (fromVI.ok) {
      expect(fromVI.r).toBeCloseTo(23, 5);
      expect(fromVI.p).toBeCloseTo(2300, 5);
    }

    const fromRP = solveOhmPower({ r: 10, p: 1000 });
    expect(fromRP.ok).toBe(true);
    if (fromRP.ok) {
      expect(fromRP.i).toBeCloseTo(10, 5);
      expect(fromRP.v).toBeCloseTo(100, 5);
    }

    expect(solveOhmPower({ v: 230 }).ok).toBe(false);
    expect(solveOhmPower({ v: 230, i: 10, r: 23 }).ok).toBe(false);
  });

  it("computes balanced 3-phase AC voltage, power and line current", () => {
    const res = solveThreePhaseFromCurrent(400, 10, 0.8);
    expect(res).not.toBeNull();
    if (res) {
      expect(res.uPhase).toBeCloseTo(230.94, 1);
      expect(res.apparentPowerVA).toBeCloseTo(6928.2, 1);
      expect(res.activePowerW).toBeCloseTo(5542.56, 1);
      expect(res.reactivePowerVar).toBeCloseTo(4156.92, 1);
    }

    const current = solveThreePhaseCurrentFromPowerKw(400, 11, 0.85);
    expect(current).toBeCloseTo(18.68, 2);
  });

  it("calculates single-phase and three-phase cable voltage drop and regulation limits", () => {
    const singlePhase = calculateVoltageDrop({
      phases: 1,
      material: "copper",
      lengthMeters: 25,
      crossSectionMm2: 2.5,
      currentAmps: 16,
      supplyVoltage: 230,
      cosPhi: 1,
    });
    expect(singlePhase).not.toBeNull();
    if (singlePhase) {
      // 2 * 0.0175 * 25 * 16 / 2.5 = 5.6 V => 2.43%
      expect(singlePhase.deltaU).toBeCloseTo(5.6, 3);
      expect(singlePhase.percentDrop).toBeCloseTo(2.4348, 2);
      expect(singlePhase.withinLightingLimit3Pct).toBe(true);
      expect(singlePhase.withinPowerLimit5Pct).toBe(true);
    }

    const longDrop = calculateVoltageDrop({
      phases: 1,
      material: "aluminum",
      lengthMeters: 100,
      crossSectionMm2: 4,
      currentAmps: 20,
      supplyVoltage: 230,
      cosPhi: 0.9,
    });
    expect(longDrop).not.toBeNull();
    if (longDrop) {
      expect(longDrop.percentDrop).toBeGreaterThan(5);
      expect(longDrop.withinPowerLimit5Pct).toBe(false);
    }
  });
});
