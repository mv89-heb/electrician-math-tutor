"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ElectricalTheoryChapterId } from "../../lib/electrical-theory-progress";
import {
  computeAnalogyLiveState,
  TOPIC_ANALOGIES,
  type AnalogyLiveState,
} from "../../lib/topic-analogies";
import styles from "./TopicAnalogyLab.module.css";

function drawSplitAnalogyCanvas(
  canvas: HTMLCanvasElement,
  chapterId: ElectricalTheoryChapterId,
  valA: number,
  valB: number,
  live: AnalogyLiveState,
  t: number,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = 760;
  const H = 240;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
    canvas.width = W * dpr;
    canvas.height = H * dpr;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Dark high-contrast engineering backdrop
  ctx.fillStyle = "#0b1220";
  ctx.fillRect(0, 0, W, H);

  // Subtle grid
  ctx.strokeStyle = "rgba(148,163,184,0.08)";
  ctx.lineWidth = 1;
  for (let x = 20; x < W; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 20; y < H; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Center divider
  ctx.strokeStyle = "rgba(56,189,248,0.35)";
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(W / 2, 16);
  ctx.lineTo(W / 2, H - 16);
  ctx.stroke();
  ctx.setLineDash([]);

  // Headers
  ctx.font = "bold 13px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#5eead4";
  ctx.fillText("🌍 המחשה באנלוגיה מהחיים", W * 0.75, 24);
  ctx.fillStyle = "#7dd3fc";
  ctx.fillText("⚡ המקבילה החשמלית בזמן אמת", W * 0.25, 24);

  const leftCx = W * 0.25;
  const rightCx = W * 0.75;
  const midY = 132;

  if (chapterId === "ohms-law") {
    // RIGHT: Water pump & pipe width
    const pipeH = 18 + live.secondaryRatio * 42;
    const speed = 25 + live.intensity * 110;
    // Pump circle
    ctx.fillStyle = "#0284c7";
    ctx.beginPath();
    ctx.arc(rightCx - 115, midY, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 12px system-ui";
    ctx.fillText(`לחץ ${valA}`, rightCx - 115, midY + 4);

    // Pipe walls
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.strokeRect(rightCx - 85, midY - pipeH / 2, 210, pipeH);
    ctx.fillStyle = "rgba(14,165,233,0.22)";
    ctx.fillRect(rightCx - 85, midY - pipeH / 2, 210, pipeH);

    // Water droplets moving
    ctx.fillStyle = "#38bdf8";
    for (let i = 0; i < 8; i++) {
      const px = rightCx - 80 + (((t * speed + i * 28) % 200) + 200) % 200;
      const py = midY + Math.sin(i * 1.7) * (pipeH * 0.26);
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 12px system-ui";
    ctx.fillText(`רוחב צינור ↔ 1/R`, rightCx + 20, midY + pipeH / 2 + 22);

    // LEFT: Electrical loop U, R, moving electrons/current
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    ctx.strokeRect(leftCx - 110, midY - 48, 220, 96);
    // Source
    ctx.fillStyle = "#0ea5e9";
    ctx.fillRect(leftCx - 130, midY - 22, 40, 44);
    ctx.fillStyle = "#fff";
    ctx.fillText(`${valA}V`, leftCx - 110, midY + 5);
    // Resistor
    ctx.fillStyle = "#f97316";
    ctx.fillRect(leftCx + 84, midY - 24, 52, 48);
    ctx.fillStyle = "#fff";
    ctx.fillText(`${valB}Ω`, leftCx + 110, midY + 5);
    // Current dots along top wire
    ctx.fillStyle = "#facc15";
    for (let i = 0; i < 7; i++) {
      const px = leftCx - 90 + (((t * speed + i * 32) % 180) + 180) % 180;
      ctx.beginPath();
      ctx.arc(px, midY - 48, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#fde047";
    ctx.fillText(`I = ${live.primaryMetricValue} A`, leftCx, midY + 6);
  } else if (chapterId === "dc-circuits") {
    // RIGHT: Parallel tollbooth/supermarket lanes
    const lanes = Math.max(1, Math.round(valB));
    const spacing = Math.min(28, 140 / lanes);
    const startY = midY - ((lanes - 1) * spacing) / 2;
    for (let k = 0; k < lanes; k++) {
      const y = startY + k * spacing;
      ctx.strokeStyle = "#2dd4bf";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rightCx - 120, y);
      ctx.lineTo(rightCx + 120, y);
      ctx.stroke();
      // Booth box
      ctx.fillStyle = "#0d9488";
      ctx.fillRect(rightCx - 22, y - 8, 44, 16);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 10px system-ui";
      ctx.fillText(`קופה ${k + 1}`, rightCx, y + 3);
      // Shopper dot
      const px = rightCx - 110 + (((t * (45 + k * 8) + k * 45) % 220) + 220) % 220;
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(px, y, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // LEFT: Parallel resistors diagram
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(leftCx - 95, startY);
    ctx.lineTo(leftCx - 95, startY + (lanes - 1) * spacing);
    ctx.moveTo(leftCx + 95, startY);
    ctx.lineTo(leftCx + 95, startY + (lanes - 1) * spacing);
    ctx.stroke();
    for (let k = 0; k < lanes; k++) {
      const y = startY + k * spacing;
      ctx.strokeStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(leftCx - 95, y);
      ctx.lineTo(leftCx + 95, y);
      ctx.stroke();
      ctx.fillStyle = "#f97316";
      ctx.fillRect(leftCx - 24, y - 7, 48, 14);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 10px system-ui";
      ctx.fillText(`${valA}Ω`, leftCx, y + 3);
    }
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "bold 13px system-ui";
    ctx.fillText(`R_T = ${live.primaryMetricValue} Ω`, leftCx, H - 20);
  } else if (chapterId === "ac-circuits") {
    // RIGHT: East + North walk triangle (Pythagoras)
    const scale = 1.45;
    const rPx = Math.min(130, valA * scale);
    const xPx = Math.min(115, valB * scale);
    const ox = rightCx - 65;
    const oy = midY + 55;
    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + rPx, oy);
    ctx.stroke();
    ctx.strokeStyle = "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(ox + rPx, oy);
    ctx.lineTo(ox + rPx, oy - xPx);
    ctx.stroke();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + rPx, oy - xPx);
    ctx.stroke();
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 12px system-ui";
    ctx.fillText(`מזרחה R=${valA}`, ox + rPx / 2, oy + 18);
    ctx.fillText(`צפונה X=${valB}`, ox + rPx + 42, oy - xPx / 2);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`אלכסון Z=${live.primaryMetricValue}`, ox + rPx * 0.42 - 22, oy - xPx * 0.55);

    // LEFT: Animated sine waves (Voltage vs shifted Current)
    const phiRad = Math.atan2(valB, valA);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(leftCx - 140, midY);
    ctx.lineTo(leftCx + 140, midY);
    ctx.stroke();

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let dx = -135; dx <= 135; dx += 4) {
      const a = (dx / 135) * Math.PI * 2 + t * 2.4;
      const y = midY - Math.sin(a) * 52;
      if (dx === -135) ctx.moveTo(leftCx + dx, y);
      else ctx.lineTo(leftCx + dx, y);
    }
    ctx.stroke();

    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let dx = -135; dx <= 135; dx += 4) {
      const a = (dx / 135) * Math.PI * 2 + t * 2.4 - phiRad;
      const y = midY - Math.sin(a) * 38;
      if (dx === -135) ctx.moveTo(leftCx + dx, y);
      else ctx.lineTo(leftCx + dx, y);
    }
    ctx.stroke();
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(`הפרש פאזה φ = ${Math.round((phiRad * 180) / Math.PI)}°`, leftCx, H - 18);
  } else if (chapterId === "power-factor-drop") {
    // RIGHT: Beer glass (Active P = liquid, Reactive Q = foam)
    const glassX = rightCx - 48;
    const glassY = 54;
    const glassW = 96;
    const glassH = 136;
    const beerH = glassH * live.secondaryRatio;
    const foamH = glassH - beerH;

    // Foam (Q)
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(glassX + 4, glassY + 4, glassW - 8, foamH);
    // Beer (P)
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(glassX + 4, glassY + 4 + foamH, glassW - 8, beerH - 8);
    // Bubbles
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    for (let i = 0; i < 6; i++) {
      const bx = glassX + 18 + i * 12;
      const by = glassY + glassH - 12 - (((t * 32 + i * 25) % Math.max(20, beerH - 14)));
      ctx.beginPath();
      ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Glass outline
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    ctx.strokeRect(glassX, glassY, glassW, glassH);
    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 12px system-ui";
    ctx.fillText(`בירה P (cos φ=${valA})`, rightCx, H - 18);

    // LEFT: Cable voltage drop bar
    const dropPct = live.primaryMetricValue;
    const barW = 240;
    const bx = leftCx - barW / 2;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(bx, midY - 22, barW, 44);
    const fillW = Math.min(barW, (dropPct / 6) * barW);
    ctx.fillStyle = dropPct > 3 ? "#ef4444" : "#10b981";
    ctx.fillRect(bx, midY - 22, fillW, 44);
    // 3% limit marker
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + barW * 0.5, midY - 32);
    ctx.lineTo(bx + barW * 0.5, midY + 32);
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(`ΔU% = ${dropPct}% (גבול 3%)`, leftCx, midY + 5);
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(`חתך כבל A = ${valB} mm²`, leftCx, H - 18);
  } else if (chapterId === "transients") {
    // RIGHT: Bucket filling exponentially through tap
    const tau = Math.max(0.1, live.primaryMetricValue);
    const cycleT = (t * 1.1) % (5 * tau + 1.5);
    const fillFrac = 1 - Math.exp(-cycleT / tau);
    const bx = rightCx - 55;
    const by = 68;
    const bw = 110;
    const bh = 122;
    const waterH = bh * fillFrac;
    ctx.fillStyle = "#0ea5e9";
    ctx.fillRect(bx + 3, by + bh - waterH, bw - 6, waterH);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);
    // Tap above
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(rightCx - 4, 42, 8, 22);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(rightCx - 2, 64, 4, bh - waterH);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 12px system-ui";
    ctx.fillText(`מפלס: ${Math.round(fillFrac * 100)}%`, rightCx, H - 18);

    // LEFT: Exponential curve u_C(t)
    const ox = leftCx - 125;
    const oy = midY + 55;
    const cw = 250;
    const ch = 110;
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox, oy - ch);
    ctx.lineTo(ox, oy);
    ctx.lineTo(ox + cw, oy);
    ctx.stroke();

    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 50; i++) {
      const f = i / 50;
      const x = ox + f * cw;
      const y = oy - (1 - Math.exp(-f * 5)) * ch;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    // Moving dot on curve
    const dotF = Math.min(1, cycleT / (5 * tau));
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(ox + dotF * cw, oy - fillFrac * ch, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText(`τ = ${tau} s | 5τ = ${(5 * tau).toFixed(1)} s`, leftCx, H - 18);
  } else {
    // General high-clarity dual animated diagram for Ch 1, 4, 6, 9
    // RIGHT: Dynamic rotating/pulsing analogy visual
    const radius = 34 + live.secondaryRatio * 24;
    const spin = t * (1.2 + live.intensity * 3.5);
    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rightCx, midY - 6, radius, 0, Math.PI * 2);
    ctx.stroke();

    const spokes = chapterId === "three-phase" ? 3 : chapterId === "electromagnetism" ? Math.max(3, Math.round(valA)) : 4;
    for (let k = 0; k < spokes; k++) {
      const ang = spin + (k * Math.PI * 2) / spokes;
      ctx.strokeStyle = k === 0 ? "#facc15" : k === 1 ? "#38bdf8" : "#fb7185";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rightCx, midY - 6);
      ctx.lineTo(rightCx + Math.cos(ang) * radius, midY - 6 + Math.sin(ang) * radius);
      ctx.stroke();
    }
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 12px system-ui";
    ctx.fillText(TOPIC_ANALOGIES[chapterId].analogyShortHe, rightCx, H - 18);

    // LEFT: Live electrical gauge bar + metric readout
    const gaugeW = 240;
    const gx = leftCx - gaugeW / 2;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(gx, midY - 26, gaugeW, 36);
    const grad = ctx.createLinearGradient(gx, 0, gx + gaugeW, 0);
    grad.addColorStop(0, "#0284c7");
    grad.addColorStop(1, "#2dd4bf");
    ctx.fillStyle = grad;
    ctx.fillRect(gx, midY - 26, Math.max(12, gaugeW * live.intensity), 36);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px system-ui";
    ctx.fillText(`${live.primaryMetricValue} ${live.primaryMetricUnit}`, leftCx, midY - 3);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "bold 12px system-ui";
    ctx.fillText(live.formulaLtr.slice(0, 46), leftCx, H - 18);
  }
}

export function TopicAnalogyLab({
  chapterId,
  animRunning = true,
  onGoToFormulas,
  onGoToBank,
}: {
  chapterId: ElectricalTheoryChapterId;
  animRunning?: boolean;
  onGoToFormulas?: () => void;
  onGoToBank?: () => void;
}) {
  const def = TOPIC_ANALOGIES[chapterId];
  const [ctrlA, ctrlB] = def.controls;

  const [valA, setValA] = useState(ctrlA.defaultValue);
  const [valB, setValB] = useState(ctrlB.defaultValue);
  const [selectedCheck, setSelectedCheck] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const live = useMemo(
    () => computeAnalogyLiveState(chapterId, valA, valB),
    [chapterId, valA, valB],
  );

  const stateRef = useRef({ chapterId, valA, valB, live, animRunning });
  useEffect(() => {
    stateRef.current = { chapterId, valA, valB, live, animRunning };
  }, [chapterId, valA, valB, live, animRunning]);

  useEffect(() => {
    let rafId = 0;
    let animTime = 0;
    let lastTs = 0;

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      const cur = stateRef.current;
      if (cur.animRunning) {
        animTime += Math.min(dt, 0.05);
      }
      if (canvasRef.current) {
        try {
          drawSplitAnalogyCanvas(
            canvasRef.current,
            cur.chapterId,
            cur.valA,
            cur.valB,
            cur.live,
            animTime,
          );
        } catch {
          // Ignore canvas errors in headless/restricted contexts
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <section className={styles.wrap} dir="rtl" aria-label={`המחשה באנלוגיה: ${def.topicTitleHe}`}>
      {/* ANALOGY STORY HERO */}
      <div className={styles.heroCard}>
        <div className={styles.heroTop}>
          <span className={styles.eyebrow}>
            {def.analogyEmoji} הבנה אינטואיטיבית לפני נוסחאות • נושא {def.topicNumber}
          </span>
          <span className={styles.stageTag}>{def.stageHe}</span>
        </div>
        <h3 className={styles.heroTitle}>{def.analogyTitleHe}</h3>
        <p className={styles.tagline}>{def.taglineHe}</p>
        <p className={styles.story}>{def.storyHe}</p>
      </div>

      {/* LIVE DUAL-VIEW ANALOGY SIMULATOR */}
      <div className={styles.labCard}>
        <h4 className={styles.sectionHeading}>
          🎛️ מעבדת אנלוגיה חיה — הזיזו את המחוונים וראו את שני העולמות מגיבים יחד!
        </h4>
        <div className={styles.canvasShell}>
          <canvas
            ref={canvasRef}
            width={760}
            height={240}
            className={styles.canvasEl}
            aria-label={`הדמיית אנלוגיה חיה עבור ${def.topicTitleHe}`}
          />
        </div>

        <div className={styles.controlsGrid}>
          <div className={styles.controlBox}>
            <div className={styles.controlHeader}>
              <span className={styles.controlTitle}>{ctrlA.electricalLabelHe}</span>
              <span className={styles.controlVal}>
                {valA} {ctrlA.unit}
              </span>
            </div>
            <div className={styles.controlSub}>באנלוגיה: {ctrlA.analogyLabelHe}</div>
            <input
              type="range"
              className={styles.slider}
              min={ctrlA.min}
              max={ctrlA.max}
              step={ctrlA.step}
              value={valA}
              aria-label={ctrlA.electricalLabelHe}
              onChange={(e) => setValA(Number(e.target.value))}
            />
          </div>

          <div className={styles.controlBox}>
            <div className={styles.controlHeader}>
              <span className={styles.controlTitle}>{ctrlB.electricalLabelHe}</span>
              <span className={styles.controlVal}>
                {chapterId === "three-phase"
                  ? valB === 1
                    ? "Δ משולש"
                    : "Y כוכב"
                  : `${valB} ${ctrlB.unit}`}
              </span>
            </div>
            <div className={styles.controlSub}>באנלוגיה: {ctrlB.analogyLabelHe}</div>
            <input
              type="range"
              className={styles.slider}
              min={ctrlB.min}
              max={ctrlB.max}
              step={ctrlB.step}
              value={valB}
              aria-label={ctrlB.electricalLabelHe}
              onChange={(e) => setValB(Number(e.target.value))}
            />
          </div>
        </div>

        <div className={styles.readoutStrip}>
          <div className={styles.readoutBox}>
            <div className={styles.readoutLabel}>⚡ מה קורה במעגל החשמלי?</div>
            <div className={styles.readoutFormula}>{live.formulaLtr}</div>
            <div className={styles.readoutText}>{live.electricalSummaryHe}</div>
          </div>
          <div className={styles.readoutBoxAlt}>
            <div className={styles.readoutLabel}>🌍 מה קורה באנלוגיה?</div>
            <div className={styles.readoutText}>{live.analogySummaryHe}</div>
          </div>
        </div>

        <div className={styles.insightBanner}>💡 תובנה מידית: {live.insightHe}</div>
      </div>

      {/* ANALOGY <-> ELECTRICITY DICTIONARY */}
      <div className={styles.labCard}>
        <h4 className={styles.sectionHeading}>🗺️ מילון תרגום: אנלוגיה ↔ מושג חשמלי</h4>
        <div className={styles.tableWrap}>
          <table className={styles.mapTable}>
            <thead>
              <tr>
                <th>סימון</th>
                <th>מושג חשמלי (ויחידה)</th>
                <th>המקבילה באנלוגיה</th>
                <th>מה קורה כשמכפילים פי 2?</th>
              </tr>
            </thead>
            <tbody>
              {def.mappings.map((row) => (
                <tr key={row.electricalSymbol}>
                  <td>
                    <span className={styles.symPill}>{row.electricalSymbol}</span>
                  </td>
                  <td>
                    <strong>{row.electricalNameHe}</strong>
                    <div style={{ fontSize: "0.78rem", opacity: 0.78 }}>{row.electricalUnitHe}</div>
                  </td>
                  <td>{row.analogyCounterpartHe}</td>
                  <td>{row.effectWhenDoubledHe}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* LIMITS + INTUITION CHECK */}
      <div className={styles.twoCol}>
        <div className={styles.limitsCard}>
          <h4 className={styles.sectionHeading}>⚠️ איפה האנלוגיה נשברת? (גבולות הדימוי)</h4>
          <ul className={styles.limitsList}>
            {def.limitsHe.map((lim, i) => (
              <li key={i}>{lim}</li>
            ))}
          </ul>
        </div>

        <div className={styles.checkCard}>
          <h4 className={styles.sectionHeading}>🧠 בדיקת אינטואיציה (לפני שנוגעים בנוסחה!)</h4>
          <p className={styles.checkQuestion}>{def.intuitionCheck.questionHe}</p>
          <div className={styles.checkOpts}>
            {def.intuitionCheck.options.map((opt, idx) => {
              const isPicked = selectedCheck === idx;
              const isCorrect = idx === def.intuitionCheck.correctIndex;
              let cls = styles.checkOptBtn;
              if (selectedCheck !== null) {
                if (isCorrect) cls += ` ${styles.checkOptCorrect}`;
                else if (isPicked) cls += ` ${styles.checkOptWrong}`;
              }
              return (
                <button
                  key={idx}
                  type="button"
                  className={cls}
                  disabled={selectedCheck !== null}
                  onClick={() => setSelectedCheck(idx)}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {selectedCheck !== null && (
            <div className={styles.checkExplain}>
              {selectedCheck === def.intuitionCheck.correctIndex ? "✅ מעולה! " : "💡 הסבר: "}
              {def.intuitionCheck.explanationHe}
            </div>
          )}
        </div>
      </div>

      {(onGoToFormulas || onGoToBank) && (
        <div className={styles.ctaRow}>
          {onGoToFormulas && (
            <button type="button" className={styles.ctaBtn} onClick={onGoToFormulas}>
              📐 הבנתי את האנלוגיה — המשך לדף הנוסחאות ←
            </button>
          )}
          {onGoToBank && (
            <button
              type="button"
              className={`${styles.ctaBtn} ${styles.ctaBtnSecondary}`}
              onClick={onGoToBank}
            >
              📝 קפוץ ישר לבנק 50 התרגילים המדורגים ←
            </button>
          )}
        </div>
      )}
    </section>
  );
}
