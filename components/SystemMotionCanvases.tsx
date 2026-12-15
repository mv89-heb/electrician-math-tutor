"use client";

import { useEffect, useRef, useState } from "react";
import {
  drawArrow,
  drawBadgeCircle,
  drawFlowDots,
  drawGridBg,
  isCanvasVisible,
  isGlobalMotionActive,
  prepareHiDpiCanvas,
} from "./electrical-theory/canvasPrimitives";
import styles from "./ChargesFieldsTutor.module.css";

/* =========================================================================
   1. HOME DASHBOARD: INTERACTIVE LIVE POWER SYSTEM CANVAS
   ========================================================================= */
export function HomeGridCanvas() {
  const [loads, setLoads] = useState({ lighting: true, motor: true, plc: true });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const totalKw =
    (loads.lighting ? 2.4 : 0) + (loads.motor ? 7.5 : 0) + (loads.plc ? 1.1 : 0);

  const liveRef = useRef({ loads, totalKw });
  useEffect(() => {
    liveRef.current = { loads, totalKw };
  }, [loads, totalKw]);

  useEffect(() => {
    let rafId = 0;
    let t = 0;
    let lastTs = 0;
    const draw = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      if (isGlobalMotionActive()) t += Math.min(dt, 0.05);

      const c = canvasRef.current;
      if (c && isCanvasVisible(c)) {
        const ctx = prepareHiDpiCanvas(c, 920, 220);
        if (ctx) {
          const W = 920;
          const H = 220;
          const cur = liveRef.current;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          // Main feeder bus: Generator -> Transformer -> Distribution Panel
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(95, 114);
          ctx.lineTo(475, 114);
          // 3 feeder branches from panel
          ctx.moveTo(475, 114); ctx.lineTo(590, 56); ctx.lineTo(790, 56);
          ctx.moveTo(475, 114); ctx.lineTo(790, 114);
          ctx.moveTo(475, 114); ctx.lineTo(590, 172); ctx.lineTo(790, 172);
          ctx.stroke();

          // Live flow on main bus proportional to totalKw
          if (cur.totalKw > 0) {
            drawFlowDots(ctx, [[95, 114], [475, 114]], t, 35 + cur.totalKw * 10, 26, "#fbbf24", 4.5);
          }
          if (cur.loads.lighting) {
            drawFlowDots(ctx, [[475, 114], [590, 56], [790, 56]], t, 75, 24, "#fde047", 4);
          }
          if (cur.loads.motor) {
            drawFlowDots(ctx, [[475, 114], [790, 114]], t, 105, 22, "#38bdf8", 4.5);
          }
          if (cur.loads.plc) {
            drawFlowDots(ctx, [[475, 114], [590, 172], [790, 172]], t, 60, 24, "#2dd4bf", 3.5);
          }

          // Generator with rotating rotor
          ctx.save();
          ctx.translate(95, 114);
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.rotate(t * 2.2);
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.moveTo(0, -18); ctx.lineTo(0, 18); ctx.stroke();
          ctx.restore();

          // Transformer
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.roundRect(245, 82, 74, 64, 12); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = "#f43f5e";
          ctx.beginPath(); ctx.arc(268, 114, 14, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = "#38bdf8";
          ctx.beginPath(); ctx.arc(294, 114, 14, 0, Math.PI * 2); ctx.stroke();

          // Main Distribution Panel
          ctx.fillStyle = "#0f172a";
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.roundRect(425, 76, 98, 76, 12); ctx.fill(); ctx.stroke();

          // Loads on right
          drawBadgeCircle(ctx, 810, 56, 22, cur.loads.lighting ? "#f59e0b" : "#334155", "תאורה", 9);
          // Motor spinning when ON
          ctx.save();
          ctx.translate(810, 114);
          ctx.fillStyle = cur.loads.motor ? "#0284c7" : "#334155";
          ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
          if (cur.loads.motor) {
            ctx.rotate(t * 4);
            ctx.strokeStyle = "#bae6fd";
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(12, 0); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.stroke();
          }
          ctx.restore();
          drawBadgeCircle(ctx, 810, 172, 22, cur.loads.plc ? "#0d9488" : "#334155", "PLC", 10);

          ctx.fillStyle = "#f8fafc";
          ctx.font = "800 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("תחנת כוח / גנרטור", 95, 168);
          ctx.fillText("שנאי 400/230V", 282, 168);
          ctx.fillStyle = "#6ee7b7";
          ctx.fillText("לוח ראשי", 474, 108);
          ctx.fillStyle = "#38bdf8";
          ctx.fillText(`${cur.totalKw.toFixed(1)} kW`, 474, 128);
          ctx.fillStyle = "#e2e8f0";
          ctx.fillText("מערכת החשמל בפעולה — הדלק וכבה מעגלים בזמן אמת", W / 2, 22);
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };
    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <section className={styles.simCard} dir="rtl" aria-label="סימולציית מערכת החשמל החיה" style={{ marginTop: 18 }}>
      <div className={styles.simHeader} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <div>
          <h2 className={styles.simTitle} style={{ fontSize: "1.12rem" }}>⚡ הדמיה חיה של מערכת החשמל כולה (גנרטור → שנאי → לוח → צרכנים)</h2>
          <p className={styles.simSub}>לחץ על המא״זים כדי להפעיל/לכבות מעגלים ולצפות בשינוי הזרימה והעומס הכולל ({totalKw.toFixed(1)} kW):</p>
        </div>
        <div className={styles.btnRow}>
          <button
            type="button"
            className={`${styles.actionBtn} ${loads.lighting ? "" : styles.actionBtnSecondary}`}
            onClick={() => setLoads((l) => ({ ...l, lighting: !l.lighting }))}
          >
            💡 תאורה ({loads.lighting ? "ON" : "OFF"})
          </button>
          <button
            type="button"
            className={`${styles.actionBtn} ${loads.motor ? styles.actionBtnTeal : styles.actionBtnSecondary}`}
            onClick={() => setLoads((l) => ({ ...l, motor: !l.motor }))}
          >
            ⚙️ מנוע 3~ ({loads.motor ? "ON" : "OFF"})
          </button>
          <button
            type="button"
            className={`${styles.actionBtn} ${loads.plc ? styles.actionBtnDanger : styles.actionBtnSecondary}`}
            onClick={() => setLoads((l) => ({ ...l, plc: !l.plc }))}
          >
            🤖 בקר PLC ({loads.plc ? "ON" : "OFF"})
          </button>
        </div>
      </div>
      <div className={styles.canvasStage}>
        <canvas ref={canvasRef} className={styles.animCanvas} width={920} height={220} aria-label="זרימת חשמל חיה במערכת" />
      </div>
    </section>
  );
}

/* =========================================================================
   2. SUBJECTS PAGE: LIVE INTERCONNECTED CURRICULUM POWER MAP
   ========================================================================= */
export function SubjectsConstellationCanvas({ activeCategory }: { activeCategory: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const catRef = useRef(activeCategory);
  useEffect(() => {
    catRef.current = activeCategory;
  }, [activeCategory]);

  useEffect(() => {
    let rafId = 0;
    let t = 0;
    let lastTs = 0;
    const nodes = [
      { id: "foundations", x: 110, y: 92, label: "יסוד ומדעים", col: "#0284c7" },
      { id: "electrical-theory", x: 265, y: 54, label: "תורת החשמל", col: "#f59e0b" },
      { id: "installations", x: 430, y: 126, label: "מתקנים ותכנון", col: "#10b981" },
      { id: "automation", x: 590, y: 54, label: "פיקוד ו-PLC", col: "#a855f7" },
      { id: "measurement", x: 735, y: 126, label: "מדידות ודוחות", col: "#06b6d4" },
      { id: "safety", x: 860, y: 84, label: "בטיחות וגיהות", col: "#e11d48" },
    ];

    const draw = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      if (isGlobalMotionActive()) t += Math.min(dt, 0.05);

      const c = canvasRef.current;
      if (c && isCanvasVisible(c)) {
        const ctx = prepareHiDpiCanvas(c, 960, 175);
        if (ctx) {
          const W = 960;
          const H = 175;
          const curCat = catRef.current;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const pathPts: Array<[number, number]> = nodes.map((n) => [n.x, n.y]);
          ctx.strokeStyle = "rgba(148,163,184,0.35)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          pathPts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
          ctx.stroke();

          drawFlowDots(ctx, pathPts, t, 85, 34, "#38bdf8", 4);

          nodes.forEach((n, idx) => {
            const isSel = curCat === "all" || curCat === n.id;
            const pulse = isSel ? Math.sin(t * 3 + idx) * 3 : 0;
            if (isSel) {
              ctx.strokeStyle = n.col;
              ctx.lineWidth = 2;
              ctx.beginPath(); ctx.arc(n.x, n.y, 26 + pulse, 0, Math.PI * 2); ctx.stroke();
            }
            drawBadgeCircle(ctx, n.x, n.y, 20, isSel ? n.col : "#334155", `${idx + 1}`, 12);
            ctx.fillStyle = isSel ? "#f8fafc" : "#64748b";
            ctx.font = "800 11px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(n.label, n.x, n.y + 38);
          });
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };
    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className={styles.canvasStage} style={{ marginBottom: 18 }}>
      <div className={styles.canvasCaptionBar}>
        <span><span className={styles.liveDot} />מפת זרימת הידע המקצועי — ממקצועות היסוד ועד בטיחות ואוטומציה</span>
      </div>
      <canvas ref={canvasRef} className={styles.animCanvas} width={960} height={175} aria-label="מפת זרימת המקצועות המונפשת" />
    </div>
  );
}

/* =========================================================================
   3. MATH PAGE: LIVE TOPIC-REACTIVE MATH & ELECTRICITY CANVAS
   ========================================================================= */
export function MathTopicCanvas({
  topic,
  mood,
}: {
  topic: string;
  mood: "idle" | "correct" | "wrong";
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const liveRef = useRef({ topic, mood });
  useEffect(() => {
    liveRef.current = { topic, mood };
  }, [topic, mood]);

  useEffect(() => {
    let rafId = 0;
    let t = 0;
    let lastTs = 0;
    const draw = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      if (isGlobalMotionActive()) t += Math.min(dt, 0.05);

      const c = canvasRef.current;
      if (c && isCanvasVisible(c)) {
        const ctx = prepareHiDpiCanvas(c, 740, 145);
        if (ctx) {
          const W = 740;
          const H = 145;
          const { topic: curTopic, mood: curMood } = liveRef.current;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const accent = curMood === "correct" ? "#10b981" : curMood === "wrong" ? "#f59e0b" : "#38bdf8";

          if (curTopic.includes("שבר") || curTopic.includes("אחוז")) {
            // Animated fraction / percentage energy bar
            const ratio = 0.5 + 0.35 * Math.sin(t * 1.4);
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = accent;
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.roundRect(70, 54, 600, 40, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = accent;
            ctx.beginPath(); ctx.roundRect(72, 56, 596 * ratio, 36, 8); ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.font = "900 14px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(`${Math.round(ratio * 100)}%  ≈  ${(ratio * 10).toFixed(1)} / 10`, W / 2, 80);
          } else if (curTopic.includes("משווא") || curTopic.includes("אלגבר") || curTopic.includes("בידוד")) {
            // Live balance scale
            const tilt = curMood === "wrong" ? 0.14 : Math.sin(t * 2) * 0.03;
            ctx.save();
            ctx.translate(W / 2, 90);
            ctx.rotate(tilt);
            ctx.strokeStyle = accent;
            ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(-210, 0); ctx.lineTo(210, 0); ctx.stroke();
            ctx.fillStyle = "#0284c7";
            ctx.fillRect(-190, -34, 120, 28);
            ctx.fillStyle = "#0d9488";
            ctx.fillRect(70, -34, 120, 28);
            ctx.fillStyle = "#ffffff";
            ctx.font = "800 13px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("אגף שמאל", -130, -15);
            ctx.fillText("אגף ימין", 130, -15);
            ctx.restore();
          } else {
            // Live electrical circuit flow representing math-to-electricity bridge
            ctx.strokeStyle = "#64748b";
            ctx.lineWidth = 3;
            ctx.strokeRect(110, 38, W - 220, 74);
            drawFlowDots(
              ctx,
              [[110, 38], [W - 110, 38], [W - 110, 112], [110, 112], [110, 38]],
              t,
              curMood === "correct" ? 130 : 65,
              28,
              accent,
              4,
            );
            drawBadgeCircle(ctx, 110, 75, 22, "#e11d48", "V", 12);
            drawBadgeCircle(ctx, W / 2, 38, 22, "#0284c7", "R", 12);
            drawBadgeCircle(ctx, W - 110, 75, 22, "#10b981", "I", 12);
          }

          // Celebration sparks on correct answer
          if (curMood === "correct") {
            for (let i = 0; i < 10; i++) {
              const a = (i / 10) * Math.PI * 2 + t * 2;
              const rad = 24 + ((t * 50 + i * 7) % 45);
              ctx.fillStyle = "#fde047";
              ctx.beginPath(); ctx.arc(W / 2 + rad * Math.cos(a), H / 2 + rad * Math.sin(a) * 0.5, 3, 0, Math.PI * 2); ctx.fill();
            }
          }

          ctx.fillStyle = "#cbd5e1";
          ctx.font = "800 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`המחשה חיה לנושא: ${curTopic}`, W / 2, 20);
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };
    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className={styles.canvasStage} style={{ marginBottom: 16 }}>
      <canvas ref={canvasRef} className={styles.animCanvas} width={740} height={145} aria-label={`המחשה מונפשת לנושא ${topic}`} />
    </div>
  );
}

/* =========================================================================
   4. LABS PAGE: MULTI-LAB LIVE TELEMETRY SHOWCASE BANNER
   ========================================================================= */
export function LabsShowcaseCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    let t = 0;
    let lastTs = 0;
    const draw = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      if (isGlobalMotionActive()) t += Math.min(dt, 0.05);

      const c = canvasRef.current;
      if (c && isCanvasVisible(c)) {
        const ctx = prepareHiDpiCanvas(c, 960, 160);
        if (ctx) {
          const W = 960;
          const H = 160;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          // Panel 1: 3-Phase AC waves
          const colors = ["#f43f5e", "#f59e0b", "#38bdf8"];
          for (let p = 0; p < 3; p++) {
            ctx.strokeStyle = colors[p];
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            for (let x = 0; x <= 200; x += 3) {
              const y = 88 - Math.sin((x / 200) * Math.PI * 4 - t * 3 - (p * 2 * Math.PI) / 3) * 34;
              if (x === 0) ctx.moveTo(28 + x, y); else ctx.lineTo(28 + x, y);
            }
            ctx.stroke();
          }

          // Panel 2: Atom Orbit
          const ax = 365;
          const ay = 86;
          ctx.strokeStyle = "rgba(148,163,184,0.35)";
          ctx.beginPath(); ctx.arc(ax, ay, 42, 0, Math.PI * 2); ctx.stroke();
          drawBadgeCircle(ctx, ax, ay, 14, "#e11d48", "p⁺", 10);
          for (let i = 0; i < 3; i++) {
            const a = t * 2 + (i * 2 * Math.PI) / 3;
            drawBadgeCircle(ctx, ax + 42 * Math.cos(a), ay + 42 * Math.sin(a), 7, "#38bdf8", "-", 10);
          }

          // Panel 3: Rotating Motor
          const mx = 600;
          const my = 86;
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(mx, my, 40, 0, Math.PI * 2); ctx.stroke();
          drawArrow(ctx, mx, my, mx + 34 * Math.cos(t * 2.8), my + 34 * Math.sin(t * 2.8), "#fbbf24", 3.5);

          // Panel 4: PLC Square Pulses
          ctx.strokeStyle = "#a855f7";
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const x = 710 + i * 28;
            const high = (Math.floor(t * 2) + i) % 2 === 0;
            const y = high ? 58 : 112;
            if (i === 0) ctx.moveTo(x, y);
            else {
              ctx.lineTo(x, y);
              ctx.lineTo(x + 28, y);
            }
          }
          ctx.stroke();

          ctx.fillStyle = "#cbd5e1";
          ctx.font = "800 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("גלי AC ותלת-פאזי", 128, 24);
          ctx.fillText("אטום ומטענים", ax, 24);
          ctx.fillText("מנוע ושדה מגנטי", mx, 24);
          ctx.fillText("אותות לוגיים PLC", 820, 24);
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };
    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className={styles.canvasStage} style={{ marginBottom: 22 }}>
      <div className={styles.canvasCaptionBar}>
        <span><span className={styles.liveDot} />מעבדות פעילות ב-60fps — תורת החשמל, פיזיקה, מכונות ו-PLC</span>
      </div>
      <canvas ref={canvasRef} className={styles.animCanvas} width={960} height={160} aria-label="תצוגת מעבדות חיה" />
    </div>
  );
}

/* =========================================================================
   5. PROGRESS PAGE: LIVE ANIMATED MASTERY ENERGY RINGS CANVAS
   ========================================================================= */
export function ProgressEnergyCanvas({
  theoryPct,
  mathPct,
  unitsPct,
}: {
  theoryPct: number;
  mathPct: number;
  unitsPct: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const liveRef = useRef({ theoryPct, mathPct, unitsPct });
  useEffect(() => {
    liveRef.current = { theoryPct, mathPct, unitsPct };
  }, [theoryPct, mathPct, unitsPct]);

  useEffect(() => {
    let rafId = 0;
    let t = 0;
    let lastTs = 0;
    const draw = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      if (isGlobalMotionActive()) t += Math.min(dt, 0.05);

      const c = canvasRef.current;
      if (c && isCanvasVisible(c)) {
        const ctx = prepareHiDpiCanvas(c, 820, 195);
        if (ctx) {
          const W = 820;
          const H = 195;
          const cur = liveRef.current;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const gauges = [
            { x: 165, pct: cur.theoryPct, label: "תורת החשמל (9 פרקים)", col: "#38bdf8" },
            { x: 410, pct: cur.mathPct, label: "מתמטיקה לחשמלאים", col: "#f59e0b" },
            { x: 655, pct: cur.unitsPct, label: "יחידות מקצועיות", col: "#10b981" },
          ];

          gauges.forEach((g, idx) => {
            const cy = 96;
            const r = 52;
            ctx.strokeStyle = "rgba(148,163,184,0.2)";
            ctx.lineWidth = 10;
            ctx.beginPath(); ctx.arc(g.x, cy, r, 0, Math.PI * 2); ctx.stroke();

            const sweep = Math.max(0.06, g.pct / 100) * Math.PI * 2;
            ctx.strokeStyle = g.col;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.arc(g.x, cy, r, -Math.PI / 2, -Math.PI / 2 + sweep);
            ctx.stroke();

            // Orbiting energy spark on each gauge
            const sparkA = -Math.PI / 2 + ((t * 1.4 + idx) % (Math.PI * 2));
            drawBadgeCircle(ctx, g.x + (r + 12) * Math.cos(sparkA), cy + (r + 12) * Math.sin(sparkA), 4, g.col, "", 8);

            ctx.fillStyle = "#ffffff";
            ctx.font = "900 18px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(`${g.pct}%`, g.x, cy + 6);
            ctx.fillStyle = "#cbd5e1";
            ctx.font = "800 12px system-ui, sans-serif";
            ctx.fillText(g.label, g.x, cy + 78);
          });
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };
    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className={styles.canvasStage} style={{ marginBottom: 20 }}>
      <div className={styles.canvasCaptionBar}>
        <span><span className={styles.liveDot} />מדדי שליטה חיים בכל מסלולי המערכת</span>
      </div>
      <canvas ref={canvasRef} className={styles.animCanvas} width={820} height={195} aria-label="מדדי שליטה מונפשים" />
    </div>
  );
}
