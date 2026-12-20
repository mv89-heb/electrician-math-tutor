"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CONDUCTOR_MATERIALS,
  calculateConductorResistance,
  calculateOhmCircuit,
  type ConductorMaterialId,
} from "../../lib/electrical-theory-engine";
import styles from "../ChargesFieldsTutor.module.css";
import {
  drawArrow,
  drawBadgeCircle,
  drawFlowDots,
  drawGridBg,
  drawResistorBox,
  isCanvasVisible,
} from "./canvasPrimitives";
import { Frac, MathInline, MathLtr } from "./MathMarkup";
import type { ChapterDefinition } from "./types";

/* =========================================================================
   CHAPTER 2 CANVAS ANIMATIONS (Formulas + Exercises + Interactive Labs)
   ========================================================================= */
function renderCh2FormulaAnim(key: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  if (key === "current") {
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 20;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(22, H / 2);
    ctx.lineTo(158, H / 2);
    ctx.stroke();
    drawFlowDots(ctx, [[24, H / 2], [156, H / 2]], t, 55, 24, "#38bdf8", 4.5);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("כמות מטען Q בשנייה", W - 10, 32);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("I = Q / t (אמפר)", W - 10, 54);
  } else if (key === "ohm") {
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(24, 16, 130, 50);
    drawBadgeCircle(ctx, 24, 41, 13, "#e11d48", "V", 11);
    drawResistorBox(ctx, 89, 16, 46, 18, "R", "#38bdf8");
    drawFlowDots(ctx, [[24, 16], [154, 16], [154, 66], [24, 66], [24, 16]], t, 60, 26, "#fbbf24", 3);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("מתח דוחף, נגד בולם", W - 10, 32);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("I = V / R", W - 10, 54);
  } else if (key === "wire") {
    const h = 16 + Math.sin(t * 2.2) * 5;
    ctx.fillStyle = "#f97316";
    ctx.fillRect(22, H / 2 - h / 2, 132, h);
    ctx.strokeStyle = "#fdba74";
    ctx.strokeRect(22, H / 2 - h / 2, 132, h);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("ארוך יותר ← R גדל", W - 10, 32);
    ctx.fillStyle = "#fdba74";
    ctx.fillText("עבה יותר ← R קטן", W - 10, 54);
  } else if (key === "conductance") {
    const gWidth = 28 + Math.sin(t * 2) * 14;
    ctx.fillStyle = "#0d9488";
    ctx.fillRect(24, H / 2 - 12, gWidth * 2.2, 24);
    drawFlowDots(ctx, [[26, H / 2], [26 + gWidth * 2.1, H / 2]], t, 65, 18, "#99f6e4", 3.5);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("מוליכות G = 1 / R", W - 10, 32);
    ctx.fillStyle = "#5eead4";
    ctx.fillText("נמדדת בסימנס (S)", W - 10, 54);
  }
}

function renderCh2ExerciseAnim(id: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  drawGridBg(ctx, W, H);

  if (id === "2-1" || id === "2-2") {
    const isQ = id === "2-1";
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(35, 55, W - 70, 56, 28);
    ctx.fill();
    ctx.stroke();

    // Cross-section plane
    ctx.strokeStyle = "#f59e0b";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(W / 2, 42);
    ctx.lineTo(W / 2, 124);
    ctx.stroke();
    ctx.setLineDash([]);

    drawFlowDots(ctx, [[45, 83], [W - 45, 83]], t, isQ ? 65 : 42, 26, "#38bdf8", 6);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      isQ ? "Q = 30 C עוברים ב-t = 5 s  ⇒  I = 6 A" : "I = 2 A במשך t = 60 s  ⇒  Q = 120 C",
      W / 2,
      28,
    );
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("חתך המוליך", W / 2, 144);
  } else if (id === "2-3" || id === "2-4" || id === "2-5") {
    const labelMap: Record<string, { v: string; r: string; i: string; speed: number }> = {
      "2-3": { v: "230 V", r: "23 Ω", i: "I = 10 A", speed: 85 },
      "2-4": { v: "V = 36 V", r: "15 Ω", i: "I = 2.4 A", speed: 55 },
      "2-5": { v: "12 V", r: "R = 25 Ω", i: "480 mA", speed: 35 },
    };
    const cfg = labelMap[id];
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    ctx.strokeRect(55, 36, W - 110, H - 72);
    drawFlowDots(
      ctx,
      [
        [55, 36],
        [W - 55, 36],
        [W - 55, H - 36],
        [55, H - 36],
        [55, 36],
      ],
      t,
      cfg.speed,
      28,
      "#38bdf8",
      4,
    );
    drawBadgeCircle(ctx, 55, H / 2, 24, "#e11d48", cfg.v, 10);
    drawResistorBox(ctx, W / 2, 36, 78, 28, cfg.r, "#38bdf8");
    drawArrow(ctx, W - 34, 52, W - 34, 118, "#fbbf24", 3);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(cfg.i, W / 2, H - 14);
  } else if (id === "2-6" || id === "2-7") {
    const isCu = id === "2-6";
    const col = isCu ? "#f97316" : "#94a3b8";
    const wireH = isCu ? 26 : 36;
    ctx.fillStyle = col;
    ctx.fillRect(42, H / 2 - wireH / 2, W - 84, wireH);
    ctx.strokeStyle = "#f8fafc";
    ctx.strokeRect(42, H / 2 - wireH / 2, W - 84, wireH);
    drawFlowDots(ctx, [[46, H / 2], [W - 46, H / 2]], t, 55, 24, "#fef08a", 3.5);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      isCu ? "כבל נחושת: L = 100 m, A = 2.5 mm² ⇒ R = 0.7 Ω" : "כבל אלומיניום: R = 0.56 Ω, A = 4 mm² ⇒ L = 80 m",
      W / 2,
      30,
    );
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(isCu ? "ρ(Cu) = 0.0175 Ω·mm²/m" : "ρ(Al) = 0.028 Ω·mm²/m", W / 2, H - 20);
  } else if (id === "2-9") {
    // 2-9 Current Density J = I / A
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(105, H / 2, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 1.2;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(105 + Math.cos(a) * 16, H / 2 + Math.sin(a) * 16, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    drawArrow(ctx, 152, H / 2, 232, H / 2, "#fbbf24", 4);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("צפיפות זרם: J = I / A = 15 A / 2.5 mm² = 6 A/mm²", W / 2, 26);
    ctx.fillStyle = "#6ee7b7";
    ctx.textAlign = "left";
    ctx.fillText("J = 6 A/mm²", 244, H / 2 + 4);
  } else if (id === "2-10") {
    // 2-10 Temperature Dependence R_T = R_20(1 + alpha * dT)
    const heat = 0.5 + 0.5 * Math.sin(t * 2);
    const barW = 140 + heat * 60;
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(46, 56, 140, 26);
    ctx.fillStyle = `rgb(${Math.round(180 + heat * 65)}, 85, 65)`;
    ctx.fillRect(46, 94, barW, 26);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 11px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("20°C: R₂₀ = 10 Ω", 54, 73);
    ctx.fillText("70°C: R₇₀ = 12 Ω (+20%)", 54, 111);
    ctx.fillStyle = "#fcd34d";
    ctx.textAlign = "center";
    ctx.fillText("סליל נחושת מתחמם ⇒ התנגדותו עולה!", W / 2, 30);
  } else {
    // 2-8 Conductance
    const barW = 110 + Math.sin(t * 2) * 10;
    ctx.fillStyle = "#0d9488";
    ctx.fillRect(50, 62, barW, 44);
    ctx.fillStyle = "#e11d48";
    ctx.fillRect(W - 50 - 95, 62, 95, 44);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("G = 0.25 S", 50 + barW / 2, 88);
    ctx.fillText("R = 4 Ω", W - 50 - 47.5, 88);
    ctx.fillStyle = "#5eead4";
    ctx.fillText("מוליכות והתנגדות הופכיות: G = 1 / R", W / 2, 32);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("I = V · G = 20 · 0.25 = 5 A", W / 2, H - 22);
  }
}

/* =========================================================================
   CHAPTER 2 INTERACTIVE LABS (60fps HTML5 Canvas)
   ========================================================================= */
function Chapter2Labs({ animRunning }: { animRunning: boolean }) {
  const [voltage, setVoltage] = useState(24);
  const [resistance, setResistance] = useState(12);

  const [material, setMaterial] = useState<ConductorMaterialId>("copper");
  const [lengthM, setLengthM] = useState(100);
  const [areaMm2, setAreaMm2] = useState(2.5);

  const ohmCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wireCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const ohmResult = useMemo(() => calculateOhmCircuit(voltage, resistance), [voltage, resistance]);
  const wireResult = useMemo(
    () => calculateConductorResistance(material, lengthM, areaMm2),
    [material, lengthM, areaMm2],
  );

  const liveRef = useRef({ animRunning, voltage, resistance, currentA: ohmResult.currentA, material, lengthM, areaMm2, wireR: wireResult.resistanceOhm });
  useEffect(() => {
    liveRef.current = {
      animRunning,
      voltage,
      resistance,
      currentA: ohmResult.currentA,
      material,
      lengthM,
      areaMm2,
      wireR: wireResult.resistanceOhm,
    };
  }, [animRunning, voltage, resistance, ohmResult.currentA, material, lengthM, areaMm2, wireResult.resistanceOhm]);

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

      // Lab 1: Ohm's Law animated circuit
      const c1 = ohmCanvasRef.current;
      if (c1 && isCanvasVisible(c1)) {
        const ctx = c1.getContext("2d");
        if (ctx) {
          const W = c1.width;
          const H = c1.height;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          ctx.strokeStyle = "#64748b";
          ctx.lineWidth = 4;
          ctx.strokeRect(70, 42, W - 140, H - 84);

          const speed = Math.min(180, cur.currentA * 22);
          const flowColor = cur.currentA > 10 ? "#f43f5e" : cur.currentA > 4 ? "#fbbf24" : "#38bdf8";
          drawFlowDots(
            ctx,
            [
              [70, 42],
              [W - 70, 42],
              [W - 70, H - 42],
              [70, H - 42],
              [70, 42],
            ],
            t,
            speed,
            26,
            flowColor,
            4.5,
          );

          drawBadgeCircle(ctx, 70, H / 2, 28, "#e11d48", `${cur.voltage} V`, 12);
          drawResistorBox(ctx, W / 2, 42, 92, 32, `R = ${cur.resistance} Ω`, "#38bdf8");
          drawBadgeCircle(ctx, W - 70, H / 2, 26, "#0d9488", `${cur.currentA.toFixed(2)}A`, 10);

          ctx.fillStyle = "#e2e8f0";
          ctx.font = "800 13px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("מהירות האלקטרונים מייצגת את עוצמת הזרם I", W / 2, H - 16);
        }
      }

      // Lab 2: Conductor Resistance builder
      const c2 = wireCanvasRef.current;
      if (c2 && isCanvasVisible(c2)) {
        const ctx = c2.getContext("2d");
        if (ctx) {
          const W = c2.width;
          const H = c2.height;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const mat = CONDUCTOR_MATERIALS[cur.material];
          const cableLenPx = 90 + (cur.lengthM / 200) * (W - 150);
          const cableHeightPx = 12 + (cur.areaMm2 / 10) * 44;
          const startX = (W - cableLenPx) / 2;
          const cy = H / 2;

          ctx.fillStyle = mat.color;
          ctx.beginPath();
          ctx.roundRect(startX, cy - cableHeightPx / 2, cableLenPx, cableHeightPx, cableHeightPx / 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.6)";
          ctx.lineWidth = 2;
          ctx.stroke();

          // Cross-section oval on right
          ctx.fillStyle = "rgba(255,255,255,0.28)";
          ctx.beginPath();
          ctx.ellipse(startX + cableLenPx - 6, cy, 7, cableHeightPx / 2, 0, 0, Math.PI * 2);
          ctx.fill();

          const dotSpeed = Math.max(12, Math.min(110, 45 / Math.max(0.2, cur.wireR)));
          drawFlowDots(ctx, [[startX + 10, cy], [startX + cableLenPx - 14, cy]], t, dotSpeed, 24, "#fef08a", 3.5);

          ctx.fillStyle = "#f8fafc";
          ctx.font = "800 13px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`${mat.nameHe}  |  L = ${cur.lengthM} m  |  A = ${cur.areaMm2} mm²`, W / 2, 32);
          ctx.fillStyle = "#38bdf8";
          ctx.fillText(`R = ${cur.wireR.toFixed(3)} Ω`, W / 2, H - 22);
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div>
      {/* LAB 1: OHM'S LAW & ELECTRON FLOW */}
      <section className={styles.simCard}>
        <div className={styles.simHeader}>
          <h3 className={styles.simTitle}>⚡ סימולטור 1: מעבדת חוק אוהם וזרימת הזרם</h3>
          <p className={styles.simSub}>
            שנה את המתח V ואת ההתנגדות R וצפה בזמן אמת במהירות זרימת המטען, בזרם I ובהספק P:
          </p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.sliderRow}>
              <label>
                <span>מתח המקור <MathInline>V</MathInline>:</span>
                <MathLtr>{voltage} V</MathLtr>
              </label>
              <input type="range" min={0} max={230} step={1} value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label>
                <span>התנגדות הצרכן <MathInline>R</MathInline>:</span>
                <MathLtr>{resistance} Ω</MathLtr>
              </label>
              <input type="range" min={1} max={100} step={1} value={resistance} onChange={(e) => setResistance(Number(e.target.value))} />
            </div>
            <div className={styles.readoutBox}>
              <div style={{ marginBottom: 6 }}>
                <MathLtr>
                  I = <Frac num="V" den="R" /> = <Frac num={voltage} den={resistance} /> = {ohmResult.currentA.toFixed(2)} A
                </MathLtr>
              </div>
              <div style={{ color: "#0369a1", fontSize: "0.94rem" }}>
                הספק: <MathLtr>P = {ohmResult.powerW.toFixed(1)} W</MathLtr> &nbsp;|&nbsp; מוליכות:{" "}
                <MathLtr>G = {ohmResult.conductanceS.toFixed(3)} S</MathLtr>
              </div>
            </div>
          </div>

          <div className={styles.canvasStage}>
            <div className={styles.canvasCaptionBar}>
              <span>
                <span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />
                הנפשה חיה (60fps) — זרם במעגל סגור
              </span>
            </div>
            <canvas ref={ohmCanvasRef} className={styles.animCanvas} width={440} height={235} aria-label="סימולטור חוק אוהם" />
          </div>
        </div>
      </section>

      {/* LAB 2: WIRE RESISTANCE BUILDER */}
      <section className={styles.simCard}>
        <div className={styles.simHeader}>
          <h3 className={styles.simTitle}>🧵 סימולטור 2: בונה המוליך והתנגדות כבל (R = ρ·L/A)</h3>
          <p className={styles.simSub}>
            בחר סוג חומר, שנה את אורך הכבל ושטח החתך (ממ״ר) וצפה בהשפעה על ההתנגדות:
          </p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.btnRow}>
              {(["copper", "aluminum", "nichrome"] as ConductorMaterialId[]).map((matId) => (
                <button
                  key={matId}
                  type="button"
                  className={`${styles.actionBtn} ${material === matId ? "" : styles.actionBtnSecondary}`}
                  onClick={() => setMaterial(matId)}
                >
                  {CONDUCTOR_MATERIALS[matId].nameHe}
                </button>
              ))}
            </div>
            <div className={styles.sliderRow}>
              <label>
                <span>אורך המוליך <MathInline>L</MathInline>:</span>
                <MathLtr>{lengthM} m</MathLtr>
              </label>
              <input type="range" min={10} max={200} step={5} value={lengthM} onChange={(e) => setLengthM(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label>
                <span>שטח חתך <MathInline>A</MathInline> (ממ״ר):</span>
                <MathLtr>{areaMm2} mm²</MathLtr>
              </label>
              <input type="range" min={0.5} max={10} step={0.5} value={areaMm2} onChange={(e) => setAreaMm2(Number(e.target.value))} />
            </div>
            <div className={styles.readoutBox}>
              <div style={{ marginBottom: 5 }}>
                <MathLtr>
                  R = <Frac num={`${wireResult.rho} · ${lengthM}`} den={areaMm2} /> = {wireResult.resistanceOhm.toFixed(3)} Ω
                </MathLtr>
              </div>
              <div style={{ color: "#0d9488", fontSize: "0.92rem" }}>
                מוליכות הכבל: <MathLtr>G = {wireResult.conductanceSiemens.toFixed(2)} S</MathLtr>
              </div>
            </div>
          </div>

          <div className={styles.canvasStage}>
            <div className={styles.canvasCaptionBar}>
              <span>
                <span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />
                גאומטריית המוליך וזרימת הזרם בזמן אמת
              </span>
            </div>
            <canvas ref={wireCanvasRef} className={styles.animCanvas} width={440} height={235} aria-label="סימולטור התנגדות מוליך" />
          </div>
        </div>
      </section>
    </div>
  );
}

/* =========================================================================
   CHAPTER 2 FULL DEFINITION
   ========================================================================= */
export const CHAPTER_2_OHMS_LAW: ChapterDefinition = {
  chapterId: "ohms-law",
  chapterNumber: 2,
  shortTitle: "מתח, זרם, התנגדות וחוק אוהם",
  fullTitle: "פרק 2: מתח, זרם, התנגדות, מוליך וחוק אוהם",
  badgeText: "תרגילים 2-1 עד 2-10",
  notebookTabLabel: "מחברת פתרונות (2-1 עד 2-10)",
  quizBannerTitle: "מבחן תרגול מסכם (תרגילים 2-1 עד 2-8)",
  decisionCards: [
    {
      color: "#0d9488",
      question: "1. נתונים מטען Q וזמן t, ושואלים מה הזרם I?",
      equation: <MathLtr>I = <Frac num="Q" den="t" /></MathLtr>,
      exercisesHint: "מתאים לשאלות: 2-1, 2-2",
    },
    {
      color: "#0284c7",
      question: "2. נתונים שניים מתוך V, I, R וצריך למצוא את השלישי?",
      equation: <MathLtr>V = I · R</MathLtr>,
      exercisesHint: "מתאים לשאלות: 2-3, 2-4, 2-5",
    },
    {
      color: "#d97706",
      question: "3. נתונים חומר (נחושת/אלומיניום), אורך L וחתך A של כבל?",
      equation: <MathLtr>R = ρ · <Frac num="L" den="A" /></MathLtr>,
      exercisesHint: "מתאים לשאלות: 2-6, 2-7",
    },
    {
      color: "#e11d48",
      question: "4. שואלים על מוליכות חשמלית G ביחידות סימנס (S)?",
      equation: <MathLtr>G = <Frac num="1" den="R" /></MathLtr>,
      exercisesHint: "מתאים לשאלה: 2-8",
    },
  ],
  constantsRows: [
    {
      name: "התנגדות סגולית של נחושת (20°C)",
      symbol: <MathLtr>ρ<sub>Cu</sub></MathLtr>,
      value: <MathLtr>0.0175 <Frac num="Ω·mm²" den="m" /></MathLtr>,
      note: "המוליך הנפוץ ביותר בכבלי חשמל ביתיים ותעשייתיים.",
    },
    {
      name: "התנגדות סגולית של אלומיניום (20°C)",
      symbol: <MathLtr>ρ<sub>Al</sub></MathLtr>,
      value: <MathLtr>0.028 <Frac num="Ω·mm²" den="m" /></MathLtr>,
      note: "קל וזול יותר מנחושת, נפוץ בקווי הזנה ראשיים ומתח גבוה.",
    },
    {
      name: "המרת מיליאמפר לאמפר",
      symbol: <MathLtr>mA → A</MathLtr>,
      value: <MathLtr>1 mA = 10<sup>-3</sup> A = 0.001 A</MathLtr>,
      note: <>מחלקים ב-1,000. למשל: <MathInline>480 mA = 0.48 A</MathInline>.</>,
    },
    {
      name: "המרת קילואוהם לאוהם",
      symbol: <MathLtr>kΩ → Ω</MathLtr>,
      value: <MathLtr>1 kΩ = 10<sup>3</sup> Ω = 1,000 Ω</MathLtr>,
      note: <>כופלים ב-1,000. למשל: <MathInline>2.2 kΩ = 2,200 Ω</MathInline>.</>,
    },
    {
      name: "יחידות חתך מוליך בכבלים",
      symbol: <MathLtr>A</MathLtr>,
      value: <MathLtr>mm²</MathLtr>,
      note: <>כשמציבים <MathInline>ρ</MathInline> ב-<MathInline>Ω·mm²/m</MathInline>, מציבים את <MathInline>L</MathInline> במטרים ואת <MathInline>A</MathInline> בממ״ר ישירות!</>,
    },
  ],
  formulas: [
    {
      id: "f2-current",
      badge: "נוסחה 1",
      color: "#0d9488",
      animKey: "current",
      title: "הגדרת הזרם החשמלי (קצב מעבר מטען)",
      eq: <MathLtr>I = <Frac num="Q" den="t" /></MathLtr>,
      unit: <>אמפר (<MathInline>A = C/s</MathInline>)</>,
      isolated: <><MathLtr>Q = I · t</MathLtr>{" | "}<MathLtr>t = <Frac num="Q" den="I" /></MathLtr></>,
      meaning: "הזרם החשמלי מודד כמה קולונים של מטען עוברים דרך חתך המוליך בכל שנייה אחת.",
      symbols: [
        <span key="1"><MathLtr>I</MathLtr> — עוצמת הזרם החשמלי באמפר (<MathInline>A</MathInline>).</span>,
        <span key="2"><MathLtr>Q</MathLtr> — כמות המטען העובר בקולון (<MathInline>C</MathInline>).</span>,
        <span key="3"><MathLtr>t</MathLtr> — משך הזמן <strong>בשניות</strong> (<MathInline>s</MathInline>).</span>,
      ],
      when: <>כאשר שואלים על כמות מטען העוברת במוליך במשך זמן נתון (שניות/דקות). מילות מפתח: <strong>&quot;מטען עובר בחתך&quot;, &quot;במשך דקה&quot;, &quot;כמה קולון&quot;</strong>.</>,
      exercises: ["2-1", "2-2"],
      pitfall: <><strong>המרת זמן חובה:</strong> תמיד להמיר דקות לשניות (<MathInline>1 min = 60 s</MathInline>) לפני ההצבה!</>,
    },
    {
      id: "f2-ohm",
      badge: "נוסחה 2",
      color: "#0284c7",
      animKey: "ohm",
      title: "חוק אוהם — הקשר בין מתח, זרם והתנגדות",
      eq: <MathLtr>I = <Frac num="V" den="R" /></MathLtr>,
      unit: <>אמפר (<MathInline>A</MathInline>), וולט (<MathInline>V</MathInline>), אוהם (<MathInline>Ω</MathInline>)</>,
      isolated: <><MathLtr>V = I · R</MathLtr>{" | "}<MathLtr>R = <Frac num="V" den="I" /></MathLtr></>,
      meaning: "הזרם בנגד ליניארי ישר-יחס למתח שעליו והפוך-יחס להתנגדותו. הגדלת המתח מגדילה את הזרם; הגדלת ההתנגדות מקטינה אותו.",
      symbols: [
        <span key="1"><MathLtr>V</MathLtr> (או <MathInline>U</MathInline>) — המתח על הרכיב בוולט (<MathInline>V</MathInline>).</span>,
        <span key="2"><MathLtr>I</MathLtr> — הזרם הזורם דרכו באמפר (<MathInline>A</MathInline>).</span>,
        <span key="3"><MathLtr>R</MathLtr> — ההתנגדות החשמלית באוהם (<MathInline>Ω</MathInline>).</span>,
      ],
      when: <>כאשר נתונים שני גדלים מתוך מתח, זרם והתנגדות על צרכן או מעגל פשוט. מילות מפתח: <strong>&quot;מחובר למתח&quot;, &quot;מה הזרם בצרכן&quot;, &quot;מה התנגדות הנגד&quot;</strong>.</>,
      exercises: ["2-3", "2-4", "2-5"],
      pitfall: <><strong>זהירות עם תחיליות:</strong> אל תחלקו וולט במיליאמפר! המירו קודם <MathInline>mA → A</MathInline> ו-<MathInline>kΩ → Ω</MathInline>.</>,
    },
    {
      id: "f2-wire",
      badge: "נוסחה 3",
      color: "#d97706",
      animKey: "wire",
      title: "התנגדות מוליך (חוק פוייה)",
      eq: <MathLtr>R = ρ · <Frac num="L" den="A" /></MathLtr>,
      unit: <>אוהם (<MathInline>Ω</MathInline>)</>,
      isolated: <><MathLtr>L = <Frac num="R · A" den="ρ" /></MathLtr>{" | "}<MathLtr>A = <Frac num="ρ · L" den="R" /></MathLtr></>,
      meaning: "התנגדות כבל תלויה בחומר ממנו הוא עשוי (ρ), גדלה ככל שהוא ארוך יותר (L) וקטנה ככל ששטח החתך שלו עבה יותר (A).",
      symbols: [
        <span key="1"><MathLtr>ρ</MathLtr> — התנגדות סגולית של החומר (<MathInline>Ω·mm²/m</MathInline>).</span>,
        <span key="2"><MathLtr>L</MathLtr> — אורך המוליך במטרים (<MathInline>m</MathInline>).</span>,
        <span key="3"><MathLtr>A</MathLtr> — שטח החתך בממ״ר (<MathInline>mm²</MathInline>).</span>,
      ],
      when: <>כאשר מופיעים בשאלה כבל נחושת או אלומיניום, אורך במטרים ושטח חתך בממ״ר. מילות מפתח: <strong>&quot;כבל נחושת&quot;, &quot;שטח חתך ממ״ר&quot;, &quot;התנגדות סגולית&quot;</strong>.</>,
      exercises: ["2-6", "2-7"],
      pitfall: <><strong>כבל דו-גידי (הלוך ושוב):</strong> אם השאלה מדברת על קו הזנה דו-גידי למרחק 50 מ׳, אורך המוליך הכולל שהזרם עובר הוא <MathInline>2 × 50 = 100 m</MathInline>!</>,
    },
    {
      id: "f2-cond",
      badge: "נוסחה 4",
      color: "#e11d48",
      animKey: "conductance",
      title: "מוליכות חשמלית (הופכי ההתנגדות)",
      eq: <MathLtr>G = <Frac num="1" den="R" /></MathLtr>,
      unit: <>סימנס (<MathInline>S</MathInline>)</>,
      isolated: <><MathLtr>R = <Frac num="1" den="G" /></MathLtr>{" | "}<MathLtr>I = V · G</MathLtr></>,
      meaning: "המוליכות מתארת עד כמה קל לזרם לעבור דרך הרכיב — היא בדיוק ההופכי של ההתנגדות.",
      symbols: [
        <span key="1"><MathLtr>G</MathLtr> — מוליכות חשמלית בסימנס (<MathInline>S</MathInline>).</span>,
        <span key="2"><MathLtr>R</MathLtr> — התנגדות באוהם (<MathInline>Ω</MathInline>).</span>,
      ],
      when: <>כאשר נתונה מוליכות בסימנס או בחישוב ענפים מקביליים (<MathInline>G_T = G_1 + G_2</MathInline>).</>,
      exercises: ["2-8"],
      pitfall: <><strong>לא לבלבל:</strong> סימנס (<MathInline>S</MathInline>) למוליכות לעומת שנייה (<MathInline>s</MathInline>) לזמן או הספק מדומה (<MathInline>S</MathInline> ב-VA).</>,
    },
  ],
  exercises: [
    {
      id: "2-1",
      topic: "זרם ומטען",
      title: "חישוב עוצמת זרם מתוך מטען וזמן",
      statement: "דרך חתך של מוליך עוברים 30 קולון במשך 5 שניות. מהי עוצמת הזרם במוליך?",
      approach: "הנתונים הם מטען בקולון וזמן בשניות — מציבים ישירות בהגדרת הזרם I = Q / t.",
      animCaption: "זרימת 30 C דרך חתך המוליך ב-5 שניות",
      given: [<MathLtr key="1">Q = 30 C</MathLtr>, <MathLtr key="2">t = 5 s</MathLtr>, <MathLtr key="3">I = ?</MathLtr>],
      steps: [
        { label: "שלב 1 — נוסחת הזרם:", content: <MathLtr>I = <Frac num="Q" den="t" /></MathLtr> },
        { label: "שלב 2 — הצבה וחישוב:", content: <MathLtr>I = <Frac num="30" den="5" /> = 6 A</MathLtr> },
      ],
      finalAnswer: <MathLtr>I = 6 A</MathLtr>,
    },
    {
      id: "2-2",
      topic: "זרם ומטען",
      title: "כמות המטען העוברת במוליך בדקה",
      statement: "בנורה זורם זרם קבוע של 2 A במשך דקה אחת. מהי כמות המטען החשמלי שעברה בנורה?",
      approach: "ממירים דקה אחת ל-60 שניות ומבודדים את המטען Q = I · t.",
      animCaption: "זרם 2 A למשך 60 שניות מצטבר ל-120 C",
      given: [<MathLtr key="1">I = 2 A</MathLtr>, <MathLtr key="2">t = 1 min = 60 s</MathLtr>, <MathLtr key="3">Q = ?</MathLtr>],
      steps: [
        { label: "שלב 1 — בידוד המטען Q:", content: <MathLtr>Q = I · t</MathLtr> },
        { label: "שלב 2 — הצבה וחישוב:", content: <MathLtr>Q = 2 · 60 = 120 C</MathLtr> },
      ],
      finalAnswer: <MathLtr>Q = 120 C</MathLtr>,
    },
    {
      id: "2-3",
      topic: "חוק אוהם",
      title: "חישוב זרם בצרכן המחובר לרשת 230V",
      statement: "גוף חימום בעל התנגדות של 23 Ω מחובר למקור מתח של 230 V. מהו הזרם הזורם בו?",
      approach: "נתונים המתח וההתנגדות ביחידות בסיס — מחלקים מתח בהתנגדות לפי חוק אוהם.",
      animCaption: "מעגל 230 V עם גוף חימום 23 Ω ← זרם 10 A",
      given: [<MathLtr key="1">V = 230 V</MathLtr>, <MathLtr key="2">R = 23 Ω</MathLtr>, <MathLtr key="3">I = ?</MathLtr>],
      steps: [
        { label: "שלב 1 — חוק אוהם:", content: <MathLtr>I = <Frac num="V" den="R" /></MathLtr> },
        { label: "שלב 2 — הצבה וחישוב:", content: <MathLtr>I = <Frac num="230" den="23" /> = 10 A</MathLtr> },
      ],
      finalAnswer: <MathLtr>I = 10 A</MathLtr>,
    },
    {
      id: "2-4",
      topic: "חוק אוהם",
      title: "חישוב המתח הדרוש להזרמת זרם בנגד",
      statement: "בנגד של 15 Ω זורם זרם של 2.4 A. מהו המתח הנופל על הנגד?",
      approach: "מבודדים את המתח מתוך חוק אוהם: V = I · R.",
      animCaption: "נגד 15 Ω עם זרם 2.4 A ← מתח 36 V",
      given: [<MathLtr key="1">R = 15 Ω</MathLtr>, <MathLtr key="2">I = 2.4 A</MathLtr>, <MathLtr key="3">V = ?</MathLtr>],
      steps: [
        { label: "שלב 1 — בידוד המתח:", content: <MathLtr>V = I · R</MathLtr> },
        { label: "שלב 2 — הצבה וחישוב:", content: <MathLtr>V = 2.4 · 15 = 36 V</MathLtr> },
      ],
      finalAnswer: <MathLtr>V = 36 V</MathLtr>,
    },
    {
      id: "2-5",
      topic: "חוק אוהם והמרות",
      title: "מציאת התנגדות כאשר הזרם נתון במיליאמפר",
      statement: "סליל של ממסר מחובר למתח של 12 V וצורך זרם של 480 mA. מהי התנגדות הסליל?",
      approach: "קודם ממירים 480 mA לאמפר (0.48 A), ורק אז מציבים בנוסחה R = V / I.",
      animCaption: "המרת 480 mA ל-0.48 A ← התנגדות 25 Ω",
      given: [<MathLtr key="1">V = 12 V</MathLtr>, <MathLtr key="2">I = 480 mA = 0.48 A</MathLtr>, <MathLtr key="3">R = ?</MathLtr>],
      steps: [
        { label: "שלב 1 — המרת הזרם לאמפר:", content: <MathLtr>I = <Frac num="480" den="1,000" /> = 0.48 A</MathLtr> },
        { label: "שלב 2 — בידוד ההתנגדות והצבה:", content: <MathLtr>R = <Frac num="V" den="I" /> = <Frac num="12" den="0.48" /> = 25 Ω</MathLtr> },
      ],
      finalAnswer: <MathLtr>R = 25 Ω</MathLtr>,
    },
    {
      id: "2-6",
      topic: "התנגדות מוליך",
      title: "חישוב התנגדות כבל נחושת לפי אורך וחתך",
      statement: "חשבו את ההתנגדות של מוליך נחושת באורך 100 מטר ובשטח חתך של 2.5 ממ״ר (ρ = 0.0175 Ω·mm²/m).",
      approach: "היחידות תואמות בדיוק (מטר וממ״ר), לכן מציבים ישירות בנוסחת התנגדות מוליך R = ρ · L / A.",
      animCaption: "כבל נחושת 100 m בחתך 2.5 mm² ← 0.7 Ω",
      given: [
        <MathLtr key="1">ρ = 0.0175 <Frac num="Ω·mm²" den="m" /></MathLtr>,
        <MathLtr key="2">L = 100 m</MathLtr>,
        <MathLtr key="3">A = 2.5 mm²</MathLtr>,
      ],
      steps: [
        { label: "שלב 1 — נוסחת התנגדות מוליך:", content: <MathLtr>R = ρ · <Frac num="L" den="A" /></MathLtr> },
        { label: "שלב 2 — הצבה וחישוב:", content: <MathLtr>R = 0.0175 · <Frac num="100" den="2.5" /> = <Frac num="1.75" den="2.5" /> = 0.7 Ω</MathLtr> },
      ],
      finalAnswer: <MathLtr>R = 0.7 Ω</MathLtr>,
    },
    {
      id: "2-7",
      topic: "התנגדות מוליך",
      title: "מציאת אורך מוליך אלומיניום מתוך התנגדותו",
      statement: "מוליך אלומיניום בשטח חתך 4 ממ״ר נמדד בהתנגדות של 0.56 Ω. מהו אורכו? (ρ = 0.028 Ω·mm²/m)",
      approach: "מבודדים את האורך L מתוך R = ρ·L/A ומקבלים L = (R·A)/ρ.",
      animCaption: "בידוד האורך L בכבל אלומיניום ← 80 מטר",
      given: [
        <MathLtr key="1">R = 0.56 Ω</MathLtr>,
        <MathLtr key="2">A = 4 mm²</MathLtr>,
        <MathLtr key="3">ρ = 0.028 <Frac num="Ω·mm²" den="m" /></MathLtr>,
      ],
      steps: [
        { label: "שלב 1 — בידוד האורך L:", content: <MathLtr>L = <Frac num="R · A" den="ρ" /></MathLtr> },
        { label: "שלב 2 — הצבה וחישוב:", content: <MathLtr>L = <Frac num="0.56 · 4" den="0.028" /> = <Frac num="2.24" den="0.028" /> = 80 m</MathLtr> },
      ],
      finalAnswer: <MathLtr>L = 80 m</MathLtr>,
    },
    {
      id: "2-8",
      topic: "מוליכות חשמלית",
      title: "חישוב מוליכות וזרם מנגד של 4 Ω",
      statement: "נתון נגד של 4 Ω המחובר למתח של 20 V. מצאו את מוליכותו G בסימנס ואת הזרם I דרכו בעזרת המוליכות.",
      approach: "מחשבים G = 1/R ואז כופלים במתח I = V · G (זהה ל-V/R).",
      animCaption: "מוליכות G = 0.25 S הופכית להתנגדות R = 4 Ω",
      given: [<MathLtr key="1">R = 4 Ω</MathLtr>, <MathLtr key="2">V = 20 V</MathLtr>],
      steps: [
        { label: "שלב 1 — חישוב המוליכות G:", content: <MathLtr>G = <Frac num="1" den="R" /> = <Frac num="1" den="4" /> = 0.25 S</MathLtr> },
        { label: "שלב 2 — חישוב הזרם בעזרת המוליכות:", content: <MathLtr>I = V · G = 20 · 0.25 = 5 A</MathLtr> },
      ],
      finalAnswer: <><MathLtr>G = 0.25 S</MathLtr>{" | "}<MathLtr>I = 5 A</MathLtr></>,
    },
    {
      id: "2-9",
      topic: "צפיפות זרם",
      title: "חישוב צפיפות זרם במוליך נחושת (J = I / A)",
      statement: "דרך מוליך נחושת בשטח חתך 2.5 ממ״ר זורם זרם של 15 A. מהי צפיפות הזרם J במוליך?",
      approach: "מחלקים את הזרם באמפר בשטח החתך בממ״ר. זהו מדד ישיר לעומס התרמי על המוליך.",
      animCaption: "חתך 2.5 mm² הנושא 15 A ← צפיפות זרם 6 A/mm²",
      given: [<MathLtr key="1">I = 15 A</MathLtr>, <MathLtr key="2">A = 2.5 mm²</MathLtr>, <MathLtr key="3">J = ?</MathLtr>],
      steps: [
        { label: "שלב 1 — נוסחת צפיפות זרם:", content: <MathLtr>J = <Frac num="I" den="A" /></MathLtr> },
        { label: "שלב 2 — הצבה וחישוב:", content: <MathLtr>J = <Frac num="15 A" den="2.5 mm²" /> = 6 <Frac num="A" den="mm²" /></MathLtr> },
      ],
      finalAnswer: <MathLtr>J = 6 A/mm²</MathLtr>,
    },
    {
      id: "2-10",
      topic: "השפעת טמפרטורה על התנגדות",
      title: "שינוי התנגדות סליל נחושת בעליית טמפרטורה",
      statement: "התנגדות ליפוף נחושת (α = 0.004 1/°C) בטמפרטורת 20°C היא 10 Ω. מה תהיה התנגדותו בעבודה בטמפרטורה של 70°C?",
      approach: "מחשבים את הפרש הטמפרטורה ΔT = 70 − 20 = 50°C ומציבים בנוסחת R_T = R₂₀ · (1 + α · ΔT).",
      animCaption: "סליל נחושת ב-20°C (10 Ω) מתחמם ל-70°C (12 Ω)",
      given: [
        <MathLtr key="1">R<sub>20</sub> = 10 Ω</MathLtr>,
        <MathLtr key="2">α = 0.004 1/°C</MathLtr>,
        <MathLtr key="3">ΔT = 70 − 20 = 50°C</MathLtr>,
      ],
      steps: [
        { label: "שלב 1 — נוסחת תלות בטמפרטורה:", content: <MathLtr>R<sub>T</sub> = R<sub>20</sub> · [1 + α · (T − 20)]</MathLtr> },
        { label: "שלב 2 — הצבה וחישוב:", content: <MathLtr>R<sub>70</sub> = 10 · (1 + 0.004 · 50) = 10 · 1.2 = 12 Ω</MathLtr> },
      ],
      finalAnswer: <MathLtr>R<sub>70</sub> = 12 Ω</MathLtr>,
    },
  ],
  quiz: [
    {
      id: "q2-1",
      tag: "שאלה 2-1",
      question: "דרך מוליך עוברים 30 קולון במשך 5 שניות. מהו הזרם במוליך?",
      options: [<MathLtr key="1">6 A</MathLtr>, <MathLtr key="2">150 A</MathLtr>, <MathLtr key="3">0.167 A</MathLtr>, <MathLtr key="4">25 A</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">I = <Frac num="Q" den="t" /> = <Frac num="30" den="5" /> = 6 A</MathLtr>],
    },
    {
      id: "q2-2",
      tag: "שאלה 2-2",
      question: "זרם של 2 A זורם במשך דקה אחת. כמה מטען עבר במוליך?",
      options: [<MathLtr key="1">120 C</MathLtr>, <MathLtr key="2">2 C</MathLtr>, <MathLtr key="3">30 C</MathLtr>, <MathLtr key="4">60 C</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">t = 60 s ⇒ Q = I · t = 2 · 60 = 120 C</MathLtr>],
    },
    {
      id: "q2-3",
      tag: "שאלה 2-3",
      question: "גוף חימום של 23 Ω מחובר למתח 230 V. מהו הזרם בו?",
      options: [<MathLtr key="1">10 A</MathLtr>, <MathLtr key="2">0.1 A</MathLtr>, <MathLtr key="3">5,290 A</MathLtr>, <MathLtr key="4">207 A</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">I = <Frac num="230" den="23" /> = 10 A</MathLtr>],
    },
    {
      id: "q2-4",
      tag: "שאלה 2-4",
      question: "בנגד של 15 Ω זורם זרם של 2.4 A. מהו המתח עליו?",
      options: [<MathLtr key="1">36 V</MathLtr>, <MathLtr key="2">6.25 V</MathLtr>, <MathLtr key="3">17.4 V</MathLtr>, <MathLtr key="4">3.6 V</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">V = I · R = 2.4 · 15 = 36 V</MathLtr>],
    },
    {
      id: "q2-5",
      tag: "שאלה 2-5",
      question: <>ממסר מחובר ל-<MathInline>12 V</MathInline> וצורך <MathInline>480 mA</MathInline>. מהי התנגדותו?</>,
      options: [<MathLtr key="1">25 Ω</MathLtr>, <MathLtr key="2">0.025 Ω</MathLtr>, <MathLtr key="3">40 Ω</MathLtr>, <MathLtr key="4">5.76 Ω</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">I = 0.48 A ⇒ R = <Frac num="12" den="0.48" /> = 25 Ω</MathLtr>],
    },
    {
      id: "q2-6",
      tag: "שאלה 2-6",
      question: <>מהי התנגדות מוליך נחושת (<MathInline>ρ = 0.0175</MathInline>) באורך <MathInline>100 m</MathInline> ובחתך <MathInline>2.5 mm²</MathInline>?</>,
      options: [<MathLtr key="1">0.7 Ω</MathLtr>, <MathLtr key="2">4.375 Ω</MathLtr>, <MathLtr key="3">7 Ω</MathLtr>, <MathLtr key="4">0.07 Ω</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">R = 0.0175 · <Frac num="100" den="2.5" /> = 0.7 Ω</MathLtr>],
    },
    {
      id: "q2-7",
      tag: "שאלה 2-7",
      question: <>אם מכפילים את שטח החתך של כבל פי 2 (באותו אורך וחומר), מה קורה להתנגדותו?</>,
      options: ["קטנה פי 2", "גדלה פי 2", "קטנה פי 4", "נשארת ללא שינוי"],
      correct: 0,
      explanation: [<>לפי <MathLtr>R = ρ · <Frac num="L" den="A" /></MathLtr>, ההתנגדות הפוכה לשטח החתך <MathInline>A</MathInline>, לכן הכפלת החתך מקטינה את <MathInline>R</MathInline> בחצי.</>],
    },
    {
      id: "q2-8",
      tag: "שאלה 2-8",
      question: <>מהי המוליכות <MathInline>G</MathInline> של נגד בן <MathInline>4 Ω</MathInline>?</>,
      options: [<MathLtr key="1">0.25 S</MathLtr>, <MathLtr key="2">4 S</MathLtr>, <MathLtr key="3">0.4 S</MathLtr>, <MathLtr key="4">16 S</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">G = <Frac num="1" den="R" /> = <Frac num="1" den="4" /> = 0.25 S</MathLtr>],
    },
  ],
  renderFormulaAnim: renderCh2FormulaAnim,
  renderExerciseAnim: renderCh2ExerciseAnim,
  renderLabs: ({ animRunning }) => <Chapter2Labs animRunning={animRunning} />,
};
