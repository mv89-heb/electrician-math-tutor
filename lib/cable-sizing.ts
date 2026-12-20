/* =========================================================================
   LOW-VOLTAGE CABLE SIZING CALCULATOR (תקנות החשמל — העמסה, מפל מתח וקצר)
   Educational engineering helper for Licensed Electricians (חשמלאי מוסמך).
   Checks all 3 mandatory criteria simultaneously:
     1. Continuous Current Carrying Capacity (Ib <= In <= Iz with correction factors)
     2. Permissible Voltage Drop (3% lighting / 5% power)
     3. Adiabatic Short-Circuit Thermal Withstand (S >= Ik * sqrt(t) / k)
   ========================================================================= */

export type InsulationType = "XLPE90" | "PVC70";
export type InstallMethod = "conduit-wall" | "tray-air" | "buried";
export type ConductorMaterial = "copper" | "aluminum";
export type LoadUsage = "lighting" | "power";

export type CableSizingInput = {
  phases: 1 | 3;
  material: ConductorMaterial;
  insulation: InsulationType;
  installMethod: InstallMethod;
  loadUsage: LoadUsage;
  currentAmps: number;          // Design current Ib [A]
  lengthMeters: number;         // One-way cable length L [m]
  cosPhi: number;               // 0.1..1
  ambientTempC: number;         // Ambient temperature [°C]
  groupingFactor: number;       // 0.4..1.0 (number of bundled circuits)
  shortCircuitKa: number;       // Prospective short-circuit current Ik [kA]
  disconnectTimeSec: number;    // Protective device disconnect time t [s]
};

export type CableSizingResult = {
  ok: true;
  supplyVoltage: number;
  designCurrentIb: number;
  tempFactor: number;
  combinedFactor: number;
  requiredAmpacityIz: number;
  recommendedBreakerIn: number;
  minSectionAmpacityMm2: number;
  minSectionVoltageDropMm2: number;
  minSectionShortCircuitMm2: number;
  recommendedSectionMm2: number;
  selectedCableIz: number;
  voltageDropV: number;
  voltageDropPct: number;
  maxAllowedDropPct: number;
  kShortCircuit: number;
  limitingCriterion: "ampacity" | "voltage-drop" | "short-circuit";
  breakerConditionSatisfied: boolean;
} | {
  ok: false;
  error: string;
};

export const STANDARD_SECTIONS_MM2 = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95] as const;
export const STANDARD_BREAKERS_A = [6, 10, 13, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160] as const;

/**
 * Representative reference ampacities [A] for Copper XLPE 90°C (30°C ambient)
 * aligned with standard Israeli Electricity Regulations educational tables.
 */
const BASE_AMPACITY_CU_XLPE: Record<InstallMethod, Record<number, number>> = {
  "conduit-wall": {
    1.5: 19,
    2.5: 26,
    4: 35,
    6: 45,
    10: 63,
    16: 85,
    25: 112,
    35: 138,
    50: 168,
    70: 213,
    95: 258,
  },
  "tray-air": {
    1.5: 23,
    2.5: 31,
    4: 42,
    6: 54,
    10: 75,
    16: 100,
    25: 133,
    35: 164,
    50: 198,
    70: 253,
    95: 306,
  },
  buried: {
    1.5: 24,
    2.5: 33,
    4: 44,
    6: 56,
    10: 76,
    16: 99,
    25: 129,
    35: 157,
    50: 187,
    70: 233,
    95: 279,
  },
};

export function getAmbientTempFactor(insulation: InsulationType, ambientTempC: number): number {
  const clamped = Math.max(10, Math.min(60, ambientTempC));
  const refTemp = 30;
  const maxTemp = insulation === "XLPE90" ? 90 : 70;
  const ratio = (maxTemp - clamped) / (maxTemp - refTemp);
  return Math.max(0.45, Math.min(1.22, Math.sqrt(Math.max(0.2, ratio))));
}

export function getAdiabaticK(material: ConductorMaterial, insulation: InsulationType): number {
  if (material === "copper") {
    return insulation === "XLPE90" ? 143 : 115;
  }
  return insulation === "XLPE90" ? 94 : 76;
}

export function getBaseAmpacity(
  sectionMm2: number,
  material: ConductorMaterial,
  insulation: InsulationType,
  method: InstallMethod,
  phases: 1 | 3,
): number {
  const cuXlpe = BASE_AMPACITY_CU_XLPE[method][sectionMm2] ?? 0;
  const materialFactor = material === "copper" ? 1.0 : 0.78;
  const insulationFactor = insulation === "XLPE90" ? 1.0 : 0.82;
  // 3 loaded conductors slightly lower than 2 loaded conductors
  const phaseFactor = phases === 3 ? 0.9 : 1.0;
  return cuXlpe * materialFactor * insulationFactor * phaseFactor;
}

export function calculateCableSizing(input: CableSizingInput): CableSizingResult {
  const {
    phases,
    material,
    insulation,
    installMethod,
    loadUsage,
    currentAmps,
    lengthMeters,
    cosPhi,
    ambientTempC,
    groupingFactor,
    shortCircuitKa,
    disconnectTimeSec,
  } = input;

  if (
    !Number.isFinite(currentAmps) ||
    !Number.isFinite(lengthMeters) ||
    !Number.isFinite(cosPhi) ||
    !Number.isFinite(groupingFactor) ||
    !Number.isFinite(shortCircuitKa) ||
    !Number.isFinite(disconnectTimeSec) ||
    currentAmps <= 0 ||
    lengthMeters <= 0 ||
    cosPhi <= 0 ||
    cosPhi > 1 ||
    groupingFactor <= 0 ||
    groupingFactor > 1 ||
    shortCircuitKa < 0 ||
    disconnectTimeSec <= 0
  ) {
    return { ok: false, error: "נא להזין ערכים חיוביים ותקינים בכל השדות." };
  }

  const supplyVoltage = phases === 3 ? 400 : 230;
  const maxAllowedDropPct = loadUsage === "lighting" ? 3 : 5;
  const resistivity = material === "copper" ? 0.0175 : 0.028;
  const phaseFactorDrop = phases === 3 ? Math.sqrt(3) : 2;

  const tempFactor = getAmbientTempFactor(insulation, ambientTempC);
  const combinedFactor = tempFactor * groupingFactor;

  // Next standard breaker >= Ib
  const recommendedBreakerIn =
    STANDARD_BREAKERS_A.find((b) => b >= currentAmps) ??
    STANDARD_BREAKERS_A[STANDARD_BREAKERS_A.length - 1];

  // Required uncorrected ampacity so that Iz_corrected >= In
  const requiredAmpacityIz = recommendedBreakerIn / combinedFactor;

  // 1. Ampacity minimum standard section (respecting Israeli min section: Al >= 16 mm², Cu >= 2.5 mm² for >= 16A circuits)
  const regulatoryMinMm2 =
    material === "aluminum" ? 16 : recommendedBreakerIn >= 16 ? 2.5 : 1.5;
  const minSectionAmpacityMm2 =
    STANDARD_SECTIONS_MM2.find(
      (s) =>
        s >= regulatoryMinMm2 &&
        getBaseAmpacity(s, material, insulation, installMethod, phases) * combinedFactor >=
          recommendedBreakerIn,
    ) ?? STANDARD_SECTIONS_MM2[STANDARD_SECTIONS_MM2.length - 1];

  // 2. Voltage drop exact minimum section -> round up to standard
  const maxDeltaUV = (maxAllowedDropPct / 100) * supplyVoltage;
  const rawDropSection =
    (phaseFactorDrop * resistivity * lengthMeters * currentAmps * cosPhi) / maxDeltaUV;
  const minSectionVoltageDropMm2 =
    STANDARD_SECTIONS_MM2.find((s) => s >= rawDropSection) ??
    STANDARD_SECTIONS_MM2[STANDARD_SECTIONS_MM2.length - 1];

  // 3. Short-circuit adiabatic minimum section: S >= (Ik * sqrt(t)) / k
  const kShortCircuit = getAdiabaticK(material, insulation);
  const rawScSection =
    shortCircuitKa > 0 ? (shortCircuitKa * 1000 * Math.sqrt(disconnectTimeSec)) / kShortCircuit : 1.5;
  const minSectionShortCircuitMm2 =
    STANDARD_SECTIONS_MM2.find((s) => s >= rawScSection) ??
    STANDARD_SECTIONS_MM2[STANDARD_SECTIONS_MM2.length - 1];

  // Overall recommended section (max of all 3 criteria & regulatory minimum)
  const recommendedSectionMm2 = Math.max(
    regulatoryMinMm2,
    minSectionAmpacityMm2,
    minSectionVoltageDropMm2,
    minSectionShortCircuitMm2,
  );

  let limitingCriterion: "ampacity" | "voltage-drop" | "short-circuit" = "ampacity";
  if (
    minSectionVoltageDropMm2 >= minSectionAmpacityMm2 &&
    minSectionVoltageDropMm2 >= minSectionShortCircuitMm2 &&
    minSectionVoltageDropMm2 > minSectionAmpacityMm2
  ) {
    limitingCriterion = "voltage-drop";
  } else if (
    minSectionShortCircuitMm2 > minSectionAmpacityMm2 &&
    minSectionShortCircuitMm2 >= minSectionVoltageDropMm2
  ) {
    limitingCriterion = "short-circuit";
  }

  const selectedCableIzRaw =
    getBaseAmpacity(recommendedSectionMm2, material, insulation, installMethod, phases) *
    combinedFactor;
  const voltageDropVRaw =
    (phaseFactorDrop * resistivity * lengthMeters * currentAmps * cosPhi) / recommendedSectionMm2;
  const voltageDropPctRaw = (voltageDropVRaw / supplyVoltage) * 100;

  return {
    ok: true,
    supplyVoltage,
    designCurrentIb: currentAmps,
    tempFactor: Number(tempFactor.toFixed(2)),
    combinedFactor: Number(combinedFactor.toFixed(2)),
    requiredAmpacityIz: Number(requiredAmpacityIz.toFixed(1)),
    recommendedBreakerIn,
    minSectionAmpacityMm2,
    minSectionVoltageDropMm2,
    minSectionShortCircuitMm2,
    recommendedSectionMm2,
    selectedCableIz: Number(selectedCableIzRaw.toFixed(1)),
    voltageDropV: Number(voltageDropVRaw.toFixed(2)),
    voltageDropPct: Number(voltageDropPctRaw.toFixed(2)),
    maxAllowedDropPct,
    kShortCircuit,
    limitingCriterion,
    breakerConditionSatisfied:
      currentAmps <= recommendedBreakerIn && recommendedBreakerIn <= selectedCableIzRaw,
  };
}
