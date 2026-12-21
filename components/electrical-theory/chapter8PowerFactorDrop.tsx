"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CONDUCTOR_MATERIALS,
  solveCableVoltageDrop,
  solvePowerFactorCorrection,
  type ConductorMaterialId,
} from "../../lib/electrical-theory-engine";
import styles from "../ChargesFieldsTutor.module.css";
import {
  drawArrow,
  drawGridBg,
  drawResistorBox,
  isCanvasVisible,
  prepareHiDpiCanvas,
} from "./canvasPrimitives";
import { Frac, MathInline, MathLtr } from "./MathMarkup";
import type { ChapterDefinition } from "./types";

function renderCh8FormulaAnim(key: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = prepareHiDpiCanvas(canvas, 300, 82);
  if (!ctx) return;
  const W = 300;
  const H = 82;
  ctx.clearRect(0, 0, W, H);

  if (key === "pfc" || key === "cap-size") {
    const shrink = 0.5 + 0.5 * Math.sin(t * 2);
    const ox = 20;
    const oy = 68;
    drawArrow(ctx, ox, oy, ox + 86, oy, "#10b981", 2.5);
    drawArrow(ctx, ox + 86, oy, ox + 86, oy - 48, "rgba(251,191,36,0.35)", 2);
    drawArrow(ctx, ox + 86, oy, ox + 86, oy - (16 + shrink * 30), "#2dd4bf", 3);
    drawArrow(ctx, ox, oy, ox + 86, oy - (16 + shrink * 30), "#38bdf8", 3);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(key === "pfc" ? "קבל מקטין Q ומעלה cos φ" : "חישוב קיבול סוללת קבלים", W - 10, 32);
    ctx.fillStyle = "#5eead4";
    ctx.fillText(key === "pfc" ? "Q_c = P(tan φ₁ - tan φ₂)" : "C = Q_c / (2πfU²)", W - 10, 54);
  } else if (key === "vdrop") {
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(18, 22, 34, 42);
    ctx.fillStyle = "#10b981";
    ctx.fillRect(88, 28, 34, 36);
    drawArrow(ctx, 54, 42, 84, 42, "#fbbf24", 2.5);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("מפל מתח מותר בכבל", W - 10, 32);
    ctx.fillStyle = "#fde047";
    ctx.fillText("ΔU% ≤ 3% (תאורה) / 5%", W - 10, 54);
  } else {
    drawResistorBox(ctx, 74, 41, 78, 32, "V_th + R_th", "#a855f7");
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("שקול תבנין לרשת מורכבת", W - 10, 32);
    ctx.fillStyle = "#d8b4fe";
    ctx.fillText("מקור אחד + נגד אחד", W - 10, 54);
  }
}

function renderCh8ExerciseAnim(id: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = prepareHiDpiCanvas(canvas, 380, 175);
  if (!ctx) return;
  const W = 380;
  const H = 175;
  ctx.clearRect(0, 0, W, H);
  drawGridBg(ctx, W, H);

  if (id === "8-1" || id === "8-2") {
    const ox = 72;
    const oy = 136;
    const anim = 0.5 + 0.5 * Math.sin(t * 1.8);
    drawArrow(ctx, ox, oy, ox + 150, oy, "#10b981", 3.5);
    drawArrow(ctx, ox + 150, oy, ox + 150, oy - 96, "rgba(244,63,94,0.45)", 2.5);
    drawArrow(ctx, ox + 150, oy, ox + 150, oy - (32 + anim * 58), "#2dd4bf", 3.5);
    drawArrow(ctx, ox, oy, ox + 150, oy - (32 + anim * 58), "#38bdf8", 3.5);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      id === "8-1" ? "שיפור cos φ מ-0.7 ל-0.95 (P = 10 kW) ⇒ Q_c ≈ 6.92 kVAr" : "חישוב קבל ל-6.92 kVAr ב-230 V ⇒ C ≈ 416 μF",
      W / 2,
      24,
    );
  } else if (id === "8-3" || id === "8-4") {
    const pct = id === "8-3" ? 3.04 : 1.07;
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(42, 64, 80, 68);
    ctx.fillStyle = pct <= 3 ? "#10b981" : "#f59e0b";
    ctx.fillRect(W - 122, 64 + pct * 4, 80, 68 - pct * 4);
    drawArrow(ctx, 128, 96, W - 128, 96, "#fbbf24", 3);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(id === "8-3" ? "לוח 230 V" : "לוח 400 V", 82, 102);
    ctx.fillText(id === "8-3" ? "צרכן 223 V" : "צרכן 395.7 V", W - 82, 104);
    ctx.fillStyle = "#fde047";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.fillText(
      id === "8-3" ? "חד-פאזי 50 m, 2.5 mm², 10 A ⇒ ΔU = 7 V (3.04%)" : "תלת-פאזי 40 m, 4 mm², 16 A ⇒ ΔU = 4.24 V (1.06%)",
      W / 2,
      28,
    );
  } else {
    drawResistorBox(ctx, 120, 86, 84, 34, "R_th = 4 Ω", "#a855f7");
    drawResistorBox(ctx, 260, 86, 84, 34, "R_L = 6 Ω", "#38bdf8");
    drawArrow(ctx, 166, 86, 212, 86, "#fbbf24", 3);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      id === "8-5" ? "תבנין: V_th = 12 V, R_th = 4 Ω ⇒ I_L = 12 / (4+6) = 1.2 A" : "המרת משולש שווה (12 Ω) לכוכב ⇒ R_Y = 12 / 3 = 4 Ω",
      W / 2,
      28,
    );
  }
}

function Chapter8Labs({ animRunning }: { animRunning: boolean }) {
  const [pKw, setPKw] = useState(10);
  const [cos1, setCos1] = useState(0.7);
  const [cos2, setCos2] = useState(0.95);

  const [sys, setSys] = useState<"single-phase" | "three-phase">("single-phase");
  const [mat, setMat] = useState<ConductorMaterialId>("copper");
  const [lenM, setLenM] = useState(50);
  const [areaMm2, setAreaMm2] = useState(2.5);
  const [curA, setCurA] = useState(10);

  const pfCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dropCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const pfRes = useMemo(
    () => solvePowerFactorCorrection(pKw, cos1, Math.max(cos1, cos2), 230, 50),
    [pKw, cos1, cos2],
  );
  const dropRes = useMemo(
    () => solveCableVoltageDrop(sys, mat, lenM, areaMm2, curA, 1),
    [sys, mat, lenM, areaMm2, curA],
  );

  const liveRef = useRef({ animRunning, pKw, pfRes, dropRes });
  useEffect(() => {
    liveRef.current = { animRunning, pKw, pfRes, dropRes };
  }, [animRunning, pKw, pfRes, dropRes]);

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

      const c1 = pfCanvasRef.current;
      if (c1 && isCanvasVisible(c1)) {
        const ctx = prepareHiDpiCanvas(c1, 440, 230);
        if (ctx) {
          const W = 440;
          const H = 230;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const ox = 72;
          const oy = 186;
          const pPx = 220;
          const maxQ = Math.max(cur.pfRes.qBeforeKvar, 1);
          const q1Px = Math.min(125, (cur.pfRes.qBeforeKvar / maxQ) * 118);
          const q2Px = Math.min(125, (cur.pfRes.qAfterKvar / maxQ) * 118);

          drawArrow(ctx, ox, oy, ox + pPx, oy, "#10b981", 4);
          drawArrow(ctx, ox + pPx, oy, ox + pPx, oy - q1Px, "rgba(244,63,94,0.45)", 3);
          drawArrow(ctx, ox, oy, ox + pPx, oy - q1Px, "rgba(244,63,94,0.45)", 2.5);

          drawArrow(ctx, ox + pPx, oy, ox + pPx, oy - q2Px, "#2dd4bf", 3.5);
          drawArrow(ctx, ox, oy, ox + pPx, oy - q2Px, "#38bdf8", 4);

          // Animated capacitor reduction arrow pointing down
          if (q1Px - q2Px > 8) {
            const bob = Math.sin(t * 3) * 3;
            drawArrow(ctx, ox + pPx + 22, oy - q1Px + bob, ox + pPx + 22, oy - q2Px + bob, "#fbbf24", 3);
          }

          ctx.fillStyle = "#f8fafc";
          ctx.font = "800 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`חיסכון בזרם הקו: ${cur.pfRes.iBeforeA.toFixed(1)} A → ${cur.pfRes.iAfterA.toFixed(1)} A (-${cur.pfRes.currentReductionPct.toFixed(1)}%)`, W / 2, 24);
          ctx.fillStyle = "#6ee7b7";
          ctx.fillText(`P = ${cur.pKw} kW (נשאר קבוע)`, ox + pPx / 2, oy + 20);
          ctx.fillStyle = "#fde047";
          ctx.fillText(`Q_c = ${cur.pfRes.qcRequiredKvar.toFixed(2)} kVAr`, ox + pPx + 66, oy - (q1Px + q2Px) / 2);
        }
      }

      const c2 = dropCanvasRef.current;
      if (c2 && isCanvasVisible(c2)) {
        const ctx = prepareHiDpiCanvas(c2, 440, 220);
        if (ctx) {
          const W = 440;
          const H = 220;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const pct = cur.dropRes.deltaUPct;
          const statusCol = pct <= 3 ? "#10b981" : pct <= 5 ? "#f59e0b" : "#e11d48";
          const fillW = Math.min(360, (pct / 8) * 360);

          // Compliance bar
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(40, 88, 360, 42);
          ctx.fillStyle = statusCol;
          ctx.fillRect(40, 88, fillW, 42);
          ctx.strokeStyle = "#f8fafc";
          ctx.strokeRect(40, 88, 360, 42);

          // 3% and 5% threshold markers
          const x3 = 40 + (3 / 8) * 360;
          const x5 = 40 + (5 / 8) * 360;
          ctx.strokeStyle = "#6ee7b7";
          ctx.beginPath(); ctx.moveTo(x3, 76); ctx.lineTo(x3, 142); ctx.stroke();
          ctx.strokeStyle = "#fde047";
          ctx.beginPath(); ctx.moveTo(x5, 76); ctx.lineTo(x5, 142); ctx.stroke();

          ctx.fillStyle = "#f8fafc";
          ctx.font = "800 13px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`מפל מתח: ΔU = ${cur.dropRes.deltaUV.toFixed(2)} V (${pct.toFixed(2)}%)`, W / 2, 34);
          ctx.fillStyle = "#6ee7b7";
          ctx.font = "700 11px system-ui, sans-serif";
          ctx.fillText("3% תאורה", x3, 68);
          ctx.fillStyle = "#fde047";
          ctx.fillText("5% כוח", x5, 68);
          ctx.fillStyle = statusCol;
          ctx.font = "800 13px system-ui, sans-serif";
          ctx.fillText(
            pct <= 3 ? "✓ תקין לכל מעגל (מתחת ל-3%)" : pct <= 5 ? "⚠️ תקין לכוח בלבד (בין 3% ל-5%)" : "✗ חורג מ-5% — יש להגדיל שטח חתך!",
            W / 2,
            H - 22,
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
          <h3 className={styles.simTitle}>🔋 סימולטור 1: שיפור גורם הספק (cos φ) בעזרת סוללת קבלים</h3>
          <p className={styles.simSub}>ראה כיצד העלאת cos φ ל-0.95 מקטינה את זרם הקו ומפנה קיבולת בשנאי בלי לשנות את העבודה P:</p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.sliderRow}>
              <label><span>הספק פעיל <MathInline>P</MathInline>:</span><MathLtr>{pKw} kW</MathLtr></label>
              <input type="range" min={2} max={50} step={1} value={pKw} onChange={(e) => setPKw(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>גורם הספק התחלתי <MathInline>cos φ₁</MathInline>:</span><MathLtr>{cos1.toFixed(2)}</MathLtr></label>
              <input type="range" min={0.5} max={0.9} step={0.02} value={cos1} onChange={(e) => setCos1(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>גורם הספק רצוי <MathInline>cos φ₂</MathInline>:</span><MathLtr>{cos2.toFixed(2)}</MathLtr></label>
              <input type="range" min={0.85} max={0.99} step={0.01} value={cos2} onChange={(e) => setCos2(Number(e.target.value))} />
            </div>
            <div className={styles.readoutBox}>
              <div><MathLtr>Q<sub>c</sub> = {pfRes.qcRequiredKvar.toFixed(2)} kVAr | C ≈ {pfRes.capacitanceUf.toFixed(0)} μF</MathLtr></div>
              <div style={{ color: "#059669", fontSize: "0.88rem", marginTop: 4 }}>
                זרם הקו ירד ב-<strong>{pfRes.currentReductionPct.toFixed(1)}%</strong>!
              </div>
            </div>
          </div>
          <div className={styles.canvasStage}>
            <div className={styles.canvasCaptionBar}>
              <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />כיווץ משולש ההספקים ע״י הקבל</span>
            </div>
            <canvas ref={pfCanvasRef} className={styles.animCanvas} width={440} height={230} aria-label="סימולטור שיפור גורם הספק" />
          </div>
        </div>
      </section>

      <section className={styles.simCard}>
        <div className={styles.simHeader}>
          <h3 className={styles.simTitle}>📏 סימולטור 2: חישוב מפל מתח בכבל הזנה (ΔU%)</h3>
          <p className={styles.simSub}>בדוק האם כבל עומד בתקן (3% תאורה / 5% כוח) לפי אורך, שטח חתך וזרם:</p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.btnRow}>
              <button type="button" className={`${styles.actionBtn} ${sys === "single-phase" ? "" : styles.actionBtnSecondary}`} onClick={() => setSys("single-phase")}>חד-פאזי (230V)</button>
              <button type="button" className={`${styles.actionBtn} ${sys === "three-phase" ? "" : styles.actionBtnSecondary}`} onClick={() => setSys("three-phase")}>תלת-פאזי (400V)</button>
              <button type="button" className={`${styles.actionBtn} ${styles.actionBtnTeal}`} onClick={() => setMat(mat === "copper" ? "aluminum" : "copper")}>
                {CONDUCTOR_MATERIALS[mat].nameHe}
              </button>
            </div>
            <div className={styles.sliderRow}>
              <label><span>אורך קו <MathInline>L</MathInline>:</span><MathLtr>{lenM} m</MathLtr></label>
              <input type="range" min={10} max={150} step={5} value={lenM} onChange={(e) => setLenM(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>שטח חתך <MathInline>A</MathInline>:</span><MathLtr>{areaMm2} mm²</MathLtr></label>
              <input type="range" min={1.5} max={16} step={0.5} value={areaMm2} onChange={(e) => setAreaMm2(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>זרם <MathInline>I</MathInline>:</span><MathLtr>{curA} A</MathLtr></label>
              <input type="range" min={2} max={40} step={1} value={curA} onChange={(e) => setCurA(Number(e.target.value))} />
            </div>
            <div className={styles.readoutBox}>
              <MathLtr>ΔU = {dropRes.deltaUV.toFixed(2)} V ({dropRes.deltaUPct.toFixed(2)}%)</MathLtr>
            </div>
          </div>
          <div className={styles.canvasStage}>
            <div className={styles.canvasCaptionBar}>
              <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />מד עמידה בתקן מפל מתח (3% / 5%)</span>
            </div>
            <canvas ref={dropCanvasRef} className={styles.animCanvas} width={440} height={220} aria-label="סימולטור מפל מתח בכבל" />
          </div>
        </div>
      </section>
    </div>
  );
}

export const CHAPTER_8_PF_DROP: ChapterDefinition = {
  chapterId: "power-factor-drop",
  chapterNumber: 8,
  shortTitle: "שיפור cos φ, מפל מתח ותבנין",
  fullTitle: "פרק 8: שיפור גורם הספק (cos φ), מפל מתח בכבלים ושקול תבנין",
  badgeText: "תרגילים 8-1 עד 8-7",
  notebookTabLabel: "מחברת פתרונות (8-1 עד 8-7)",
  quizBannerTitle: "מבחן תרגול מסכם (תרגילים 8-1 עד 8-6)",
  decisionCards: [
    { color: "#0d9488", question: "1. מבקשים לשפר cos φ מערך נמוך לערך גבוה בעזרת קבל?", equation: <MathLtr>Q<sub>c</sub> = P(tan φ₁ - tan φ₂)</MathLtr>, exercisesHint: "מתאים לשאלות: 8-1, 8-2" },
    { color: "#0284c7", question: "2. מבקשים למצוא מפל מתח ΔU ו-ΔU% בקו הזנה?", equation: <MathLtr>ΔU<sub>1~</sub> = <Frac num="2·L·I·ρ" den="A" /></MathLtr>, exercisesHint: "מתאים לשאלות: 8-3, 8-4" },
    { color: "#a855f7", question: "3. רוצים לצמצם רשת DC מורכבת למקור יחיד ונגד יחיד?", equation: <MathLtr>I<sub>L</sub> = <Frac num={<>V<sub>th</sub></>} den={<>R<sub>th</sub> + R<sub>L</sub></>} /></MathLtr>, exercisesHint: "מתאים לשאלה: 8-5" },
    { color: "#d97706", question: "4. יש משולש נגדים שווים ורוצים להמיר לכוכב (Y↔Δ)?", equation: <MathLtr>R<sub>Y</sub> = <Frac num={<>R<sub>Δ</sub></>} den="3" /></MathLtr>, exercisesHint: "מתאים לשאלה: 8-6" },
  ],
  constantsRows: [
    { name: "סף גורם הספק נדרש (חברת החשמל)", symbol: <MathLtr>cos φ ≥ 0.92</MathLtr>, value: <MathLtr>tan φ ≤ 0.426</MathLtr>, note: "מתחת ל-0.92 נגבה קנס גורם הספק נמוך מהצרכן התעשייתי." },
    { name: "פקטור מפל מתח חד-פאזי מול תלת-פאזי", symbol: <MathLtr>2 vs √3</MathLtr>, value: <MathLtr>1~: 2·L·I·ρ/A | 3~: √3·L·I·ρ/A</MathLtr>, note: "בחד-פאזי הזרם חוזר במוליך האפס (×2); בתלת-פאזי מאוזן האפס אפס (×√3)." },
  ],
  formulas: [
    {
      id: "f8-pfc", badge: "נוסחה 1", color: "#0d9488", animKey: "pfc",
      title: "הספק ריאקטיבי נדרש לשיפור גורם הספק", eq: <MathLtr>Q<sub>c</sub> = P · (tan φ<sub>1</sub> - tan φ<sub>2</sub>)</MathLtr>, unit: <>kVAr / VAr</>,
      isolated: <MathLtr>tan φ = <Frac num="√(1 - cos²φ)" den="cos φ" /></MathLtr>,
      meaning: "מחושב ההפרש בין ההספק העיוור שלפני הקבל לבין ההספק העיוור המותר אחריו.",
      symbols: [<span key="1"><MathLtr>Q<sub>c</sub></MathLtr> — ההספק הקיבולי הדרוש מסוללת הקבלים.</span>],
      when: <>כאשר משפרים cos φ של מנוע או מפעל מערך התחלתי לערך יעד.</>, exercises: ["8-1"],
      pitfall: <><strong>הקבל לא משנה את P!</strong> הוא משנה רק את Q, וכך מקטין את S ואת זרם הקו I.</>,
    },
    {
      id: "f8-cap", badge: "נוסחה 2", color: "#0284c7", animKey: "cap-size",
      title: "גודל הקבל הדרוש בפאראד (μF)", eq: <MathLtr>C = <Frac num={<>Q<sub>c</sub></>} den={<>2π · f · U<sup>2</sup></>} /></MathLtr>, unit: <>פאראד (<MathInline>F / μF</MathInline>)</>,
      isolated: <MathLtr>Q<sub>c</sub> = 2πfC · U<sup>2</sup></MathLtr>,
      meaning: "מתרגם את ההספק העיוור הנדרש (VAr) לערך הקיבול הפיזי של הקבל במיקרו-פאראד.",
      symbols: [<span key="1"><MathLtr>U</MathLtr> — המתח שעל הקבל (230 V בחד-פאזי, 400 V במשולש תלת-פאזי).</span>],
      when: <>כאשר מבקשים למצוא את הקיבול C של קבל השיפור.</>, exercises: ["8-2"],
      pitfall: <><strong>במשולש תלת-פאזי (400V) נדרש קיבול קטן פי 3</strong> מאשר בכוכב (230V) לאותו Q_c!</>,
    },
    {
      id: "f8-vdrop", badge: "נוסחה 3", color: "#d97706", animKey: "vdrop",
      title: "מפל מתח מעשי בכבלים (חד-פאזי ותלת-פאזי)", eq: <MathLtr>ΔU<sub>1~</sub> = <Frac num="2·L·I·ρ·cos φ" den="A" /> | ΔU<sub>3~</sub> = <Frac num="√3·L·I·ρ·cos φ" den="A" /></MathLtr>, unit: <>וולט (<MathInline>V</MathInline>) ואחוזים (<MathInline>%</MathInline>)</>,
      isolated: <MathLtr>ΔU% = <Frac num="ΔU" den={<>U<sub>n</sub></>} /> · 100%</MathLtr>,
      meaning: "מוודא שהמתח שמגיע לצרכן בקצה כבל ארוך לא צונח יותר מדי.",
      symbols: [<span key="1"><MathLtr>L</MathLtr> — מרחק הקו (כיוון אחד) במטרים; <MathLtr>A</MathLtr> — חתך בממ״ר.</span>],
      when: <>בדיקת תקינות כבל הזנה או בחירת שטח חתך מינימלי.</>, exercises: ["8-3", "8-4"],
      pitfall: <><strong>אל תכפילו את L פעמיים!</strong> הפקטור <MathInline>2</MathInline> בנוסחת החד-פאזי כבר כולל הלוך ושוב.</>,
    },
    {
      id: "f8-thev", badge: "נוסחה 4", color: "#a855f7", animKey: "thevenin",
      title: "משפט תבנין והמרת כוכב–משולש בנגדים", eq: <MathLtr>I<sub>L</sub> = <Frac num={<>V<sub>th</sub></>} den={<>R<sub>th</sub> + R<sub>L</sub></>} /> &nbsp;|&nbsp; R<sub>Y</sub> = <Frac num={<>R<sub>Δ</sub></>} den="3" /></MathLtr>, unit: <>אמפר (<MathInline>A</MathInline>), אוהם (<MathInline>Ω</MathInline>)</>,
      isolated: <MathLtr>R<sub>Δ</sub> = 3 · R<sub>Y</sub></MathLtr>,
      meaning: "משפט תבנין מחליף רשת ליניארית שלמה במקור מתח אחד (V_th) ונגד טורי אחד (R_th) כדי לחשב מהר עומסים משתנים.",
      symbols: [<span key="1"><MathLtr>V<sub>th</sub></MathLtr> — מתח ריקם בין ההדקים; <MathLtr>R<sub>th</sub></MathLtr> — התנגדות שקולה כשהמקורות מנוטרלים.</span>],
      when: <>פתרון רשתות מרובות מקורות או גשרי נגדים (כמו גשר ויטסטון).</>, exercises: ["8-5", "8-6"],
      pitfall: <><strong>בניטרול מקורות למציאת R_th:</strong> מקור מתח מקצרים, ומקור זרם מנתקים!</>,
    },
  ],
  exercises: [
    {
      id: "8-1", topic: "שיפור cos φ", title: "חישוב הספק הקבלים הנדרש (kVAr)",
      statement: "מפעל צורך הספק פעיל P = 10 kW בגורם הספק cos φ₁ = 0.7 (tan φ₁ ≈ 1.02). רוצים לשפר ל-cos φ₂ = 0.95 (tan φ₂ ≈ 0.329). מהו Q_c הנדרש?",
      approach: "מציבים ישירות בנוסחת שיפור גורם ההספק Q_c = P · (tan φ₁ - tan φ₂).",
      animCaption: "כיווץ Q מ-10.2 kVAr ל-3.29 kVAr ← נדרש 6.91 kVAr",
      given: [<MathLtr key="1">P = 10 kW</MathLtr>, <MathLtr key="2">tan φ₁ = 1.02, tan φ₂ = 0.329</MathLtr>],
      steps: [{ label: "הצבה וחישוב:", content: <MathLtr>Q<sub>c</sub> = 10 · (1.02 - 0.329) = 6.91 kVAr</MathLtr> }],
      finalAnswer: <MathLtr>Q<sub>c</sub> ≈ 6.91 kVAr</MathLtr>,
    },
    {
      id: "8-2", topic: "גודל קבל שיפור", title: "חישוב קיבול הקבל ב-μF (רשת 230V / 50Hz)",
      statement: "מהו הקיבול C במיקרו-פאראד הדרוש כדי לספק Q_c = 6,910 VAr ברשת 230 V, 50 Hz?",
      approach: "מציבים ב-C = Q_c / (2πfU²) וממירים למיקרו-פאראד (×10⁶).",
      animCaption: "C = 6,910 / (314.16 · 230²) ≈ 416 μF",
      given: [<MathLtr key="1">Q<sub>c</sub> = 6,910 VAr, U = 230 V, f = 50 Hz</MathLtr>],
      steps: [{ label: "הצבה וחישוב:", content: <MathLtr>C = <Frac num="6,910" den="2π · 50 · 230²" /> ≈ 4.16 × 10<sup>-4</sup> F = 416 μF</MathLtr> }],
      finalAnswer: <MathLtr>C ≈ 416 μF</MathLtr>,
    },
    {
      id: "8-3", topic: "מפל מתח חד-פאזי", title: "בדיקת מפל מתח בקו נחושת חד-פאזי",
      statement: "קו נחושת חד-פאזי (230 V, ρ = 0.0175) באורך 50 מ׳ ובחתך 2.5 ממ״ר מזין עומס אוהמי של 10 A. מהו ΔU ו-ΔU%?",
      approach: "מציבים ΔU = 2·L·I·ρ/A ומחלקים ב-230 V.",
      animCaption: "ΔU = 7 V (3.04%) — מעט מעל 3% לתאורה",
      given: [<MathLtr key="1">L = 50 m, A = 2.5 mm², I = 10 A, ρ = 0.0175</MathLtr>],
      steps: [
        { label: "שלב 1 — מפל המתח בוולט:", content: <MathLtr>ΔU = <Frac num="2 · 50 · 10 · 0.0175" den="2.5" /> = 7 V</MathLtr> },
        { label: "שלב 2 — אחוז מפל המתח:", content: <MathLtr>ΔU% = <Frac num="7" den="230" /> · 100% ≈ 3.04%</MathLtr> },
      ],
      finalAnswer: <><MathLtr>ΔU = 7 V</MathLtr> (<MathLtr>3.04%</MathLtr>)</>,
    },
    {
      id: "8-4", topic: "מפל מתח תלת-פאזי", title: "מפל מתח בקו תלת-פאזי 400 V",
      statement: "קו נחושת תלת-פאזי (400 V) באורך 40 מ׳ ובחתך 4 ממ״ר נושא 16 A (cos φ = 1). מהו ΔU ו-ΔU%?",
      approach: "בתלת-פאזי משתמשים בפקטור √3 ומחלקים ב-400 V.",
      animCaption: "תלת-פאזי 40 m, 4 mm² ← 4.24 V (1.06% — תקין מאוד!)",
      given: [<MathLtr key="1">L = 40 m, A = 4 mm², I = 16 A</MathLtr>],
      steps: [
        { label: "שלב 1 — מפל מתח תלת-פאזי:", content: <MathLtr>ΔU = <Frac num="√3 · 40 · 16 · 0.0175" den="4" /> ≈ 4.85 V</MathLtr> },
        { label: "שלב 2 — אחוז מפל המתח:", content: <MathLtr>ΔU% = <Frac num="4.85" den="400" /> · 100% ≈ 1.21%</MathLtr> },
      ],
      finalAnswer: <><MathLtr>ΔU ≈ 4.85 V</MathLtr> (<MathLtr>1.21%</MathLtr> — תקין ✓)</>,
    },
    {
      id: "8-5", topic: "משפט תבנין", title: "חישוב זרם בעומס מתוך מעגל שקול תבנין",
      statement: "לרשת DC התקבלו ערכי תבנין V_th = 12 V ו-R_th = 4 Ω. מחברים עומס R_L = 6 Ω. מהו הזרם בעומס ומהו ההספק עליו?",
      approach: "ברגע שיש שקול תבנין, העומס מחובר בטור ל-R_th — פשוט מפעילים חוק אוהם!",
      animCaption: "שקול תבנין: 12 V / (4 + 6) Ω = 1.2 A",
      given: [<MathLtr key="1">V<sub>th</sub> = 12 V, R<sub>th</sub> = 4 Ω, R<sub>L</sub> = 6 Ω</MathLtr>],
      steps: [
        { label: "שלב 1 — זרם בעומס:", content: <MathLtr>I<sub>L</sub> = <Frac num="12" den="4 + 6" /> = 1.2 A</MathLtr> },
        { label: "שלב 2 — הספק על העומס:", content: <MathLtr>P<sub>L</sub> = 1.2<sup>2</sup> · 6 = 8.64 W</MathLtr> },
      ],
      finalAnswer: <><MathLtr>I<sub>L</sub> = 1.2 A</MathLtr> | <MathLtr>P<sub>L</sub> = 8.64 W</MathLtr></>,
    },
    {
      id: "8-6", topic: "המרת Y↔Δ", title: "המרת משולש נגדים שווים לכוכב שקול",
      statement: "שלושה נגדים שווים של 12 Ω מחוברים במשולש (Δ). מהו ערך כל נגד בחיבור כוכב (Y) שקול?",
      approach: "במקרה סימטרי פשוט מחלקים ב-3: R_Y = R_Δ / 3.",
      animCaption: "משולש 12 Ω ← כוכב 4 Ω",
      given: [<MathLtr key="1">R<sub>Δ</sub> = 12 Ω</MathLtr>],
      steps: [{ label: "חישוב ההתנגדות בכוכב:", content: <MathLtr>R<sub>Y</sub> = <Frac num="12" den="3" /> = 4 Ω</MathLtr> }],
      finalAnswer: <MathLtr>R<sub>Y</sub> = 4 Ω</MathLtr>,
    },
    {
      id: "8-7", topic: "תכנון קו לקבלים (×1.43)", title: "חישוב זרם תכנון כבל ומבטח לסוללת קבלים",
      statement: "לסוללת קבלים תלת-פאזית לשיפור מקדם הספק זרם נקוב I_n = 30 A. לאיזה זרם תכנון מזערי יש לבחור את כבל ההזנה והמבטח (לפי מקדם 1.43)?",
      approach: "עקב הרמוניות ברשת, סבולת קיבול (+10%) ועליות מתח כופלים את הזרם הנקוב של הקבל ב-1.43.",
      animCaption: "קבלים 30 A × 1.43 = 42.9 A ← מבטח 50 A וכבל מתאים",
      given: [<MathLtr key="1">I<sub>n,C</sub> = 30 A</MathLtr>, <MathLtr key="2">K<sub>cap</sub> = 1.43</MathLtr>],
      steps: [
        { label: "שלב 1 — חישוב זרם התכנון המזערי:", content: <MathLtr>I<sub>design</sub> = 1.43 · 30 = 42.9 A</MathLtr> },
        { label: "שלב 2 — בחירת מבטח תקני מעל 42.9 A:", content: <>בוחרים מבטח <MathLtr>I<sub>n</sub> = 50 A</MathLtr> וכבל המתאים להעמסה רציפה של לפחות 50 A.</> },
      ],
      finalAnswer: <><MathLtr>I<sub>design</sub> = 42.9 A</MathLtr> (מבטח תקני <MathLtr>50 A</MathLtr>)</>,
    },
  ],
  quiz: [
    { id: "q8-1", tag: "שאלה 8-1", question: "מהי מטרת חיבור סוללת קבלים במקביל למפעל השראתי?", options: ["הקטנת Q, העלאת cos φ והקטנת זרם הקו", "הגדלת ההספק הפעיל P", "הגדלת מפל המתח בכבלים", "הפיכת AC ל-DC"], correct: 0, explanation: [<>הקבל מקזז את <MathInline>Q_L</MathInline>, מקטין את <MathInline>S</MathInline> ואת הזרם בקו.</>] },
    { id: "q8-2", tag: "שאלה 8-2", question: "איזה פקטור מופיע בנוסחת מפל המתח בקו חד-פאזי לעומת תלת-פאזי?", options: ["2 בחד-פאזי ו-√3 בתלת-פאזי", "1 בחד-פאזי ו-3 בתלת-פאזי", "√2 בחד-פאזי ו-2 בתלת-פאזי", "זהה בשניהם"], correct: 0, explanation: [<MathLtr key="e">ΔU<sub>1~</sub> = <Frac num="2·L·I·ρ" den="A" /> | ΔU<sub>3~</sub> = <Frac num="√3·L·I·ρ" den="A" /></MathLtr>] },
    { id: "q8-3", tag: "שאלה 8-3", question: "קו נחושת חד-פאזי 50 m, 2.5 mm² נושא 10 A. מהו מפל המתח ΔU?", options: [<MathLtr key="1">7 V</MathLtr>, <MathLtr key="2">3.5 V</MathLtr>, <MathLtr key="3">14 V</MathLtr>, <MathLtr key="4">0.7 V</MathLtr>], correct: 0, explanation: [<MathLtr key="e">ΔU = <Frac num="2 · 50 · 10 · 0.0175" den="2.5" /> = 7 V</MathLtr>] },
    { id: "q8-4", tag: "שאלה 8-4", question: "מהו הערך המינימלי המקובל לגורם ההספק (cos φ) כדי להימנע מקנס?", options: [<MathLtr key="1">0.92</MathLtr>, <MathLtr key="2">0.50</MathLtr>, <MathLtr key="3">0.70</MathLtr>, <MathLtr key="4">0.80</MathLtr>], correct: 0, explanation: [<>הסף המקובל ברשת הוא <MathLtr>cos φ ≥ 0.92</MathLtr>.</>] },
    { id: "q8-5", tag: "שאלה 8-5", question: "לרשת שקול תבנין V_th = 12 V, R_th = 4 Ω ועומס R_L = 6 Ω. מהו הזרם בעומס?", options: [<MathLtr key="1">1.2 A</MathLtr>, <MathLtr key="2">3 A</MathLtr>, <MathLtr key="3">2 A</MathLtr>, <MathLtr key="4">5 A</MathLtr>], correct: 0, explanation: [<MathLtr key="e">I<sub>L</sub> = <Frac num="12" den="4 + 6" /> = 1.2 A</MathLtr>] },
    { id: "q8-6", tag: "שאלה 8-6", question: "שלושה נגדים של 12 Ω במשולש (Δ) שקולים לשלושה נגדים בכוכב (Y) בערך:", options: [<MathLtr key="1">4 Ω</MathLtr>, <MathLtr key="2">36 Ω</MathLtr>, <MathLtr key="3">12 Ω</MathLtr>, <MathLtr key="4">6 Ω</MathLtr>], correct: 0, explanation: [<MathLtr key="e">R<sub>Y</sub> = R<sub>Δ</sub> / 3 = 12 / 3 = 4 Ω</MathLtr>] },
  ],
  renderFormulaAnim: renderCh8FormulaAnim,
  renderExerciseAnim: renderCh8ExerciseAnim,
  renderLabs: ({ animRunning }) => <Chapter8Labs animRunning={animRunning} />,
};
