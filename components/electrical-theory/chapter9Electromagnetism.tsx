"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  calculateLorentzForce,
  solveIdealTransformer,
} from "../../lib/electrical-theory-engine";
import styles from "../ChargesFieldsTutor.module.css";
import {
  drawArrow,
  drawFlowDots,
  drawGridBg,
  isCanvasVisible,
  prepareHiDpiCanvas,
} from "./canvasPrimitives";
import { Frac, MathInline, MathLtr } from "./MathMarkup";
import type { ChapterDefinition } from "./types";

function renderCh9FormulaAnim(key: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = prepareHiDpiCanvas(canvas, 300, 82);
  if (!ctx) return;
  const W = 300;
  const H = 82;
  ctx.clearRect(0, 0, W, H);

  if (key === "flux") {
    for (let i = 0; i < 4; i++) {
      const y = 20 + i * 14;
      drawArrow(ctx, 18, y, 128, y, "#38bdf8", 2);
    }
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2;
    ctx.strokeRect(58, 14, 28, 54);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("צפיפות שטף מגנטי", W - 10, 32);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText("B = Φ / A (טסלה)", W - 10, 54);
  } else if (key === "lorentz") {
    const bob = Math.sin(t * 3) * 8;
    ctx.fillStyle = "#f97316";
    ctx.fillRect(26, 38 + bob, 92, 10);
    drawArrow(ctx, 72, 42 + bob, 72, 16 + bob, "#10b981", 3);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("כוח על מוליך בשדה B", W - 10, 32);
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText("F = B · I · L (עיקרון מנוע!)", W - 10, 54);
  } else if (key === "faraday") {
    const mx = 42 + Math.sin(t * 2.8) * 18;
    ctx.fillStyle = "#e11d48";
    ctx.fillRect(mx, 28, 22, 24);
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(mx + 22, 28, 22, 24);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(102, 18, 28, 44);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("שינוי שטף ← כא״מ מושרה", W - 10, 32);
    ctx.fillStyle = "#fde047";
    ctx.fillText("e = -N · ΔΦ / Δt", W - 10, 54);
  } else {
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 8;
    ctx.strokeRect(30, 18, 92, 46);
    drawFlowDots(ctx, [[30, 18], [122, 18], [122, 64], [30, 64], [30, 18]], t, 55, 22, "#fbbf24", 3);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("שנאי אידיאלי", W - 10, 32);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("V₁/V₂ = N₁/N₂ = I₂/I₁", W - 10, 54);
  }
}

function renderCh9ExerciseAnim(id: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = prepareHiDpiCanvas(canvas, 380, 175);
  if (!ctx) return;
  const W = 380;
  const H = 175;
  ctx.clearRect(0, 0, W, H);
  drawGridBg(ctx, W, H);

  if (id === "9-4" || id === "9-5" || id === "9-6") {
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 14;
    ctx.strokeRect(110, 48, 160, 82);
    drawFlowDots(ctx, [[110, 48], [270, 48], [270, 130], [110, 130], [110, 48]], t, 60, 26, "#fbbf24", 3.5);
    // Primary and secondary windings
    ctx.strokeStyle = "#f43f5e";
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(96, 56 + i * 12); ctx.lineTo(124, 56 + i * 12); ctx.stroke();
    }
    ctx.strokeStyle = "#38bdf8";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(256, 68 + i * 18); ctx.lineTo(284, 68 + i * 18); ctx.stroke();
    }
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      id === "9-4"
        ? "שנאי מוריד: N₁=1000, N₂=200, V₁=230V ⇒ V₂ = 46 V"
        : id === "9-5"
          ? "שימור הספק בשנאי: I₂ = 4.6 A ⇒ I₁ = 0.92 A"
          : "שנאי מעלה מתח (יחס 1:4): 230 V ⇒ 920 V",
      W / 2,
      24,
    );
  } else {
    const mx = 80 + Math.sin(t * 2.6) * 26;
    ctx.fillStyle = "#e11d48";
    ctx.fillRect(mx, 68, 44, 36);
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(mx + 44, 68, 44, 36);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("N", mx + 22, 91);
    ctx.fillText("S", mx + 66, 91);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 3;
    ctx.strokeRect(230, 56, 56, 60);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.fillText(
      id === "9-1"
        ? "צפיפות שטף B = Φ / A = 0.004 / 0.005 = 0.8 T"
        : id === "9-2"
          ? "כוח לורנץ: F = B·I·L = 0.5 · 4 · 2 = 4 N"
          : "חוק פאראדיי: e = 200 · 0.01 / 0.05 = 40 V",
      W / 2,
      26,
    );
  }
}

function Chapter9Labs({ animRunning }: { animRunning: boolean }) {
  const [v1, setV1] = useState(230);
  const [n1, setN1] = useState(1000);
  const [n2, setN2] = useState(200);
  const [rLoad, setRLoad] = useState(10);

  const [bField, setBField] = useState(0.5);
  const [wireI, setWireI] = useState(4);
  const [wireL, setWireL] = useState(2);

  const trCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const emCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const tr = useMemo(() => solveIdealTransformer(v1, n1, n2, rLoad), [v1, n1, n2, rLoad]);
  const lorentzN = useMemo(() => calculateLorentzForce(bField, wireI, wireL, 90), [bField, wireI, wireL]);

  const liveRef = useRef({ animRunning, v1, n1, n2, tr, bField, wireI, wireL, lorentzN });
  useEffect(() => {
    liveRef.current = { animRunning, v1, n1, n2, tr, bField, wireI, wireL, lorentzN };
  }, [animRunning, v1, n1, n2, tr, bField, wireI, wireL, lorentzN]);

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

      const c1 = trCanvasRef.current;
      if (c1 && isCanvasVisible(c1)) {
        const ctx = prepareHiDpiCanvas(c1, 440, 235);
        if (ctx) {
          const W = 440;
          const H = 235;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          // Iron core
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 22;
          ctx.strokeRect(128, 56, 184, 118);

          // Pulsing alternating flux dots inside core
          const dir = Math.sin(t * 3) >= 0 ? 1 : -1;
          const fluxT = dir > 0 ? t : 100 - t;
          drawFlowDots(ctx, [[128, 56], [312, 56], [312, 174], [128, 174], [128, 56]], fluxT, 55, 26, "#fbbf24", 3.5);

          // Primary windings
          const pCoils = Math.max(3, Math.min(10, Math.round(cur.n1 / 150)));
          ctx.strokeStyle = "#f43f5e";
          ctx.lineWidth = 3.5;
          for (let i = 0; i < pCoils; i++) {
            const y = 70 + (i / pCoils) * 90;
            ctx.beginPath(); ctx.moveTo(108, y); ctx.lineTo(148, y); ctx.stroke();
          }

          // Secondary windings
          const sCoils = Math.max(3, Math.min(10, Math.round(cur.n2 / 150)));
          ctx.strokeStyle = "#38bdf8";
          for (let i = 0; i < sCoils; i++) {
            const y = 70 + (i / sCoils) * 90;
            ctx.beginPath(); ctx.moveTo(292, y); ctx.lineTo(332, y); ctx.stroke();
          }

          ctx.fillStyle = "#fda4af";
          ctx.font = "800 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`ראשוני: ${cur.v1} V`, 58, 102);
          ctx.fillText(`I₁ = ${cur.tr.i1A.toFixed(2)} A`, 58, 122);
          ctx.fillStyle = "#7dd3fc";
          ctx.fillText(`משני: ${cur.tr.v2V.toFixed(1)} V`, 382, 102);
          ctx.fillText(`I₂ = ${cur.tr.i2A.toFixed(2)} A`, 382, 122);

          ctx.fillStyle = "#fde047";
          const modeHe =
            cur.tr.mode === "step-down" ? "שנאי מוריד מתח" : cur.tr.mode === "step-up" ? "שנאי מעלה מתח" : "שנאי בידוד (1:1)";
          ctx.fillText(`${modeHe} | יחס ${cur.tr.turnsRatio.toFixed(2)}:1 | P = ${cur.tr.powerW.toFixed(0)} W`, W / 2, 26);
        }
      }

      const c2 = emCanvasRef.current;
      if (c2 && isCanvasVisible(c2)) {
        const ctx = prepareHiDpiCanvas(c2, 440, 215);
        if (ctx) {
          const W = 440;
          const H = 215;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          // Magnetic poles N & S
          ctx.fillStyle = "#e11d48";
          ctx.fillRect(36, 52, 44, 114);
          ctx.fillStyle = "#0284c7";
          ctx.fillRect(W - 80, 52, 44, 114);
          ctx.fillStyle = "#ffffff";
          ctx.font = "900 18px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("N", 58, 116);
          ctx.fillText("S", W - 58, 116);

          // B field lines
          for (let y = 70; y <= 150; y += 26) {
            drawArrow(ctx, 88, y, W - 88, y, "rgba(56,189,248,0.4)", 2);
          }

          // Wire + Lorentz force arrow
          const lift = Math.min(34, cur.lorentzN * 2.5) * (0.85 + 0.15 * Math.sin(t * 4));
          ctx.fillStyle = "#f97316";
          ctx.beginPath(); ctx.arc(W / 2, 112 - lift * 0.4, 16, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.font = "900 13px system-ui, sans-serif";
          ctx.fillText("⊗ I", W / 2, 117 - lift * 0.4);

          if (cur.lorentzN > 0.1) {
            drawArrow(ctx, W / 2, 92 - lift * 0.4, W / 2, 92 - lift * 0.4 - Math.min(55, 18 + cur.lorentzN * 3), "#10b981", 4);
          }

          ctx.fillStyle = "#6ee7b7";
          ctx.font = "800 13px system-ui, sans-serif";
          ctx.fillText(`כוח לורנץ על המוליך: F = B · I · L = ${cur.lorentzN.toFixed(2)} N`, W / 2, 26);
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
          <h3 className={styles.simTitle}>🔄 סימולטור 1: מעבדת השנאי האידיאלי (שטף מגנטי, מתחים וזרמים)</h3>
          <p className={styles.simSub}>שנה את מספר הליפופים N₁ ו-N₂ וראה כיצד כשהמתח יורד — הזרם עולה (שימור הספק P₁ = P₂):</p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.sliderRow}>
              <label><span>מתח ראשוני <MathInline>V₁</MathInline>:</span><MathLtr>{v1} V</MathLtr></label>
              <input type="range" min={24} max={400} step={2} value={v1} onChange={(e) => setV1(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>ליפופי ראשוני <MathInline>N₁</MathInline>:</span><MathLtr>{n1}</MathLtr></label>
              <input type="range" min={100} max={1500} step={50} value={n1} onChange={(e) => setN1(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>ליפופי משני <MathInline>N₂</MathInline>:</span><MathLtr>{n2}</MathLtr></label>
              <input type="range" min={100} max={1500} step={50} value={n2} onChange={(e) => setN2(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>עומס משני <MathInline>R_L</MathInline>:</span><MathLtr>{rLoad} Ω</MathLtr></label>
              <input type="range" min={2} max={50} step={1} value={rLoad} onChange={(e) => setRLoad(Number(e.target.value))} />
            </div>
            <div className={styles.readoutBox}>
              <div><MathLtr>V₂ = {tr.v2V.toFixed(1)} V | I₂ = {tr.i2A.toFixed(2)} A | I₁ = {tr.i1A.toFixed(2)} A</MathLtr></div>
              <div style={{ color: "#059669", fontSize: "0.88rem", marginTop: 4 }}>
                <MathLtr>P₁ = P₂ = {tr.powerW.toFixed(1)} W</MathLtr>
              </div>
            </div>
          </div>
          <div className={styles.canvasStage}>
            <div className={styles.canvasCaptionBar}>
              <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />שטף מגנטי חילופי בליבת הברזל</span>
            </div>
            <canvas ref={trCanvasRef} className={styles.animCanvas} width={440} height={235} aria-label="סימולטור שנאי אידיאלי" />
          </div>
        </div>
      </section>

      <section className={styles.simCard}>
        <div className={styles.simHeader}>
          <h3 className={styles.simTitle}>🧲 סימולטור 2: כוח לורנץ (עיקרון פעולת המנוע החשמלי)</h3>
          <p className={styles.simSub}>שנה את עוצמת השדה B, הזרם I ואורך המוליך L וצפה בכוח המכני הנוצר:</p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.sliderRow}>
              <label><span>צפיפות שטף <MathInline>B</MathInline>:</span><MathLtr>{bField.toFixed(2)} T</MathLtr></label>
              <input type="range" min={0.1} max={1.5} step={0.1} value={bField} onChange={(e) => setBField(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>זרם במוליך <MathInline>I</MathInline>:</span><MathLtr>{wireI} A</MathLtr></label>
              <input type="range" min={0} max={20} step={1} value={wireI} onChange={(e) => setWireI(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>אורך פעיל <MathInline>L</MathInline>:</span><MathLtr>{wireL.toFixed(1)} m</MathLtr></label>
              <input type="range" min={0.2} max={4} step={0.2} value={wireL} onChange={(e) => setWireL(Number(e.target.value))} />
            </div>
            <div className={styles.readoutBox}>
              <MathLtr>F = {bField.toFixed(1)} · {wireI} · {wireL.toFixed(1)} = {lorentzN.toFixed(2)} N</MathLtr>
            </div>
          </div>
          <div className={styles.canvasStage}>
            <div className={styles.canvasCaptionBar}>
              <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />מוליך נושא זרם בין קטבי מגנט N-S</span>
            </div>
            <canvas ref={emCanvasRef} className={styles.animCanvas} width={440} height={215} aria-label="סימולטור כוח לורנץ" />
          </div>
        </div>
      </section>
    </div>
  );
}

export const CHAPTER_9_ELECTROMAGNETISM: ChapterDefinition = {
  chapterId: "electromagnetism",
  chapterNumber: 9,
  shortTitle: "אלקטרומגנטיות, פאראדיי ושנאי",
  fullTitle: "פרק 9: אלקטרומגנטיות, השראה אלקטרומגנטית ושנאי אידיאלי",
  badgeText: "תרגילים 9-1 עד 9-7",
  notebookTabLabel: "מחברת פתרונות (9-1 עד 9-7)",
  quizBannerTitle: "מבחן תרגול מסכם (תרגילים 9-1 עד 9-6)",
  decisionCards: [
    { color: "#0284c7", question: "1. נתונים שטף מגנטי Φ ושטח חתך ליבה A?", equation: <MathLtr>B = <Frac num="Φ" den="A" /></MathLtr>, exercisesHint: "מתאים לשאלה: 9-1" },
    { color: "#0d9488", question: "2. שואלים מה הכוח הפועל על מוליך נושא זרם בשדה מגנטי?", equation: <MathLtr>F = B · I · L</MathLtr>, exercisesHint: "מתאים לשאלה: 9-2" },
    { color: "#d97706", question: "3. שטף מגנטי משתנה בסליל ומושרה בו כא״מ (גנרטור)?", equation: <MathLtr>e = -N · <Frac num="ΔΦ" den="Δt" /></MathLtr>, exercisesHint: "מתאים לשאלה: 9-3" },
    { color: "#e11d48", question: "4. נתון שנאי עם מספר ליפופים N₁, N₂, מתח וזרם?", equation: <MathLtr><Frac num="V₁" den="V₂" /> = <Frac num="N₁" den="N₂" /> = <Frac num="I₂" den="I₁" /></MathLtr>, exercisesHint: "מתאים לשאלות: 9-4, 9-5, 9-6" },
  ],
  constantsRows: [
    { name: "יחידת שטף מגנטי (וובר)", symbol: <MathLtr>Φ</MathLtr>, value: <MathLtr>Wb (1 mWb = 10<sup>-3</sup> Wb)</MathLtr>, note: "כמות קווי השדה המגנטי העוברים דרך חתך." },
    { name: "יחידת צפיפות שטף (טסלה)", symbol: <MathLtr>B</MathLtr>, value: <MathLtr>1 T = 1 <Frac num="Wb" den="m²" /></MathLtr>, note: "בליבות שנאים צפיפות השטף היא לרוב 1.0 עד 1.7 טסלה." },
  ],
  formulas: [
    {
      id: "f9-flux", badge: "נוסחה 1", color: "#0284c7", animKey: "flux",
      title: "צפיפות השטף המגנטי", eq: <MathLtr>B = <Frac num="Φ" den="A" /></MathLtr>, unit: <>טסלה (<MathInline>T</MathInline>)</>,
      isolated: <MathLtr>Φ = B · A</MathLtr>,
      meaning: "מודד כמה שטף מגנטי מרוכז בכל מטר רבוע של ליבת הברזל.",
      symbols: [<span key="1"><MathLtr>Φ</MathLtr> בוובר (<MathInline>Wb</MathInline>), <MathLtr>A</MathLtr> במטר רבוע (<MathInline>m²</MathInline>).</span>],
      when: <>חישובי שטף בליבת שנאי או מנוע.</>, exercises: ["9-1"],
      pitfall: <><strong>המירו סמ״ר למ״ר:</strong> <MathInline>1 cm² = 10⁻⁴ m²</MathInline>!</>,
    },
    {
      id: "f9-lorentz", badge: "נוסחה 2", color: "#0d9488", animKey: "lorentz",
      title: "כוח לורנץ (עיקרון המנוע החשמלי)", eq: <MathLtr>F = B · I · L · sin α</MathLtr>, unit: <>ניוטון (<MathInline>N</MathInline>)</>,
      isolated: <MathLtr>F<sub>max</sub> = B · I · L (בזווית 90°)</MathLtr>,
      meaning: "כאשר זרם זורם במוליך הנמצא בשדה מגנטי, פועל עליו כוח מכני המסובב את המנוע.",
      symbols: [<span key="1"><MathLtr>L</MathLtr> — אורך המוליך שבשדה במטרים (<MathInline>m</MathInline>).</span>],
      when: <>כוח על תיל נושא זרם בין קטבי מגנט.</>, exercises: ["9-2"],
      pitfall: <><strong>אם המוליך מקביל לשדה (α = 0°):</strong> הכוח הוא אפס (<MathInline>sin 0° = 0</MathInline>).</>,
    },
    {
      id: "f9-faraday", badge: "נוסחה 3", color: "#d97706", animKey: "faraday",
      title: "חוק פאראדיי–לנץ (השראה אלקטרומגנטית)", eq: <MathLtr>e = -N · <Frac num="ΔΦ" den="Δt" /></MathLtr>, unit: <>וולט (<MathInline>V</MathInline>)</>,
      isolated: <MathLtr>|e| = N · <Frac num="|ΔΦ|" den="Δt" /></MathLtr>,
      meaning: "כל שינוי בשטף המגנטי העובר דרך סליל משרה בו מתח (זהו עיקרון הגנרטור והשנאי!). סימן המינוס (לנץ) אומר שהמתח מתנגד לשינוי שיצר אותו.",
      symbols: [<span key="1"><MathLtr>N</MathLtr> — מספר הכריכות בסליל; <MathLtr>ΔΦ/Δt</MathLtr> — קצב שינוי השטף.</span>],
      when: <>שאלות על כא״מ מושרה בסליל כשהשטף משתנה בזמן.</>, exercises: ["9-3"],
      pitfall: <><strong>שטף קבוע (DC) אינו משרה מתח!</strong> שנאי עובד רק בזרם חילופין (AC) כי צריך שינוי מתמיד ב-Φ.</>,
    },
    {
      id: "f9-tr", badge: "נוסחה 4", color: "#e11d48", animKey: "transformer",
      title: "משוואת השנאי האידיאלי (שימור הספק)", eq: <MathLtr><Frac num="V₁" den="V₂" /> = <Frac num="N₁" den="N₂" /> = <Frac num="I₂" den="I₁" /></MathLtr>, unit: <>יחס חסר יחידות</>,
      isolated: <MathLtr>V<sub>1</sub> · I<sub>1</sub> = V<sub>2</sub> · I<sub>2</sub></MathLtr>,
      meaning: "השנאי משנה את רמת המתח לפי יחס הליפופים תוך שמירה על ההספק: אם המתח יורד פי 5, הזרם יכול לעלות פי 5.",
      symbols: [<span key="1"><MathLtr>N₁, N₂</MathLtr> — ליפופי הראשוני והמשני.</span>],
      when: <>כל שאלה על שנאי מוריד/מעלה מתח.</>, exercises: ["9-4", "9-5", "9-6"],
      pitfall: <><strong>יחס הזרמים הפוך ליחס המתחים!</strong> הצד בעל המתח הנמוך נושא את הזרם הגדול יותר (ולכן חוטיו עבים יותר).</>,
    },
  ],
  exercises: [
    {
      id: "9-1", topic: "שדה ושטף מגנטי", title: "חישוב צפיפות השטף B בליבת שנאי",
      statement: "בליבת שנאי ששטח חתכה A = 0.005 m² עובר שטף מגנטי Φ = 0.004 Wb. מהי צפיפות השטף B בטסלה?",
      approach: "מחלקים שטף בשטח החתך B = Φ / A.",
      animCaption: "B = 0.004 / 0.005 = 0.8 T",
      given: [<MathLtr key="1">Φ = 0.004 Wb, A = 0.005 m²</MathLtr>],
      steps: [{ label: "הצבה וחישוב:", content: <MathLtr>B = <Frac num="0.004" den="0.005" /> = 0.8 T</MathLtr> }],
      finalAnswer: <MathLtr>B = 0.8 T</MathLtr>,
    },
    {
      id: "9-2", topic: "כוח לורנץ", title: "כוח מגנטי על מוליך נושא זרם",
      statement: "מוליך באורך 2 מ׳ נושא זרם של 4 A בניצב לשדה מגנטי של 0.5 T. מהו הכוח הפועל עליו?",
      approach: "מציבים F = B · I · L (בניצב sin 90° = 1).",
      animCaption: "F = 0.5 · 4 · 2 = 4 N",
      given: [<MathLtr key="1">B = 0.5 T, I = 4 A, L = 2 m</MathLtr>],
      steps: [{ label: "הצבה וחישוב:", content: <MathLtr>F = 0.5 · 4 · 2 = 4 N</MathLtr> }],
      finalAnswer: <MathLtr>F = 4 N</MathLtr>,
    },
    {
      id: "9-3", topic: "חוק פאראדיי", title: "כא״מ מושרה בסליל עקב שינוי שטף",
      statement: "בסליל בעל N = 200 כריכות משתנה השטף ב-ΔΦ = 0.01 Wb בתוך Δt = 0.05 s. מהו גודל הכא״מ המושרה?",
      approach: "מציבים ב-|e| = N · ΔΦ / Δt.",
      animCaption: "|e| = 200 · 0.01 / 0.05 = 40 V",
      given: [<MathLtr key="1">N = 200, ΔΦ = 0.01 Wb, Δt = 0.05 s</MathLtr>],
      steps: [{ label: "הצבה וחישוב:", content: <MathLtr>|e| = 200 · <Frac num="0.01" den="0.05" /> = 200 · 0.2 = 40 V</MathLtr> }],
      finalAnswer: <MathLtr>|e| = 40 V</MathLtr>,
    },
    {
      id: "9-4", topic: "שנאי מוריד מתח", title: "חישוב המתח המשני בשנאי אידיאלי",
      statement: "לשנאי אידיאלי N₁ = 1,000 ליפופים בראשוני ו-N₂ = 200 במשני. מחברים ל-V₁ = 230 V. מהו V₂?",
      approach: "יחס הליפופים 5:1 ולכן המתח יורד פי 5.",
      animCaption: "שנאי 5:1 מוריד 230 V ל-46 V",
      given: [<MathLtr key="1">N₁ = 1,000, N₂ = 200, V₁ = 230 V</MathLtr>],
      steps: [{ label: "הצבה וחישוב:", content: <MathLtr>V₂ = 230 · <Frac num="200" den="1,000" /> = 46 V</MathLtr> }],
      finalAnswer: <MathLtr>V₂ = 46 V</MathLtr>,
    },
    {
      id: "9-5", topic: "זרמים בשנאי", title: "חישוב זרם ראשוני מזרם עומס במשני",
      statement: "לשנאי מתרגיל 9-4 (V₂ = 46 V, יחס 5:1) מחברים עומס של 10 Ω. מהם הזרמים I₂ ו-I₁?",
      approach: "מוצאים I₂ = V₂/R ואז מחלקים ביחס 5 כי הזרם בראשוני קטן פי 5.",
      animCaption: "I₂ = 4.6 A ⇒ I₁ = 0.92 A (P₁ = P₂ = 211.6 W)",
      given: [<MathLtr key="1">V₂ = 46 V, R = 10 Ω, N₁/N₂ = 5</MathLtr>],
      steps: [
        { label: "שלב 1 — זרם המשני:", content: <MathLtr>I₂ = <Frac num="46" den="10" /> = 4.6 A</MathLtr> },
        { label: "שלב 2 — זרם הראשוני:", content: <MathLtr>I₁ = 4.6 · <Frac num="200" den="1,000" /> = 0.92 A</MathLtr> },
      ],
      finalAnswer: <><MathLtr>I₂ = 4.6 A</MathLtr> | <MathLtr>I₁ = 0.92 A</MathLtr></>,
    },
    {
      id: "9-6", topic: "שנאי מעלה מתח", title: "שנאי מעלה מתח ביחס 1:4",
      statement: "לשנאי מעלה מתח N₁ = 250 ו-N₂ = 1,000 ליפופים. אם V₁ = 230 V, מהו המתח ביציאה?",
      approach: "N₂ גדול פי 4 מ-N₁, לכן המתח מוכפל פי 4.",
      animCaption: "שנאי מעלה 1:4: 230 V → 920 V",
      given: [<MathLtr key="1">N₁ = 250, N₂ = 1,000, V₁ = 230 V</MathLtr>],
      steps: [{ label: "הצבה וחישוב:", content: <MathLtr>V₂ = 230 · <Frac num="1,000" den="250" /> = 920 V</MathLtr> }],
      finalAnswer: <MathLtr>V₂ = 920 V</MathLtr>,
    },
    {
      id: "9-7", topic: "זרם קצר בשנאי", title: "חישוב זרם קצר משני (I_sc) מתוך מתח קצר u_k%",
      statement: "לשנאי הספק זרם נקוב בצד המשני I_n = 250 A ומתח קצר יחסי u_k = 4%. מהו זרם הקצר הסימטרי המרבי I_sc בהדקי השנאי?",
      approach: "מציבים ישירות בנוסחת קצר שנאי I_sc = (I_n · 100) / u_k% — משמש לבחירת כושר ניתוק I_cu של מפסקים בלוח!",
      animCaption: "שנאי 250 A, u_k = 4% ← זרם קצר I_sc = 6,250 A (6.25 kA)",
      given: [<MathLtr key="1">I<sub>n</sub> = 250 A</MathLtr>, <MathLtr key="2">u<sub>k</sub> = 4%</MathLtr>],
      steps: [
        { label: "שלב 1 — נוסחת זרם קצר שנאי:", content: <MathLtr>I<sub>sc</sub> = <Frac num="I_n · 100" den="u_k%" /></MathLtr> },
        { label: "שלב 2 — הצבה וחישוב:", content: <MathLtr>I<sub>sc</sub> = <Frac num="250 · 100" den="4" /> = 6,250 A = 6.25 kA</MathLtr> },
      ],
      finalAnswer: <><MathLtr>I<sub>sc</sub> = 6,250 A</MathLtr> (<MathLtr>6.25 kA</MathLtr> ← נדרש מפסק עם <MathLtr>I<sub>cu</sub> ≥ 10 kA</MathLtr>)</>,
    },
  ],
  quiz: [
    { id: "q9-1", tag: "שאלה 9-1", question: "מהי יחידת המידה של צפיפות השטף המגנטי B?", options: ["טסלה (T)", "וובר (Wb)", "הנרי (H)", "פאראד (F)"], correct: 0, explanation: [<MathLtr key="e">B = Φ / A [Wb/m² = T]</MathLtr>] },
    { id: "q9-2", tag: "שאלה 9-2", question: "מוליך של 2 m נושא 4 A בניצב לשדה B = 0.5 T. מה הכוח עליו?", options: [<MathLtr key="1">4 N</MathLtr>, <MathLtr key="2">1 N</MathLtr>, <MathLtr key="3">16 N</MathLtr>, <MathLtr key="4">0 N</MathLtr>], correct: 0, explanation: [<MathLtr key="e">F = 0.5 · 4 · 2 = 4 N</MathLtr>] },
    { id: "q9-3", tag: "שאלה 9-3", question: "מדוע שנאי אינו פועל במתח ישר (DC) קבוע?", options: ["כי ב-DC השטף קבוע (ΔΦ/Δt = 0) ולא מושרה כא״מ", "כי ברזל לא מוליך DC", "כי התדר ב-DC גבוה מדי", "שנאי דווקא עובד ב-DC"], correct: 0, explanation: [<>לפי חוק פאראדיי <MathInline>e = -N·ΔΦ/Δt</MathInline> — נדרש שינוי שטף מתמיד.</>] },
    { id: "q9-4", tag: "שאלה 9-4", question: "בשנאי אידיאלי N₁ = 1,000, N₂ = 200 ו-V₁ = 230 V. מהו V₂?", options: [<MathLtr key="1">46 V</MathLtr>, <MathLtr key="2">1,150 V</MathLtr>, <MathLtr key="3">230 V</MathLtr>, <MathLtr key="4">20 V</MathLtr>], correct: 0, explanation: [<MathLtr key="e">V₂ = 230 · (200 / 1,000) = 46 V</MathLtr>] },
    { id: "q9-5", tag: "שאלה 9-5", question: "בשנאי מוריד מתח פי 5, אם הזרם במשני הוא 4.6 A, מהו הזרם בראשוני?", options: [<MathLtr key="1">0.92 A</MathLtr>, <MathLtr key="2">23 A</MathLtr>, <MathLtr key="3">4.6 A</MathLtr>, <MathLtr key="4">2.3 A</MathLtr>], correct: 0, explanation: [<MathLtr key="e">I₁ = 4.6 / 5 = 0.92 A (P₁ = P₂)</MathLtr>] },
    { id: "q9-6", tag: "שאלה 9-6", question: "מהו היחס בין המתח לזרם בשנאי אידיאלי?", options: ["כשהמתח עולה, הזרם יורד באותו יחס (V₁I₁ = V₂I₂)", "כשהמתח עולה גם הזרם עולה", "הזרם תמיד שווה בראשוני ובמשני", "ההספק במשני גדול פי 2"], correct: 0, explanation: [<>בשנאי אידיאלי ההספק נשמר: <MathLtr>V₁·I₁ = V₂·I₂</MathLtr>.</>] },
  ],
  renderFormulaAnim: renderCh9FormulaAnim,
  renderExerciseAnim: renderCh9ExerciseAnim,
  renderLabs: ({ animRunning }) => <Chapter9Labs animRunning={animRunning} />,
};
