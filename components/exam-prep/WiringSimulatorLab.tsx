"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  drawGridBg,
  isCanvasVisible,
  isGlobalMotionActive,
  prepareHiDpiCanvas,
} from "../electrical-theory/canvasPrimitives";
import {
  evaluateWiringScenario,
  ISRAELI_WIRE_COLORS,
  WIRING_SCENARIOS,
  type WireColorId,
  type WiringScenarioId,
} from "../../lib/wiring-simulator";
import styles from "./ExamPrepHub.module.css";
import { ZoomableCanvasBox } from "./ZoomableCanvasBox";

function drawStandardWire(
  ctx: CanvasRenderingContext2D,
  points: readonly [number, number][],
  colorId: WireColorId,
  energized: boolean,
  t: number,
) {
  const spec = ISRAELI_WIRE_COLORS[colorId];
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = spec.hex;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  points.forEach(([x, y], idx) => {
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  if (spec.stripeHex) {
    ctx.strokeStyle = spec.stripeHex;
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (energized && points.length >= 2) {
    // Animated electron/current flow bead along polyline
    const segIdx = Math.floor(t * 1.4) % (points.length - 1);
    const frac = (t * 1.4) % 1;
    const [x1, y1] = points[segIdx]!;
    const [x2, y2] = points[segIdx + 1]!;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x1 + (x2 - x1) * frac, y1 + (y2 - y1) * frac, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function WiringSimulatorLab() {
  const [scenarioId, setScenarioId] = useState<WiringScenarioId>("home-rcd-socket");
  const [selectionsByScenario, setSelectionsByScenario] = useState<
    Record<WiringScenarioId, Record<string, string>>
  >(() => ({
    "home-rcd-socket": { ...WIRING_SCENARIOS[0]!.defaultSelections },
    "boiler-dp": { ...WIRING_SCENARIOS[1]!.defaultSelections },
    "three-phase-motor": { ...WIRING_SCENARIOS[2]!.defaultSelections },
  }));
  const [powered, setPowered] = useState(false);

  const scenario = useMemo(
    () => WIRING_SCENARIOS.find((s) => s.id === scenarioId) ?? WIRING_SCENARIOS[0]!,
    [scenarioId],
  );
  const currentSelections = selectionsByScenario[scenarioId];
  const evaluation = useMemo(
    () => evaluateWiringScenario(scenarioId, currentSelections),
    [scenarioId, currentSelections],
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ scenarioId, currentSelections, powered, evaluation });
  useEffect(() => {
    stateRef.current = { scenarioId, currentSelections, powered, evaluation };
  }, [scenarioId, currentSelections, powered, evaluation]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    let t = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (isCanvasVisible(canvas)) {
        if (isGlobalMotionActive()) t += dt;
        const W = 560;
        const H = 290;
        const ctx = prepareHiDpiCanvas(canvas, W, H);
        if (ctx) {
          const { scenarioId: sc, currentSelections: sel, powered: isOn, evaluation: ev } = stateRef.current;
          ctx.fillStyle = "#0b1222";
          ctx.fillRect(0, 0, W, H);
          drawGridBg(ctx, W, H, 22);

          // Top status ribbon
          ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
          ctx.fillRect(0, 0, W, 30);
          ctx.fillStyle = isOn ? (ev.passed ? "#6ee7b7" : "#fda4af") : "#cbd5e1";
          ctx.font = "800 11.5px system-ui, sans-serif";
          ctx.textAlign = "right";
          ctx.fillText(
            isOn
              ? ev.passed
                ? "⚡ מתח פעיל (ON) — המעגל תקני ופועל כחוק ✓"
                : "⛔ מתח הופעל — זוהתה תקלה / ניתוק הגנה!"
              : "🔧 מצב חיווט (מתח מנותק OFF) — בחר חיבורים ולחץ ״הפעל מתח״",
            W - 12,
            19,
          );

          const drawBox = (
            x: number,
            y: number,
            w: number,
            h: number,
            title: string,
            sub: string,
            border = "#38bdf8",
          ) => {
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = border;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, 9);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#f8fafc";
            ctx.font = "800 11px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(title, x + w / 2, y + h / 2 - 4);
            ctx.fillStyle = "#94a3b8";
            ctx.font = "700 10px ui-monospace, monospace";
            ctx.fillText(sub, x + w / 2, y + h / 2 + 12);
          };

          if (sc === "home-rcd-socket") {
            const tripped = isOn && ev.status === "rcd-trip";
            const shorted = isOn && ev.status === "short-circuit";
            const liveFlow = isOn && ev.passed;

            drawBox(22, 54, 86, 74, "מפסק ראשי", isOn ? "25A ON" : "25A OFF", isOn ? "#10b981" : "#64748b");
            drawBox(134, 54, 102, 74, "פחת 30mA", tripped ? "TRIPPED ⚡" : "RCD 2P", tripped ? "#f43f5e" : "#38bdf8");
            drawBox(262, 54, 92, 74, "מא״ז C16A", shorted ? "SHORT 💥" : "MCB 16A", shorted ? "#f43f5e" : "#f59e0b");

            // Neutral & PE bars
            drawBox(134, 152, 102, 40, "פס N (אחרי פחת)", "BLUE BAR", "#2563eb");
            drawBox(262, 152, 92, 40, "פס PE (הארקה)", "EARTH BAR", "#eab308");

            // Wall Socket on right
            drawBox(406, 86, 126, 106, "בית תקע 230V", liveFlow ? "LIVE 230V ✓" : "L / N / PE", liveFlow ? "#10b981" : "#94a3b8");

            // Internal feed Main -> RCD -> MCB
            drawStandardWire(ctx, [[108, 76], [134, 76]], "L1-brown", isOn && !shorted, t);
            drawStandardWire(ctx, [[236, 76], [262, 76]], "L1-brown", isOn && !tripped && !shorted, t);
            drawStandardWire(ctx, [[108, 108], [134, 108]], "N-blue", isOn && !tripped, t);
            drawStandardWire(ctx, [[185, 128], [185, 152]], "N-blue", isOn && !tripped, t);

            // User-selected socket L wire
            const lOpt = sel["socket-L"];
            if (lOpt === "from-mcb") {
              drawStandardWire(ctx, [[354, 78], [380, 78], [380, 112], [406, 112]], "L1-brown", liveFlow, t);
            } else if (lOpt === "from-n-bar") {
              drawStandardWire(ctx, [[236, 168], [374, 168], [374, 112], [406, 112]], "N-blue", false, t);
            } else {
              drawStandardWire(ctx, [[65, 54], [65, 40], [386, 40], [386, 112], [406, 112]], "L1-brown", isOn, t);
            }

            // User-selected socket N wire
            const nOpt = sel["socket-N"];
            if (nOpt === "from-rcd-n") {
              drawStandardWire(ctx, [[236, 174], [366, 174], [366, 140], [406, 140]], "N-blue", liveFlow, t);
            } else if (nOpt === "before-rcd-n") {
              drawStandardWire(ctx, [[65, 128], [65, 214], [384, 214], [384, 140], [406, 140]], "N-blue", isOn, t);
            } else {
              drawStandardWire(ctx, [[354, 96], [378, 96], [378, 140], [406, 140]], "L1-brown", isOn, t);
            }

            // User-selected socket PE wire
            const peOpt = sel["socket-PE"];
            if (peOpt === "from-pe-bar") {
              drawStandardWire(ctx, [[354, 172], [406, 172]], "PE-yellow-green", false, t);
            } else if (peOpt === "bridge-n") {
              drawStandardWire(ctx, [[406, 140], [392, 140], [392, 172], [406, 172]], "N-blue", isOn, t);
            }
          } else if (sc === "boiler-dp") {
            const liveFlow = isOn && ev.passed;
            drawBox(24, 68, 108, 94, "לוח דירה", "פחת + C16A", "#38bdf8");
            drawBox(194, 58, 142, 114, "מפסק דוד דו-קוטבי", isOn ? "DP ON (נורה דולקת)" : "DP OFF", isOn ? "#f59e0b" : "#64748b");
            drawBox(402, 58, 134, 114, "דוד חימום 2.5kW", liveFlow ? "מחמם בבטחה ✓" : "גוף חימום + PE", liveFlow ? "#10b981" : "#94a3b8");

            // L wire
            if (sel["boiler-L"] === "dp-L") {
              drawStandardWire(ctx, [[132, 90], [194, 90]], "L1-brown", liveFlow, t);
              drawStandardWire(ctx, [[336, 90], [402, 90]], "L1-brown", liveFlow, t);
            } else {
              drawStandardWire(ctx, [[132, 82], [160, 44], [372, 44], [402, 84]], "L1-brown", isOn, t);
            }

            // N wire
            if (sel["boiler-N"] === "dp-N") {
              drawStandardWire(ctx, [[132, 130], [194, 130]], "N-blue", liveFlow, t);
              drawStandardWire(ctx, [[336, 130], [402, 130]], "N-blue", liveFlow, t);
            } else {
              drawStandardWire(ctx, [[132, 144], [160, 192], [372, 192], [402, 136]], "N-blue", isOn, t);
            }

            // PE wire
            if (sel["boiler-PE"] === "pe-direct") {
              drawStandardWire(ctx, [[78, 162], [78, 212], [468, 212], [468, 172]], "PE-yellow-green", false, t);
            } else {
              drawStandardWire(ctx, [[132, 156], [194, 156]], "PE-yellow-green", false, t);
              drawStandardWire(ctx, [[336, 156], [402, 156]], "PE-yellow-green", false, t);
            }
          } else {
            // Three-phase motor + spinning rotor!
            const spinning = isOn && ev.passed && (ev.motorDirection === "cw" || ev.motorDirection === "ccw");
            const dirMult = ev.motorDirection === "ccw" ? -1 : 1;

            drawBox(22, 54, 118, 146, "הזנה תלת-פאזית", "L1 / L2 / L3 + PE", "#38bdf8");
            drawBox(212, 54, 114, 146, "קופסת הדקים", "U · V · W · PE", "#94a3b8");

            // Motor Circle & Rotating Rotor
            const mx = 446;
            const my = 128;
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = spinning ? "#10b981" : isOn && !ev.passed ? "#f43f5e" : "#64748b";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(mx, my, 62, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Rotor blades
            const angle = spinning ? t * 4.5 * dirMult : 0;
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(angle);
            ctx.strokeStyle = spinning ? "#38bdf8" : "#64748b";
            ctx.lineWidth = 5;
            for (let k = 0; k < 3; k++) {
              const a = (k * Math.PI * 2) / 3;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44);
              ctx.stroke();
            }
            ctx.fillStyle = "#f8fafc";
            ctx.beginPath();
            ctx.arc(0, 0, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            ctx.fillStyle = spinning ? "#6ee7b7" : "#cbd5e1";
            ctx.font = "900 12px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(
              spinning
                ? ev.motorDirection === "cw"
                  ? "↻ מסתובב ימינה (CW)"
                  : "↺ מסתובב שמאלה (CCW)"
                : "מנוע עצור",
              mx,
              212,
            );

            // Wires L1/L2/L3 to U/V/W
            const uColor: WireColorId = sel["motor-U"] === "L1" ? "L1-brown" : "L2-orange";
            const vColor: WireColorId = sel["motor-V"] === "L2" ? "L2-orange" : "L1-brown";
            drawStandardWire(ctx, [[140, 80], [212, 80]], uColor, spinning, t);
            drawStandardWire(ctx, [[140, 114], [212, 114]], vColor, spinning, t);
            if (sel["motor-W"] === "L3") {
              drawStandardWire(ctx, [[140, 148], [212, 148]], "L3-black", spinning, t);
            }
            if (sel["motor-PE"] === "pe-ok") {
              drawStandardWire(ctx, [[140, 182], [212, 182], [384, 182]], "PE-yellow-green", false, t);
            }
            // Motor internal leads
            drawStandardWire(ctx, [[326, 80], [386, 106]], uColor, spinning, t);
            drawStandardWire(ctx, [[326, 114], [384, 128]], vColor, spinning, t);
            if (sel["motor-W"] === "L3") {
              drawStandardWire(ctx, [[326, 148], [386, 150]], "L3-black", spinning, t);
            }
          }

          // Bottom color legend
          ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
          ctx.fillRect(0, H - 30, W, 30);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "700 10.5px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("צבעי מוליכים תקניים בישראל: L1 חום · L2 כתום · L3 שחור · N כחול · PE צהוב-ירוק", W / 2, H - 11);
        }
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const updateSlot = (slotId: string, optionId: string) => {
    setSelectionsByScenario((prev) => ({
      ...prev,
      [scenarioId]: { ...prev[scenarioId], [slotId]: optionId },
    }));
  };

  return (
    <section className={styles.card}>
      <div className={styles.cardHead}>
        <div>
          <h2>⚡ סימולטור חיווט מעשי אינטראקטיבי (צבעים תקניים ובדיקת תקלות)</h2>
          <p>חבר את המוליכים בכל הדק, טען תקלה נפוצה או תקן אותה, ולחץ ״הפעל מתח״ כדי לראות תגובה חיה של ההגנות.</p>
        </div>
        <div className={styles.chipRow}>
          {WIRING_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              className={`${styles.chipBtn} ${scenarioId === sc.id ? styles.chipBtnActive : ""}`}
              onClick={() => {
                setScenarioId(sc.id);
                setPowered(false);
              }}
            >
              {sc.id === "home-rcd-socket"
                ? "1. לוח דירתי + פחת"
                : sc.id === "boiler-dp"
                  ? "2. דוד דו-קוטבי"
                  : "3. מנוע תלת-פאזי"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: "0.85rem" }}>
        <strong style={{ fontSize: "1rem", color: "#0f172a" }}>{scenario.title}</strong>
        <p style={{ margin: "0.2rem 0 0", fontSize: "0.88rem", color: "#475569" }}>{scenario.subtitle}</p>
      </div>

      <div className={styles.refLabGrid}>
        <ZoomableCanvasBox label="סימולטור חיווט מעשי">
          <canvas ref={canvasRef} className={styles.stageCanvas} aria-label="סימולטור חיווט חשמלי מעשי" />
        </ZoomableCanvasBox>

        <div className={styles.controlsPanel}>
          {scenario.slots.map((slot) => (
            <label key={slot.id} className={styles.fieldLabel}>
              {slot.label}
              <select
                value={currentSelections[slot.id] ?? slot.correctOptionId}
                onChange={(e) => updateSlot(slot.id, e.target.value)}
              >
                {slot.options.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          ))}

          <div className={styles.chipRow} style={{ marginTop: "0.2rem" }}>
            <button
              type="button"
              className={powered ? styles.dangerBtn : styles.tealBtn}
              onClick={() => setPowered((p) => !p)}
            >
              {powered ? "🔌 הורד מפסק (OFF)" : "⚡ הפעל מתח (הרם מפסקים)"}
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                setSelectionsByScenario((prev) => ({
                  ...prev,
                  [scenarioId]: { ...scenario.commonFaultSelections },
                }));
                setPowered(true);
              }}
            >
              {scenarioId === "three-phase-motor" ? "🔄 הפוך 2 פאזות (CCW)" : "⚠️ טען תקלה נפוצה"}
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                setSelectionsByScenario((prev) => ({
                  ...prev,
                  [scenarioId]: { ...scenario.defaultSelections },
                }));
                setPowered(true);
              }}
            >
              ✅ חיווט תקני
            </button>
          </div>
        </div>
      </div>

      {/* Live Electrical Diagnosis Banner */}
      {powered && (
        <div
          className={styles.wiringVerdict}
          style={{
            borderRightColor: evaluation.passed ? "#10b981" : "#e11d48",
            background: evaluation.passed ? "#ecfdf5" : "#fff1f2",
          }}
        >
          <strong style={{ color: evaluation.passed ? "#065f46" : "#9f1239", fontSize: "1rem" }}>
            {evaluation.headline}
          </strong>
          <p style={{ margin: "0.3rem 0 0", fontSize: "0.9rem", color: "#1e293b", lineHeight: 1.55 }}>
            {evaluation.diagnosis}
          </p>
          <small style={{ display: "block", marginTop: "0.35rem", color: "#475569", fontWeight: 700 }}>
            סימוכין: {scenario.regulationRef}
          </small>
        </div>
      )}
    </section>
  );
}
