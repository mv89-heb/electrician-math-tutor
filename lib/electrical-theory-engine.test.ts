import { describe, expect, it } from "vitest";
import {
  calculateConductorResistance,
  calculateCurrentFromCharge,
  calculateEfficiency,
  calculateFaradayEmf,
  calculateJouleHeating,
  calculateLorentzForce,
  calculateOhmCircuit,
  calculatePowerEnergyCost,
  calculateRealSourceTerminalVoltage,
  solveBalancedThreePhase,
  solveCableVoltageDrop,
  solveDcNetwork,
  solveIdealTransformer,
  solvePowerFactorCorrection,
  solveRcTransient,
  solveRlTransient,
  solveSeriesRlc,
} from "./electrical-theory-engine";
import { evaluateDynamicAnswer, generateDynamicProblem } from "./electrical-theory-dynamic";
import {
  emptyElectricalTheoryProgress,
  parseElectricalTheoryProgress,
  resetChapterAnswers,
  scoreQuizMap,
  setChapterAnswer,
  summarizeOverallElectricalTheory,
} from "./electrical-theory-progress";

describe("electrical theory physics engine", () => {
  it("computes current from charge and wire resistance (Chapter 2)", () => {
    expect(calculateCurrentFromCharge(30, 5)).toBe(6);

    const cuWire = calculateConductorResistance("copper", 100, 2.5);
    expect(cuWire.resistanceOhm).toBeCloseTo(0.7, 6);
    expect(cuWire.conductanceSiemens).toBeCloseTo(1 / 0.7, 6);

    const ohm = calculateOhmCircuit(230, 23);
    expect(ohm.currentA).toBeCloseTo(10, 6);
    expect(ohm.powerW).toBeCloseTo(2300, 6);
  });

  it("solves series, parallel, and mixed DC circuits and real source drops (Chapter 3)", () => {
    const series = solveDcNetwork("series", 24, 2, 4, 6);
    expect(series.rTotal).toBe(12);
    expect(series.iTotal).toBe(2);
    expect(series.voltages).toEqual([4, 8, 12]);

    const parallel = solveDcNetwork("parallel", 12, 6, 6, 3);
    expect(parallel.rTotal).toBeCloseTo(1.5, 6);
    expect(parallel.iTotal).toBeCloseTo(8, 6);
    expect(parallel.currents).toEqual([2, 2, 4]);

    const mixed = solveDcNetwork("mixed", 24, 4, 6, 3);
    expect(mixed.rParallelPair).toBe(2);
    expect(mixed.rTotal).toBe(6);
    expect(mixed.iTotal).toBe(4);
    expect(mixed.voltages).toEqual([16, 8, 8]);
    expect(mixed.currents).toEqual([4, 8 / 6, 8 / 3]);

    const src = calculateRealSourceTerminalVoltage(12, 0.5, 5.5);
    expect(src.currentA).toBe(2);
    expect(src.internalDropV).toBe(1);
    expect(src.terminalVoltageV).toBe(11);
  });

  it("computes power, kWh cost, Joule heating, and efficiency (Chapter 4)", () => {
    const boiler = calculatePowerEnergyCost(2500, 2, 0.65);
    expect(boiler.energyKwh).toBe(5);
    expect(boiler.energyJoules).toBe(18_000_000);
    expect(boiler.costShekel).toBeCloseTo(3.25, 6);

    const heat = calculateJouleHeating(10, 0.4, 60);
    expect(heat.powerLossW).toBeCloseTo(40, 6);
    expect(heat.heatJoules).toBeCloseTo(2400, 6);

    const eff = calculateEfficiency(2000, 1700);
    expect(eff.efficiencyPct).toBe(85);
    expect(eff.lossW).toBe(300);
  });

  it("solves AC RLC circuit, reactance, phase angle, power factor, and resonance (Chapter 5)", () => {
    const rlc = solveSeriesRlc(230, 50, 30, 127.324, 100);
    expect(rlc.periodMs).toBe(20);
    expect(rlc.vMax).toBeCloseTo(230 * Math.SQRT2, 3);
    expect(rlc.xlOhm).toBeCloseTo(40, 2);
    expect(rlc.xcOhm).toBeCloseTo(31.831, 2);
    expect(rlc.impedanceZ).toBeCloseTo(Math.hypot(30, rlc.xNetOhm), 4);
    expect(rlc.cosPhi).toBeCloseTo(30 / rlc.impedanceZ, 4);
    expect(rlc.character).toBe("inductive");

    // Check resonance frequency gives X_L == X_C and cosPhi == 1
    const atResonance = solveSeriesRlc(230, rlc.resonanceHz, 30, 127.324, 100);
    expect(Math.abs(atResonance.xNetOhm)).toBeLessThan(0.001);
    expect(atResonance.cosPhi).toBeCloseTo(1, 5);
    expect(atResonance.character).toBe("resonant");
  });

  it("solves balanced 3-phase Star (Y) and Delta (Δ) with exact 3x power ratio (Chapter 6)", () => {
    const star = solveBalancedThreePhase("star", 400, 20, 0.8);
    const delta = solveBalancedThreePhase("delta", 400, 20, 0.8);

    expect(star.uPhaseV).toBeCloseTo(400 / Math.sqrt(3), 4);
    expect(star.iLineA).toBeCloseTo(star.iPhaseA, 6);

    expect(delta.uPhaseV).toBe(400);
    expect(delta.iLineA).toBeCloseTo(delta.iPhaseA * Math.sqrt(3), 4);

    // Same load connected in Delta draws exactly 3x the active & apparent power of Star
    expect(delta.activePowerW / star.activePowerW).toBeCloseTo(3, 5);
    expect(delta.iLineA / star.iLineA).toBeCloseTo(3, 5);
  });

  it("persists, parses, and scores chapter quiz progress safely", () => {
    let progress = emptyElectricalTheoryProgress();
    progress = setChapterAnswer(progress, "ohms-law", "q2-1", 0);
    progress = setChapterAnswer(progress, "ohms-law", "q2-1", 2); // should not overwrite answered question
    progress = setChapterAnswer(progress, "ohms-law", "q2-2", 1);

    const restored = parseElectricalTheoryProgress(JSON.stringify(progress));
    expect(restored.answersByChapter["ohms-law"]).toEqual({ "q2-1": 0, "q2-2": 1 });

    const score = scoreQuizMap(restored.answersByChapter["ohms-law"], { "q2-1": 0, "q2-2": 0 });
    expect(score).toEqual({ score: 1, answeredCount: 2, total: 2, percentage: 50 });

    const cleared = resetChapterAnswers(restored, "ohms-law");
    expect(cleared.answersByChapter["ohms-law"]).toEqual({});
    expect(parseElectricalTheoryProgress("not-json").version).toBe(1);
    expect(summarizeOverallElectricalTheory(restored).totalQuestions).toBe(64);
  });

  it("solves Chapters 7-9: RC/RL transients, power factor correction, voltage drop & transformers", () => {
    const rc = solveRcTransient(10, 10_000, 100, 1, "charge");
    expect(rc.tauSec).toBeCloseTo(1, 6);
    expect(rc.vCapV).toBeCloseTo(6.321, 2);

    const rl = solveRlTransient(24, 12, 600, 0.05);
    expect(rl.tauSec).toBeCloseTo(0.05, 6);
    expect(rl.iSteadyA).toBe(2);
    expect(rl.currentA).toBeCloseTo(2 * (1 - Math.exp(-1)), 3);

    const pf = solvePowerFactorCorrection(10, 0.7, 0.95, 230, 50);
    expect(pf.qcRequiredKvar).toBeGreaterThan(6);
    expect(pf.iAfterA).toBeLessThan(pf.iBeforeA);

    const drop = solveCableVoltageDrop("single-phase", "copper", 50, 2.5, 10, 1);
    expect(drop.deltaUV).toBeCloseTo(7, 3);
    expect(drop.deltaUPct).toBeCloseTo(3.04, 1);

    const tr = solveIdealTransformer(230, 1000, 200, 10);
    expect(tr.v2V).toBeCloseTo(46, 5);
    expect(tr.i2A).toBeCloseTo(4.6, 5);
    expect(tr.i1A).toBeCloseTo(0.92, 5);
    expect(tr.mode).toBe("step-down");

    expect(calculateLorentzForce(0.5, 4, 2, 90)).toBeCloseTo(4, 6);
    expect(calculateFaradayEmf(200, 0.01, 0.05)).toBeCloseTo(40, 6);
  });

  it("generates dynamic problems and catches common mistakes with Hebrew diagnostics", () => {
    const prob = generateDynamicProblem("ac", 42);
    expect(evaluateDynamicAnswer(prob, String(prob.expectedValue), prob.correctUnit).status).toBe("correct");
    expect(evaluateDynamicAnswer(prob, String(prob.expectedValue), "Hz").status).toBe("wrong-unit");
    const mistaken = prob.commonMistakes[0];
    expect(evaluateDynamicAnswer(prob, String(mistaken.wrongValue), prob.correctUnit).status).toBe("diagnostic");
  });
});
