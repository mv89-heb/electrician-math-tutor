"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  solveBalancedThreePhase,
  type ThreePhaseConnection,
} from "../../lib/electrical-theory-engine";
import styles from "../ChargesFieldsTutor.module.css";
import {
  drawArrow,
  drawBadgeCircle,
  drawGridBg,
  isCanvasVisible,
} from "./canvasPrimitives";
import { Frac, MathInline, MathLtr } from "./MathMarkup";
import type { ChapterDefinition } from "./types";

const PHASE_COLORS = ["#f43f5e", "#f59e0b", "#38bdf8"] as const;

/* =========================================================================
   CHAPTER 6 CANVAS ANIMATIONS
   ========================================================================= */
function renderCh6FormulaAnim(key: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  if (key === "phases") {
    for (let p = 0; p < 3; p++) {
      ctx.strokeStyle = PHASE_COLORS[p];
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= 140; x += 2) {
        const ph = (x / 140) * Math.PI * 3 - t * 2.5 - (p * 2 * Math.PI) / 3;
        const y = H / 2 - Math.sin(ph) * 22;
        if (x === 0) ctx.moveTo(14 + x, y);
        else ctx.lineTo(14 + x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("L1, L2, L3 בהפרש 120°", W - 10, 32);
    ctx.fillStyle = "#fde047";
    ctx.fillText("סכום מאוזן באפס = 0", W - 10, 54);
  } else if (key === "star") {
    const cx = 68;
    const cy = H / 2 + 4;
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
      drawArrow(ctx, cx, cy, cx + 30 * Math.cos(a), cy + 30 * Math.sin(a), PHASE_COLORS[i], 2.6);
    }
    drawBadgeCircle(ctx, cx, cy, 8, "#64748b", "N", 9);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("כוכב (Y): I_L = I_ph", W - 10, 32);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("U_L = √3 · U_ph", W - 10, 54);
  } else if (key === "delta") {
    const cx = 68;
    const cy = H / 2 + 4;
    const r = 28;
    const pts = [0, 1, 2].map((i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as [number, number];
    });
    for (let i = 0; i < 3; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % 3];
      ctx.strokeStyle = PHASE_COLORS[i];
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("משולש (Δ): U_L = U_ph", W - 10, 32);
    ctx.fillStyle = "#fda4af";
    ctx.fillText("I_L = √3 · I_ph", W - 10, 54);
  } else if (key === "power3") {
    const bar = 24 + Math.sin(t * 2.5) * 6;
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(24, H - 14 - bar, 34, bar);
    ctx.fillStyle = "#10b981";
    ctx.fillRect(72, H - 14 - bar * 2.2, 34, bar * 2.2);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("P = √3 · U_L · I_L · cos φ", W - 10, 32);
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText("במשולש ההספק פי 3 מכוכב!", W - 10, 54);
  }
}

function renderCh6ExerciseAnim(id: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  drawGridBg(ctx, W, H);

  if (id === "6-1" || id === "6-6") {
    const cx = 100;
    const cy = H / 2 + 6;
    const rad = 46;
    for (let p = 0; p < 3; p++) {
      const a = t * 1.4 - (p * 2 * Math.PI) / 3;
      drawArrow(ctx, cx, cy, cx + rad * Math.cos(a), cy - rad * Math.sin(a), PHASE_COLORS[p], 3);
    }
    drawBadgeCircle(ctx, cx, cy, 10, "#475569", "N", 10);

    // 3 waves on right
    for (let p = 0; p < 3; p++) {
      ctx.strokeStyle = PHASE_COLORS[p];
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 0; x <= 185; x += 2) {
        const ph = t * 1.4 - (x / 185) * Math.PI * 3 - (p * 2 * Math.PI) / 3;
        const y = cy - Math.sin(ph) * 34;
        if (x === 0) ctx.moveTo(175 + x, y); else ctx.lineTo(175 + x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      id === "6-1" ? "רשת 230/400 V: U_L = √3 · 230 ≈ 398.4 V (400 V)" : "בעומס מאוזן: I_L1 + I_L2 + I_L3 = 0 ⇒ I_N = 0 A",
      W / 2,
      22,
    );
  } else if (id === "6-2" || id === "6-3" || id === "6-4") {
    const drawY = (cx: number, cy: number, r: number) => {
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
        drawArrow(ctx, cx, cy, cx + r * Math.cos(a), cy + r * Math.sin(a), PHASE_COLORS[i], 3);
      }
      drawBadgeCircle(ctx, cx, cy, 10, "#64748b", "N", 10);
    };
    const drawD = (cx: number, cy: number, r: number) => {
      const pts = [0, 1, 2].map((i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as [number, number];
      });
      for (let i = 0; i < 3; i++) {
        const [x1, y1] = pts[i];
        const [x2, y2] = pts[(i + 1) % 3];
        ctx.strokeStyle = PHASE_COLORS[i];
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
    };

    if (id === "6-2") {
      drawY(W / 2, H / 2 + 8, 48);
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "800 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("כוכב (Y): U_ph = 230.9 V | I_L = I_ph = 11.55 A | P = 6.4 kW", W / 2, 24);
    } else if (id === "6-3") {
      drawD(W / 2, H / 2 + 8, 48);
      ctx.fillStyle = "#fda4af";
      ctx.font = "800 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("משולש (Δ): U_ph = 400 V | I_ph = 20 A | I_L = 34.64 A", W / 2, 24);
    } else {
      drawY(105, H / 2 + 12, 38);
      drawD(275, H / 2 + 12, 38);
      ctx.fillStyle = "#6ee7b7";
      ctx.font = "800 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("השוואת הספקים: P(Δ) = 3 · P(Y)  (התנעת כוכב-משולש!)", W / 2, 24);
      ctx.fillStyle = "#94a3b8";
      ctx.fillText("כוכב: 6.4 kW", 105, H - 10);
      ctx.fillStyle = "#fda4af";
      ctx.fillText("משולש: 19.2 kW (×3)", 275, H - 10);
    }
  } else {
    // 6-5 Three-phase motor line current
    const cx = W / 2;
    const cy = H / 2 + 4;
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 2.5);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.moveTo(0, -26); ctx.lineTo(0, 26); ctx.stroke();
    ctx.restore();
    drawBadgeCircle(ctx, cx, cy, 14, "#0284c7", "3~M", 10);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("מנוע תלת-פאזי 11 kW, 400 V, cos φ = 0.85 ⇒ I_L ≈ 18.7 A", W / 2, 22);
  }
}

/* =========================================================================
   CHAPTER 6 INTERACTIVE LABS (3-Phase 120° Waves + Star vs Delta Compare)
   ========================================================================= */
function Chapter6Labs({ animRunning }: { animRunning: boolean }) {
  const [connection, setConnection] = useState<ThreePhaseConnection>("star");
  const [uLine, setULine] = useState(400);
  const [zPhase, setZPhase] = useState(20);
  const [cosPhi, setCosPhi] = useState(0.8);

  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const connCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const starRes = useMemo(() => solveBalancedThreePhase("star", uLine, zPhase, cosPhi), [uLine, zPhase, cosPhi]);
  const deltaRes = useMemo(() => solveBalancedThreePhase("delta", uLine, zPhase, cosPhi), [uLine, zPhase, cosPhi]);
  const activeRes = connection === "star" ? starRes : deltaRes;

  const liveRef = useRef({ animRunning, connection, uLine, zPhase, starRes, deltaRes });
  useEffect(() => {
    liveRef.current = { animRunning, connection, uLine, zPhase, starRes, deltaRes };
  }, [animRunning, connection, uLine, zPhase, starRes, deltaRes]);

  useEffect(() => {
    let rafId = 0;
    let t = 0;
    let lastTs = 0;
    const draw = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      const cur = liveRef.current;
      if (cur.animRunning) t += Math.min(dt, 0.05);

      // Lab 1: 3-Phase 120 deg waveforms + phasors
      const c1 = waveCanvasRef.current;
      if (c1 && isCanvasVisible(c1)) {
        const ctx = c1.getContext("2d");
        if (ctx) {
          const W = c1.width;
          const H = c1.height;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const cy = H / 2 + 8;
          const cx = 76;
          const amp = 52;
          ctx.strokeStyle = "rgba(148,163,184,0.3)";
          ctx.beginPath(); ctx.arc(cx, cy, amp, 0, Math.PI * 2); ctx.stroke();

          const labels = ["L1", "L2", "L3"];
          for (let p = 0; p < 3; p++) {
            const a = t * 1.8 - (p * 2 * Math.PI) / 3;
            const px = cx + amp * Math.cos(a);
            const py = cy - amp * Math.sin(a);
            drawArrow(ctx, cx, cy, px, py, PHASE_COLORS[p], 3);
            ctx.fillStyle = PHASE_COLORS[p];
            ctx.font = "800 10px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(labels[p], cx + (amp + 13) * Math.cos(a), cy - (amp + 13) * Math.sin(a));
          }
          drawBadgeCircle(ctx, cx, cy, 9, "#475569", "N", 9);

          const wx0 = 154;
          const ww = W - wx0 - 16;
          ctx.strokeStyle = "rgba(148,163,184,0.35)";
          ctx.beginPath(); ctx.moveTo(wx0, cy); ctx.lineTo(wx0 + ww, cy); ctx.stroke();

          for (let p = 0; p < 3; p++) {
            ctx.strokeStyle = PHASE_COLORS[p];
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let x = 0; x <= ww; x += 2) {
              const ph = t * 1.8 - (x / ww) * Math.PI * 4 - (p * 2 * Math.PI) / 3;
              const y = cy - Math.sin(ph) * amp;
              if (x === 0) ctx.moveTo(wx0 + x, y); else ctx.lineTo(wx0 + x, y);
            }
            ctx.stroke();
          }

          ctx.fillStyle = "#f8fafc";
          ctx.font = "800 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("שלוש פאזות L1 (אדום), L2 (כתום), L3 (כחול) בהפרש מופע 120°", W / 2, 22);
        }
      }

      // Lab 2: Star vs Delta visual + x3 power bar comparison
      const c2 = connCanvasRef.current;
      if (c2 && isCanvasVisible(c2)) {
        const ctx = c2.getContext("2d");
        if (ctx) {
          const W = c2.width;
          const H = c2.height;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const cx = 115;
          const cy = H / 2 + 10;
          const r = 56;
          const pulse = 1 + Math.sin(t * 3) * 0.04;

          if (cur.connection === "star") {
            for (let i = 0; i < 3; i++) {
              const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
              drawArrow(ctx, cx, cy, cx + r * pulse * Math.cos(a), cy + r * pulse * Math.sin(a), PHASE_COLORS[i], 4);
            }
            drawBadgeCircle(ctx, cx, cy, 13, "#64748b", "N", 11);
          } else {
            const pts = [0, 1, 2].map((i) => {
              const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
              return [cx + r * pulse * Math.cos(a), cy + r * pulse * Math.sin(a)] as [number, number];
            });
            for (let i = 0; i < 3; i++) {
              const [x1, y1] = pts[i];
              const [x2, y2] = pts[(i + 1) % 3];
              ctx.strokeStyle = PHASE_COLORS[i];
              ctx.lineWidth = 4.5;
              ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
            }
            pts.forEach(([px, py], i) => drawBadgeCircle(ctx, px, py, 11, PHASE_COLORS[i], `L${i + 1}`, 9));
          }

          // Right side: bar comparison of Star vs Delta active power
          const barBaseY = H - 36;
          const maxBarH = 115;
          const starH = maxBarH / 3;
          const deltaH = maxBarH;

          ctx.fillStyle = cur.connection === "star" ? "#38bdf8" : "rgba(56,189,248,0.35)";
          ctx.fillRect(245, barBaseY - starH, 60, starH);
          ctx.fillStyle = cur.connection === "delta" ? "#f43f5e" : "rgba(244,63,94,0.35)";
          ctx.fillRect(335, barBaseY - deltaH, 60, deltaH);

          ctx.fillStyle = "#f8fafc";
          ctx.font = "800 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("כוכב (Y)", 275, barBaseY + 16);
          ctx.fillText(`${(cur.starRes.activePowerW / 1000).toFixed(1)} kW`, 275, barBaseY - starH - 8);
          ctx.fillText("משולש (Δ)", 365, barBaseY + 16);
          ctx.fillText(`${(cur.deltaRes.activePowerW / 1000).toFixed(1)} kW (×3)`, 365, barBaseY - deltaH - 8);

          ctx.fillStyle = "#fbbf24";
          ctx.font = "800 12px system-ui, sans-serif";
          ctx.fillText(
            cur.connection === "star" ? "מצב פעיל: כוכב (Y) — שליש מהספק המשולש" : "מצב פעיל: משולש (Δ) — הספק מלא (פי 3 מכוכב!)",
            W / 2,
            24,
          );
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
          <h3 className={styles.simTitle}>🔄 מעבדה תלת־פאזית: כוכב (Y) מול משולש (Δ) ופאזורים בהפרש 120°</h3>
          <p className={styles.simSub}>
            החלף בין חיבור כוכב למשולש על אותו עומס בדיוק וראה מדוע ההתנעה מתבצעת בכוכב והעבודה במשולש:
          </p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.btnRow}>
              <button
                type="button"
                className={`${styles.actionBtn} ${connection === "star" ? "" : styles.actionBtnSecondary}`}
                onClick={() => setConnection("star")}
              >
                ⭐ חיבור כוכב (Y)
              </button>
              <button
                type="button"
                className={`${styles.actionBtn} ${connection === "delta" ? styles.actionBtnDanger : styles.actionBtnSecondary}`}
                onClick={() => setConnection("delta")}
              >
                🔺 חיבור משולש (Δ)
              </button>
            </div>
            <div className={styles.sliderRow}>
              <label><span>מתח קו <MathInline>U_L</MathInline>:</span><MathLtr>{uLine} V</MathLtr></label>
              <input type="range" min={200} max={690} step={10} value={uLine} onChange={(e) => setULine(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>עכבת כל פאזה <MathInline>Z_ph</MathInline>:</span><MathLtr>{zPhase} Ω</MathLtr></label>
              <input type="range" min={5} max={60} step={1} value={zPhase} onChange={(e) => setZPhase(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>גורם הספק <MathInline>cos φ</MathInline>:</span><MathLtr>{cosPhi.toFixed(2)}</MathLtr></label>
              <input type="range" min={0.5} max={1} step={0.05} value={cosPhi} onChange={(e) => setCosPhi(Number(e.target.value))} />
            </div>
            <div className={styles.readoutBox}>
              <div style={{ marginBottom: 5 }}>
                <MathLtr>
                  U<sub>ph</sub> = {activeRes.uPhaseV.toFixed(1)} V | I<sub>ph</sub> = {activeRes.iPhaseA.toFixed(2)} A | I<sub>L</sub> = {activeRes.iLineA.toFixed(2)} A
                </MathLtr>
              </div>
              <div style={{ color: "#0369a1", fontSize: "0.9rem" }}>
                <MathLtr>
                  P = {(activeRes.activePowerW / 1000).toFixed(2)} kW | S = {(activeRes.apparentPowerVa / 1000).toFixed(2)} kVA | Q = {(activeRes.reactivePowerVar / 1000).toFixed(2)} kVAr
                </MathLtr>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className={styles.canvasStage}>
              <div className={styles.canvasCaptionBar}>
                <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />גלים ופאזורים תלת-פאזיים L1, L2, L3</span>
              </div>
              <canvas ref={waveCanvasRef} className={styles.animCanvas} width={440} height={210} aria-label="גלים תלת פאזיים" />
            </div>
            <div className={styles.canvasStage}>
              <div className={styles.canvasCaptionBar}>
                <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />סכמת החיבור והשוואת ההספק (פי 3 במשולש)</span>
              </div>
              <canvas ref={connCanvasRef} className={styles.animCanvas} width={440} height={210} aria-label="השוואת כוכב מול משולש" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* =========================================================================
   CHAPTER 6 FULL DEFINITION
   ========================================================================= */
export const CHAPTER_6_THREE_PHASE: ChapterDefinition = {
  chapterId: "three-phase",
  chapterNumber: 6,
  shortTitle: "מערכות תלת־פאזיות (כוכב / משולש)",
  fullTitle: "פרק 6: מערכות תלת־פאזיות — חיבור כוכב (Y), משולש (Δ) והספק תלת־פאזי",
  badgeText: "תרגילים 6-1 עד 6-7",
  notebookTabLabel: "מחברת פתרונות (6-1 עד 6-7)",
  quizBannerTitle: "מבחן תרגול מסכם (תרגילים 6-1 עד 6-6)",
  decisionCards: [
    {
      color: "#0284c7",
      question: "1. נתון חיבור כוכב (Y) מאוזן עם נקודת אפס N?",
      equation: <MathLtr>U<sub>L</sub> = √3 · U<sub>ph</sub> | I<sub>L</sub> = I<sub>ph</sub></MathLtr>,
      exercisesHint: "מתאים לשאלות: 6-1, 6-2, 6-6",
    },
    {
      color: "#e11d48",
      question: "2. נתון חיבור משולש (Δ) מאוזן ללא אפס?",
      equation: <MathLtr>U<sub>L</sub> = U<sub>ph</sub> | I<sub>L</sub> = √3 · I<sub>ph</sub></MathLtr>,
      exercisesHint: "מתאים לשאלה: 6-3",
    },
    {
      color: "#d97706",
      question: "3. משווים אותו עומס/מנוע בין כוכב למשולש (התנעת Y/Δ)?",
      equation: <MathLtr>P<sub>Δ</sub> = 3 · P<sub>Y</sub> | I<sub>L,Δ</sub> = 3 · I<sub>L,Y</sub></MathLtr>,
      exercisesHint: "מתאים לשאלה: 6-4",
    },
    {
      color: "#0d9488",
      question: "4. נתון הספק מנוע תלת-פאזי ומתח קו 400 V, וצריך למצוא זרם קו?",
      equation: <MathLtr>I<sub>L</sub> = <Frac num="P" den="√3 · U_L · cos φ" /></MathLtr>,
      exercisesHint: "מתאים לשאלה: 6-5",
    },
  ],
  constantsRows: [
    {
      name: "גורם המעבר התלת-פאזי",
      symbol: <MathLtr>√3</MathLtr>,
      value: <MathLtr>≈ 1.732</MathLtr>,
      note: "נובע מגאומטריית פאזורים בהפרש 120° (2 · cos 30° = √3).",
    },
    {
      name: "רשת החשמל התלת-פאזית בישראל",
      symbol: <MathLtr>U<sub>L</sub> / U<sub>ph</sub></MathLtr>,
      value: <MathLtr>400 V (בין פאזות) / 230 V (פאזה לאפס)</MathLtr>,
      note: "400 / √3 ≈ 230.9 V. תדר הרשת 50 Hz.",
    },
    {
      name: "יחס כוכב-משולש על אותו עומס",
      symbol: <MathLtr>P<sub>Δ</sub> / P<sub>Y</sub></MathLtr>,
      value: <MathLtr>3</MathLtr>,
      note: "בהתנעת כוכב-משולש זרם ההתנעה וההספק קטנים פי 3 לעומת משולש.",
    },
  ],
  formulas: [
    {
      id: "f6-phases",
      badge: "נוסחה 1",
      color: "#0284c7",
      animKey: "phases",
      title: "שלוש פאזות בהפרש מופע 120° וזרם מוליך האפס",
      eq: <MathLtr>Δφ = 120° &nbsp;|&nbsp; I<sub>N</sub> = 0 (בעומס מאוזן)</MathLtr>,
      unit: <>מעלות (<MathInline>°</MathInline>) ואמפר (<MathInline>A</MathInline>)</>,
      isolated: <MathLtr>U<sub>L</sub> = √3 · U<sub>ph</sub> ≈ 1.732 · 230 ≈ 400 V</MathLtr>,
      meaning: "שלושת המתחים זהים בגודלם ומוסטים זה מזה ב-120°. כששלוש הפאזות עמוסות באופן זהה, הסכום הווקטורי של הזרמים במוליך האפס מתאפס.",
      symbols: [
        <span key="1"><MathLtr>U<sub>L</sub></MathLtr> — מתח שלוב/קו (בין שתי פאזות, 400 V).</span>,
        <span key="2"><MathLtr>U<sub>ph</sub></MathLtr> — מתח פאזי/מופע (בין פאזה לאפס, 230 V).</span>,
      ],
      when: <>זיהוי מתחי רשת 230/400 V ובדיקת זרם באפס בעומס מאוזן.</>,
      exercises: ["6-1", "6-6"],
      pitfall: <><strong>רק בעומס מאוזן <MathInline>I_N = 0</MathInline>!</strong> בעומס לא מאוזן (למשל בדירה) זורם זרם באפס, וניתוק אפס עלול לגרום למתח יתר מסוכן.</>,
    },
    {
      id: "f6-star",
      badge: "נוסחה 2",
      color: "#0d9488",
      animKey: "star",
      title: "חיבור כוכב (Y) מאוזן",
      eq: <MathLtr>U<sub>ph</sub> = <Frac num={<>U<sub>L</sub></>} den="√3" /> &nbsp;|&nbsp; I<sub>L</sub> = I<sub>ph</sub></MathLtr>,
      unit: <>וולט (<MathInline>V</MathInline>) ואמפר (<MathInline>A</MathInline>)</>,
      isolated: <MathLtr>I<sub>ph</sub> = <Frac num={<>U<sub>ph</sub></>} den={<>Z<sub>ph</sub></>} /></MathLtr>,
      meaning: "בכוכב כל סליל/עומס מחובר בין פאזה לנקודת הכוכב (האפס), לכן הוא מקבל רק 230 V, וזרם הקו זהה לזרם הפאזה.",
      symbols: [
        <span key="1"><MathLtr>I<sub>L</sub>, I<sub>ph</sub></MathLtr> — זרם הקו וזרם הפאזה (שווים בכוכב).</span>,
      ],
      when: <>כאשר העומס מחובר בכוכב (Y) ונתון מתח קו 400 V.</>,
      exercises: ["6-2", "6-4"],
      pitfall: <><strong>אל תציבו 400 V על פאזה בכוכב!</strong> תמיד מחלקים קודם ב-<MathInline>√3</MathInline> לקבלת <MathInline>230.9 V</MathInline>.</>,
    },
    {
      id: "f6-delta",
      badge: "נוסחה 3",
      color: "#e11d48",
      animKey: "delta",
      title: "חיבור משולש (Δ) מאוזן",
      eq: <MathLtr>U<sub>ph</sub> = U<sub>L</sub> &nbsp;|&nbsp; I<sub>L</sub> = √3 · I<sub>ph</sub></MathLtr>,
      unit: <>וולט (<MathInline>V</MathInline>) ואמפר (<MathInline>A</MathInline>)</>,
      isolated: <MathLtr>I<sub>ph</sub> = <Frac num={<>U<sub>L</sub></>} den={<>Z<sub>ph</sub></>} /></MathLtr>,
      meaning: "במשולש כל ענף מחובר ישירות בין שתי פאזות (400 V מלאים!), וזרם הקו גדול פי √3 מזרם הפאזה.",
      symbols: [
        <span key="1"><MathLtr>I<sub>L</sub></MathLtr> — זרם הקו (גדול פי √3 מזרם הפאזה).</span>,
      ],
      when: <>כאשר העומס או סלילי המנוע מחוברים במשולש (Δ).</>,
      exercises: ["6-3", "6-4"],
      pitfall: <><strong>במשולש זרם הקו גדול פי 3 מאשר בכוכב</strong> עבור אותו נגד פאזה בדיוק!</>,
    },
    {
      id: "f6-power",
      badge: "נוסחה 4",
      color: "#d97706",
      animKey: "power3",
      title: "הספק במערכת תלת-פאזית מאוזנת (תקף לכוכב ולמשולש!)",
      eq: <MathLtr>P = √3 · U<sub>L</sub> · I<sub>L</sub> · cos φ</MathLtr>,
      unit: <>וואט (<MathInline>W</MathInline>), VA, VAr</>,
      isolated: <><MathLtr>S = √3 · U<sub>L</sub> · I<sub>L</sub></MathLtr>{" | "}<MathLtr>I<sub>L</sub> = <Frac num="P" den={<>√3 · U<sub>L</sub> · cos φ</>} /></MathLtr></>,
      meaning: "הנוסחה הזהה עובדת גם לכוכב וגם למשולש כל עוד מציבים בה את ערכי הקו (U_L ו-I_L).",
      symbols: [
        <span key="1"><MathLtr>U<sub>L</sub>, I<sub>L</sub></MathLtr> — מתח קו (400 V) וזרם קו (A).</span>,
        <span key="2"><MathLtr>cos φ</MathLtr> — גורם ההספק של העומס.</span>,
      ],
      when: <>חישובי הספק או זרם של מנועים, תנורים ולוחות תלת-פאזיים.</>,
      exercises: ["6-2", "6-4", "6-5"],
      pitfall: <><strong>או <MathInline>√3·U_L·I_L·cos φ</MathInline> או <MathInline>3·U_ph·I_ph·cos φ</MathInline></strong> — לעולם לא לשלב <MathInline>3</MathInline> עם ערכי קו!</>,
    },
  ],
  exercises: [
    {
      id: "6-1",
      topic: "מתחי רשת",
      title: "קשר בין מתח מופע למתח קו ברשת הישראלית",
      statement: "במערכת תלת-פאזית מאוזנת מתח המופע (פאזה לאפס) הוא 230 V. מהו מתח הקו (בין שתי פאזות)?",
      approach: "במערכת תלת-פאזית מאוזנת כופלים את מתח המופע ב-√3 (≈ 1.732).",
      animCaption: "רשת 230/400 V: מתח הקו גדול פי √3 ממתח הפאזה",
      given: [<MathLtr key="1">U<sub>ph</sub> = 230 V</MathLtr>],
      steps: [
        { label: "הצבה בנוסחה:", content: <MathLtr>U<sub>L</sub> = √3 · 230 ≈ 1.732 · 230 ≈ 398.4 V (נומינלית 400 V)</MathLtr> },
      ],
      finalAnswer: <MathLtr>U<sub>L</sub> ≈ 398.4 V (רשת 400 V)</MathLtr>,
    },
    {
      id: "6-2",
      topic: "חיבור כוכב (Y)",
      title: "חישוב זרם והספק בעומס מאוזן בחיבור כוכב",
      statement: "עומס תלת-פאזי מאוזן בעל Z_ph = 20 Ω ו-cos φ = 0.8 מחובר בכוכב (Y) לרשת 400 V. חשבו U_ph, I_L והספק פעיל P.",
      approach: "בכוכב מחלקים 400 ב-√3 לקבלת U_ph, מחלקים ב-20 Ω לקבלת I_ph = I_L, ומציבים בנוסחת ההספק.",
      animCaption: "כוכב (Y): U_ph ≈ 230.9 V, I_L ≈ 11.55 A, P = 6,400 W",
      given: [<MathLtr key="1">U<sub>L</sub> = 400 V</MathLtr>, <MathLtr key="2">Z<sub>ph</sub> = 20 Ω, cos φ = 0.8</MathLtr>],
      steps: [
        { label: "שלב 1 — מתח פאזה וזרם קו:", content: <MathLtr>U<sub>ph</sub> = <Frac num="400" den="√3" /> ≈ 230.94 V ⇒ I<sub>L</sub> = I<sub>ph</sub> = <Frac num="230.94" den="20" /> ≈ 11.55 A</MathLtr> },
        { label: "שלב 2 — הספק פעיל תלת-פאזי:", content: <MathLtr>P<sub>Y</sub> = √3 · 400 · 11.55 · 0.8 = 6,400 W = 6.4 kW</MathLtr> },
      ],
      finalAnswer: <><MathLtr>I<sub>L</sub> ≈ 11.55 A</MathLtr> | <MathLtr>P<sub>Y</sub> = 6.4 kW</MathLtr></>,
    },
    {
      id: "6-3",
      topic: "חיבור משולש (Δ)",
      title: "חישוב זרם פאזה, זרם קו והספק במשולש",
      statement: "מחברים את אותו עומס בדיוק (Z_ph = 20 Ω, cos φ = 0.8) בחיבור משולש (Δ) לרשת 400 V. חשבו I_ph, I_L ו-P.",
      approach: "במשולש המתח על כל ענף הוא 400 V מלאים, וזרם הקו גדול פי √3 מזרם הפאזה.",
      animCaption: "משולש (Δ): U_ph = 400 V, I_ph = 20 A, I_L ≈ 34.64 A",
      given: [<MathLtr key="1">U<sub>L</sub> = U<sub>ph</sub> = 400 V</MathLtr>, <MathLtr key="2">Z<sub>ph</sub> = 20 Ω, cos φ = 0.8</MathLtr>],
      steps: [
        { label: "שלב 1 — זרם פאזה וזרם קו:", content: <MathLtr>I<sub>ph</sub> = <Frac num="400" den="20" /> = 20 A ⇒ I<sub>L</sub> = √3 · 20 ≈ 34.64 A</MathLtr> },
        { label: "שלב 2 — הספק פעיל במשולש:", content: <MathLtr>P<sub>Δ</sub> = √3 · 400 · 34.64 · 0.8 = 19,200 W = 19.2 kW</MathLtr> },
      ],
      finalAnswer: <><MathLtr>I<sub>ph</sub> = 20 A</MathLtr> | <MathLtr>I<sub>L</sub> ≈ 34.64 A</MathLtr> | <MathLtr>P<sub>Δ</sub> = 19.2 kW</MathLtr></>,
    },
    {
      id: "6-4",
      topic: "התנעת כוכב-משולש",
      title: "השוואת זרם והספק בין כוכב למשולש",
      statement: "מהו היחס בין זרם הקו וההספק של העומס במשולש (תרגיל 6-3) לבין חיבורו בכוכב (תרגיל 6-2)?",
      approach: "מחלקים את ערכי המשולש בערכי הכוכב ורואים את היחס המדויק 3 — הבסיס להתנעת כוכב-משולש במנועים.",
      animCaption: "פי 3 בזרם הקו ופי 3 בהספק במעבר מכוכב למשולש",
      given: [<MathLtr key="1">P<sub>Y</sub> = 6.4 kW, P<sub>Δ</sub> = 19.2 kW</MathLtr>, <MathLtr key="2">I<sub>L,Y</sub> = 11.55 A, I<sub>L,Δ</sub> = 34.64 A</MathLtr>],
      steps: [
        { label: "חישוב היחס:", content: <MathLtr><Frac num={<>P<sub>Δ</sub></>} den={<>P<sub>Y</sub></>} /> = <Frac num="19.2" den="6.4" /> = 3 &nbsp;|&nbsp; <Frac num={<>I<sub>L,Δ</sub></>} den={<>I<sub>L,Y</sub></>} /> = <Frac num="34.64" den="11.55" /> = 3</MathLtr> },
      ],
      finalAnswer: <>במשולש זרם הקו וההספק גדולים בדיוק פי 3 מאשר בכוכב.</>,
    },
    {
      id: "6-5",
      topic: "מנוע תלת-פאזי",
      title: "חישוב זרם קו של מנוע תלת-פאזי 11 kW",
      statement: "מנוע תלת-פאזי מחובר לרשת 400 V, צורך הספק פעיל של 11 kW ב-cos φ = 0.85. מהו זרם הקו I_L?",
      approach: "ממירים 11 kW ל-11,000 W ומבודדים I_L = P / (√3 · U_L · cos φ).",
      animCaption: "מנוע 11 kW ב-400 V, cos φ = 0.85 ← זרם קו 18.68 A",
      given: [<MathLtr key="1">P = 11,000 W</MathLtr>, <MathLtr key="2">U<sub>L</sub> = 400 V, cos φ = 0.85</MathLtr>],
      steps: [
        { label: "בידוד זרם הקו והצבה:", content: <MathLtr>I<sub>L</sub> = <Frac num="11,000" den="√3 · 400 · 0.85" /> = <Frac num="11,000" den="588.9" /> ≈ 18.68 A</MathLtr> },
      ],
      finalAnswer: <MathLtr>I<sub>L</sub> ≈ 18.68 A</MathLtr>,
    },
    {
      id: "6-6",
      topic: "מוליך האפס (N)",
      title: "זרם במוליך האפס בעומס מאוזן",
      statement: "במערכת תלת-פאזית בכוכב זורם בכל אחת משלוש הפאזות זרם שווה של 15 A (עומס סימטרי מאוזן). מהו הזרם הזורם במוליך האפס N?",
      approach: "שלושה וקטורים שווים בגודלם ומופרדים ב-120° מסתכמים תמיד לאפס!",
      animCaption: "סכום וקטורי של 3 זרמים שווים בהפרש 120° מתאפס באפס",
      given: [<MathLtr key="1">I<sub>L1</sub> = I<sub>L2</sub> = I<sub>L3</sub> = 15 A</MathLtr>, "הפרש מופע 120°"],
      steps: [
        { label: "סכום פאזורי בנקודת הכוכב:", content: <MathLtr>I<sub>N</sub> = I<sub>L1</sub>∠0° + I<sub>L2</sub>∠-120° + I<sub>L3</sub>∠120° = 0 A</MathLtr> },
      ],
      finalAnswer: <><MathLtr>I<sub>N</sub> = 0 A</MathLtr> (בעומס מאוזן בלבד)</>,
    },
    {
      id: "6-7",
      topic: "מנוע השראה והחלקה",
      title: "מהירות סינכרונית והחלקה של מנוע תלת-פאזי 4 קטבים",
      statement: "מנוע השראה תלת-פאזי בעל 4 קטבים (p = 2 זוגות קטבים) פועל ברשת 50 Hz במהירות ציר של n = 1,440 סל״ד. חשבו את המהירות הסינכרונית n_s ואת ההחלקה s באחוזים.",
      approach: "מחשבים n_s = 60·f / p (שימו לב: p הוא מספר זוגות הקטבים!) ואז s = (n_s − n) / n_s × 100%.",
      animCaption: "4 קטבים (p=2) ב-50 Hz: n_s = 1,500 rpm, n = 1,440 rpm ← החלקה 4%",
      given: [<MathLtr key="1">f = 50 Hz, p = 2</MathLtr>, <MathLtr key="2">n = 1,440 rpm</MathLtr>],
      steps: [
        { label: "שלב 1 — מהירות השדה המסתובב (סינכרונית):", content: <MathLtr>n<sub>s</sub> = <Frac num="60 · 50" den="2" /> = 1,500 rpm</MathLtr> },
        { label: "שלב 2 — חישוב ההחלקה s:", content: <MathLtr>s = <Frac num="1,500 − 1,440" den="1,500" /> · 100% = <Frac num="60" den="1,500" /> · 100% = 4%</MathLtr> },
      ],
      finalAnswer: <><MathLtr>n<sub>s</sub> = 1,500 rpm</MathLtr> | <MathLtr>s = 4%</MathLtr></>,
    },
  ],
  quiz: [
    {
      id: "q6-1",
      tag: "שאלה 6-1",
      question: "מהו הפרש המופע בין שלוש הפאזות במערכת תלת-פאזית מאוזנת?",
      options: [<MathLtr key="1">120°</MathLtr>, <MathLtr key="2">90°</MathLtr>, <MathLtr key="3">180°</MathLtr>, <MathLtr key="4">60°</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">360° ÷ 3 = 120°</MathLtr>],
    },
    {
      id: "q6-2",
      tag: "שאלה 6-2",
      question: "בחיבור כוכב (Y) על רשת 400 V, מהו המתח הנופל על כל פאזה (U_ph)?",
      options: [<MathLtr key="1">≈ 231 V (400 / √3)</MathLtr>, <MathLtr key="2">400 V</MathLtr>, <MathLtr key="3">693 V</MathLtr>, <MathLtr key="4">133 V</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">U<sub>ph</sub> = <Frac num="400" den="√3" /> ≈ 230.9 V</MathLtr>],
    },
    {
      id: "q6-3",
      tag: "שאלה 6-3",
      question: "בחיבור משולש (Δ) מאוזן, אם זרם הפאזה הוא 20 A, מהו זרם הקו I_L?",
      options: [<MathLtr key="1">≈ 34.64 A (20 · √3)</MathLtr>, <MathLtr key="2">20 A</MathLtr>, <MathLtr key="3">60 A</MathLtr>, <MathLtr key="4">11.55 A</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">I<sub>L</sub> = √3 · I<sub>ph</sub> = 1.732 · 20 ≈ 34.64 A</MathLtr>],
    },
    {
      id: "q6-4",
      tag: "שאלה 6-4",
      question: "מעבירים עומס תלת-פאזי זהה מחיבור כוכב (Y) לחיבור משולש (Δ) באותה רשת. פי כמה גדל ההספק?",
      options: ["פי 3", "פי √3", "נשאר זהה", "קטן פי 3"],
      correct: 0,
      explanation: [<MathLtr key="e">P<sub>Δ</sub> = 3 · P<sub>Y</sub></MathLtr>],
    },
    {
      id: "q6-5",
      tag: "שאלה 6-5",
      question: "מנוע תלת-פאזי צורך 11 kW ברשת 400 V ב-cos φ = 0.85. מהו זרם הקו בקירוב?",
      options: [<MathLtr key="1">18.7 A</MathLtr>, <MathLtr key="2">32.4 A</MathLtr>, <MathLtr key="3">27.5 A</MathLtr>, <MathLtr key="4">9.3 A</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">I<sub>L</sub> = <Frac num="11,000" den="√3 · 400 · 0.85" /> ≈ 18.68 A</MathLtr>],
    },
    {
      id: "q6-6",
      tag: "שאלה 6-6",
      question: "בחיבור כוכב מאוזן זורמים 15 A בכל פאזה. מהו הזרם במוליך האפס (N)?",
      options: [<MathLtr key="1">0 A</MathLtr>, <MathLtr key="2">45 A</MathLtr>, <MathLtr key="3">15 A</MathLtr>, <MathLtr key="4">26 A</MathLtr>],
      correct: 0,
      explanation: [<>סכום שלושת הפאזורים השווים בהפרש 120° הוא בדיוק <MathLtr>0 A</MathLtr>.</>],
    },
  ],
  renderFormulaAnim: renderCh6FormulaAnim,
  renderExerciseAnim: renderCh6ExerciseAnim,
  renderLabs: ({ animRunning }) => <Chapter6Labs animRunning={animRunning} />,
};
