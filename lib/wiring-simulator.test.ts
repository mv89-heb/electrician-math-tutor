import { describe, expect, it } from "vitest";
import { evaluateWiringScenario } from "./wiring-simulator";

describe("practical wiring simulator evaluator", () => {
  it("detects RCD trip when socket neutral bypasses the RCD", () => {
    const res = evaluateWiringScenario("home-rcd-socket", {
      "socket-L": "from-mcb",
      "socket-N": "before-rcd-n",
      "socket-PE": "from-pe-bar",
    });
    expect(res.passed).toBe(false);
    expect(res.status).toBe("rcd-trip");
  });

  it("detects direct short-circuit when socket N is wired to MCB phase output", () => {
    const res = evaluateWiringScenario("home-rcd-socket", {
      "socket-L": "from-mcb",
      "socket-N": "from-mcb-short",
      "socket-PE": "from-pe-bar",
    });
    expect(res.passed).toBe(false);
    expect(res.status).toBe("short-circuit");
  });

  it("enforces double-pole switching and continuous PE on water heater circuits", () => {
    const singlePole = evaluateWiringScenario("boiler-dp", {
      "boiler-L": "dp-L",
      "boiler-N": "bypass-N",
      "boiler-PE": "pe-direct",
    });
    expect(singlePole.passed).toBe(false);

    const switchedPe = evaluateWiringScenario("boiler-dp", {
      "boiler-L": "dp-L",
      "boiler-N": "dp-N",
      "boiler-PE": "pe-switched",
    });
    expect(switchedPe.passed).toBe(false);

    const valid = evaluateWiringScenario("boiler-dp", {
      "boiler-L": "dp-L",
      "boiler-N": "dp-N",
      "boiler-PE": "pe-direct",
    });
    expect(valid.passed).toBe(true);
  });

  it("reverses 3-phase motor rotation when swapping L1 and L2 and catches missing PE", () => {
    const cw = evaluateWiringScenario("three-phase-motor", {
      "motor-U": "L1",
      "motor-V": "L2",
      "motor-W": "L3",
      "motor-PE": "pe-ok",
    });
    expect(cw.passed).toBe(true);
    expect(cw.motorDirection).toBe("cw");

    const ccw = evaluateWiringScenario("three-phase-motor", {
      "motor-U": "L2",
      "motor-V": "L1",
      "motor-W": "L3",
      "motor-PE": "pe-ok",
    });
    expect(ccw.passed).toBe(true);
    expect(ccw.motorDirection).toBe("ccw");

    const noPe = evaluateWiringScenario("three-phase-motor", {
      "motor-U": "L1",
      "motor-V": "L2",
      "motor-W": "L3",
      "motor-PE": "pe-missing",
    });
    expect(noPe.passed).toBe(false);
    expect(noPe.motorDirection).toBe("stopped");
  });
});
