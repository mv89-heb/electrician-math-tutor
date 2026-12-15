"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "../ChargesFieldsTutor.module.css";
import {
  drawBadgeCircle,
  drawFlowDots,
  drawGridBg,
  drawResistorBox,
  isCanvasVisible,
  prepareHiDpiCanvas,
} from "./canvasPrimitives";

type FaultScenarioId = "normal" | "open-r2" | "short-r3" | "loose-wire";
type MeterMode = "V" | "A" | "OHM";
type ProbeTarget = "V_src" | "V_r1" | "V_r2" | "V_r3" | "I_main";

const SCENARIOS: Array<{
  id: FaultScenarioId;
  label: string;
  vSrc: number;
  vR1: number;
  vR2: number;
  vR3: number;
  iMain: number;
  rTotalOhm: number;
  explanationHe: string;
}> = [
  {
    id: "normal",
    label: "מעגל תקין (ללא תקלה)",
    vSrc: 24,
    vR1: 4,
    vR2: 8,
    vR3: 12,
    iMain: 2.0,
    rTotalOhm: 12,
    explanationHe: "כל המתחים מתחלקים פרופורציונלית (4V + 8V + 12V = 24V) והזרם 2 A תקין.",
  },
  {
    id: "open-r2",
    label: "נתק בנגד R₂",
    vSrc: 24,
    vR1: 0,
    vR2: 24,
    vR3: 0,
    iMain: 0,
    rTotalOhm: Infinity,
    explanationHe: "בנתק טורי הזרם מתאפס (0 A), על הרכיבים התקינים נופלים 0 V, וכל מתח המקור (24 V) מופיע על פני הנתק R₂!",
  },
  {
    id: "short-r3",
    label: "קצר על נגד R₃",
    vSrc: 24,
    vR1: 8,
    vR2: 16,
    vR3: 0,
    iMain: 4.0,
    rTotalOhm: 6,
    explanationHe: "קצר על R₃ מאפס את המתח עליו (0 V), מקטין את ההתנגדות השקולה ל-6 Ω ומכפיל את הזרם ל-4 A!",
  },
  {
    id: "loose-wire",
    label: "מגע רופף בקו (+12 Ω)",
    vSrc: 24,
    vR1: 2,
    vR2: 4,
    vR3: 6,
    iMain: 1.0,
    rTotalOhm: 24,
    explanationHe: "מגע רופף מוסיף התנגדות טורית, מוריד את הזרם לחצי (1 A) וגורם לאיבוד 12 V על המגע (סכנת התחממות!).",
  },
];

export function VirtualMultimeterLab() {
  const [scenarioIndex, setScenarioIndex] = useState(1); // Start with a real fault to diagnose!
  const [powerOn, setPowerOn] = useState(true);
  const [meterMode, setMeterMode] = useState<MeterMode>("V");
  const [probe, setProbe] = useState<ProbeTarget>("V_r2");
  const [guess, setGuess] = useState<FaultScenarioId | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const scenario = SCENARIOS[scenarioIndex];

  const reading = useMemo(() => {
    if (meterMode === "OHM" && powerOn) {
      return {
        text: "⚠️ שגיאת בטיחות!",
        detail: "אסור למדוד התנגדות (Ω) במעגל תחת מתח! כבו את המפסק הראשי תחילה.",
        danger: true,
      };
    }
    if (meterMode === "A" && probe !== "I_main") {
      return {
        text: "⚠️ סכנת קצר!",
        detail: "אמפרמטר מחברים אך ורק בטור (נקודת I_main) — חיבור אמפרמטר במקביל לנגד גורם לקצר ושריפת נתיך!",
        danger: true,
      };
    }
    if (meterMode === "OHM") {
      return {
        text: Number.isFinite(scenario.rTotalOhm) ? `${scenario.rTotalOhm.toFixed(1)} Ω` : "OL (נתק)",
        detail: "מדידת התנגדות שקולה במעגל מנותק (בטיחותי ✓).",
        danger: false,
      };
    }
    if (!powerOn) {
      return { text: meterMode === "V" ? "0.00 V" : "0.00 A", detail: "המעגל מנותק מהמתח.", danger: false };
    }
    if (meterMode === "A") {
      return { text: `${scenario.iMain.toFixed(2)} A`, detail: "מדידת זרם טורי בקו הראשי.", danger: false };
    }
    const vMap: Record<ProbeTarget, number> = {
      V_src: scenario.vSrc,
      V_r1: scenario.vR1,
      V_r2: scenario.vR2,
      V_r3: scenario.vR3,
      I_main: scenario.vSrc,
    };
    return { text: `${vMap[probe].toFixed(2)} V`, detail: `מתח נמדד בנקודה ${probe}.`, danger: false };
  }, [meterMode, powerOn, probe, scenario]);

  const liveRef = useRef({ powerOn, scenario, probe, reading });
  useEffect(() => {
    liveRef.current = { powerOn, scenario, probe, reading };
  }, [powerOn, scenario, probe, reading]);

  useEffect(() => {
    let rafId = 0;
    let t = 0;
    let lastTs = 0;
    const draw = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      t += Math.min(dt, 0.05);

      const c = canvasRef.current;
      if (c && isCanvasVisible(c)) {
        const ctx = prepareHiDpiCanvas(c, 460, 250);
        if (ctx) {
          const W = 460;
          const H = 250;
          const cur = liveRef.current;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          // Circuit loop
          ctx.strokeStyle = cur.powerOn ? "#94a3b8" : "#475569";
          ctx.lineWidth = 3.5;
          ctx.strokeRect(56, 48, W - 112, 134);

          if (cur.powerOn && cur.scenario.iMain > 0) {
            drawFlowDots(
              ctx,
              [[56, 48], [W - 56, 48], [W - 56, 182], [56, 182], [56, 48]],
              t,
              cur.scenario.iMain * 26,
              28,
              cur.scenario.iMain > 3 ? "#f43f5e" : "#38bdf8",
              4,
            );
          }

          drawBadgeCircle(ctx, 56, 115, 22, cur.powerOn ? "#e11d48" : "#475569", cur.powerOn ? "24V" : "OFF", 10);
          drawResistorBox(ctx, 150, 48, 66, 26, "R₁ = 2Ω", cur.probe === "V_r1" ? "#fbbf24" : "#38bdf8");
          drawResistorBox(ctx, 250, 48, 66, 26, "R₂ = 4Ω", cur.probe === "V_r2" ? "#fbbf24" : "#2dd4bf");
          drawResistorBox(ctx, 350, 48, 66, 26, "R₃ = 6Ω", cur.probe === "V_r3" ? "#fbbf24" : "#a855f7");

          // Virtual Multimeter LCD box at bottom
          ctx.fillStyle = cur.reading.danger ? "#7f1d1d" : "#064e3b";
          ctx.strokeStyle = cur.reading.danger ? "#f43f5e" : "#10b981";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(120, 196, 220, 44, 10);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = cur.reading.danger ? "#fecdd3" : "#6ee7b7";
          ctx.font = "900 18px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.fillText(cur.reading.text, 230, 224);

          // Probe leads pointing to active test target
          const probeCoords: Record<ProbeTarget, [number, number]> = {
            V_src: [56, 92],
            V_r1: [150, 62],
            V_r2: [250, 62],
            V_r3: [350, 62],
            I_main: [W - 56, 115],
          };
          const [px, py] = probeCoords[cur.probe];
          ctx.strokeStyle = "#f43f5e";
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(210, 196); ctx.lineTo(px, py); ctx.stroke();
          drawBadgeCircle(ctx, px, py, 6, "#fbbf24", "", 8);
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };
    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <section className={styles.simCard} dir="rtl" aria-label="מולטימטר וירטואלי ואיתור תקלות">
      <div className={styles.simHeader}>
        <h3 className={styles.simTitle}>🛠️ מעבדת מולטימטר וירטואלי ואיתור תקלות (Troubleshooting)</h3>
        <p className={styles.simSub}>
          מדדו מתחים, זרם והתנגדות במעגל (2Ω + 4Ω + 6Ω על 24V) וגלו איזו תקלה מסתתרת בתרחיש!
        </p>
      </div>

      <div className={styles.simGrid}>
        <div className={styles.controlPanel}>
          <div className={styles.btnRow}>
            <span style={{ fontWeight: 800, fontSize: "0.88rem" }}>תרחיש תקלה:</span>
            {SCENARIOS.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                className={`${styles.exChip} ${scenarioIndex === idx ? styles.exChipActive : ""}`}
                onClick={() => {
                  setScenarioIndex(idx);
                  setGuess(null);
                }}
              >
                תרחיש #{idx + 1}
              </button>
            ))}
          </div>

          <div className={styles.btnRow}>
            <button
              type="button"
              className={`${styles.actionBtn} ${powerOn ? styles.actionBtnDanger : styles.actionBtnTeal}`}
              onClick={() => setPowerOn((p) => !p)}
            >
              {powerOn ? "🔌 נתק מתח (OFF)" : "⚡ חבר מתח (24V ON)"}
            </button>
            {(["V", "A", "OHM"] as MeterMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`${styles.actionBtn} ${meterMode === mode ? "" : styles.actionBtnSecondary}`}
                onClick={() => setMeterMode(mode)}
              >
                {mode === "V" ? "וולטמטר (V)" : mode === "A" ? "אמפרמטר (A)" : "אוהממטר (Ω)"}
              </button>
            ))}
          </div>

          <div className={styles.btnRow}>
            <span style={{ fontWeight: 800, fontSize: "0.88rem" }}>נקודת מדידה:</span>
            {(
              [
                ["V_src", "מקור"],
                ["V_r1", "על R₁"],
                ["V_r2", "על R₂"],
                ["V_r3", "על R₃"],
                ["I_main", "זרם ראשי"],
              ] as Array<[ProbeTarget, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`${styles.exChip} ${probe === id ? styles.exChipActive : ""}`}
                onClick={() => setProbe(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className={styles.readoutBox} style={{ borderColor: reading.danger ? "#e11d48" : "#059669" }}>
            <div style={{ color: reading.danger ? "#e11d48" : "#065f46", fontWeight: 900 }}>
              קריאת המולטימטר: {reading.text}
            </div>
            <div style={{ fontSize: "0.88rem", color: "#334155", marginTop: 4 }}>{reading.detail}</div>
          </div>

          <div>
            <div style={{ fontWeight: 800, fontSize: "0.9rem", marginBottom: 6 }}>
              🔍 מהי האבחנה שלך לתרחיש #{scenarioIndex + 1}?
            </div>
            <div className={styles.btnRow}>
              {SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  className={`${styles.actionBtn} ${
                    guess === sc.id
                      ? sc.id === scenario.id
                        ? styles.actionBtnTeal
                        : styles.actionBtnDanger
                      : styles.actionBtnLight
                  }`}
                  onClick={() => setGuess(sc.id)}
                >
                  {sc.label}
                </button>
              ))}
            </div>
            {guess && (
              <div
                className={`${styles.feedbackPanel} ${
                  guess === scenario.id ? styles.feedbackCorrect : styles.feedbackWrong
                }`}
                style={{ marginTop: 10 }}
              >
                <strong>
                  {guess === scenario.id ? "✅ אבחנה מדויקת!" : "❌ נסו למדוד עוד נקודה במעגל:"}
                </strong>{" "}
                {guess === scenario.id
                  ? scenario.explanationHe
                  : "בדקו את הזרם הראשי ואת מפל המתח על כל אחד משלושת הנגדים."}
              </div>
            )}
          </div>
        </div>

        <div className={styles.canvasStage}>
          <div className={styles.canvasCaptionBar}>
            <span>
              <span className={styles.liveDot} />מעגל טורי 24V (2Ω + 4Ω + 6Ω) עם פרובים חיים
            </span>
          </div>
          <canvas ref={canvasRef} className={styles.animCanvas} width={460} height={250} aria-label="סימולטור מולטימטר ואיתור תקלות" />
        </div>
      </div>
    </section>
  );
}
