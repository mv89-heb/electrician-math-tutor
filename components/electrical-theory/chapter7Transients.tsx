"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { solveRcTransient, solveRlTransient } from "../../lib/electrical-theory-engine";
import styles from "../ChargesFieldsTutor.module.css";
import {
  drawBadgeCircle,
  drawGridBg,
  isCanvasVisible,
  prepareHiDpiCanvas,
} from "./canvasPrimitives";
import { Frac, MathInline, MathLtr } from "./MathMarkup";
import type { ChapterDefinition } from "./types";

function renderCh7FormulaAnim(key: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = prepareHiDpiCanvas(canvas, 300, 82);
  if (!ctx) return;
  const W = 300;
  const H = 82;
  ctx.clearRect(0, 0, W, H);

  if (key === "rc-tau" || key === "rc-curve") {
    ctx.strokeStyle = "rgba(148,163,184,0.35)";
    ctx.beginPath(); ctx.moveTo(16, 68); ctx.lineTo(152, 68); ctx.moveTo(16, 14); ctx.lineTo(16, 68); ctx.stroke();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= 130; x += 2) {
      const u = (x / 130) * 5;
      const y = 68 - (1 - Math.exp(-u)) * 48;
      if (x === 0) ctx.moveTo(16 + x, y); else ctx.lineTo(16 + x, y);
    }
    ctx.stroke();
    const uDot = (t * 0.9) % 5;
    drawBadgeCircle(ctx, 16 + (uDot / 5) * 130, 68 - (1 - Math.exp(-uDot)) * 48, 5, "#fbbf24", "", 8);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(key === "rc-tau" ? "קבוע זמן τ = R·C" : "טעינה אקספוננציאלית", W - 10, 32);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText("ב-1τ: 63.2% | ב-5τ: מלא", W - 10, 54);
  } else if (key === "rl-tau") {
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(38 + i * 24, 41, 12, Math.PI, 0);
      ctx.stroke();
    }
    const ring = 14 + Math.sin(t * 3) * 6;
    ctx.strokeStyle = "rgba(251,191,36,0.45)";
    ctx.beginPath(); ctx.ellipse(74, 41, 56, ring, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("סליל מתנגד לשינוי זרם", W - 10, 32);
    ctx.fillStyle = "#fcd34d";
    ctx.fillText("τ = L / R", W - 10, 54);
  } else {
    const level = 0.5 + 0.5 * Math.sin(t * 2.5);
    ctx.fillStyle = "#0d9488";
    ctx.fillRect(24, 62 - level * 44, 34, level * 44);
    ctx.fillStyle = "#e11d48";
    ctx.fillRect(72, 62 - (1 - level) * 44, 34, (1 - level) * 44);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("אגירת אנרגיה בשדה", W - 10, 32);
    ctx.fillStyle = "#5eead4";
    ctx.fillText("½CV² (קבל) | ½LI² (סליל)", W - 10, 54);
  }
}

function renderCh7ExerciseAnim(id: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = prepareHiDpiCanvas(canvas, 380, 175);
  if (!ctx) return;
  const W = 380;
  const H = 175;
  ctx.clearRect(0, 0, W, H);
  drawGridBg(ctx, W, H);

  const isDischarge = id === "7-3";
  const x0 = 42;
  const y0 = 138;
  const gw = W - 84;
  const gh = 86;

  ctx.strokeStyle = "rgba(148,163,184,0.4)";
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + gw, y0); ctx.moveTo(x0, y0 - gh); ctx.lineTo(x0, y0); ctx.stroke();

  // 1 tau marker
  const xTau = x0 + gw / 5;
  ctx.strokeStyle = "rgba(251,191,36,0.45)";
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(xTau, y0); ctx.lineTo(xTau, y0 - gh); ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = id === "7-4" || id === "7-6" ? "#f59e0b" : "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= gw; i += 2) {
    const u = (i / gw) * 5;
    const val = isDischarge ? Math.exp(-u) : 1 - Math.exp(-u);
    const y = y0 - val * gh;
    if (i === 0) ctx.moveTo(x0 + i, y); else ctx.lineTo(x0 + i, y);
  }
  ctx.stroke();

  const uCur = (t * 0.85) % 5;
  const valCur = isDischarge ? Math.exp(-uCur) : 1 - Math.exp(-uCur);
  drawBadgeCircle(ctx, x0 + (uCur / 5) * gw, y0 - valCur * gh, 6, "#fbbf24", "", 8);

  const labels: Record<string, string> = {
    "7-1": "RC: R = 10 kΩ, C = 100 μF ⇒ τ = 1 s (טעינה מלאה 5 s)",
    "7-2": "בזמן t = τ: V_C = 12 · 0.632 = 7.58 V",
    "7-3": "פריקת קבל: ב-t = τ נשארים 36.8% מהמתח (4.42 V)",
    "7-4": "מעגל RL: L = 600 mH, R = 12 Ω ⇒ τ = 50 ms",
    "7-5": "אנרגיה אגורה בקבל 200 μF ב-100 V ⇒ W = 1 J",
    "7-6": "אנרגיה מגנטית בסליל 0.5 H ב-4 A ⇒ W = 4 J",
  };
  ctx.fillStyle = "#f8fafc";
  ctx.font = "800 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(labels[id] ?? "", W / 2, 24);
  ctx.fillStyle = "#fbbf24";
  ctx.fillText("1τ", xTau, y0 + 16);
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("5τ (מצב מתמיד)", x0 + gw - 38, y0 + 16);
}

function Chapter7Labs({ animRunning }: { animRunning: boolean }) {
  const [rcMode, setRcMode] = useState<"charge" | "discharge">("charge");
  const [rcV, setRcV] = useState(12);
  const [rcRKohm, setRcRKohm] = useState(10);
  const [rcCUf, setRcCUf] = useState(100);
  const [rcTauMult, setRcTauMult] = useState(1);

  const [rlV, setRlV] = useState(24);
  const [rlR, setRlR] = useState(12);
  const [rlLMh, setRlLMh] = useState(600);

  const rcCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rlCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const tauRc = (rcRKohm * 1000 * rcCUf) * 1e-6;
  const rcRes = useMemo(
    () => solveRcTransient(rcV, rcRKohm * 1000, rcCUf, tauRc * rcTauMult, rcMode),
    [rcV, rcRKohm, rcCUf, tauRc, rcTauMult, rcMode],
  );
  const rlRes = useMemo(
    () => solveRlTransient(rlV, rlR, rlLMh, (rlLMh * 1e-3) / rlR),
    [rlV, rlR, rlLMh],
  );

  const liveRef = useRef({ animRunning, rcMode, rcV, rcTauMult, tauRc, rlV, rlR, rlLMh, rlRes });
  useEffect(() => {
    liveRef.current = { animRunning, rcMode, rcV, rcTauMult, tauRc, rlV, rlR, rlLMh, rlRes };
  }, [animRunning, rcMode, rcV, rcTauMult, tauRc, rlV, rlR, rlLMh, rlRes]);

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

      const c1 = rcCanvasRef.current;
      if (c1 && isCanvasVisible(c1)) {
        const ctx = prepareHiDpiCanvas(c1, 440, 235);
        if (ctx) {
          const W = 440;
          const H = 235;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);
          const x0 = 46;
          const y0 = 188;
          const gw = 356;
          const gh = 128;

          ctx.strokeStyle = "#64748b";
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + gw, y0); ctx.moveTo(x0, y0 - gh); ctx.lineTo(x0, y0); ctx.stroke();

          // V_C(t) curve
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i <= gw; i += 2) {
            const u = (i / gw) * 5;
            const yVal = cur.rcMode === "charge" ? 1 - Math.exp(-u) : Math.exp(-u);
            const y = y0 - yVal * gh;
            if (i === 0) ctx.moveTo(x0 + i, y); else ctx.lineTo(x0 + i, y);
          }
          ctx.stroke();

          // I(t) decaying curve
          ctx.strokeStyle = "#f43f5e";
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          for (let i = 0; i <= gw; i += 2) {
            const u = (i / gw) * 5;
            const y = y0 - Math.exp(-u) * gh;
            if (i === 0) ctx.moveTo(x0 + i, y); else ctx.lineTo(x0 + i, y);
          }
          ctx.stroke();
          ctx.setLineDash([]);

          // Selected tau marker
          const selX = x0 + (cur.rcTauMult / 5) * gw;
          const selYVal = cur.rcMode === "charge" ? 1 - Math.exp(-cur.rcTauMult) : Math.exp(-cur.rcTauMult);
          ctx.strokeStyle = "#fbbf24";
          ctx.beginPath(); ctx.moveTo(selX, y0); ctx.lineTo(selX, y0 - selYVal * gh); ctx.stroke();
          drawBadgeCircle(ctx, selX, y0 - selYVal * gh, 7, "#fbbf24", "", 8);

          // Live sweeping pulse
          const sweepU = (t * 0.85) % 5;
          const swY = cur.rcMode === "charge" ? 1 - Math.exp(-sweepU) : Math.exp(-sweepU);
          drawBadgeCircle(ctx, x0 + (sweepU / 5) * gw, y0 - swY * gh, 4.5, "#2dd4bf", "", 8);

          ctx.fillStyle = "#7dd3fc";
          ctx.font = "800 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`מתח קבל V_C (כחול) וזרם I (אדום מקווקו) | τ = ${cur.tauRc.toFixed(2)} s`, W / 2, 24);
          ctx.fillStyle = "#94a3b8";
          for (let k = 1; k <= 5; k++) {
            ctx.fillText(`${k}τ`, x0 + (k / 5) * gw, y0 + 18);
          }
        }
      }

      const c2 = rlCanvasRef.current;
      if (c2 && isCanvasVisible(c2)) {
        const ctx = prepareHiDpiCanvas(c2, 440, 220);
        if (ctx) {
          const W = 440;
          const H = 220;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);
          const x0 = 46;
          const y0 = 176;
          const gw = 356;
          const gh = 114;
          ctx.strokeStyle = "#64748b";
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + gw, y0); ctx.moveTo(x0, y0 - gh); ctx.lineTo(x0, y0); ctx.stroke();

          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i <= gw; i += 2) {
            const u = (i / gw) * 5;
            const y = y0 - (1 - Math.exp(-u)) * gh;
            if (i === 0) ctx.moveTo(x0 + i, y); else ctx.lineTo(x0 + i, y);
          }
          ctx.stroke();

          const sweepU = (t * 0.85) % 5;
          drawBadgeCircle(ctx, x0 + (sweepU / 5) * gw, y0 - (1 - Math.exp(-sweepU)) * gh, 6, "#fbbf24", "", 8);
          ctx.fillStyle = "#fcd34d";
          ctx.font = "800 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`עליית זרם בסליל I(t) | I_max = ${cur.rlRes.iSteadyA.toFixed(2)} A | τ = ${(cur.rlRes.tauSec * 1000).toFixed(1)} ms`, W / 2, 24);
          ctx.fillStyle = "#94a3b8";
          for (let k = 1; k <= 5; k++) {
            ctx.fillText(`${k}τ`, x0 + (k / 5) * gw, y0 + 18);
          }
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
          <h3 className={styles.simTitle}>📈 סימולטור 1: טעינה ופריקה של קבל (מעגל RC וקבוע זמן τ)</h3>
          <p className={styles.simSub}>
            החלף בין טעינה לפריקה, הזז את סמן הזמן (0..5τ) וצפה במתח הקבל, בזרם ובאנרגיה האגורה:
          </p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.btnRow}>
              <button type="button" className={`${styles.actionBtn} ${rcMode === "charge" ? "" : styles.actionBtnSecondary}`} onClick={() => setRcMode("charge")}>⚡ טעינה</button>
              <button type="button" className={`${styles.actionBtn} ${rcMode === "discharge" ? styles.actionBtnDanger : styles.actionBtnSecondary}`} onClick={() => setRcMode("discharge")}>🔋 פריקה</button>
            </div>
            <div className={styles.sliderRow}>
              <label><span>מתח <MathInline>V</MathInline>:</span><MathLtr>{rcV} V</MathLtr></label>
              <input type="range" min={5} max={50} step={1} value={rcV} onChange={(e) => setRcV(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>נגד <MathInline>R</MathInline>:</span><MathLtr>{rcRKohm} kΩ</MathLtr></label>
              <input type="range" min={1} max={50} step={1} value={rcRKohm} onChange={(e) => setRcRKohm(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>קבל <MathInline>C</MathInline>:</span><MathLtr>{rcCUf} μF</MathLtr></label>
              <input type="range" min={10} max={500} step={10} value={rcCUf} onChange={(e) => setRcCUf(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>זמן מדידה <MathInline>t</MathInline>:</span><MathLtr>{rcTauMult.toFixed(1)}τ ({(tauRc * rcTauMult).toFixed(2)} s)</MathLtr></label>
              <input type="range" min={0} max={5} step={0.2} value={rcTauMult} onChange={(e) => setRcTauMult(Number(e.target.value))} />
            </div>
            <div className={styles.readoutBox}>
              <div><MathLtr>τ = R·C = {rcRes.tauSec.toFixed(2)} s | V_C = {rcRes.vCapV.toFixed(2)} V</MathLtr></div>
              <div style={{ color: "#0369a1", fontSize: "0.88rem", marginTop: 4 }}>
                <MathLtr>I = {rcRes.currentMa.toFixed(2)} mA | W_C = {rcRes.energyMj.toFixed(2)} mJ</MathLtr>
              </div>
            </div>
          </div>
          <div className={styles.canvasStage}>
            <div className={styles.canvasCaptionBar}>
              <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />גרף אקספוננציאלי חי (0..5τ)</span>
            </div>
            <canvas ref={rcCanvasRef} className={styles.animCanvas} width={440} height={235} aria-label="סימולטור טעינה ופריקה RC" />
          </div>
        </div>
      </section>

      <section className={styles.simCard}>
        <div className={styles.simHeader}>
          <h3 className={styles.simTitle}>🧲 סימולטור 2: עליית זרם בסליל (מעגל RL, τ = L / R)</h3>
          <p className={styles.simSub}>שנה השראות L והתנגדות R כדי לראות כיצד קבוע הזמן והאנרגיה המגנטית משתנים:</p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.sliderRow}>
              <label><span>מתח <MathInline>V</MathInline>:</span><MathLtr>{rlV} V</MathLtr></label>
              <input type="range" min={6} max={48} step={2} value={rlV} onChange={(e) => setRlV(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>נגד <MathInline>R</MathInline>:</span><MathLtr>{rlR} Ω</MathLtr></label>
              <input type="range" min={2} max={40} step={2} value={rlR} onChange={(e) => setRlR(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>סליל <MathInline>L</MathInline>:</span><MathLtr>{rlLMh} mH</MathLtr></label>
              <input type="range" min={100} max={2000} step={50} value={rlLMh} onChange={(e) => setRlLMh(Number(e.target.value))} />
            </div>
            <div className={styles.readoutBox}>
              <div><MathLtr>τ = L/R = {(rlRes.tauSec * 1000).toFixed(1)} ms | I(1τ) = {rlRes.currentA.toFixed(2)} A</MathLtr></div>
              <div style={{ color: "#d97706", fontSize: "0.88rem", marginTop: 4 }}>
                <MathLtr>I_steady = {rlRes.iSteadyA.toFixed(2)} A | W_L(1τ) = {rlRes.energyMj.toFixed(1)} mJ</MathLtr>
              </div>
            </div>
          </div>
          <div className={styles.canvasStage}>
            <div className={styles.canvasCaptionBar}>
              <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />עליית הזרם בסליל בזמן אמת</span>
            </div>
            <canvas ref={rlCanvasRef} className={styles.animCanvas} width={440} height={220} aria-label="סימולטור מעגל RL" />
          </div>
        </div>
      </section>
    </div>
  );
}

export const CHAPTER_7_TRANSIENTS: ChapterDefinition = {
  chapterId: "transients",
  chapterNumber: 7,
  shortTitle: "תופעות מעבר RC / RL וקבוע זמן τ",
  fullTitle: "פרק 7: תופעות מעבר בקבלים וסלילים (RC / RL) ואגירת אנרגיה",
  badgeText: "תרגילים 7-1 עד 7-6",
  notebookTabLabel: "מחברת פתרונות (7-1 עד 7-6)",
  quizBannerTitle: "מבחן תרגול מסכם (תרגילים 7-1 עד 7-6)",
  decisionCards: [
    { color: "#0284c7", question: "1. נתונים נגד R וקבל C ושואלים מה קבוע הזמן τ?", equation: <MathLtr>τ = R · C</MathLtr>, exercisesHint: "מתאים לשאלה: 7-1" },
    { color: "#0d9488", question: "2. שואלים מה מתח הקבל בטעינה או בפריקה בזמן t?", equation: <MathLtr>V<sub>C</sub>(t) = V(1 - e<sup>-t/τ</sup>)</MathLtr>, exercisesHint: "מתאים לשאלות: 7-2, 7-3" },
    { color: "#d97706", question: "3. נתונים סליל L ונגד R ושואלים על קבוע הזמן?", equation: <MathLtr>τ = <Frac num="L" den="R" /></MathLtr>, exercisesHint: "מתאים לשאלה: 7-4" },
    { color: "#e11d48", question: "4. שואלים על האנרגיה האגורה בקבל או בסליל?", equation: <MathLtr>W<sub>C</sub> = ½CV<sup>2</sup> | W<sub>L</sub> = ½LI<sup>2</sup></MathLtr>, exercisesHint: "מתאים לשאלות: 7-5, 7-6" },
  ],
  constantsRows: [
    { name: "לאחר קבוע זמן אחד (1τ)", symbol: <MathLtr>t = 1τ</MathLtr>, value: <MathLtr>63.2% טעינה / 36.8% פריקה</MathLtr>, note: "1 - e⁻¹ ≈ 0.632 ; e⁻¹ ≈ 0.368." },
    { name: "לאחר 5 קבועי זמן (5τ)", symbol: <MathLtr>t = 5τ</MathLtr>, value: <MathLtr>99.3% (נחשב מצב מתמיד מלא)</MathLtr>, note: "בחשמל מעשי, אחרי 5τ הקבל טעון במלואו והזרם התאפס." },
    { name: "מכפלת kΩ · μF", symbol: <MathLtr>kΩ · μF</MathLtr>, value: <MathLtr>ms (10<sup>-3</sup> s)</MathLtr>, note: "קיצור דרך אדיר: 10 kΩ × 100 μF = 1,000 ms = 1 s." },
  ],
  formulas: [
    {
      id: "f7-rc-tau", badge: "נוסחה 1", color: "#0284c7", animKey: "rc-tau",
      title: "קבוע הזמן במעגל RC", eq: <MathLtr>τ = R · C</MathLtr>, unit: <>שניות (<MathInline>s</MathInline>)</>,
      isolated: <MathLtr>t<sub>full</sub> ≈ 5τ = 5 · R · C</MathLtr>,
      meaning: "קובע כמה מהר הקבל נטען או נפרק. נגד גדול יותר או קבל גדול יותר מאטים את הטעינה.",
      symbols: [<span key="1"><MathLtr>R</MathLtr> באוהם (<MathInline>Ω</MathInline>), <MathLtr>C</MathLtr> בפאראד (<MathInline>F</MathInline>).</span>],
      when: <>כאשר שואלים על קבוע זמן או זמן טעינה/פריקה מלאה של קבל.</>, exercises: ["7-1"],
      pitfall: <><strong>זכרו להמיר μF לפאראד (10⁻⁶) ו-kΩ לאוהם (10³)!</strong></>,
    },
    {
      id: "f7-rc-curve", badge: "נוסחה 2", color: "#0d9488", animKey: "rc-curve",
      title: "מתח הקבל בטעינה ובפריקה", eq: <MathLtr>V<sub>C</sub> = V(1 - e<sup>-t/τ</sup>) | V<sub>C</sub> = V·e<sup>-t/τ</sup></MathLtr>, unit: <>וולט (<MathInline>V</MathInline>)</>,
      isolated: <MathLtr>I(t) = <Frac num="V" den="R" /> · e<sup>-t/τ</sup></MathLtr>,
      meaning: "מתח הקבל אינו יכול לקפוץ בבת-אחת; הוא עולה (או יורד) בצורה אקספוננציאלית חלקה.",
      symbols: [<span key="1"><MathLtr>e ≈ 2.718</MathLtr> — בסיס הלוגריתם הטבעי.</span>],
      when: <>חישוב מתח על קבל אחרי זמן נתון (במיוחד t = τ).</>, exercises: ["7-2", "7-3"],
      pitfall: <><strong>ברגע הסגירה (t = 0):</strong> קבל ריק מתנהג כמו קצר (<MathInline>V_C = 0</MathInline>, זרם מקסימלי <MathInline>V/R</MathInline>); במצב מתמיד (5τ) הוא מתנהג כמו נתק!</>,
    },
    {
      id: "f7-rl-tau", badge: "נוסחה 3", color: "#d97706", animKey: "rl-tau",
      title: "קבוע הזמן במעגל RL", eq: <MathLtr>τ = <Frac num="L" den="R" /></MathLtr>, unit: <>שניות (<MathInline>s</MathInline>)</>,
      isolated: <MathLtr>I(t) = <Frac num="V" den="R" /> · (1 - e<sup>-t/τ</sup>)</MathLtr>,
      meaning: "הסליל מתנגד לשינוי פתאומי בזרם, ולכן הזרם מטפס בהדרגה עד I = V/R.",
      symbols: [<span key="1"><MathLtr>L</MathLtr> בהנרי (<MathInline>H</MathInline>), <MathLtr>R</MathLtr> באוהם (<MathInline>Ω</MathInline>).</span>],
      when: <>מעגל סליל ונגד המחוברים למקור DC.</>, exercises: ["7-4"],
      pitfall: <><strong>שימו לב להבדל:</strong> ב-RC זה <MathInline>R·C</MathInline>, ואילו ב-RL זה <MathInline>L/R</MathInline> (ככל ש-R גדול יותר, τ קטן יותר!).</>,
    },
    {
      id: "f7-energy", badge: "נוסחה 4", color: "#e11d48", animKey: "energy-store",
      title: "אנרגיה אגורה בקבל ובסליל", eq: <MathLtr>W<sub>C</sub> = <Frac num="1" den="2" />CV<sup>2</sup> | W<sub>L</sub> = <Frac num="1" den="2" />LI<sup>2</sup></MathLtr>, unit: <>ג׳אול (<MathInline>J</MathInline>)</>,
      isolated: <MathLtr>V = <Frac num="√(2W/C)" den="1" /></MathLtr>,
      meaning: "הקבל אוגר אנרגיה בשדה החשמלי (תלוי ב-V²), והסליל אוגר אנרגיה בשדה המגנטי (תלוי ב-I²).",
      symbols: [<span key="1"><MathLtr>W<sub>C</sub>, W<sub>L</sub></MathLtr> — אנרגיה בג׳אול (<MathInline>J</MathInline>).</span>],
      when: <>שאלות על כמות האנרגיה האגורה בקבל טעון או בסליל שזורם בו זרם.</>, exercises: ["7-5", "7-6"],
      pitfall: <><strong>סכנת קבל טעון:</strong> גם אחרי ניתוק מהחשמל קבל שומר אנרגיה מסוכנת ויש לפרוק אותו בצורה מבוקרת ובטוחה!</>,
    },
  ],
  exercises: [
    {
      id: "7-1", topic: "קבוע זמן RC", title: "חישוב קבוע זמן וזמן טעינה מלאה",
      statement: "נגד R = 10 kΩ וקבל C = 100 μF מחוברים בטור למקור 12 V. מהו קבוע הזמן τ וכמה זמן תימשך טעינה מלאה (5τ)?",
      approach: "ממירים kΩ לאוהם ו-μF לפאראד, כופלים τ = R·C ואז כופלים ב-5.",
      animCaption: "τ = 1 s | טעינה מלאה תוך 5 s",
      given: [<MathLtr key="1">R = 10,000 Ω</MathLtr>, <MathLtr key="2">C = 100 × 10<sup>-6</sup> F</MathLtr>],
      steps: [
        { label: "שלב 1 — קבוע הזמן τ:", content: <MathLtr>τ = 10,000 · (100 × 10<sup>-6</sup>) = 1 s</MathLtr> },
        { label: "שלב 2 — זמן טעינה מלאה:", content: <MathLtr>t<sub>full</sub> = 5τ = 5 · 1 = 5 s</MathLtr> },
      ],
      finalAnswer: <><MathLtr>τ = 1 s</MathLtr> | <MathLtr>5τ = 5 s</MathLtr></>,
    },
    {
      id: "7-2", topic: "טעינת קבל", title: "מתח הקבל לאחר קבוע זמן אחד (t = τ)",
      statement: "במעגל מתרגיל 7-1 (מקור 12 V, τ = 1 s), מה יהיה מתח הקבל לאחר שנייה אחת בדיוק?",
      approach: "לאחר קבוע זמן אחד הקבל מגיע ל-63.2% ממתח המקור.",
      animCaption: "לאחר 1τ: 63.2% מ-12 V = 7.58 V",
      given: [<MathLtr key="1">V = 12 V, t = τ</MathLtr>],
      steps: [
        { label: "הצבה בנוסחת הטעינה:", content: <MathLtr>V<sub>C</sub>(τ) = 12 · (1 - e<sup>-1</sup>) ≈ 12 · 0.632 = 7.58 V</MathLtr> },
      ],
      finalAnswer: <MathLtr>V<sub>C</sub> ≈ 7.58 V</MathLtr>,
    },
    {
      id: "7-3", topic: "פריקת קבל", title: "מתח הקבל לאחר קבוע זמן אחד של פריקה",
      statement: "קבל הטעון ל-12 V נפרק דרך נגד. מה יהיה המתח עליו לאחר זמן t = τ?",
      approach: "בפריקה לאחר 1τ נשארים 36.8% מהמתח ההתחלתי (e⁻¹ ≈ 0.368).",
      animCaption: "בפריקה לאחר 1τ נשארים 36.8% = 4.42 V",
      given: [<MathLtr key="1">V<sub>0</sub> = 12 V, t = τ</MathLtr>],
      steps: [
        { label: "הצבה בנוסחת הפריקה:", content: <MathLtr>V<sub>C</sub>(τ) = 12 · e<sup>-1</sup> ≈ 12 · 0.368 = 4.42 V</MathLtr> },
      ],
      finalAnswer: <MathLtr>V<sub>C</sub> ≈ 4.42 V</MathLtr>,
    },
    {
      id: "7-4", topic: "קבוע זמן RL", title: "קבוע הזמן והזרם המתמיד במעגל RL",
      statement: "סליל L = 600 mH ונגד R = 12 Ω מחוברים למקור DC של 24 V. חשבו τ ואת הזרם במצב המתמיד.",
      approach: "ממירים 600 mH ל-0.6 H, מחשבים τ = L/R, ובמצב המתמיד הסליל מתנהג כקצר (I = V/R).",
      animCaption: "RL: τ = 50 ms | I_steady = 2 A",
      given: [<MathLtr key="1">L = 0.6 H, R = 12 Ω, V = 24 V</MathLtr>],
      steps: [
        { label: "שלב 1 — קבוע הזמן τ:", content: <MathLtr>τ = <Frac num="0.6" den="12" /> = 0.05 s = 50 ms</MathLtr> },
        { label: "שלב 2 — הזרם המתמיד:", content: <MathLtr>I<sub>steady</sub> = <Frac num="24" den="12" /> = 2 A</MathLtr> },
      ],
      finalAnswer: <><MathLtr>τ = 50 ms</MathLtr> | <MathLtr>I = 2 A</MathLtr></>,
    },
    {
      id: "7-5", topic: "אנרגיה בקבל", title: "חישוב אנרגיה אגורה בקבל טעון",
      statement: "קבל של 200 μF נטען למתח של 100 V. כמה אנרגיה בג׳אול אגורה בו?",
      approach: "ממירים μF לפאראד ומציבים ב-W = ½ · C · V².",
      animCaption: "קבל 200 μF ב-100 V אוגר 1 J",
      given: [<MathLtr key="1">C = 200 × 10<sup>-6</sup> F, V = 100 V</MathLtr>],
      steps: [
        { label: "הצבה וחישוב:", content: <MathLtr>W<sub>C</sub> = 0.5 · (200 × 10<sup>-6</sup>) · 100<sup>2</sup> = 0.5 · 2 = 1 J</MathLtr> },
      ],
      finalAnswer: <MathLtr>W<sub>C</sub> = 1 J</MathLtr>,
    },
    {
      id: "7-6", topic: "אנרגיה בסליל", title: "חישוב אנרגיה מגנטית אגורה בסליל",
      statement: "בסליל בעל השראות L = 0.5 H זורם זרם של 4 A. מהי האנרגיה המגנטית האגורה בו?",
      approach: "מציבים ישירות ב-W_L = ½ · L · I².",
      animCaption: "סליל 0.5 H ב-4 A אוגר 4 J",
      given: [<MathLtr key="1">L = 0.5 H, I = 4 A</MathLtr>],
      steps: [
        { label: "הצבה וחישוב:", content: <MathLtr>W<sub>L</sub> = 0.5 · 0.5 · 4<sup>2</sup> = 0.25 · 16 = 4 J</MathLtr> },
      ],
      finalAnswer: <MathLtr>W<sub>L</sub> = 4 J</MathLtr>,
    },
  ],
  quiz: [
    { id: "q7-1", tag: "שאלה 7-1", question: "מהו קבוע הזמן τ של R = 10 kΩ ו-C = 100 μF?", options: [<MathLtr key="1">1 s</MathLtr>, <MathLtr key="2">1,000 s</MathLtr>, <MathLtr key="3">0.01 s</MathLtr>, <MathLtr key="4">10 s</MathLtr>], correct: 0, explanation: [<MathLtr key="e">τ = 10,000 · 100×10<sup>-6</sup> = 1 s</MathLtr>] },
    { id: "q7-2", tag: "שאלה 7-2", question: "לאיזה אחוז ממתח המקור נטען קבל לאחר קבוע זמן אחד (1τ)?", options: [<MathLtr key="1">63.2%</MathLtr>, <MathLtr key="2">50%</MathLtr>, <MathLtr key="3">36.8%</MathLtr>, <MathLtr key="4">99.3%</MathLtr>], correct: 0, explanation: [<MathLtr key="e">1 - e<sup>-1</sup> ≈ 0.632 = 63.2%</MathLtr>] },
    { id: "q7-3", tag: "שאלה 7-3", question: "לאחר כמה קבועי זמן (τ) נחשב קבל טעון במלואו (99.3%)?", options: [<MathLtr key="1">5τ</MathLtr>, <MathLtr key="2">1τ</MathLtr>, <MathLtr key="3">2τ</MathLtr>, <MathLtr key="4">10τ</MathLtr>], correct: 0, explanation: [<MathLtr key="e">1 - e<sup>-5</sup> ≈ 99.3%</MathLtr>] },
    { id: "q7-4", tag: "שאלה 7-4", question: "מהו קבוע הזמן במעגל RL עם L = 600 mH ו-R = 12 Ω?", options: [<MathLtr key="1">50 ms</MathLtr>, <MathLtr key="2">7.2 s</MathLtr>, <MathLtr key="3">20 s</MathLtr>, <MathLtr key="4">500 ms</MathLtr>], correct: 0, explanation: [<MathLtr key="e">τ = L / R = 0.6 / 12 = 0.05 s = 50 ms</MathLtr>] },
    { id: "q7-5", tag: "שאלה 7-5", question: "כמה אנרגיה אגורה בקבל של 200 μF במתח 100 V?", options: [<MathLtr key="1">1 J</MathLtr>, <MathLtr key="2">2 J</MathLtr>, <MathLtr key="3">0.01 J</MathLtr>, <MathLtr key="4">10 J</MathLtr>], correct: 0, explanation: [<MathLtr key="e">W = 0.5 · 200×10<sup>-6</sup> · 100<sup>2</sup> = 1 J</MathLtr>] },
    { id: "q7-6", tag: "שאלה 7-6", question: "כמה אנרגיה אגורה בסליל L = 0.5 H כשזורם בו זרם 4 A?", options: [<MathLtr key="1">4 J</MathLtr>, <MathLtr key="2">8 J</MathLtr>, <MathLtr key="3">1 J</MathLtr>, <MathLtr key="4">2 J</MathLtr>], correct: 0, explanation: [<MathLtr key="e">W = 0.5 · 0.5 · 4<sup>2</sup> = 4 J</MathLtr>] },
  ],
  renderFormulaAnim: renderCh7FormulaAnim,
  renderExerciseAnim: renderCh7ExerciseAnim,
  renderLabs: ({ animRunning }) => <Chapter7Labs animRunning={animRunning} />,
};
