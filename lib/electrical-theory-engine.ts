/* =========================================================================
   ELECTRICAL THEORY PURE PHYSICS ENGINE (Chapters 2–6)
   All calculations are validated, finite, and deterministic for unit tests
   and 60fps interactive simulators.
   ========================================================================= */

// ---------- Chapter 2: Current, Voltage, Ohm's Law & Conductor Resistance ----------

export type ConductorMaterialId = "copper" | "aluminum" | "nichrome";

export type ConductorMaterial = {
  id: ConductorMaterialId;
  nameHe: string;
  /** Resistivity in Ω·mm²/m at 20°C */
  rhoOhmMm2PerM: number;
  color: string;
};

export const CONDUCTOR_MATERIALS: Record<ConductorMaterialId, ConductorMaterial> = {
  copper: { id: "copper", nameHe: "נחושת (Cu)", rhoOhmMm2PerM: 0.0175, color: "#f97316" },
  aluminum: { id: "aluminum", nameHe: "אלומיניום (Al)", rhoOhmMm2PerM: 0.028, color: "#94a3b8" },
  nichrome: { id: "nichrome", nameHe: "ניכרום (גוף חימום)", rhoOhmMm2PerM: 1.1, color: "#f43f5e" },
};

export function calculateCurrentFromCharge(chargeC: number, timeSec: number): number {
  if (!Number.isFinite(chargeC) || chargeC < 0) {
    throw new RangeError("המטען חייב להיות מספר אי-שלילי");
  }
  if (!Number.isFinite(timeSec) || timeSec <= 0) {
    throw new RangeError("הזמן חייב להיות גדול מאפס");
  }
  return chargeC / timeSec;
}

export function calculateConductorResistance(
  material: ConductorMaterialId,
  lengthM: number,
  crossSectionMm2: number,
): { resistanceOhm: number; conductanceSiemens: number; rho: number } {
  if (!Number.isFinite(lengthM) || lengthM <= 0) {
    throw new RangeError("אורך המוליך חייב להיות גדול מאפס");
  }
  if (!Number.isFinite(crossSectionMm2) || crossSectionMm2 <= 0) {
    throw new RangeError("שטח החתך חייב להיות גדול מאפס");
  }
  const rho = CONDUCTOR_MATERIALS[material].rhoOhmMm2PerM;
  const resistanceOhm = (rho * lengthM) / crossSectionMm2;
  return {
    resistanceOhm,
    conductanceSiemens: 1 / resistanceOhm,
    rho,
  };
}

export function calculateOhmCircuit(voltageV: number, resistanceOhm: number): {
  currentA: number;
  powerW: number;
  conductanceS: number;
} {
  if (!Number.isFinite(voltageV) || voltageV < 0) {
    throw new RangeError("המתח חייב להיות מספר אי-שלילי");
  }
  if (!Number.isFinite(resistanceOhm) || resistanceOhm <= 0) {
    throw new RangeError("ההתנגדות חייבת להיות גדולה מאפס");
  }
  const currentA = voltageV / resistanceOhm;
  return {
    currentA,
    powerW: voltageV * currentA,
    conductanceS: 1 / resistanceOhm,
  };
}

// ---------- Chapter 3: DC Circuits (Series, Parallel, Mixed) & Kirchhoff ----------

export type DcTopology = "series" | "parallel" | "mixed";

export type DcNetworkResult = {
  topology: DcTopology;
  rTotal: number;
  iTotal: number;
  pTotal: number;
  /** Currents through R1, R2, R3 */
  currents: [number, number, number];
  /** Voltages across R1, R2, R3 */
  voltages: [number, number, number];
  /** Parallel pair R2||R3 equivalent (meaningful for mixed) */
  rParallelPair: number;
};

export function solveDcNetwork(
  topology: DcTopology,
  voltageV: number,
  r1: number,
  r2: number,
  r3: number,
): DcNetworkResult {
  if (!Number.isFinite(voltageV) || voltageV < 0) {
    throw new RangeError("מתח המקור חייב להיות אי-שלילי");
  }
  if (![r1, r2, r3].every((r) => Number.isFinite(r) && r > 0)) {
    throw new RangeError("כל הנגדים חייבים להיות גדולים מאפס");
  }

  const rParallelPair = (r2 * r3) / (r2 + r3);

  if (topology === "series") {
    const rTotal = r1 + r2 + r3;
    const iTotal = voltageV / rTotal;
    return {
      topology,
      rTotal,
      iTotal,
      pTotal: voltageV * iTotal,
      currents: [iTotal, iTotal, iTotal],
      voltages: [iTotal * r1, iTotal * r2, iTotal * r3],
      rParallelPair,
    };
  }

  if (topology === "parallel") {
    const rTotal = 1 / (1 / r1 + 1 / r2 + 1 / r3);
    const i1 = voltageV / r1;
    const i2 = voltageV / r2;
    const i3 = voltageV / r3;
    const iTotal = i1 + i2 + i3;
    return {
      topology,
      rTotal,
      iTotal,
      pTotal: voltageV * iTotal,
      currents: [i1, i2, i3],
      voltages: [voltageV, voltageV, voltageV],
      rParallelPair,
    };
  }

  // mixed: R1 in series with (R2 || R3)
  const rTotal = r1 + rParallelPair;
  const iTotal = voltageV / rTotal;
  const v1 = iTotal * r1;
  const vPar = voltageV - v1;
  const i2 = vPar / r2;
  const i3 = vPar / r3;

  return {
    topology,
    rTotal,
    iTotal,
    pTotal: voltageV * iTotal,
    currents: [iTotal, i2, i3],
    voltages: [v1, vPar, vPar],
    rParallelPair,
  };
}

export function calculateRealSourceTerminalVoltage(
  emfV: number,
  internalROhm: number,
  loadROhm: number,
): { currentA: number; terminalVoltageV: number; internalDropV: number; efficiencyPct: number } {
  if (!Number.isFinite(emfV) || emfV < 0) throw new RangeError("הכא״מ חייב להיות אי-שלילי");
  if (!Number.isFinite(internalROhm) || internalROhm < 0) throw new RangeError("התנגדות פנימית חייבת להיות אי-שלילית");
  if (!Number.isFinite(loadROhm) || loadROhm <= 0) throw new RangeError("התנגדות העומס חייבת להיות גדולה מאפס");

  const currentA = emfV / (internalROhm + loadROhm);
  const internalDropV = currentA * internalROhm;
  const terminalVoltageV = emfV - internalDropV;
  const efficiencyPct = emfV === 0 ? 0 : (terminalVoltageV / emfV) * 100;
  return { currentA, terminalVoltageV, internalDropV, efficiencyPct };
}

// ---------- Chapter 4: Power, Energy, Joule Heat & Efficiency ----------

export function calculatePowerEnergyCost(
  powerW: number,
  hours: number,
  tariffShekelPerKwh: number,
): { energyKwh: number; energyJoules: number; costShekel: number } {
  if (!Number.isFinite(powerW) || powerW < 0) throw new RangeError("הספק חייב להיות אי-שלילי");
  if (!Number.isFinite(hours) || hours < 0) throw new RangeError("זמן חייב להיות אי-שלילי");
  if (!Number.isFinite(tariffShekelPerKwh) || tariffShekelPerKwh < 0) throw new RangeError("תעריף חייב להיות אי-שלילי");

  const energyKwh = (powerW / 1000) * hours;
  const energyJoules = energyKwh * 3.6e6;
  const costShekel = energyKwh * tariffShekelPerKwh;
  return { energyKwh, energyJoules, costShekel };
}

export function calculateJouleHeating(currentA: number, resistanceOhm: number, timeSec: number): {
  powerLossW: number;
  heatJoules: number;
  voltageDropV: number;
} {
  if (!Number.isFinite(currentA) || currentA < 0) throw new RangeError("זרם חייב להיות אי-שלילי");
  if (!Number.isFinite(resistanceOhm) || resistanceOhm < 0) throw new RangeError("התנגדות חייבת להיות אי-שלילית");
  if (!Number.isFinite(timeSec) || timeSec < 0) throw new RangeError("זמן חייב להיות אי-שלילי");

  const powerLossW = currentA * currentA * resistanceOhm;
  return {
    powerLossW,
    heatJoules: powerLossW * timeSec,
    voltageDropV: currentA * resistanceOhm,
  };
}

export function calculateEfficiency(pInW: number, pOutW: number): {
  efficiencyPct: number;
  lossW: number;
} {
  if (!Number.isFinite(pInW) || pInW <= 0) throw new RangeError("הספק כניסה חייב להיות גדול מאפס");
  if (!Number.isFinite(pOutW) || pOutW < 0 || pOutW > pInW) {
    throw new RangeError("הספק יציאה חייב להיות בין 0 להספק הכניסה");
  }
  return {
    efficiencyPct: (pOutW / pInW) * 100,
    lossW: pInW - pOutW,
  };
}

// ---------- Chapter 5: AC Circuits, Reactance, Impedance & Power Triangle ----------

export type RlcResult = {
  frequencyHz: number;
  periodMs: number;
  omegaRadPerSec: number;
  vMax: number;
  xlOhm: number;
  xcOhm: number;
  xNetOhm: number;
  impedanceZ: number;
  currentRms: number;
  phaseRad: number;
  phaseDeg: number;
  cosPhi: number;
  activePowerW: number;
  reactivePowerVar: number;
  apparentPowerVa: number;
  resonanceHz: number;
  character: "inductive" | "capacitive" | "resonant";
};

export function solveSeriesRlc(
  vRms: number,
  frequencyHz: number,
  rOhm: number,
  inductanceMh: number,
  capacitanceUf: number,
): RlcResult {
  if (!Number.isFinite(vRms) || vRms < 0) throw new RangeError("מתח RMS חייב להיות אי-שלילי");
  if (!Number.isFinite(frequencyHz) || frequencyHz <= 0) throw new RangeError("התדר חייב להיות גדול מאפס");
  if (!Number.isFinite(rOhm) || rOhm <= 0) throw new RangeError("ההתנגדות חייבת להיות גדולה מאפס");
  if (!Number.isFinite(inductanceMh) || inductanceMh <= 0) throw new RangeError("ההשראות חייבת להיות גדולה מאפס");
  if (!Number.isFinite(capacitanceUf) || capacitanceUf <= 0) throw new RangeError("הקיבול חייב להיות גדול מאפס");

  const omegaRadPerSec = 2 * Math.PI * frequencyHz;
  const L = inductanceMh * 1e-3;
  const C = capacitanceUf * 1e-6;
  const xlOhm = omegaRadPerSec * L;
  const xcOhm = 1 / (omegaRadPerSec * C);
  const xNetOhm = xlOhm - xcOhm;
  const impedanceZ = Math.hypot(rOhm, xNetOhm);
  const currentRms = vRms / impedanceZ;
  const phaseRad = Math.atan2(xNetOhm, rOhm);
  const phaseDeg = (phaseRad * 180) / Math.PI;
  const cosPhi = rOhm / impedanceZ;
  const apparentPowerVa = vRms * currentRms;
  const activePowerW = apparentPowerVa * cosPhi;
  const reactivePowerVar = apparentPowerVa * Math.sin(phaseRad);
  const resonanceHz = 1 / (2 * Math.PI * Math.sqrt(L * C));

  let character: "inductive" | "capacitive" | "resonant" = "resonant";
  if (Math.abs(xNetOhm) > 0.5) {
    character = xNetOhm > 0 ? "inductive" : "capacitive";
  }

  return {
    frequencyHz,
    periodMs: 1000 / frequencyHz,
    omegaRadPerSec,
    vMax: vRms * Math.SQRT2,
    xlOhm,
    xcOhm,
    xNetOhm,
    impedanceZ,
    currentRms,
    phaseRad,
    phaseDeg,
    cosPhi,
    activePowerW,
    reactivePowerVar,
    apparentPowerVa,
    resonanceHz,
    character,
  };
}

// ---------- Chapter 6: Three-Phase Systems (Star Y & Delta Δ) ----------

export type ThreePhaseConnection = "star" | "delta";

export type ThreePhaseResult = {
  connection: ThreePhaseConnection;
  uLineV: number;
  uPhaseV: number;
  zPhaseOhm: number;
  iPhaseA: number;
  iLineA: number;
  cosPhi: number;
  activePowerW: number;
  reactivePowerVar: number;
  apparentPowerVa: number;
};

export function solveBalancedThreePhase(
  connection: ThreePhaseConnection,
  uLineV: number,
  zPhaseOhm: number,
  cosPhi: number,
): ThreePhaseResult {
  if (!Number.isFinite(uLineV) || uLineV < 0) throw new RangeError("מתח הקו חייב להיות אי-שלילי");
  if (!Number.isFinite(zPhaseOhm) || zPhaseOhm <= 0) throw new RangeError("עכבת הפאזה חייבת להיות גדולה מאפס");
  if (!Number.isFinite(cosPhi) || cosPhi < 0 || cosPhi > 1) throw new RangeError("גורם ההספק חייב להיות בין 0 ל-1");

  const sqrt3 = Math.sqrt(3);
  const uPhaseV = connection === "star" ? uLineV / sqrt3 : uLineV;
  const iPhaseA = uPhaseV / zPhaseOhm;
  const iLineA = connection === "star" ? iPhaseA : iPhaseA * sqrt3;
  const apparentPowerVa = sqrt3 * uLineV * iLineA;
  const activePowerW = apparentPowerVa * cosPhi;
  const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
  const reactivePowerVar = apparentPowerVa * sinPhi;

  return {
    connection,
    uLineV,
    uPhaseV,
    zPhaseOhm,
    iPhaseA,
    iLineA,
    cosPhi,
    activePowerW,
    reactivePowerVar,
    apparentPowerVa,
  };
}

// ---------- Chapter 7: RC & RL Transients (Time Constant τ) ----------

export function solveRcTransient(
  vSource: number,
  rOhm: number,
  cUf: number,
  timeSec: number,
  mode: "charge" | "discharge",
): { tauSec: number; vCapV: number; currentMa: number; energyMj: number; percentComplete: number } {
  if (!Number.isFinite(vSource) || vSource < 0) throw new RangeError("המתח חייב להיות אי-שלילי");
  if (!Number.isFinite(rOhm) || rOhm <= 0) throw new RangeError("ההתנגדות חייבת להיות גדולה מאפס");
  if (!Number.isFinite(cUf) || cUf <= 0) throw new RangeError("הקיבול חייב להיות גדול מאפס");
  if (!Number.isFinite(timeSec) || timeSec < 0) throw new RangeError("הזמן חייב להיות אי-שלילי");

  const cFarad = cUf * 1e-6;
  const tauSec = rOhm * cFarad;
  const decay = Math.exp(-timeSec / tauSec);
  const vCapV = mode === "charge" ? vSource * (1 - decay) : vSource * decay;
  const currentA = (vSource / rOhm) * decay;
  const energyJ = 0.5 * cFarad * vCapV * vCapV;
  const percentComplete = (1 - decay) * 100;

  return {
    tauSec,
    vCapV,
    currentMa: currentA * 1000,
    energyMj: energyJ * 1000,
    percentComplete,
  };
}

export function solveRlTransient(
  vSource: number,
  rOhm: number,
  lMh: number,
  timeSec: number,
): { tauSec: number; iSteadyA: number; currentA: number; vInductorV: number; energyMj: number } {
  if (!Number.isFinite(vSource) || vSource < 0) throw new RangeError("המתח חייב להיות אי-שלילי");
  if (!Number.isFinite(rOhm) || rOhm <= 0) throw new RangeError("ההתנגדות חייבת להיות גדולה מאפס");
  if (!Number.isFinite(lMh) || lMh <= 0) throw new RangeError("ההשראות חייבת להיות גדולה מאפס");
  if (!Number.isFinite(timeSec) || timeSec < 0) throw new RangeError("הזמן חייב להיות אי-שלילי");

  const lHenry = lMh * 1e-3;
  const tauSec = lHenry / rOhm;
  const iSteadyA = vSource / rOhm;
  const decay = Math.exp(-timeSec / tauSec);
  const currentA = iSteadyA * (1 - decay);
  const vInductorV = vSource * decay;
  const energyMj = 0.5 * lHenry * currentA * currentA * 1000;

  return { tauSec, iSteadyA, currentA, vInductorV, energyMj };
}

// ---------- Chapter 8: Power Factor Correction, Voltage Drop & Thevenin ----------

export function solvePowerFactorCorrection(
  activePowerKw: number,
  cosPhi1: number,
  cosPhi2: number,
  voltageV: number,
  freqHz = 50,
): {
  qBeforeKvar: number;
  qAfterKvar: number;
  qcRequiredKvar: number;
  capacitanceUf: number;
  iBeforeA: number;
  iAfterA: number;
  currentReductionPct: number;
} {
  if (!Number.isFinite(activePowerKw) || activePowerKw <= 0) throw new RangeError("הספק פעיל חייב להיות חיובי");
  if (cosPhi1 <= 0 || cosPhi1 > 1 || cosPhi2 <= 0 || cosPhi2 > 1) {
    throw new RangeError("גורם הספק חייב להיות בין 0 ל-1");
  }
  if (!Number.isFinite(voltageV) || voltageV <= 0) throw new RangeError("המתח חייב להיות חיובי");

  const tan1 = Math.tan(Math.acos(cosPhi1));
  const tan2 = Math.tan(Math.acos(cosPhi2));
  const qBeforeKvar = activePowerKw * tan1;
  const qAfterKvar = activePowerKw * tan2;
  const qcRequiredKvar = Math.max(0, qBeforeKvar - qAfterKvar);
  const qcVar = qcRequiredKvar * 1000;
  const capacitanceUf = (qcVar / (2 * Math.PI * freqHz * voltageV * voltageV)) * 1e6;
  const iBeforeA = (activePowerKw * 1000) / (voltageV * cosPhi1);
  const iAfterA = (activePowerKw * 1000) / (voltageV * cosPhi2);
  const currentReductionPct = iBeforeA > 0 ? ((iBeforeA - iAfterA) / iBeforeA) * 100 : 0;

  return {
    qBeforeKvar,
    qAfterKvar,
    qcRequiredKvar,
    capacitanceUf,
    iBeforeA,
    iAfterA,
    currentReductionPct,
  };
}

export function solveCableVoltageDrop(
  system: "single-phase" | "three-phase",
  material: ConductorMaterialId,
  lengthM: number,
  areaMm2: number,
  currentA: number,
  cosPhi = 1,
): { uNominalV: number; deltaUV: number; deltaUPct: number; compliant3Pct: boolean; compliant5Pct: boolean } {
  if (!Number.isFinite(lengthM) || lengthM <= 0) throw new RangeError("אורך הכבל חייב להיות חיובי");
  if (!Number.isFinite(areaMm2) || areaMm2 <= 0) throw new RangeError("שטח החתך חייב להיות חיובי");
  if (!Number.isFinite(currentA) || currentA < 0) throw new RangeError("הזרם חייב להיות אי-שלילי");

  const rho = CONDUCTOR_MATERIALS[material].rhoOhmMm2PerM;
  const uNominalV = system === "single-phase" ? 230 : 400;
  const factor = system === "single-phase" ? 2 : Math.sqrt(3);
  const deltaUV = (factor * lengthM * currentA * rho * cosPhi) / areaMm2;
  const deltaUPct = (deltaUV / uNominalV) * 100;

  return {
    uNominalV,
    deltaUV,
    deltaUPct,
    compliant3Pct: deltaUPct <= 3,
    compliant5Pct: deltaUPct <= 5,
  };
}

// ---------- Chapter 9: Electromagnetism, Faraday Induction & Ideal Transformer ----------

export function solveIdealTransformer(
  v1V: number,
  n1Turns: number,
  n2Turns: number,
  loadROhm: number,
): { turnsRatio: number; v2V: number; i2A: number; i1A: number; powerW: number; mode: "step-down" | "step-up" | "isolation" } {
  if (!Number.isFinite(v1V) || v1V < 0) throw new RangeError("מתח ראשוני חייב להיות אי-שלילי");
  if (!Number.isFinite(n1Turns) || n1Turns <= 0 || !Number.isFinite(n2Turns) || n2Turns <= 0) {
    throw new RangeError("מספר הליפופים חייב להיות חיובי");
  }
  if (!Number.isFinite(loadROhm) || loadROhm <= 0) throw new RangeError("התנגדות העומס חייבת להיות חיובית");

  const turnsRatio = n1Turns / n2Turns;
  const v2V = v1V * (n2Turns / n1Turns);
  const i2A = v2V / loadROhm;
  const i1A = i2A * (n2Turns / n1Turns);
  const powerW = v2V * i2A;
  const mode = n2Turns < n1Turns ? "step-down" : n2Turns > n1Turns ? "step-up" : "isolation";

  return { turnsRatio, v2V, i2A, i1A, powerW, mode };
}

export function calculateLorentzForce(bTesla: number, currentA: number, lengthM: number, angleDeg = 90): number {
  if (!Number.isFinite(bTesla) || bTesla < 0) throw new RangeError("צפיפות השטף חייבת להיות אי-שלילית");
  if (!Number.isFinite(currentA) || currentA < 0) throw new RangeError("הזרם חייב להיות אי-שלילי");
  if (!Number.isFinite(lengthM) || lengthM < 0) throw new RangeError("האורך חייב להיות אי-שלילי");
  return bTesla * currentA * lengthM * Math.sin((angleDeg * Math.PI) / 180);
}

export function calculateFaradayEmf(turnsN: number, deltaFluxWb: number, deltaTimeSec: number): number {
  if (!Number.isFinite(turnsN) || turnsN <= 0) throw new RangeError("מספר הכריכות חייב להיות חיובי");
  if (!Number.isFinite(deltaTimeSec) || deltaTimeSec <= 0) throw new RangeError("שינוי הזמן חייב להיות חיובי");
  return Math.abs((turnsN * deltaFluxWb) / deltaTimeSec);
}

