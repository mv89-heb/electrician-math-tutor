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

  it("evaluates contactor Start/Stop self-holding, Star-Delta interlock, staircase relay, and SPD rules", () => {
    // 4. Contactor Start/Stop
    expect(
      evaluateWiringScenario("contactor-start-stop", {
        "ctrl-ol": "ol-nc-series",
        "ctrl-latch": "parallel-stop-start",
        "ctrl-coil-n": "coil-to-n",
      }).passed,
    ).toBe(false);
    expect(
      evaluateWiringScenario("contactor-start-stop", {
        "ctrl-ol": "ol-nc-series",
        "ctrl-latch": "parallel-start-only",
        "ctrl-coil-n": "coil-to-n",
      }).passed,
    ).toBe(true);

    // 5. Star-Delta Interlock
    const noInterlock = evaluateWiringScenario("star-delta-starter", {
      "yd-interlock": "no-interlock",
      "yd-timer": "timer-delay",
      "yd-pe": "yd-pe-ok",
    });
    expect(noInterlock.passed).toBe(false);
    expect(noInterlock.status).toBe("short-circuit");
    expect(
      evaluateWiringScenario("star-delta-starter", {
        "yd-interlock": "interlock-nc",
        "yd-timer": "timer-delay",
        "yd-pe": "yd-pe-ok",
      }).passed,
    ).toBe(true);

    // 6. Staircase impulse relay
    expect(
      evaluateWiringScenario("staircase-impulse", {
        "stair-buttons": "btn-series",
        "stair-lamp-L": "from-relay-out",
        "stair-N": "n-direct",
      }).passed,
    ).toBe(false);
    expect(
      evaluateWiringScenario("staircase-impulse", {
        "stair-buttons": "btn-parallel",
        "stair-lamp-L": "from-relay-out",
        "stair-N": "n-direct",
      }).passed,
    ).toBe(true);

    // 7. SPD Type 1+2 before RCD & short lead
    const afterRcd = evaluateWiringScenario("panel-spd-type-a", {
      "spd-location": "after-rcd",
      "spd-lead-len": "lead-short",
      "spd-backup": "backup-ok",
    });
    expect(afterRcd.passed).toBe(false);
    expect(afterRcd.status).toBe("rcd-trip");
    expect(
      evaluateWiringScenario("panel-spd-type-a", {
        "spd-location": "before-rcd",
        "spd-lead-len": "lead-short",
        "spd-backup": "backup-ok",
      }).passed,
    ).toBe(true);
  });
});
