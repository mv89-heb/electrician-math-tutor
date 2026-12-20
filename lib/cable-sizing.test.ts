import { describe, expect, it } from "vitest";
import { calculateCableSizing } from "./cable-sizing";

describe("cable-sizing calculator (תקנות החשמל)", () => {
  it("selects 2.5 mm² copper XLPE for a standard 16A short power circuit", () => {
    const res = calculateCableSizing({
      phases: 1,
      material: "copper",
      insulation: "XLPE90",
      installMethod: "conduit-wall",
      loadUsage: "power",
      currentAmps: 16,
      lengthMeters: 18,
      cosPhi: 1,
      ambientTempC: 30,
      groupingFactor: 1,
      shortCircuitKa: 1.5,
      disconnectTimeSec: 0.02,
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.recommendedBreakerIn).toBe(16);
    expect(res.recommendedSectionMm2).toBe(2.5);
    expect(res.voltageDropPct).toBeLessThanOrEqual(5);
    expect(res.breakerConditionSatisfied).toBe(true);
  });

  it("enforces minimum 16 mm² section for aluminum conductors per Israeli regulations", () => {
    const res = calculateCableSizing({
      phases: 3,
      material: "aluminum",
      insulation: "XLPE90",
      installMethod: "tray-air",
      loadUsage: "power",
      currentAmps: 20,
      lengthMeters: 15,
      cosPhi: 0.9,
      ambientTempC: 30,
      groupingFactor: 1,
      shortCircuitKa: 1,
      disconnectTimeSec: 0.02,
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.recommendedSectionMm2).toBeGreaterThanOrEqual(16);
  });

  it("upsizes section when long cable length makes voltage drop the limiting criterion", () => {
    const res = calculateCableSizing({
      phases: 1,
      material: "copper",
      insulation: "XLPE90",
      installMethod: "conduit-wall",
      loadUsage: "lighting",
      currentAmps: 10,
      lengthMeters: 65,
      cosPhi: 1,
      ambientTempC: 30,
      groupingFactor: 1,
      shortCircuitKa: 1,
      disconnectTimeSec: 0.1,
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.limitingCriterion).toBe("voltage-drop");
    expect(res.recommendedSectionMm2).toBeGreaterThanOrEqual(4);
    expect(res.voltageDropPct).toBeLessThanOrEqual(3);
  });

  it("upsizes section when high short-circuit current makes adiabatic thermal withstand limiting", () => {
    const res = calculateCableSizing({
      phases: 3,
      material: "copper",
      insulation: "PVC70",
      installMethod: "tray-air",
      loadUsage: "power",
      currentAmps: 16,
      lengthMeters: 10,
      cosPhi: 0.9,
      ambientTempC: 30,
      groupingFactor: 1,
      shortCircuitKa: 6,
      disconnectTimeSec: 0.1,
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    // S_sc = 6000 * sqrt(0.1) / 115 = 16.5 mm² -> next standard 25 mm²
    expect(res.limitingCriterion).toBe("short-circuit");
    expect(res.minSectionShortCircuitMm2).toBe(25);
    expect(res.recommendedSectionMm2).toBe(25);
  });
});
