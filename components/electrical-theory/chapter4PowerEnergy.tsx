"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  calculateEfficiency,
  calculateJouleHeating,
  calculatePowerEnergyCost,
} from "../../lib/electrical-theory-engine";
import styles from "../ChargesFieldsTutor.module.css";
import {
  drawArrow,
  drawFlowDots,
  drawGridBg,
  isCanvasVisible,
} from "./canvasPrimitives";
import { Frac, MathInline, MathLtr, Sqrt } from "./MathMarkup";
import type { ChapterDefinition } from "./types";

/* =========================================================================
   CHAPTER 4 CANVAS ANIMATIONS
   ========================================================================= */
function renderCh4FormulaAnim(key: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  if (key === "power") {
    const glow = 0.5 + 0.5 * Math.sin(t * 3.5);
    ctx.fillStyle = `rgba(251, 191, 36, ${(0.25 + glow * 0.45).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(64, H / 2, 24 + glow * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(64, H / 2, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("W", 64, H / 2 + 1);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("קצב העברת אנרגיה", W - 10, 32);
    ctx.fillStyle = "#fde047";
    ctx.fillText("P = V · I (וואט)", W - 10, 54);
  } else if (key === "energy") {
    const fill = (t * 0.28) % 1;
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 24, 118, 34);
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(22, 26, 114 * fill, 30);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("אנרגיה מצטברת בזמן", W - 10, 32);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText("W = P · t (kWh / J)", W - 10, 54);
  } else if (key === "joule") {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(244, 63, 94, ${(0.45 + pulse * 0.45).toFixed(2)})`;
    ctx.fillRect(22, 34, 120, 16);
    for (let i = 0; i < 4; i++) {
      const yOff = ((t * 22 + i * 10) % 24);
      ctx.strokeStyle = "rgba(251, 146, 60, 0.7)";
      ctx.beginPath();
      ctx.moveTo(36 + i * 28, 30 - yOff * 0.6);
      ctx.lineTo(42 + i * 28, 22 - yOff * 0.6);
      ctx.stroke();
    }
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("התחממות כבלים ונגדים", W - 10, 32);
    ctx.fillStyle = "#fda4af";
    ctx.fillText("P_loss = I² · R", W - 10, 54);
  } else if (key === "efficiency") {
    drawArrow(ctx, 18, 41, 66, 41, "#38bdf8", 6);
    drawArrow(ctx, 68, 34, 134, 24, "#10b981", 5);
    drawArrow(ctx, 68, 48, 124, 64, "#f43f5e", 2.5);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("הספק מועיל חלקי מושקע", W - 10, 32);
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText("η = (P_out / P_in) · 100%", W - 10, 54);
  }
}

function renderCh4ExerciseAnim(id: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  drawGridBg(ctx, W, H);

  if (id === "4-1" || id === "4-6") {
    const glow = 0.5 + 0.5 * Math.sin(t * 3);
    ctx.fillStyle = `rgba(251, 191, 36, ${(0.2 + glow * 0.35).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(W / 2, 84, 42 + glow * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(W / 2, 84, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(id === "4-1" ? "2.3 kW" : "52.9 Ω", W / 2, 85);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.fillText(
      id === "4-1" ? "קומקום: V = 230 V, I = 10 A ⇒ P = 2,300 W" : "גוף חימום 1,000 W ב-230 V ⇒ R = V² / P = 52.9 Ω",
      W / 2,
      H - 16,
    );
  } else if (id === "4-2" || id === "4-3") {
    const prog = (t * 0.25) % 1;
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(45, 52, W - 90, 56, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(49, 56, (W - 98) * prog, 48);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(id === "4-2" ? "5 kWh = 18,000,000 J" : "5 kWh × 0.65 ₪ = 3.25 ₪", W / 2, 85);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.fillText("דוד חשמל 2.5 kW הפועל שעתיים", W / 2, 28);
  } else if (id === "4-4") {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(225, 29, 72, ${(0.5 + pulse * 0.4).toFixed(2)})`;
    ctx.fillRect(40, 74, W - 80, 26);
    drawFlowDots(ctx, [[45, 87], [W - 45, 87]], t, 80, 24, "#fef08a", 4);
    ctx.fillStyle = "#fda4af";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("איבודי חום בכבל: P_loss = 10² · 0.4 = 40 W", W / 2, 34);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("הכפלת הזרם פי 2 מכפילה את החום פי 4!", W / 2, H - 18);
  } else if (id === "4-7") {
    // 4-7 Cascaded System Efficiency
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(30, 56, 86, 48);
    drawArrow(ctx, 120, 80, 152, 80, "#38bdf8", 3);
    ctx.fillStyle = "#0d9488";
    ctx.fillRect(156, 56, 86, 48);
    drawArrow(ctx, 246, 80, 278, 80, "#10b981", 3);
    ctx.fillStyle = "#10b981";
    ctx.fillRect(282, 56, 86, 48);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("מנוע 90%", 73, 84);
    ctx.fillText("משאבה 80%", 199, 84);
    ctx.fillText("כולל 72%", 325, 84);
    ctx.fillStyle = "#fcd34d";
    ctx.fillText("נצילות מערכת בטור: η_total = 0.9 · 0.8 = 0.72 (72%)", W / 2, H - 16);
  } else if (id === "4-8") {
    // 4-8 Water Boiler Thermal Heating
    const fillPct = 0.3 + 0.6 * ((t * 0.22) % 1);
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(110, 34, 170, 94, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = `rgba(239, 68, 68, ${(0.25 + fillPct * 0.45).toFixed(2)})`;
    ctx.fillRect(114, 124 - fillPct * 86, 162, fillPct * 86);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("דוד 50 ליטר | ΔT = 40°C", 195, 76);
    ctx.fillText("2.5 kW (η=90%) ≈ 62 דק׳", 195, 98);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText("Q = m · c · ΔT = P · t · η", W / 2, H - 12);
  } else {
    // 4-5 Efficiency
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(36, 56, 95, 52);
    drawArrow(ctx, 136, 72, 232, 56, "#10b981", 6);
    drawArrow(ctx, 136, 92, 232, 114, "#f43f5e", 3);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("P_in = 2,000W", 83, 86);
    ctx.fillStyle = "#6ee7b7";
    ctx.textAlign = "left";
    ctx.fillText("P_out = 1,700W (85%)", 240, 58);
    ctx.fillStyle = "#fda4af";
    ctx.fillText("הפסדים = 300W (15%)", 240, 118);
  }
}

/* =========================================================================
   CHAPTER 4 INTERACTIVE LABS
   ========================================================================= */
function Chapter4Labs({ animRunning }: { animRunning: boolean }) {
  const [currentA, setCurrentA] = useState(10);
  const [cableR, setCableR] = useState(0.5);

  const [pIn, setPIn] = useState(2000);
  const [effTarget, setEffTarget] = useState(85);
  const [hours, setHours] = useState(3);

  const heatCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const effCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const heat = useMemo(() => calculateJouleHeating(currentA, cableR, 60), [currentA, cableR]);
  const pOut = Math.round((pIn * effTarget) / 100);
  const eff = useMemo(() => calculateEfficiency(pIn, pOut), [pIn, pOut]);
  const cost = useMemo(() => calculatePowerEnergyCost(pIn, hours, 0.65), [pIn, hours]);

  const liveRef = useRef({ animRunning, currentA, cableR, heat, pIn, pOut, eff, cost });
  useEffect(() => {
    liveRef.current = { animRunning, currentA, cableR, heat, pIn, pOut, eff, cost };
  }, [animRunning, currentA, cableR, heat, pIn, pOut, eff, cost]);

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

      // Lab 1: Joule heating cable
      const c1 = heatCanvasRef.current;
      if (c1 && isCanvasVisible(c1)) {
        const ctx = c1.getContext("2d");
        if (ctx) {
          const W = c1.width;
          const H = c1.height;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const heatNorm = Math.min(1, cur.heat.powerLossW / 400);
          const red = Math.round(56 + heatNorm * 199);
          const green = Math.round(189 - heatNorm * 145);
          const blue = Math.round(248 - heatNorm * 210);

          if (heatNorm > 0.1) {
            ctx.save();
            ctx.fillStyle = `rgba(244, 63, 94, ${(heatNorm * 0.32 * (0.8 + 0.2 * Math.sin(t * 5))).toFixed(2)})`;
            ctx.beginPath();
            ctx.roundRect(38, 76, W - 76, 62, 31);
            ctx.fill();
            ctx.restore();
          }

          ctx.fillStyle = `rgb(${red},${green},${blue})`;
          ctx.beginPath();
          ctx.roundRect(46, 92, W - 92, 30, 15);
          ctx.fill();
          ctx.strokeStyle = "#f8fafc";
          ctx.lineWidth = 1.5;
          ctx.stroke();

          drawFlowDots(ctx, [[56, 107], [W - 56, 107]], t, Math.min(180, cur.currentA * 9), 24, "#fef08a", 4);

          // Heat waves rising
          const waveCount = Math.round(heatNorm * 6);
          for (let i = 0; i < waveCount; i++) {
            const x = 80 + i * 54;
            const yOffset = (t * 28 + i * 11) % 36;
            ctx.strokeStyle = `rgba(251, 146, 60, ${(1 - yOffset / 36).toFixed(2)})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x, 84 - yOffset);
            ctx.quadraticCurveTo(x + 6, 74 - yOffset, x, 64 - yOffset);
            ctx.stroke();
          }

          ctx.fillStyle = "#f8fafc";
          ctx.font = "800 13px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`הפסד הספק בחום: P = I² · R = ${cur.heat.powerLossW.toFixed(1)} W`, W / 2, 32);
          ctx.fillStyle = "#fbbf24";
          ctx.fillText(`מפולת מתח בכבל: ΔV = ${cur.heat.voltageDropV.toFixed(2)} V | חום בדקה: ${cur.heat.heatJoules.toFixed(0)} J`, W / 2, H - 22);
        }
      }

      // Lab 2: Sankey Efficiency & kWh flow
      const c2 = effCanvasRef.current;
      if (c2 && isCanvasVisible(c2)) {
        const ctx = c2.getContext("2d");
        if (ctx) {
          const W = c2.width;
          const H = c2.height;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const outRatio = cur.eff.efficiencyPct / 100;
          const inH = 74;
          const outH = Math.max(8, inH * outRatio);
          const lossH = Math.max(6, inH * (1 - outRatio));

          ctx.fillStyle = "#0284c7";
          ctx.fillRect(34, 78, 120, inH);
          ctx.fillStyle = "#059669";
          ctx.fillRect(236, 54, 170, outH);
          ctx.fillStyle = "#e11d48";
          ctx.fillRect(236, 152, 170, lossH);

          // Connecting flow bands
          drawArrow(ctx, 158, 96, 230, 54 + outH / 2, "#10b981", Math.max(3, outH / 6));
          drawArrow(ctx, 158, 134, 230, 152 + lossH / 2, "#f43f5e", Math.max(2, lossH / 6));
          drawFlowDots(ctx, [[40, 115], [150, 115]], t, 60, 22, "#bae6fd", 3.5);
          drawFlowDots(ctx, [[242, 54 + outH / 2], [400, 54 + outH / 2]], t, 60 * outRatio, 24, "#a7f3d0", 3.5);

          ctx.fillStyle = "#ffffff";
          ctx.font = "800 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`כניסה ${cur.pIn} W`, 94, 118);
          ctx.fillText(`מועיל: ${cur.pOut} W (${cur.eff.efficiencyPct.toFixed(0)}%)`, 321, 54 + outH / 2 + 4);
          ctx.fillText(`הפסד חום: ${cur.eff.lossW} W`, 321, 152 + lossH / 2 + 4);

          ctx.fillStyle = "#7dd3fc";
          ctx.fillText(`צריכה: ${cur.cost.energyKwh.toFixed(2)} kWh | עלות משוערת: ${cur.cost.costShekel.toFixed(2)} ₪`, W / 2, 26);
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
          <h3 className={styles.simTitle}>🔥 סימולטור 1: חוק ג׳אול והתחממות כבלים (P = I² · R)</h3>
          <p className={styles.simSub}>
            הגדל את הזרם I וראה כיצד ההתחממות גדלה בריבוע (פי 4 כשמכפילים את הזרם פי 2):
          </p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.sliderRow}>
              <label><span>זרם בכבל <MathInline>I</MathInline>:</span><MathLtr>{currentA} A</MathLtr></label>
              <input type="range" min={1} max={32} step={1} value={currentA} onChange={(e) => setCurrentA(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>התנגדות הכבל <MathInline>R</MathInline>:</span><MathLtr>{cableR} Ω</MathLtr></label>
              <input type="range" min={0.1} max={2} step={0.1} value={cableR} onChange={(e) => setCableR(Number(e.target.value))} />
            </div>
            <div className={styles.readoutBox}>
              <div style={{ marginBottom: 6 }}>
                <MathLtr>P<sub>loss</sub> = {currentA}<sup>2</sup> · {cableR} = {heat.powerLossW.toFixed(1)} W</MathLtr>
              </div>
              <div style={{ fontSize: "0.9rem", color: "#e11d48" }}>
                מפולת מתח: <MathLtr>ΔV = {heat.voltageDropV.toFixed(2)} V</MathLtr>
              </div>
            </div>
          </div>
          <div className={styles.canvasStage}>
            <div className={styles.canvasCaptionBar}>
              <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />התחממות תרמית מונפשת לפי חוק ג׳אול</span>
            </div>
            <canvas ref={heatCanvasRef} className={styles.animCanvas} width={440} height={225} aria-label="סימולטור התחממות כבל" />
          </div>
        </div>
      </section>

      <section className={styles.simCard}>
        <div className={styles.simHeader}>
          <h3 className={styles.simTitle}>⚙️ סימולטור 2: נצילות (η), זרימת אנרגיה ועלות kWh</h3>
          <p className={styles.simSub}>
            בדוק כיצד נצילות המנוע וזמן ההפעלה משפיעים על ההפסדים ועל חשבון החשמל (0.65 ₪ לקוט״ש):
          </p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.sliderRow}>
              <label><span>הספק כניסה <MathInline>P_in</MathInline>:</span><MathLtr>{pIn} W</MathLtr></label>
              <input type="range" min={500} max={5000} step={100} value={pIn} onChange={(e) => setPIn(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>נצילות <MathInline>η</MathInline>:</span><MathLtr>{effTarget}%</MathLtr></label>
              <input type="range" min={40} max={98} step={1} value={effTarget} onChange={(e) => setEffTarget(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>זמן פעולה <MathInline>t</MathInline>:</span><MathLtr>{hours} h</MathLtr></label>
              <input type="range" min={1} max={12} step={1} value={hours} onChange={(e) => setHours(Number(e.target.value))} />
            </div>
            <div className={styles.readoutBox}>
              <div>הספק מועיל: <MathLtr>P<sub>out</sub> = {pOut} W</MathLtr> | הפסד: <MathLtr>{eff.lossW} W</MathLtr></div>
              <div style={{ color: "#0369a1", marginTop: 4 }}>
                אנרגיה: <MathLtr>{cost.energyKwh.toFixed(2)} kWh</MathLtr> | עלות: <strong>{cost.costShekel.toFixed(2)} ₪</strong>
              </div>
            </div>
          </div>
          <div className={styles.canvasStage}>
            <div className={styles.canvasCaptionBar}>
              <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />דיאגרמת סנקי חיה: כניסה ← מועיל + הפסד</span>
            </div>
            <canvas ref={effCanvasRef} className={styles.animCanvas} width={440} height={235} aria-label="סימולטור נצילות וצריכת חשמל" />
          </div>
        </div>
      </section>
    </div>
  );
}

/* =========================================================================
   CHAPTER 4 FULL DEFINITION
   ========================================================================= */
export const CHAPTER_4_POWER_ENERGY: ChapterDefinition = {
  chapterId: "power-energy",
  chapterNumber: 4,
  shortTitle: "הספק, אנרגיה, חום ונצילות",
  fullTitle: "פרק 4: הספק חשמלי, אנרגיה, חוק ג׳אול ונצילות",
  badgeText: "תרגילים 4-1 עד 4-8",
  notebookTabLabel: "מחברת פתרונות (4-1 עד 4-8)",
  quizBannerTitle: "מבחן תרגול מסכם (תרגילים 4-1 עד 4-6)",
  decisionCards: [
    {
      color: "#d97706",
      question: "1. נתונים מתח וזרם (או נגד), ושואלים על הספק בוואט?",
      equation: <MathLtr>P = V · I = I<sup>2</sup>R = <Frac num="V²" den="R" /></MathLtr>,
      exercisesHint: "מתאים לשאלות: 4-1, 4-6",
    },
    {
      color: "#0284c7",
      question: "2. שואלים על צריכת חשמל בקוט״ש (kWh), ג׳אול או עלות בש״ח?",
      equation: <MathLtr>W = P · t</MathLtr>,
      exercisesHint: "מתאים לשאלות: 4-2, 4-3",
    },
    {
      color: "#e11d48",
      question: "3. שואלים על התחממות או הפסדי הספק בכבל בעל התנגדות R?",
      equation: <MathLtr>P<sub>loss</sub> = I<sup>2</sup> · R</MathLtr>,
      exercisesHint: "מתאים לשאלה: 4-4",
    },
    {
      color: "#0d9488",
      question: "4. נתון הספק חשמלי מושקע והספק מכני/מועיל (נצילות מנוע)?",
      equation: <MathLtr>η = <Frac num={<>P<sub>out</sub></>} den={<>P<sub>in</sub></>} /> · 100%</MathLtr>,
      exercisesHint: "מתאים לשאלה: 4-5",
    },
  ],
  constantsRows: [
    {
      name: "קילו-וואט (kW)",
      symbol: <MathLtr>1 kW</MathLtr>,
      value: <MathLtr>1,000 W</MathLtr>,
      note: "הספק מכשירים ביתיים גדולים (דוד, מזגן, קומקום) נרשם לרוב ב-kW.",
    },
    {
      name: "קילו-וואט-שעה (קוט״ש)",
      symbol: <MathLtr>1 kWh</MathLtr>,
      value: <MathLtr>3.6 × 10<sup>6</sup> J = 3.6 MJ</MathLtr>,
      note: "1,000 וואט × 3,600 שניות = 3.6 מיליון ג׳אול.",
    },
    {
      name: "כוח סוס מטרי (HP)",
      symbol: <MathLtr>1 HP</MathLtr>,
      value: <MathLtr>≈ 736 W (או 746 W מכני)</MathLtr>,
      note: "נפוץ בלוחיות מנועים; יש לבדוק באיזו מוסכמה משתמש התרגיל.",
    },
  ],
  formulas: [
    {
      id: "f4-power",
      badge: "נוסחה 1",
      color: "#d97706",
      animKey: "power",
      title: "הספק חשמלי (שלוש הצורות השקולות)",
      eq: <MathLtr>P = V · I = I<sup>2</sup> · R = <Frac num="V²" den="R" /></MathLtr>,
      unit: <>וואט (<MathInline>W = J/s</MathInline>)</>,
      isolated: <><MathLtr>I = <Frac num="P" den="V" /></MathLtr>{" | "}<MathLtr>R = <Frac num="V²" den="P" /></MathLtr>{" | "}<MathLtr>I = <Sqrt><Frac num="P" den="R" /></Sqrt></MathLtr></>,
      meaning: "ההספק קובע כמה אנרגיה צורך או מפיק רכיב בכל שנייה. בוחרים את הצורה לפי שני הנתונים הידועים.",
      symbols: [
        <span key="1"><MathLtr>P</MathLtr> — הספק בוואט (<MathInline>W</MathInline>).</span>,
        <span key="2"><MathLtr>V, I, R</MathLtr> — מתח, זרם והתנגדות של אותו רכיב בדיוק.</span>,
      ],
      when: <>כאשר נתונים הספק ומבקשים זרם/התנגדות (למשל גוף חימום של 1,000W ב-230V).</>,
      exercises: ["4-1", "4-6"],
      pitfall: <><strong>תמיד להציב את המתח של אותו נגד בלבד</strong> (לא מתח מקור אם יש נגדים נוספים בטור!).</>,
    },
    {
      id: "f4-energy",
      badge: "נוסחה 2",
      color: "#0284c7",
      animKey: "energy",
      title: "אנרגיה חשמלית וחישוב עלות צריכה",
      eq: <MathLtr>W = P · t</MathLtr>,
      unit: <>ג׳אול (<MathInline>J</MathInline>) או קוט״ש (<MathInline>kWh</MathInline>)</>,
      isolated: <MathLtr>עלות = W(kWh) · תעריף</MathLtr>,
      meaning: "אנרגיה היא ההספק כפול משך זמן העבודה. בחשבון החשמל משלמים על אנרגיה (kWh), לא על הספק.",
      symbols: [
        <span key="1"><MathLtr>W</MathLtr> — אנרגיה חשמלית (ב-J כאשר P בוואט ו-t בשניות; ב-kWh כאשר P ב-kW ו-t בשעות).</span>,
      ],
      when: <>שאלות על דוד, מזגן, מונה חשמל, עלות הפעלה או המרה בין kWh לג׳אול.</>,
      exercises: ["4-2", "4-3"],
      pitfall: <><strong>לא לערבב יחידות!</strong> וואט × שניות = ג׳אול; קילו-וואט × שעות = קוט״ש.</>,
    },
    {
      id: "f4-joule",
      badge: "נוסחה 3",
      color: "#e11d48",
      animKey: "joule",
      title: "חוק ג׳אול — הפסדי הספק וחום במוליכים",
      eq: <MathLtr>Q = I<sup>2</sup> · R · t</MathLtr>,
      unit: <>ג׳אול (<MathInline>J</MathInline>) / הספק איבוד בוואט (<MathInline>W</MathInline>)</>,
      isolated: <MathLtr>P<sub>loss</sub> = I<sup>2</sup> · R</MathLtr>,
      meaning: "כל זרם העובר במוליך בעל התנגדות R יוצר חום ביחס לריבוע הזרם — לכן משדרים חשמל במתח גבוה וזרם נמוך.",
      symbols: [
        <span key="1"><MathLtr>Q</MathLtr> — אנרגיית החום הנוצרת בג׳אול (<MathInline>J</MathInline>).</span>,
        <span key="2"><MathLtr>P<sub>loss</sub></MathLtr> — הספק המתבזבז כחום בכבל.</span>,
      ],
      when: <>כאשר מחשבים התחממות כבל, נגד או גוף חימום לפי זרם והתנגדות.</>,
      exercises: ["4-4"],
      pitfall: <><strong>ריבוע הזרם:</strong> הכפלת הזרם פי 2 מגדילה את איבוד החום פי <strong>4</strong>!</>,
    },
    {
      id: "f4-eff",
      badge: "נוסחה 4",
      color: "#0d9488",
      animKey: "efficiency",
      title: "נצילות חשמלית ומכנית",
      eq: <MathLtr>η = <Frac num={<>P<sub>out</sub></>} den={<>P<sub>in</sub></>} /> · 100%</MathLtr>,
      unit: <>אחוזים (<MathInline>%</MathInline>) או יחס חסר יחידות (<MathInline>0..1</MathInline>)</>,
      isolated: <><MathLtr>P<sub>in</sub> = <Frac num={<>P<sub>out</sub></>} den="η" /></MathLtr>{" | "}<MathLtr>P<sub>loss</sub> = P<sub>in</sub> - P<sub>out</sub></MathLtr></>,
      meaning: "הנצילות מודדת איזה אחוז מההספק שהושקע הופך לעבודה מועילה (ולא מתבזבז בחום וחיכוך).",
      symbols: [
        <span key="1"><MathLtr>P<sub>in</sub></MathLtr> — הספק נצרך (כניסה, תמיד הגדול יותר).</span>,
        <span key="2"><MathLtr>P<sub>out</sub></MathLtr> — הספק מועיל (יציאה).</span>,
      ],
      when: <>במנוע, שנאי או ספק כוח כשנתונים הספק נקוב (ביציאה) ונצילות באחוזים.</>,
      exercises: ["4-5"],
      pitfall: <><strong>נצילות לעולם אינה עולה על 100%!</strong> תמיד <MathInline>P_out ≤ P_in</MathInline>.</>,
    },
  ],
  exercises: [
    {
      id: "4-1",
      topic: "הספק חשמלי",
      title: "חישוב הספק של קומקום חשמלי",
      statement: "קומקום חשמלי מחובר לרשת 230 V וצורך זרם של 10 A. מהו הספקו בוואט ובקילו-וואט?",
      approach: "נתונים V ו-I — כופלים ישירות P = V · I ומחלקים ב-1,000 לקבלת kW.",
      animCaption: "קומקום 230 V × 10 A = 2,300 W (2.3 kW)",
      given: [<MathLtr key="1">V = 230 V</MathLtr>, <MathLtr key="2">I = 10 A</MathLtr>],
      steps: [
        { label: "שלב 1 — חישוב ההספק בוואט:", content: <MathLtr>P = V · I = 230 · 10 = 2,300 W</MathLtr> },
        { label: "שלב 2 — המרה לקילו-וואט:", content: <MathLtr>P = <Frac num="2,300" den="1,000" /> = 2.3 kW</MathLtr> },
      ],
      finalAnswer: <MathLtr>P = 2,300 W = 2.3 kW</MathLtr>,
    },
    {
      id: "4-2",
      topic: "אנרגיה והמרות",
      title: "צריכת אנרגיה של דוד חשמל ב-kWh ובג׳אול",
      statement: "דוד חשמלי בהספק 2,500 W פועל במשך שעתיים. כמה אנרגיה צרך בקוט״ש (kWh) וכמה בג׳אול (J)?",
      approach: "ממירים 2,500 W ל-2.5 kW, כופלים ב-2 שעות לקבלת 5 kWh, וכופלים ב-3.6×10⁶ להמרה לג׳אול.",
      animCaption: "דוד 2.5 kW × 2 h = 5 kWh = 18 MJ",
      given: [<MathLtr key="1">P = 2,500 W = 2.5 kW</MathLtr>, <MathLtr key="2">t = 2 h</MathLtr>],
      steps: [
        { label: "שלב 1 — חישוב בקוט״ש:", content: <MathLtr>W = 2.5 kW · 2 h = 5 kWh</MathLtr> },
        { label: "שלב 2 — המרה לג׳אול:", content: <MathLtr>W = 5 · (3.6 × 10<sup>6</sup>) = 1.8 × 10<sup>7</sup> J = 18 MJ</MathLtr> },
      ],
      finalAnswer: <><MathLtr>5 kWh</MathLtr> = <MathLtr>18 MJ</MathLtr></>,
    },
    {
      id: "4-3",
      topic: "עלות חשמל",
      title: "חישוב עלות הפעלת דוד חשמל",
      statement: "תעריף החשמל הוא 0.65 ₪ לקוט״ש. כמה תעלה הפעלת הדוד מתרגיל 4-2 (5 kWh)?",
      approach: "כופלים את כמות האנרגיה בקוט״ש במחיר לקוט״ש אחד.",
      animCaption: "5 kWh × 0.65 ₪ = 3.25 ₪",
      given: [<MathLtr key="1">W = 5 kWh</MathLtr>, <span key="2">תעריף: <MathLtr>0.65 ₪/kWh</MathLtr></span>],
      steps: [
        { label: "חישוב העלות:", content: <MathLtr>Cost = 5 · 0.65 = 3.25 ₪</MathLtr> },
      ],
      finalAnswer: <>3.25 ש״ח</>,
    },
    {
      id: "4-4",
      topic: "חוק ג׳אול",
      title: "הפסדי הספק וחום בכבל הזנה",
      statement: "בכבל הזנה שהתנגדותו הכוללת R = 0.4 Ω זורם זרם של 10 A. מהו הספק האיבוד בחום, ומה יקרה אם הזרם יוכפל ל-20 A?",
      approach: "משתמשים ב-P_loss = I² · R ובודקים את ההשפעה הריבועית כשהזרם מוכפל.",
      animCaption: "כבל 0.4 Ω: ב-10 A איבוד 40 W; ב-20 A איבוד 160 W (פי 4!)",
      given: [<MathLtr key="1">R = 0.4 Ω</MathLtr>, <MathLtr key="2">I₁ = 10 A, I₂ = 20 A</MathLtr>],
      steps: [
        { label: "שלב 1 — איבוד הספק ב-10 A:", content: <MathLtr>P<sub>1</sub> = 10<sup>2</sup> · 0.4 = 100 · 0.4 = 40 W</MathLtr> },
        { label: "שלב 2 — איבוד הספק ב-20 A:", content: <MathLtr>P<sub>2</sub> = 20<sup>2</sup> · 0.4 = 400 · 0.4 = 160 W (פי 4!)</MathLtr> },
      ],
      finalAnswer: <><MathLtr>40 W</MathLtr> (ב-10A) | <MathLtr>160 W</MathLtr> (פי 4 ב-20A)</>,
    },
    {
      id: "4-5",
      topic: "נצילות",
      title: "חישוב נצילות והפסדים במנוע חשמלי",
      statement: "מנוע חשמלי צורך מהרשת הספק של 2,000 W ומספק בציר הספק מכני של 1,700 W. חשבו את הנצילות ואת הספק ההפסדים.",
      approach: "מחלקים הספק יציאה בהספק כניסה וכופלים ב-100%; ההפרש הוא הפסדי החום והחיכוך.",
      animCaption: "P_in = 2,000 W ← 1,700 W מועיל (85%) + 300 W הפסד",
      given: [<MathLtr key="1">P<sub>in</sub> = 2,000 W</MathLtr>, <MathLtr key="2">P<sub>out</sub> = 1,700 W</MathLtr>],
      steps: [
        { label: "שלב 1 — חישוב הנצילות:", content: <MathLtr>η = <Frac num="1,700" den="2,000" /> · 100% = 85%</MathLtr> },
        { label: "שלב 2 — חישוב ההפסדים:", content: <MathLtr>P<sub>loss</sub> = 2,000 - 1,700 = 300 W</MathLtr> },
      ],
      finalAnswer: <><MathLtr>η = 85%</MathLtr> | <MathLtr>P<sub>loss</sub> = 300 W</MathLtr></>,
    },
    {
      id: "4-6",
      topic: "בידוד התנגדות מהספק",
      title: "מציאת התנגדות של תנור חימום מנתוני התווית",
      statement: "על גוף חימום כתוב: 1,000 W / 230 V. מהי התנגדותו בזמן עבודה ומהו הזרם הנצרך?",
      approach: "מבודדים R = V² / P ומחשבים I = P / V.",
      animCaption: "גוף חימום 1,000 W ב-230 V ← R = 52.9 Ω",
      given: [<MathLtr key="1">P = 1,000 W</MathLtr>, <MathLtr key="2">V = 230 V</MathLtr>],
      steps: [
        { label: "שלב 1 — חישוב ההתנגדות:", content: <MathLtr>R = <Frac num="V²" den="P" /> = <Frac num="230²" den="1,000" /> = <Frac num="52,900" den="1,000" /> = 52.9 Ω</MathLtr> },
        { label: "שלב 2 — חישוב הזרם:", content: <MathLtr>I = <Frac num="1,000" den="230" /> ≈ 4.35 A</MathLtr> },
      ],
      finalAnswer: <><MathLtr>R = 52.9 Ω</MathLtr> | <MathLtr>I ≈ 4.35 A</MathLtr></>,
    },
    {
      id: "4-7",
      topic: "נצילות מערכת משולבת",
      title: "נצילות כוללת של מנוע חשמלי המניע משאבת מים",
      statement: "מנוע חשמלי בעל נצילות η₁ = 90% מניע משאבה בעלת נצילות η₂ = 80%. מהי הנצילות הכוללת של המערכת, ומהו הספק הכניסה החשמלי אם ההספק ההידראולי המועיל הוא 3.6 kW?",
      approach: "במערכת של דרגות בטור כופלים את הנצילויות (בשבר עשרוני): η_total = η₁ · η₂, ואז P_in = P_out / η_total.",
      animCaption: "מנוע (90%) ← משאבה (80%) ← נצילות כוללת 72%",
      given: [<MathLtr key="1">η₁ = 0.90, η₂ = 0.80</MathLtr>, <MathLtr key="2">P<sub>out</sub> = 3.6 kW</MathLtr>],
      steps: [
        { label: "שלב 1 — נצילות כוללת:", content: <MathLtr>η<sub>total</sub> = 0.90 · 0.80 = 0.72 = 72%</MathLtr> },
        { label: "שלב 2 — הספק כניסה נדרש מהרשת:", content: <MathLtr>P<sub>in</sub> = <Frac num="3.6 kW" den="0.72" /> = 5 kW</MathLtr> },
      ],
      finalAnswer: <><MathLtr>η<sub>total</sub> = 72%</MathLtr> | <MathLtr>P<sub>in</sub> = 5 kW</MathLtr></>,
    },
    {
      id: "4-8",
      topic: "חימום תרמי (דוד מים)",
      title: "חישוב זמן חימום מים בדוד חשמלי",
      statement: "דוד מים מכיל 50 ק״ג (50 ליטר) מים (c = 4,186 J/(kg·°C)). גוף חימום של 2,500 W בנצילות תרמית 90% מחמם את המים ב-ΔT = 40°C. כמה דקות יימשך החימום?",
      approach: "מחשבים את אנרגיית החום הדרושה Q = m · c · ΔT ומחלקים בהספק החימום המועיל P · η.",
      animCaption: "חימום 50 ליטר מים ב-40°C ע״י דוד 2.5 kW ← כ-62 דקות",
      given: [
        <MathLtr key="1">m = 50 kg, ΔT = 40°C</MathLtr>,
        <MathLtr key="2">c = 4,186 J/(kg·°C)</MathLtr>,
        <MathLtr key="3">P = 2,500 W, η = 0.90</MathLtr>,
      ],
      steps: [
        { label: "שלב 1 — חישוב כמות החום הנדרשת Q:", content: <MathLtr>Q = 50 · 4,186 · 40 = 8,372,000 J</MathLtr> },
        { label: "שלב 2 — זמן החימום בשניות ובדקות:", content: <MathLtr>t = <Frac num="8,372,000" den="2,500 · 0.9" /> ≈ 3,721 s ≈ 62 דקות</MathLtr> },
      ],
      finalAnswer: <><MathLtr>t ≈ 62</MathLtr> דקות (כשעה)</>,
    },
  ],
  quiz: [
    {
      id: "q4-1",
      tag: "שאלה 4-1",
      question: "קומקום צורך 10 A מרשת 230 V. מהו הספקו?",
      options: [<MathLtr key="1">2.3 kW</MathLtr>, <MathLtr key="2">23 W</MathLtr>, <MathLtr key="3">230 W</MathLtr>, <MathLtr key="4">23 kW</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">P = 230 · 10 = 2,300 W = 2.3 kW</MathLtr>],
    },
    {
      id: "q4-2",
      tag: "שאלה 4-2",
      question: "כמה ג׳אול יש ב-1 קוט״ש (1 kWh)?",
      options: [<MathLtr key="1">3.6 × 10<sup>6</sup> J</MathLtr>, <MathLtr key="2">1,000 J</MathLtr>, <MathLtr key="3">3,600 J</MathLtr>, <MathLtr key="4">60,000 J</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">1,000 W · 3,600 s = 3.6 × 10<sup>6</sup> J</MathLtr>],
    },
    {
      id: "q4-3",
      tag: "שאלה 4-3",
      question: "דוד של 2.5 kW פועל שעתיים בתעריף 0.65 ₪ לקוט״ש. מהי העלות?",
      options: ["3.25 ₪", "1.625 ₪", "5.00 ₪", "6.50 ₪"],
      correct: 0,
      explanation: [<MathLtr key="e">W = 2.5 · 2 = 5 kWh ⇒ 5 · 0.65 = 3.25 ₪</MathLtr>],
    },
    {
      id: "q4-4",
      tag: "שאלה 4-4",
      question: "אם הזרם בכבל מוכפל פי 2, פי כמה גדלים הפסדי החום בכבל (P = I²·R)?",
      options: ["פי 4", "פי 2", "נשארים זהים", "קטנים פי 2"],
      correct: 0,
      explanation: [<MathLtr key="e">(2I)<sup>2</sup> · R = 4 · (I<sup>2</sup> · R)</MathLtr>],
    },
    {
      id: "q4-5",
      tag: "שאלה 4-5",
      question: "מנוע צורך 2,000 W ומספק 1,700 W מועילים. מהי נצילותו?",
      options: [<MathLtr key="1">85%</MathLtr>, <MathLtr key="2">15%</MathLtr>, <MathLtr key="3">117%</MathLtr>, <MathLtr key="4">70%</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">η = <Frac num="1,700" den="2,000" /> · 100% = 85%</MathLtr>],
    },
    {
      id: "q4-6",
      tag: "שאלה 4-6",
      question: "מהי התנגדות גוף חימום של 1,000 W המיועד למתח 230 V?",
      options: [<MathLtr key="1">52.9 Ω</MathLtr>, <MathLtr key="2">0.23 Ω</MathLtr>, <MathLtr key="3">4.35 Ω</MathLtr>, <MathLtr key="4">230 Ω</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">R = <Frac num="230²" den="1,000" /> = 52.9 Ω</MathLtr>],
    },
  ],
  renderFormulaAnim: renderCh4FormulaAnim,
  renderExerciseAnim: renderCh4ExerciseAnim,
  renderLabs: ({ animRunning }) => <Chapter4Labs animRunning={animRunning} />,
};
