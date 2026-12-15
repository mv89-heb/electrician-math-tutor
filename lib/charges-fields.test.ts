import { describe, expect, it } from "vitest";
import {
  calculateCoulombForce,
  calculateIonCharge,
  calculatePointElectricField,
  getExercise10PointResult,
  scoreChargesFieldsQuiz,
} from "./charges-fields";

describe("charges and electric fields calculations", () => {
  it("computes ion charge for oxygen anion (exercise 1-1), neutral atom, and cation", () => {
    const oxygenAnion = calculateIonCharge(8, 10);
    expect(oxygenAnion.kind).toBe("anion");
    expect(oxygenAnion.diff).toBe(-2);
    expect(oxygenAnion.chargeScaled1e19).toBe(-3.2);
    expect(oxygenAnion.chargeCoulombs).toBeCloseTo(-3.2e-19, 30);

    const neutral = calculateIonCharge(8, 8);
    expect(neutral.kind).toBe("neutral");
    expect(neutral.chargeCoulombs).toBe(0);

    const hydrogenCation = calculateIonCharge(1, 0);
    expect(hydrogenCation.kind).toBe("cation");
    expect(hydrogenCation.chargeScaled1e19).toBe(1.6);
  });

  it("computes Coulomb attraction, repulsion, zero charge, and inverse-square scaling", () => {
    const attract = calculateCoulombForce(-4, 4, 2);
    expect(attract.interaction).toBe("attraction");
    expect(attract.forceNewtons).toBeCloseTo(0.036, 6);

    const repel = calculateCoulombForce(4, 4, 2);
    expect(repel.interaction).toBe("repulsion");
    expect(repel.forceNewtons).toBeCloseTo(0.036, 6);

    const doubledDist = calculateCoulombForce(-4, 4, 4);
    expect(doubledDist.forceNewtons).toBeCloseTo(attract.forceNewtons / 4, 6);

    const zero = calculateCoulombForce(0, 4, 2);
    expect(zero.interaction).toBe("none");
    expect(zero.forceNewtons).toBe(0);
  });

  it("computes electric field strengths and directions for exercise 1-10 points", () => {
    expect(calculatePointElectricField(20, 5)).toBeCloseTo(7200, 6);
    expect(calculatePointElectricField(20, 10)).toBeCloseTo(1800, 6);
    expect(calculatePointElectricField(20, 15)).toBeCloseTo(800, 6);

    const pointDPos = getExercise10PointResult("D", 1);
    expect(pointDPos.distanceM).toBe(15);
    expect(pointDPos.magnitudeNPerC).toBe(800);
    expect(pointDPos.formattedMagnitude).toBe("800");
    expect(pointDPos.directionLabel).toContain("ימינה");

    const pointDNeg = getExercise10PointResult("D", -1);
    expect(pointDNeg.magnitudeNPerC).toBe(800);
    expect(pointDNeg.directionLabel).toContain("שמאלה");
  });

  it("rejects invalid non-positive distances and negative particle counts", () => {
    expect(() => calculateIonCharge(-1, 8)).toThrow(RangeError);
    expect(() => calculateIonCharge(8, 1.5)).toThrow(RangeError);
    expect(() => calculateCoulombForce(1, 1, 0)).toThrow(RangeError);
    expect(() => calculatePointElectricField(20, -5)).toThrow(RangeError);
  });

  it("scores quiz answers accurately", () => {
    expect(scoreChargesFieldsQuiz({})).toEqual({
      score: 0,
      answeredCount: 0,
      total: 10,
      percentage: 0,
    });

    expect(scoreChargesFieldsQuiz({ q1: 0, q2: 1, q3: 0 })).toEqual({
      score: 2,
      answeredCount: 3,
      total: 10,
      percentage: 20,
    });
  });
});
