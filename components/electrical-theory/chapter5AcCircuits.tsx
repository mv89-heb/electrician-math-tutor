"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { solveSeriesRlc } from "../../lib/electrical-theory-engine";
import styles from "../ChargesFieldsTutor.module.css";
import {
  drawArrow,
  drawGridBg,
  isCanvasVisible,
} from "./canvasPrimitives";
import { Frac, MathInline, MathLtr, Sqrt } from "./MathMarkup";
import type { ChapterDefinition } from "./types";

/* =========================================================================
   CHAPTER 5 CANVAS ANIMATIONS
   ========================================================================= */
function renderCh5FormulaAnim(key: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  if (key === "sine") {
    ctx.strokeStyle = "rgba(148,163,184,0.35)";
    ctx.beginPath(); ctx.moveTo(14, H / 2); ctx.lineTo(158, H / 2); ctx.stroke();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x <= 140; x += 2) {
      const y = H / 2 - Math.sin((x / 140) * Math.PI * 4 - t * 3.2) * 24;
      if (x === 0) ctx.moveTo(16 + x, y);
      else ctx.lineTo(16 + x, y);
    }
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("גל סינוס 50 Hz", W - 10, 32);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText("V_rms = V_max / √2", W - 10, 54);
  } else if (key === "reactance") {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(26, 52 - pulse * 26, 36, 16 + pulse * 26);
    ctx.fillStyle = "#2dd4bf";
    ctx.fillRect(82, 26 + pulse * 26, 36, 42 - pulse * 26);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("X_L", 44, 76);
    ctx.fillText("X_C", 100, 76);
    ctx.textAlign = "right";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.fillText("f עולה ⇒ X_L עולה", W - 10, 32);
    ctx.fillStyle = "#5eead4";
    ctx.fillText("f עולה ⇒ X_C יורד", W - 10, 54);
  } else if (key === "impedance") {
    const ox = 28;
    const oy = 64;
    drawArrow(ctx, ox, oy, ox + 78, oy, "#38bdf8", 2.5);
    drawArrow(ctx, ox + 78, oy, ox + 78, oy - 44, "#f59e0b", 2.5);
    drawArrow(ctx, ox, oy, ox + 78, oy - 44, "#f43f5e", 3);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("משולש העכבות", W - 10, 32);
    ctx.fillStyle = "#fda4af";
    ctx.fillText("Z = √(R² + X²)", W - 10, 54);
  } else if (key === "power-tri") {
    const ox = 28;
    const oy = 64;
    drawArrow(ctx, ox, oy, ox + 82, oy, "#10b981", 2.5);
    drawArrow(ctx, ox + 82, oy, ox + 82, oy - 42, "#fbbf24", 2.5);
    drawArrow(ctx, ox, oy, ox + 82, oy - 42, "#a855f7", 3);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("משולש ההספקים P, Q, S", W - 10, 32);
    ctx.fillStyle = "#d8b4fe";
    ctx.fillText("cos φ = P / S", W - 10, 54);
  }
}

function renderCh5ExerciseAnim(id: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  drawGridBg(ctx, W, H);

  if (id === "5-1" || id === "5-2") {
    ctx.strokeStyle = "rgba(148,163,184,0.35)";
    ctx.beginPath(); ctx.moveTo(20, H / 2); ctx.lineTo(W - 20, H / 2); ctx.stroke();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= W - 40; x += 2) {
      const y = H / 2 - Math.sin((x / (W - 40)) * Math.PI * 4 - t * 2.8) * 44;
      if (x === 0) ctx.moveTo(20 + x, y);
      else ctx.lineTo(20 + x, y);
    }
    ctx.stroke();

    // RMS dashed line
    const rmsY = H / 2 - 44 / Math.SQRT2;
    ctx.strokeStyle = "#fbbf24";
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(20, rmsY); ctx.lineTo(W - 20, rmsY); ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      id === "5-1" ? "f = 50 Hz ⇒ T = 1/50 = 0.02 s = 20 ms" : "רשת ישראל: V_rms = 230 V ⇒ V_max ≈ 325.3 V",
      W / 2,
      24,
    );
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("קו צהוב = ערך אפקטיבי (RMS)", W / 2, H - 14);
  } else if (id === "5-3" || id === "5-4") {
    const isL = id === "5-3";
    const shift = isL ? -Math.PI / 2 : Math.PI / 2;
    ctx.strokeStyle = "rgba(148,163,184,0.3)";
    ctx.beginPath(); ctx.moveTo(20, H / 2); ctx.lineTo(W - 20, H / 2); ctx.stroke();

    // Voltage wave
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= W - 40; x += 2) {
      const y = H / 2 - Math.sin((x / (W - 40)) * Math.PI * 4 - t * 2.5) * 38;
      if (x === 0) ctx.moveTo(20 + x, y); else ctx.lineTo(20 + x, y);
    }
    ctx.stroke();

    // Current wave shifted by 90 deg
    ctx.strokeStyle = isL ? "#f59e0b" : "#2dd4bf";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= W - 40; x += 2) {
      const y = H / 2 - Math.sin((x / (W - 40)) * Math.PI * 4 - t * 2.5 + shift) * 28;
      if (x === 0) ctx.moveTo(20 + x, y); else ctx.lineTo(20 + x, y);
    }
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      isL ? "סליל: הזרם מפגר ב-90° | X_L = 31.4 Ω" : "קבל: הזרם מקדים ב-90° | X_C ≈ 31.8 Ω",
      W / 2,
      24,
    );
  } else if (id === "5-5" || id === "5-6" || id === "5-7") {
    const ox = 95;
    const oy = 132;
    const isRes = id === "5-7";
    const isRc = id === "5-6";
    drawArrow(ctx, ox, oy, ox + 120, oy, "#38bdf8", 3);
    if (!isRes) {
      const dy = isRc ? 56 : -75;
      drawArrow(ctx, ox + 120, oy, ox + 120, oy + dy, isRc ? "#2dd4bf" : "#f59e0b", 3);
      drawArrow(ctx, ox, oy, ox + 120, oy + dy, "#f43f5e", 3.5);
    } else {
      const wob = Math.sin(t * 3) * 10;
      drawArrow(ctx, ox + 120, oy, ox + 120, oy - 48 - wob, "#f59e0b", 2.5);
      drawArrow(ctx, ox + 120, oy, ox + 120, oy + 48 + wob, "#2dd4bf", 2.5);
    }
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      id === "5-5"
        ? "RL טורי: R = 30 Ω, X_L = 40 Ω ⇒ Z = 50 Ω, cos φ = 0.6"
        : id === "5-6"
          ? "RC טורי: R = 60 Ω, X_C = 80 Ω ⇒ Z = 100 Ω"
          : "תהודה: X_L = X_C ⇒ Z = R, cos φ = 1 (מקסימום זרם!)",
      W / 2,
      24,
    );
  } else {
    // 5-8 Power triangle
    const ox = 82;
    const oy = 132;
    drawArrow(ctx, ox, oy, ox + 144, oy, "#10b981", 3.5);
    drawArrow(ctx, ox + 144, oy, ox + 144, oy - 96, "#fbbf24", 3.5);
    drawArrow(ctx, ox, oy, ox + 144, oy - 96, "#a855f7", 4);
    ctx.fillStyle = "#6ee7b7";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("P = 1,840 W", ox + 72, oy + 18);
    ctx.fillStyle = "#fde047";
    ctx.fillText("Q = 1,380 VAr", ox + 195, oy - 48);
    ctx.fillStyle = "#d8b4fe";
    ctx.fillText("S = 2,300 VA (cos φ = 0.8)", W / 2, 24);
  }
}

/* =========================================================================
   CHAPTER 5 INTERACTIVE LABS (AC Oscilloscope + Series RLC Impedance Lab)
   ========================================================================= */
function Chapter5Labs({ animRunning }: { animRunning: boolean }) {
  const [vRms, setVRms] = useState(230);
  const [freqHz, setFreqHz] = useState(50);
  const [rOhm, setROhm] = useState(30);
  const [lMh, setLMh] = useState(127);
  const [cUf, setCUf] = useState(100);

  const scopeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const triCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const rlc = useMemo(
    () => solveSeriesRlc(vRms, freqHz, rOhm, lMh, cUf),
    [vRms, freqHz, rOhm, lMh, cUf],
  );

  const liveRef = useRef({ animRunning, rlc, rOhm });
  useEffect(() => {
    liveRef.current = { animRunning, rlc, rOhm };
  }, [animRunning, rlc, rOhm]);

  useEffect(() => {
    let rafId = 0;
    let t = 0;
    let lastTs = 0;
    const draw = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      const { animRunning: running, rlc: cur, rOhm: curR } = liveRef.current;
      if (running) t += Math.min(dt, 0.05);

      // Lab 1: AC Oscilloscope + Rotating Phasor
      const c1 = scopeCanvasRef.current;
      if (c1 && isCanvasVisible(c1)) {
        const ctx = c1.getContext("2d");
        if (ctx) {
          const W = c1.width;
          const H = c1.height;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const cy = H / 2 + 6;
          const phasorCx = 72;
          const ampV = 54;
          const ampI = Math.min(48, Math.max(16, cur.currentRms * 5));
          const omegaVisual = (cur.frequencyHz / 50) * 2.6;
          const angleV = t * omegaVisual;
          const angleI = angleV - cur.phaseRad;

          // Phasor circle
          ctx.strokeStyle = "rgba(148,163,184,0.3)";
          ctx.beginPath(); ctx.arc(phasorCx, cy, ampV, 0, Math.PI * 2); ctx.stroke();
          drawArrow(ctx, phasorCx, cy, phasorCx + ampV * Math.cos(angleV), cy - ampV * Math.sin(angleV), "#38bdf8", 3);
          drawArrow(ctx, phasorCx, cy, phasorCx + ampI * Math.cos(angleI), cy - ampI * Math.sin(angleI), "#fbbf24", 3);

          // Wave axes
          const waveX0 = 148;
          const waveW = W - waveX0 - 16;
          ctx.strokeStyle = "rgba(148,163,184,0.35)";
          ctx.beginPath(); ctx.moveTo(waveX0, cy); ctx.lineTo(waveX0 + waveW, cy); ctx.stroke();

          // Voltage sine
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let x = 0; x <= waveW; x += 2) {
            const ph = angleV - (x / waveW) * Math.PI * 4;
            const y = cy - Math.sin(ph) * ampV;
            if (x === 0) ctx.moveTo(waveX0 + x, y); else ctx.lineTo(waveX0 + x, y);
          }
          ctx.stroke();

          // Current sine (shifted by phaseRad)
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let x = 0; x <= waveW; x += 2) {
            const ph = angleI - (x / waveW) * Math.PI * 4;
            const y = cy - Math.sin(ph) * ampI;
            if (x === 0) ctx.moveTo(waveX0 + x, y); else ctx.lineTo(waveX0 + x, y);
          }
          ctx.stroke();

          ctx.fillStyle = "#7dd3fc";
          ctx.font = "800 12px system-ui, sans-serif";
          ctx.textAlign = "right";
          ctx.fillText(`מתח V (כחול): V_max = ${cur.vMax.toFixed(1)} V | T = ${cur.periodMs.toFixed(1)} ms`, W - 14, 22);
          ctx.fillStyle = "#fde047";
          ctx.fillText(`זרם I (צהוב): I_rms = ${cur.currentRms.toFixed(2)} A | הזזת פאזה φ = ${cur.phaseDeg.toFixed(1)}°`, W - 14, 40);
        }
      }

      // Lab 2: Impedance Triangle (R, X_L, X_C, Z)
      const c2 = triCanvasRef.current;
      if (c2 && isCanvasVisible(c2)) {
        const ctx = c2.getContext("2d");
        if (ctx) {
          const W = c2.width;
          const H = c2.height;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const ox = 85;
          const oy = H / 2 + 8;
          const maxDim = Math.max(curR, Math.abs(cur.xNetOhm), 40);
          const scale = Math.min(180 / maxDim, 78 / Math.max(20, Math.abs(cur.xNetOhm)));

          const rPx = Math.min(220, curR * scale);
          const xPx = Math.max(-85, Math.min(85, cur.xNetOhm * scale));

          drawArrow(ctx, ox, oy, ox + rPx, oy, "#38bdf8", 3.5);
          if (Math.abs(xPx) > 2) {
            drawArrow(ctx, ox + rPx, oy, ox + rPx, oy - xPx, cur.xNetOhm >= 0 ? "#f59e0b" : "#2dd4bf", 3.5);
          }
          drawArrow(ctx, ox, oy, ox + rPx, oy - xPx, "#f43f5e", 4);

          ctx.fillStyle = "#f8fafc";
          ctx.font = "800 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(
            `R = ${curR} Ω | X_L = ${cur.xlOhm.toFixed(1)} Ω | X_C = ${cur.xcOhm.toFixed(1)} Ω | Z = ${cur.impedanceZ.toFixed(1)} Ω`,
            W / 2,
            24,
          );
          ctx.fillStyle = cur.character === "resonant" ? "#6ee7b7" : cur.character === "inductive" ? "#fcd34d" : "#5eead4";
          const charHe =
            cur.character === "resonant"
              ? "תהודה! (אופי אוהמי טהור, cos φ = 1)"
              : cur.character === "inductive"
                ? "אופי השראתי (X_L > X_C, זרם מפגר)"
                : "אופי קיבולי (X_C > X_L, זרם מקדים)";
          ctx.fillText(charHe, W / 2, H - 16);
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div>
      <section className={styles.simCard}>
        <div className={styles.simHeader}>
          <h3 className={styles.simTitle}>🌊 מעבדת AC ו-RLC אינטראקטיבית: אוסצילוסקופ, פאזור ומשולש עכבות</h3>
          <p className={styles.simSub}>
            שנה את התדר f ואת ערכי R, L, C כדי לצפות בהזזת הפאזה, במשולש העכבות ובנקודת התהודה (f₀ = {rlc.resonanceHz.toFixed(1)} Hz):
          </p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.sliderRow}>
              <label><span>מתח <MathInline>V_rms</MathInline>:</span><MathLtr>{vRms} V</MathLtr></label>
              <input type="range" min={24} max={240} step={2} value={vRms} onChange={(e) => setVRms(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>תדר <MathInline>f</MathInline>:</span><MathLtr>{freqHz} Hz</MathLtr></label>
              <input type="range" min={10} max={150} step={1} value={freqHz} onChange={(e) => setFreqHz(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>נגד <MathInline>R</MathInline>:</span><MathLtr>{rOhm} Ω</MathLtr></label>
              <input type="range" min={5} max={100} step={5} value={rOhm} onChange={(e) => setROhm(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>סליל <MathInline>L</MathInline>:</span><MathLtr>{lMh} mH</MathLtr></label>
              <input type="range" min={10} max={300} step={5} value={lMh} onChange={(e) => setLMh(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>קבל <MathInline>C</MathInline>:</span><MathLtr>{cUf} μF</MathLtr></label>
              <input type="range" min={10} max={300} step={5} value={cUf} onChange={(e) => setCUf(Number(e.target.value))} />
            </div>
            <div className={styles.btnRow}>
              <button
                type="button"
                className={`${styles.actionBtn} ${styles.actionBtnTeal}`}
                onClick={() => setFreqHz(Math.max(10, Math.min(150, Math.round(rlc.resonanceHz))))}
              >
                🎯 קפוץ לתדר התהודה ({rlc.resonanceHz.toFixed(1)} Hz)
              </button>
              <button
                type="button"
                className={`${styles.actionBtn} ${styles.actionBtnSecondary}`}
                onClick={() => { setVRms(230); setFreqHz(50); setROhm(30); setLMh(127); setCUf(100); }}
              >
                איפוס 50 Hz
              </button>
            </div>
            <div className={styles.readoutBox}>
              <div>
                <MathLtr>Z = {rlc.impedanceZ.toFixed(1)} Ω | I = {rlc.currentRms.toFixed(2)} A | cos φ = {rlc.cosPhi.toFixed(2)}</MathLtr>
              </div>
              <div style={{ fontSize: "0.86rem", color: "#0369a1", marginTop: 4 }}>
                <MathLtr>P = {rlc.activePowerW.toFixed(0)} W | Q = {rlc.reactivePowerVar.toFixed(0)} VAr | S = {rlc.apparentPowerVa.toFixed(0)} VA</MathLtr>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className={styles.canvasStage}>
              <div className={styles.canvasCaptionBar}>
                <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />אוסצילוסקופ חי ופאזור מסתובב</span>
              </div>
              <canvas ref={scopeCanvasRef} className={styles.animCanvas} width={440} height={220} aria-label="אוסצילוסקופ זרם חילופין" />
            </div>
            <div className={styles.canvasStage}>
              <div className={styles.canvasCaptionBar}>
                <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />משולש העכבות R, (X_L - X_C), Z</span>
              </div>
              <canvas ref={triCanvasRef} className={styles.animCanvas} width={440} height={200} aria-label="משולש עכבות RLC" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* =========================================================================
   CHAPTER 5 FULL DEFINITION
   ========================================================================= */
export const CHAPTER_5_AC_CIRCUITS: ChapterDefinition = {
  chapterId: "ac-circuits",
  chapterNumber: 5,
  shortTitle: "זרם חילופין (AC), RLC ועכבה",
  fullTitle: "פרק 5: זרם חילופין (AC), היגבים, עכבה RLC ומשולש הספקים",
  badgeText: "תרגילים 5-1 עד 5-9",
  notebookTabLabel: "מחברת פתרונות (5-1 עד 5-9)",
  quizBannerTitle: "מבחן תרגול מסכם (תרגילים 5-1 עד 5-8)",
  decisionCards: [
    {
      color: "#0284c7",
      question: "1. נתון תדר f, זמן מחזור T או מתח שיא/RMS של גל סינוס?",
      equation: <MathLtr>T = <Frac num="1" den="f" /> | V<sub>rms</sub> = <Frac num={<>V<sub>max</sub></>} den="√2" /></MathLtr>,
      exercisesHint: "מתאים לשאלות: 5-1, 5-2",
    },
    {
      color: "#d97706",
      question: "2. נתון סליל (L בהנרי) או קבל (C בפאראד) במעגל AC?",
      equation: <MathLtr>X<sub>L</sub> = 2πfL | X<sub>C</sub> = <Frac num="1" den="2πfC" /></MathLtr>,
      exercisesHint: "מתאים לשאלות: 5-3, 5-4",
    },
    {
      color: "#e11d48",
      question: "3. מעגל טורי של נגד + סליל/קבל, או שואלים על תהודה?",
      equation: <MathLtr>Z = <Sqrt>R<sup>2</sup> + (X<sub>L</sub> - X<sub>C</sub>)<sup>2</sup></Sqrt></MathLtr>,
      exercisesHint: "מתאים לשאלות: 5-5, 5-6, 5-7",
    },
    {
      color: "#0d9488",
      question: "4. שואלים על הספק פעיל P, עיוור Q, מדומה S וגורם הספק cos φ?",
      equation: <MathLtr>P = S · cos φ | S = <Sqrt>P<sup>2</sup> + Q<sup>2</sup></Sqrt></MathLtr>,
      exercisesHint: "מתאים לשאלה: 5-8",
    },
  ],
  constantsRows: [
    {
      name: "תדר הרשת בישראל",
      symbol: <MathLtr>f</MathLtr>,
      value: <MathLtr>50 Hz (ω = 2πf ≈ 314.16 rad/s)</MathLtr>,
      note: "זמן מחזור מלא של רשת החשמל בישראל הוא 20 מילישניות (0.02 s).",
    },
    {
      name: "מתח אפקטיבי מול שיא (חד-פאזי)",
      symbol: <MathLtr>V<sub>rms</sub> / V<sub>max</sub></MathLtr>,
      value: <MathLtr>230 V / 325.3 V</MathLtr>,
      note: "מכשירי מדידה (מולטימטר) מראים תמיד ערך RMS, שהוא V_max / √2.",
    },
    {
      name: "המרת מילי-הנרי ומיקרו-פאראד",
      symbol: <MathLtr>mH, μF</MathLtr>,
      value: <MathLtr>1 mH = 10<sup>-3</sup> H | 1 μF = 10<sup>-6</sup> F</MathLtr>,
      note: "חובה להמיר להנרי (H) ולפאראד (F) לפני חישוב X_L ו-X_C!",
    },
  ],
  formulas: [
    {
      id: "f5-sine",
      badge: "נוסחה 1",
      color: "#0284c7",
      animKey: "sine",
      title: "תדר, זמן מחזור וערך אפקטיבי (RMS)",
      eq: <MathLtr>T = <Frac num="1" den="f" /> &nbsp;|&nbsp; V<sub>rms</sub> = <Frac num={<>V<sub>max</sub></>} den="√2" /></MathLtr>,
      unit: <>הרץ (<MathInline>Hz</MathInline>), שנייה (<MathInline>s</MathInline>), וולט (<MathInline>V</MathInline>)</>,
      isolated: <><MathLtr>f = <Frac num="1" den="T" /></MathLtr>{" | "}<MathLtr>V<sub>max</sub> = √2 · V<sub>rms</sub></MathLtr></>,
      meaning: "הערך האפקטיבי (RMS) של מתח חילופין שווה למתח DC שהיה מפיק את אותו חום בנגד.",
      symbols: [
        <span key="1"><MathLtr>f</MathLtr> — מספר המחזורים בשנייה (<MathInline>Hz</MathInline>).</span>,
        <span key="2"><MathLtr>T</MathLtr> — זמן מחזור אחד בשניות (<MathInline>s</MathInline>).</span>,
      ],
      when: <>כשמדברים על תדר רשת, זמן מחזור, ערך שיא/אמפליטודה או ערך אפקטיבי RMS.</>,
      exercises: ["5-1", "5-2"],
      pitfall: <><strong>230 V זה ה-RMS!</strong> השיא מגיע ל-<MathInline>325.3 V</MathInline>, לכן בידוד כבלים מתוכנן לעמוד במתח השיא ומעבר לו.</>,
    },
    {
      id: "f5-reactance",
      badge: "נוסחה 2",
      color: "#d97706",
      animKey: "reactance",
      title: "היגב השראתי (סליל) והיגב קיבולי (קבל)",
      eq: <MathLtr>X<sub>L</sub> = 2πfL &nbsp;|&nbsp; X<sub>C</sub> = <Frac num="1" den="2πfC" /></MathLtr>,
      unit: <>אוהם (<MathInline>Ω</MathInline>)</>,
      isolated: <MathLtr>f<sub>0</sub> = <Frac num="1" den={<>2π<Sqrt>L·C</Sqrt></>} /></MathLtr>,
      meaning: "הסליל מתנגד יותר לתדרים גבוהים (X_L גדל עם f), ואילו הקבל מעביר בקלות תדרים גבוהים וחוסם DC (X_C קטן עם f).",
      symbols: [
        <span key="1"><MathLtr>L</MathLtr> — השראות בהנרי (<MathInline>H</MathInline>).</span>,
        <span key="2"><MathLtr>C</MathLtr> — קיבול בפאראד (<MathInline>F</MathInline>).</span>,
      ],
      when: <>כאשר יש סליל או קבל במעגל זרם חילופין ונתון תדר f.</>,
      exercises: ["5-3", "5-4", "5-7"],
      pitfall: <><strong>בזרם ישר (f = 0):</strong> סליל אידיאלי הוא קצר (<MathInline>X_L = 0</MathInline>) וקבל הוא נתק (<MathInline>X_C = ∞</MathInline>).</>,
    },
    {
      id: "f5-impedance",
      badge: "נוסחה 3",
      color: "#e11d48",
      animKey: "impedance",
      title: "עכבה כוללת (Z) וזווית מופע במעגל RLC טורי",
      eq: <MathLtr>Z = <Sqrt>R<sup>2</sup> + (X<sub>L</sub> - X<sub>C</sub>)<sup>2</sup></Sqrt></MathLtr>,
      unit: <>אוהם (<MathInline>Ω</MathInline>)</>,
      isolated: <><MathLtr>I = <Frac num="V" den="Z" /></MathLtr>{" | "}<MathLtr>cos φ = <Frac num="R" den="Z" /></MathLtr></>,
      meaning: "ב-AC לא מחברים R ו-X בחיבור רגיל אלא בפיתגורס (חיבור וקטורי) כי קיים ביניהם הפרש פאזה של 90°.",
      symbols: [
        <span key="1"><MathLtr>Z</MathLtr> — עכבה כוללת באוהם (<MathInline>Ω</MathInline>).</span>,
        <span key="2"><MathLtr>cos φ</MathLtr> — גורם ההספק (יחס בין ההתנגדות האוהמית לעכבה).</span>,
      ],
      when: <>מעגלי RL, RC או RLC טוריים.</>,
      exercises: ["5-5", "5-6", "5-7"],
      pitfall: <><strong>לעולם אל תחברו <MathInline>R + X_L</MathInline> ישירות!</strong> תמיד לפי פיתגורס: <MathInline>30 Ω</MathInline> ו-<MathInline>40 Ω</MathInline> נותנים <MathInline>50 Ω</MathInline>, לא <MathInline>70 Ω</MathInline>.</>,
    },
    {
      id: "f5-power-tri",
      badge: "נוסחה 4",
      color: "#0d9488",
      animKey: "power-tri",
      title: "משולש ההספקים ב-AC (פעיל P, עיוור Q, מדומה S)",
      eq: <MathLtr>S = V · I &nbsp;|&nbsp; P = S · cos φ &nbsp;|&nbsp; Q = S · sin φ</MathLtr>,
      unit: <>VA (מדומה), W (פעיל), VAr (עיוור)</>,
      isolated: <><MathLtr>S = <Sqrt>P<sup>2</sup> + Q<sup>2</sup></Sqrt></MathLtr>{" | "}<MathLtr>cos φ = <Frac num="P" den="S" /></MathLtr></>,
      meaning: "P הוא ההספק המבצע עבודה אמיתית; Q הוא ההספק הבונה שדות מגנטיים/חשמליים (מתנדנד הלוך ושוב); S הוא העומס הכולל על השנאי והכבלים.",
      symbols: [
        <span key="1"><MathLtr>P</MathLtr> — הספק פעיל/אקטיבי בוואט (<MathInline>W</MathInline>).</span>,
        <span key="2"><MathLtr>Q</MathLtr> — הספק עיוור/ריאקטיבי ב-<MathInline>VAr</MathInline>.</span>,
        <span key="3"><MathLtr>S</MathLtr> — הספק מדומה ב-<MathInline>VA</MathInline>.</span>,
      ],
      when: <>חישובי מנועים, שנאים ושיפור גורם הספק (cos φ) בקבלים.</>,
      exercises: ["5-8"],
      pitfall: <><strong>קבלים משפרים cos φ:</strong> הוספת קבלים במקביל לעומס השראתי מקטינה את Q, מעלה את cos φ ומקטינה את הזרם בקו!</>,
    },
  ],
  exercises: [
    {
      id: "5-1",
      topic: "תדר וזמן מחזור",
      title: "זמן המחזור של רשת החשמל בישראל (50 Hz)",
      statement: "תדר רשת החשמל בישראל הוא 50 Hz. מהו זמן המחזור T בשניות ובמילישניות?",
      approach: "מציבים T = 1/f וממירים למילישניות (×1,000).",
      animCaption: "רשת 50 Hz: 50 מחזורים בשנייה ← 20 ms למחזור",
      given: [<MathLtr key="1">f = 50 Hz</MathLtr>],
      steps: [
        { label: "חישוב זמן המחזור:", content: <MathLtr>T = <Frac num="1" den="50" /> = 0.02 s = 20 ms</MathLtr> },
      ],
      finalAnswer: <MathLtr>T = 0.02 s = 20 ms</MathLtr>,
    },
    {
      id: "5-2",
      topic: "מתח RMS ושיא",
      title: "חישוב מתח השיא משקע ביתי של 230 V",
      statement: "מתח אפקטיבי (RMS) בשקע ביתי הוא 230 V. מהו מתח השיא V_max?",
      approach: "כופלים את ערך ה-RMS בשורש 2 (≈ 1.414).",
      animCaption: "V_rms = 230 V ← מתח השיא מגיע ל-325.3 V",
      given: [<MathLtr key="1">V<sub>rms</sub> = 230 V</MathLtr>],
      steps: [
        { label: "הצבה בנוסחת השיא:", content: <MathLtr>V<sub>max</sub> = √2 · 230 ≈ 1.4142 · 230 ≈ 325.3 V</MathLtr> },
      ],
      finalAnswer: <MathLtr>V<sub>max</sub> ≈ 325.3 V</MathLtr>,
    },
    {
      id: "5-3",
      topic: "היגב השראתי",
      title: "חישוב היגב השראתי של סליל ב-50 Hz",
      statement: "סליל בעל השראות L = 100 mH מחובר לרשת 50 Hz. מהו ההיגב ההשראתי X_L שלו?",
      approach: "ממירים 100 mH ל-0.1 H ומציבים ב-X_L = 2πfL.",
      animCaption: "סליל 100 mH ב-50 Hz: הזרם מפגר ב-90° ו-X_L = 31.4 Ω",
      given: [<MathLtr key="1">L = 100 mH = 0.1 H</MathLtr>, <MathLtr key="2">f = 50 Hz</MathLtr>],
      steps: [
        { label: "הצבה וחישוב:", content: <MathLtr>X<sub>L</sub> = 2π · 50 · 0.1 ≈ 31.42 Ω</MathLtr> },
      ],
      finalAnswer: <MathLtr>X<sub>L</sub> ≈ 31.42 Ω</MathLtr>,
    },
    {
      id: "5-4",
      topic: "היגב קיבולי",
      title: "חישוב היגב קיבולי של קבל 100 μF ב-50 Hz",
      statement: "קבל בעל קיבול C = 100 μF מחובר לרשת 50 Hz. מהו ההיגב הקיבולי X_C שלו?",
      approach: "ממירים 100 μF ל-100 × 10⁻⁶ F ומציבים ב-X_C = 1 / (2πfC).",
      animCaption: "קבל 100 μF ב-50 Hz: הזרם מקדים ב-90° ו-X_C ≈ 31.83 Ω",
      given: [<MathLtr key="1">C = 100 μF = 100 × 10<sup>-6</sup> F</MathLtr>, <MathLtr key="2">f = 50 Hz</MathLtr>],
      steps: [
        { label: "הצבה וחישוב:", content: <MathLtr>X<sub>C</sub> = <Frac num="1" den={<>2π · 50 · 100 × 10<sup>-6</sup></>} /> = <Frac num="1" den="0.031416" /> ≈ 31.83 Ω</MathLtr> },
      ],
      finalAnswer: <MathLtr>X<sub>C</sub> ≈ 31.83 Ω</MathLtr>,
    },
    {
      id: "5-5",
      topic: "מעגל RL טורי",
      title: "חישוב עכבה, זרם וגורם הספק במעגל RL",
      statement: "במעגל טורי מחוברים נגד R = 30 Ω וסליל בעל X_L = 40 Ω למקור AC של 200 V. חשבו Z, I ו-cos φ.",
      approach: "משתמשים בפיתגורס למציאת Z (משולש 3-4-5!), מחלקים V/Z לזרם, ו-R/Z לגורם ההספק.",
      animCaption: "משולש עכבות 30-40-50 Ω ← I = 4 A, cos φ = 0.6",
      given: [<MathLtr key="1">R = 30 Ω, X<sub>L</sub> = 40 Ω</MathLtr>, <MathLtr key="2">V = 200 V</MathLtr>],
      steps: [
        { label: "שלב 1 — עכבה כוללת:", content: <MathLtr>Z = <Sqrt>30<sup>2</sup> + 40<sup>2</sup></Sqrt> = <Sqrt>2,500</Sqrt> = 50 Ω</MathLtr> },
        { label: "שלב 2 — זרם וגורם הספק:", content: <MathLtr>I = <Frac num="200" den="50" /> = 4 A &nbsp;|&nbsp; cos φ = <Frac num="30" den="50" /> = 0.6</MathLtr> },
      ],
      finalAnswer: <><MathLtr>Z = 50 Ω</MathLtr> | <MathLtr>I = 4 A</MathLtr> | <MathLtr>cos φ = 0.6</MathLtr></>,
    },
    {
      id: "5-6",
      topic: "מעגל RC טורי",
      title: "עכבה וזרם במעגל RC טורי",
      statement: "נגד R = 60 Ω וקבל בעל X_C = 80 Ω מחוברים בטור למקור 230 V. חשבו את העכבה Z ואת הזרם I.",
      approach: "מחשבים Z = √(R² + X_C²) ואז I = V / Z.",
      animCaption: "מעגל RC: R = 60 Ω, X_C = 80 Ω ← Z = 100 Ω, I = 2.3 A",
      given: [<MathLtr key="1">R = 60 Ω, X<sub>C</sub> = 80 Ω</MathLtr>, <MathLtr key="2">V = 230 V</MathLtr>],
      steps: [
        { label: "שלב 1 — עכבה כוללת:", content: <MathLtr>Z = <Sqrt>60<sup>2</sup> + 80<sup>2</sup></Sqrt> = <Sqrt>10,000</Sqrt> = 100 Ω</MathLtr> },
        { label: "שלב 2 — זרם במעגל:", content: <MathLtr>I = <Frac num="230" den="100" /> = 2.3 A</MathLtr> },
      ],
      finalAnswer: <><MathLtr>Z = 100 Ω</MathLtr> | <MathLtr>I = 2.3 A</MathLtr></>,
    },
    {
      id: "5-7",
      topic: "תהודה במעגל RLC",
      title: "תנאי תהודה טורית ומקסימום זרם",
      statement: "במעגל RLC טורי נתונים R = 20 Ω, X_L = 50 Ω ו-X_C = 50 Ω במתח 200 V. מהי העכבה Z, מה הזרם I ומהו גורם ההספק?",
      approach: "כאשר X_L = X_C הם מבטלים זה את זה! העכבה יורדת למינימום (Z = R), הזרם בשיא ו-cos φ = 1.",
      animCaption: "תהודה: X_L ו-X_C מתבטלים ← Z = R = 20 Ω, I = 10 A",
      given: [<MathLtr key="1">R = 20 Ω, X<sub>L</sub> = X<sub>C</sub> = 50 Ω</MathLtr>, <MathLtr key="2">V = 200 V</MathLtr>],
      steps: [
        { label: "שלב 1 — עכבה בתהודה:", content: <MathLtr>Z = <Sqrt>20<sup>2</sup> + (50 - 50)<sup>2</sup></Sqrt> = 20 Ω</MathLtr> },
        { label: "שלב 2 — זרם וגורם הספק:", content: <MathLtr>I = <Frac num="200" den="20" /> = 10 A &nbsp;|&nbsp; cos φ = <Frac num="20" den="20" /> = 1</MathLtr> },
      ],
      finalAnswer: <><MathLtr>Z = 20 Ω</MathLtr> | <MathLtr>I = 10 A</MathLtr> | <MathLtr>cos φ = 1</MathLtr></>,
    },
    {
      id: "5-8",
      topic: "משולש הספקים ב-AC",
      title: "חישוב הספק מדומה, פעיל ועיוור של מנוע חד-פאזי",
      statement: "מנוע חד-פאזי מחובר ל-230 V, צורך זרם של 10 A וגורם ההספק שלו cos φ = 0.8 (sin φ = 0.6). חשבו את S, P ו-Q.",
      approach: "קודם מוצאים S = V·I, ואז P = S·cos φ ו-Q = S·sin φ.",
      animCaption: "משולש הספקים: S = 2,300 VA, P = 1,840 W, Q = 1,380 VAr",
      given: [<MathLtr key="1">V = 230 V, I = 10 A</MathLtr>, <MathLtr key="2">cos φ = 0.8, sin φ = 0.6</MathLtr>],
      steps: [
        { label: "שלב 1 — הספק מדומה S:", content: <MathLtr>S = V · I = 230 · 10 = 2,300 VA</MathLtr> },
        { label: "שלב 2 — הספק פעיל P והספק עיוור Q:", content: <MathLtr>P = 2,300 · 0.8 = 1,840 W &nbsp;|&nbsp; Q = 2,300 · 0.6 = 1,380 VAr</MathLtr> },
      ],
      finalAnswer: <><MathLtr>S = 2,300 VA</MathLtr> | <MathLtr>P = 1,840 W</MathLtr> | <MathLtr>Q = 1,380 VAr</MathLtr></>,
    },
    {
      id: "5-9",
      topic: "תדר תהודה (RLC)",
      title: "חישוב תדר התהודה f₀ של מעגל RLC טורי",
      statement: "מעגל RLC טורי מכיל סליל L = 100 mH וקבל C = 100 μF. חשבו את תדר התהודה f₀ של המעגל.",
      approach: "ממירים L ל-0.1 H ו-C ל-100×10⁻⁶ F ומציבים בנוסחת תומסון f₀ = 1 / (2π√(L·C)).",
      animCaption: "L = 100 mH, C = 100 μF ← תדר תהודה f₀ ≈ 50.33 Hz",
      given: [<MathLtr key="1">L = 0.1 H</MathLtr>, <MathLtr key="2">C = 100 × 10<sup>-6</sup> F</MathLtr>],
      steps: [
        { label: "שלב 1 — חישוב מכפלת L·C ושורשה:", content: <MathLtr><Sqrt>L · C</Sqrt> = <Sqrt>0.1 · 10<sup>-4</sup></Sqrt> = <Sqrt>10<sup>-5</sup></Sqrt> ≈ 0.003162 s</MathLtr> },
        { label: "שלב 2 — הצבה בנוסחת תדר התהודה:", content: <MathLtr>f<sub>0</sub> = <Frac num="1" den="2π · 0.003162" /> ≈ 50.33 Hz</MathLtr> },
      ],
      finalAnswer: <MathLtr>f<sub>0</sub> ≈ 50.33 Hz</MathLtr>,
    },
  ],
  quiz: [
    {
      id: "q5-1",
      tag: "שאלה 5-1",
      question: "מהו זמן המחזור של רשת חשמל בתדר 50 Hz?",
      options: [<MathLtr key="1">20 ms (0.02 s)</MathLtr>, <MathLtr key="2">50 ms</MathLtr>, <MathLtr key="3">0.2 s</MathLtr>, <MathLtr key="4">2 ms</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">T = <Frac num="1" den="50" /> = 0.02 s = 20 ms</MathLtr>],
    },
    {
      id: "q5-2",
      tag: "שאלה 5-2",
      question: "כאשר מתח RMS הוא 230 V, מהו בקירוב מתח השיא V_max?",
      options: [<MathLtr key="1">325.3 V</MathLtr>, <MathLtr key="2">162.6 V</MathLtr>, <MathLtr key="3">460 V</MathLtr>, <MathLtr key="4">230 V</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">V<sub>max</sub> = √2 · 230 ≈ 325.3 V</MathLtr>],
    },
    {
      id: "q5-3",
      tag: "שאלה 5-3",
      question: "כאשר התדר f עולה, מה קורה להיגב ההשראתי X_L ולהיגב הקיבולי X_C?",
      options: [
        "X_L עולה ו-X_C יורד",
        "שניהם עולים",
        "X_L יורד ו-X_C עולה",
        "שניהם נשארים קבועים",
      ],
      correct: 0,
      explanation: [<MathLtr key="e">X<sub>L</sub> = 2πfL (עולה עם f) | X<sub>C</sub> = <Frac num="1" den="2πfC" /> (יורד עם f)</MathLtr>],
    },
    {
      id: "q5-4",
      tag: "שאלה 5-4",
      question: "במעגל RL טורי נתונים R = 30 Ω ו-X_L = 40 Ω. מהי העכבה Z?",
      options: [<MathLtr key="1">50 Ω</MathLtr>, <MathLtr key="2">70 Ω</MathLtr>, <MathLtr key="3">10 Ω</MathLtr>, <MathLtr key="4">35 Ω</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">Z = <Sqrt>30<sup>2</sup> + 40<sup>2</sup></Sqrt> = 50 Ω</MathLtr>],
    },
    {
      id: "q5-5",
      tag: "שאלה 5-5",
      question: "במעגל מהשאלה הקודמת (R = 30 Ω, Z = 50 Ω), מהו גורם ההספק cos φ?",
      options: [<MathLtr key="1">0.6</MathLtr>, <MathLtr key="2">0.8</MathLtr>, <MathLtr key="3">1.0</MathLtr>, <MathLtr key="4">0.75</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">cos φ = <Frac num="R" den="Z" /> = <Frac num="30" den="50" /> = 0.6</MathLtr>],
    },
    {
      id: "q5-6",
      tag: "שאלה 5-6",
      question: "מהי העכבה של מעגל RC טורי עם R = 60 Ω ו-X_C = 80 Ω?",
      options: [<MathLtr key="1">100 Ω</MathLtr>, <MathLtr key="2">140 Ω</MathLtr>, <MathLtr key="3">20 Ω</MathLtr>, <MathLtr key="4">70 Ω</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">Z = <Sqrt>60<sup>2</sup> + 80<sup>2</sup></Sqrt> = 100 Ω</MathLtr>],
    },
    {
      id: "q5-7",
      tag: "שאלה 5-7",
      question: "מה מתקיים בתהודה טורית במעגל RLC?",
      options: [
        "X_L = X_C, העכבה Z = R (מינימלית) ו-cos φ = 1",
        "הזרם מתאפס לחלוטין",
        "Z = X_L + X_C",
        "cos φ = 0",
      ],
      correct: 0,
      explanation: [<>בתהודה ההיגבים מתבטלים (<MathLtr>X<sub>L</sub> - X<sub>C</sub> = 0</MathLtr>), ולכן <MathLtr>Z = R</MathLtr> ו-<MathLtr>cos φ = 1</MathLtr>.</>],
    },
    {
      id: "q5-8",
      tag: "שאלה 5-8",
      question: "מנוע ב-230 V צורך 10 A ב-cos φ = 0.8. מהו ההספק הפעיל P שלו?",
      options: [<MathLtr key="1">1,840 W</MathLtr>, <MathLtr key="2">2,300 W</MathLtr>, <MathLtr key="3">1,380 W</MathLtr>, <MathLtr key="4">2,875 W</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">P = V · I · cos φ = 230 · 10 · 0.8 = 1,840 W</MathLtr>],
    },
  ],
  renderFormulaAnim: renderCh5FormulaAnim,
  renderExerciseAnim: renderCh5ExerciseAnim,
  renderLabs: ({ animRunning }) => <Chapter5Labs animRunning={animRunning} />,
};
