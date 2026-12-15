/* =========================================================================
   PURE ELECTRICAL ENGINEERING CALCULATOR ENGINE
   Unit conversions, Ohm/Power 2-of-4 solver, 3-Phase AC, and Cable Voltage Drop.
   All functions are pure, deterministic, and unit-tested.
   ========================================================================= */

export type SiPrefixKey = "p" | "n" | "u" | "m" | "base" | "k" | "M" | "G";

export type SiPrefixDef = {
  key: SiPrefixKey;
  symbol: string;
  hebrewName: string;
  exponent: number;
  factor: number;
};

export const SI_PREFIXES: readonly SiPrefixDef[] = [
  { key: "p", symbol: "p", hebrewName: "פיקו", exponent: -12, factor: 1e-12 },
  { key: "n", symbol: "n", hebrewName: "ננו", exponent: -9, factor: 1e-9 },
  { key: "u", symbol: "µ", hebrewName: "מיקרו", exponent: -6, factor: 1e-6 },
  { key: "m", symbol: "m", hebrewName: "מילי", exponent: -3, factor: 1e-3 },
  { key: "base", symbol: "", hebrewName: "יחידת בסיס", exponent: 0, factor: 1 },
  { key: "k", symbol: "k", hebrewName: "קילו", exponent: 3, factor: 1e3 },
  { key: "M", symbol: "M", hebrewName: "מגה", exponent: 6, factor: 1e6 },
  { key: "G", symbol: "G", hebrewName: "ג׳יגה", exponent: 9, factor: 1e9 },
];

export function convertSiPrefix(value: number, from: SiPrefixKey, to: SiPrefixKey): number {
  if (!Number.isFinite(value)) return Number.NaN;
  const src = SI_PREFIXES.find((p) => p.key === from);
  const dst = SI_PREFIXES.find((p) => p.key === to);
  if (!src || !dst) return Number.NaN;
  const expDiff = src.exponent - dst.exponent;
  return value * Math.pow(10, expDiff);
}

export function formatEngineeringValue(val: number): string {
  if (!Number.isFinite(val)) return "—";
  if (val === 0) return "0";
  const abs = Math.abs(val);
  if (abs >= 1e6 || abs < 1e-3) {
    return val.toExponential(3).replace("e+", " × 10^").replace("e", " × 10^");
  }
  const rounded = Number(val.toPrecision(5));
  return String(rounded);
}

export type OhmPowerInput = {
  v?: number | null;
  i?: number | null;
  r?: number | null;
  p?: number | null;
};

export type OhmPowerResult =
  | {
      ok: true;
      v: number;
      i: number;
      r: number;
      p: number;
      formulasUsed: string[];
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Solves for V, I, R, P given any 2 positive finite values.
 */
export function solveOhmPower(input: OhmPowerInput): OhmPowerResult {
  const valid = (n: number | null | undefined): n is number =>
    typeof n === "number" && Number.isFinite(n) && n > 0;

  const hasV = valid(input.v);
  const hasI = valid(input.i);
  const hasR = valid(input.r);
  const hasP = valid(input.p);

  const count = [hasV, hasI, hasR, hasP].filter(Boolean).length;
  if (count < 2) {
    return { ok: false, error: "יש להזין לפחות 2 ערכים חיוביים (למשל מתח והתנגדות)." };
  }
  if (count > 2) {
    return { ok: false, error: "יש להשאיר 2 שדות ריקים כדי לפתור אותם מתוך 2 הנתונים." };
  }

  if (hasV && hasI) {
    const v = input.v!;
    const i = input.i!;
    return {
      ok: true,
      v,
      i,
      r: v / i,
      p: v * i,
      formulasUsed: ["R = V / I", "P = V · I"],
    };
  }
  if (hasV && hasR) {
    const v = input.v!;
    const r = input.r!;
    const i = v / r;
    return {
      ok: true,
      v,
      i,
      r,
      p: (v * v) / r,
      formulasUsed: ["I = V / R", "P = V² / R"],
    };
  }
  if (hasV && hasP) {
    const v = input.v!;
    const p = input.p!;
    const i = p / v;
    return {
      ok: true,
      v,
      i,
      r: (v * v) / p,
      p,
      formulasUsed: ["I = P / V", "R = V² / P"],
    };
  }
  if (hasI && hasR) {
    const i = input.i!;
    const r = input.r!;
    return {
      ok: true,
      v: i * r,
      i,
      r,
      p: i * i * r,
      formulasUsed: ["V = I · R", "P = I² · R"],
    };
  }
  if (hasI && hasP) {
    const i = input.i!;
    const p = input.p!;
    return {
      ok: true,
      v: p / i,
      i,
      r: p / (i * i),
      p,
      formulasUsed: ["V = P / I", "R = P / I²"],
    };
  }
  // hasR && hasP
  const r = input.r!;
  const p = input.p!;
  const i = Math.sqrt(p / r);
  const v = Math.sqrt(p * r);
  return {
    ok: true,
    v,
    i,
    r,
    p,
    formulasUsed: ["I = √(P / R)", "V = √(P · R)"],
  };
}

export type ThreePhaseResult = {
  uLine: number;
  uPhase: number;
  iLine: number;
  activePowerW: number;
  apparentPowerVA: number;
  reactivePowerVar: number;
  cosPhi: number;
};

export function solveThreePhaseFromCurrent(
  uLine: number,
  iLine: number,
  cosPhi: number,
): ThreePhaseResult | null {
  if (!Number.isFinite(uLine) || !Number.isFinite(iLine) || !Number.isFinite(cosPhi)) return null;
  if (uLine <= 0 || iLine <= 0 || cosPhi <= 0 || cosPhi > 1) return null;
  const sqrt3 = Math.sqrt(3);
  const apparentPowerVA = sqrt3 * uLine * iLine;
  const activePowerW = apparentPowerVA * cosPhi;
  const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
  const reactivePowerVar = apparentPowerVA * sinPhi;
  return {
    uLine,
    uPhase: uLine / sqrt3,
    iLine,
    activePowerW,
    apparentPowerVA,
    reactivePowerVar,
    cosPhi,
  };
}

export function solveThreePhaseCurrentFromPowerKw(
  uLine: number,
  powerKw: number,
  cosPhi: number,
): number | null {
  if (!Number.isFinite(uLine) || !Number.isFinite(powerKw) || !Number.isFinite(cosPhi)) return null;
  if (uLine <= 0 || powerKw <= 0 || cosPhi <= 0 || cosPhi > 1) return null;
  return (powerKw * 1000) / (Math.sqrt(3) * uLine * cosPhi);
}

export type CableMaterial = "copper" | "aluminum";

export type VoltageDropInput = {
  phases: 1 | 3;
  material: CableMaterial;
  lengthMeters: number;
  crossSectionMm2: number;
  currentAmps: number;
  supplyVoltage: number;
  cosPhi?: number;
};

export type VoltageDropResult = {
  deltaU: number;
  percentDrop: number;
  withinLightingLimit3Pct: boolean;
  withinPowerLimit5Pct: boolean;
  resistivity: number;
};

/**
 * Standard resistivity values used in Israeli Electrician curriculum:
 * Copper: 0.0175 Ω·mm²/m, Aluminum: 0.028 Ω·mm²/m
 */
export function calculateVoltageDrop(input: VoltageDropInput): VoltageDropResult | null {
  const {
    phases,
    material,
    lengthMeters,
    crossSectionMm2,
    currentAmps,
    supplyVoltage,
    cosPhi = 1,
  } = input;

  if (
    !Number.isFinite(lengthMeters) ||
    !Number.isFinite(crossSectionMm2) ||
    !Number.isFinite(currentAmps) ||
    !Number.isFinite(supplyVoltage) ||
    !Number.isFinite(cosPhi) ||
    lengthMeters <= 0 ||
    crossSectionMm2 <= 0 ||
    currentAmps <= 0 ||
    supplyVoltage <= 0 ||
    cosPhi <= 0 ||
    cosPhi > 1
  ) {
    return null;
  }

  const resistivity = material === "copper" ? 0.0175 : 0.028;
  const factor = phases === 3 ? Math.sqrt(3) : 2;
  const deltaU = (factor * resistivity * lengthMeters * currentAmps * cosPhi) / crossSectionMm2;
  const percentDrop = (deltaU / supplyVoltage) * 100;

  return {
    deltaU,
    percentDrop,
    withinLightingLimit3Pct: percentDrop <= 3,
    withinPowerLimit5Pct: percentDrop <= 5,
    resistivity,
  };
}
