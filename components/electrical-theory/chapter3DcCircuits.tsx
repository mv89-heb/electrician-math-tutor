"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  calculateRealSourceTerminalVoltage,
  solveDcNetwork,
  type DcTopology,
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
   CHAPTER 3 CANVAS ANIMATIONS
   ========================================================================= */
function renderCh3FormulaAnim(key: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  if (key === "series") {
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(18, 16, 138, 50);
    drawFlowDots(ctx, [[18, 16], [156, 16], [156, 66], [18, 66], [18, 16]], t, 48, 24, "#38bdf8", 3);
    drawResistorBox(ctx, 60, 16, 36, 16, "R₁", "#38bdf8");
    drawResistorBox(ctx, 114, 16, 36, 16, "R₂", "#fbbf24");
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("זרם אחד משותף I", W - 10, 32);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("מתחים מתחלקים: V₁+V₂", W - 10, 54);
  } else if (key === "parallel") {
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(22, 16); ctx.lineTo(148, 16);
    ctx.moveTo(22, 66); ctx.lineTo(148, 66);
    ctx.moveTo(58, 16); ctx.lineTo(58, 66);
    ctx.moveTo(122, 16); ctx.lineTo(122, 66);
    ctx.stroke();
    drawFlowDots(ctx, [[58, 16], [58, 66]], t, 50, 18, "#2dd4bf", 3);
    drawFlowDots(ctx, [[122, 16], [122, 66]], t, 32, 18, "#38bdf8", 3);
    drawResistorBox(ctx, 58, 41, 30, 18, "R₁", "#2dd4bf");
    drawResistorBox(ctx, 122, 41, 30, 18, "R₂", "#38bdf8");
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("מתח זהה על הענפים", W - 10, 32);
    ctx.fillStyle = "#5eead4";
    ctx.fillText("זרמים מתפצלים: I₁+I₂", W - 10, 54);
  } else if (key === "kirchhoff") {
    const cx = 86;
    const cy = H / 2;
    drawArrow(ctx, 22, cy, cx - 10, cy, "#38bdf8", 3);
    drawArrow(ctx, cx + 10, cy - 4, 150, 18, "#2dd4bf", 2.5);
    drawArrow(ctx, cx + 10, cy + 4, 150, 64, "#fbbf24", 2.5);
    drawBadgeCircle(ctx, cx, cy, 10, "#e11d48", "Σ", 11);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("צומת: I_in = I_out", W - 10, 32);
    ctx.fillStyle = "#fda4af";
    ctx.fillText("לולאה: ΣV = 0", W - 10, 54);
  } else if (key === "source") {
    ctx.strokeStyle = "#f59e0b";
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(18, 14, 96, 54);
    ctx.setLineDash([]);
    drawBadgeCircle(ctx, 42, 41, 13, "#e11d48", "E", 11);
    drawResistorBox(ctx, 88, 41, 32, 18, "r", "#f59e0b");
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("מקור מעשי (כא״מ E + r)", W - 10, 32);
    ctx.fillStyle = "#fcd34d";
    ctx.fillText("V = E - I·r", W - 10, 54);
  }
}

function renderCh3ExerciseAnim(id: string, canvas: HTMLCanvasElement, t: number) {
  if (!isCanvasVisible(canvas)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  drawGridBg(ctx, W, H);

  if (id === "3-1" || id === "3-4") {
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 36, W - 96, H - 72);
    drawFlowDots(ctx, [[48, 36], [W - 48, 36], [W - 48, H - 36], [48, H - 36], [48, 36]], t, 55, 26, "#38bdf8", 3.5);
    drawBadgeCircle(ctx, 48, H / 2, 20, "#e11d48", id === "3-1" ? "24V" : "30V", 10);
    drawResistorBox(ctx, 130, 36, 56, 24, id === "3-1" ? "2 Ω" : "10 Ω", "#38bdf8");
    drawResistorBox(ctx, 215, 36, 56, 24, id === "3-1" ? "4 Ω" : "20 Ω", "#fbbf24");
    if (id === "3-1") drawResistorBox(ctx, 295, 36, 56, 24, "6 Ω", "#2dd4bf");
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      id === "3-1" ? "טורי: R_T = 12 Ω | I = 2 A | V = 4V, 8V, 12V" : "מחלק מתח: V₂ = 30 · 20 / (10+20) = 20 V",
      W / 2,
      H - 12,
    );
  } else if (id === "3-2" || id === "3-5") {
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(52, 34); ctx.lineTo(W - 52, 34);
    ctx.moveTo(52, H - 38); ctx.lineTo(W - 52, H - 38);
    ctx.moveTo(52, 34); ctx.lineTo(52, H - 38);
    ctx.moveTo(165, 34); ctx.lineTo(165, H - 38);
    ctx.moveTo(285, 34); ctx.lineTo(285, H - 38);
    ctx.stroke();
    drawFlowDots(ctx, [[165, 34], [165, H - 38]], t, 45, 22, "#2dd4bf", 3.5);
    drawFlowDots(ctx, [[285, 34], [285, H - 38]], t, 75, 22, "#fbbf24", 3.5);
    drawBadgeCircle(ctx, 52, H / 2, 20, "#e11d48", id === "3-2" ? "12V" : "12A", 10);
    drawResistorBox(ctx, 165, H / 2, 54, 24, id === "3-2" ? "6 Ω" : "6 Ω", "#2dd4bf");
    drawResistorBox(ctx, 285, H / 2, 54, 24, id === "3-2" ? "3 Ω" : "3 Ω", "#fbbf24");
    ctx.fillStyle = "#5eead4";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      id === "3-2" ? "מקבילי: R_T = 2 Ω | I₁ = 2 A, I₂ = 4 A, I_T = 6 A" : "מחלק זרם: I₁ = 4 A (ב-6Ω) | I₂ = 8 A (ב-3Ω)",
      W / 2,
      H - 12,
    );
  } else if (id === "3-3") {
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(45, 36); ctx.lineTo(320, 36);
    ctx.moveTo(45, H - 38); ctx.lineTo(320, H - 38);
    ctx.moveTo(45, 36); ctx.lineTo(45, H - 38);
    ctx.moveTo(220, 36); ctx.lineTo(220, H - 38);
    ctx.moveTo(320, 36); ctx.lineTo(320, H - 38);
    ctx.stroke();
    drawFlowDots(ctx, [[45, 36], [220, 36]], t, 75, 22, "#38bdf8", 3.5);
    drawFlowDots(ctx, [[220, 36], [220, H - 38]], t, 30, 22, "#2dd4bf", 3);
    drawFlowDots(ctx, [[320, 36], [320, H - 38]], t, 55, 22, "#fbbf24", 3);
    drawBadgeCircle(ctx, 45, H / 2, 19, "#e11d48", "24V", 10);
    drawResistorBox(ctx, 130, 36, 52, 24, "R₁=4Ω", "#38bdf8");
    drawResistorBox(ctx, 220, H / 2, 52, 24, "R₂=6Ω", "#2dd4bf");
    drawResistorBox(ctx, 320, H / 2, 52, 24, "R₃=3Ω", "#fbbf24");
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("מעורב: R₂||R₃ = 2 Ω ⇒ R_T = 6 Ω ⇒ I_T = 4 A", W / 2, H - 12);
  } else if (id === "3-6") {
    const cx = W / 2;
    const cy = H / 2;
    drawArrow(ctx, 42, cy - 30, cx - 18, cy - 8, "#38bdf8", 3.5);
    drawArrow(ctx, 42, cy + 30, cx - 18, cy + 8, "#2dd4bf", 3.5);
    drawArrow(ctx, cx + 18, cy - 28, W - 42, cy - 42, "#fbbf24", 3.5);
    drawArrow(ctx, cx + 18, cy + 28, W - 42, cy + 42, "#f43f5e", 3.5);
    drawBadgeCircle(ctx, cx, cy, 16, "#e11d48", "צומת", 9);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("KCL: 5A + 3A (נכנסים) = 6A + I₄ (יוצאים) ⇒ I₄ = 2A", W / 2, H - 14);
  } else if (id === "3-7") {
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    ctx.strokeRect(58, 34, W - 116, H - 72);
    const ang = (t * 1.4) % (Math.PI * 2);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(W / 2, H / 2 - 2, 26, ang, ang + Math.PI * 1.3);
    ctx.stroke();
    drawBadgeCircle(ctx, 58, H / 2, 20, "#e11d48", "+24V", 10);
    drawResistorBox(ctx, W / 2, 34, 62, 24, "-9V", "#38bdf8");
    drawResistorBox(ctx, W - 58, H / 2, 54, 24, "-V₂", "#fbbf24");
    ctx.fillStyle = "#fef08a";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("KVL בלולאה: +24 - 9 - V₂ - 5 = 0 ⇒ V₂ = 10 V", W / 2, H - 12);
  } else if (id === "3-9") {
    // 3-9 Battery cells in series vs parallel
    for (let i = 0; i < 4; i++) {
      const bx = 46 + i * 74;
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, 58, 56, 44, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "800 10px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("1.5V", bx + 28, 76);
      ctx.fillStyle = "#a7f3d0";
      ctx.fillText("2Ah", bx + 28, 92);
    }
    drawFlowDots(ctx, [[46, 52], [326, 52]], t, 45, 24, "#fbbf24", 3.5);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("טור: 6V / 2Ah  |  מקביל: 1.5V / 8Ah", W / 2, H - 16);
  } else if (id === "3-10") {
    // 3-10 Balanced Wheatstone Bridge
    const cx = W / 2;
    const cy = H / 2 - 4;
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 46); ctx.lineTo(cx + 95, cy); ctx.lineTo(cx, cy + 46); ctx.lineTo(cx - 95, cy); ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = "#10b981";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cx - 95, cy); ctx.lineTo(cx + 95, cy);
    ctx.stroke();
    ctx.setLineDash([]);
    drawBadgeCircle(ctx, cx, cy, 18, "#059669", "Ig=0", 9);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 11px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText("R₁=10Ω", cx - 58, cy - 26);
    ctx.fillText("R₂=20Ω", cx + 58, cy - 26);
    ctx.fillText("R₃=15Ω", cx - 58, cy + 32);
    ctx.fillText("Rx=30Ω", cx + 58, cy + 32);
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText("גשר מאוזן: R₁·Rx = R₂·R₃ ⇒ Rx = 30 Ω", cx, H - 10);
  } else if (id === "3-11") {
    // 3-11 Delta to Star (Y) conversion
    const cx = W / 2;
    const cy = H / 2 - 4;
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 46); ctx.lineTo(cx + 68, cy + 36); ctx.lineTo(cx - 68, cy + 36); ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 46);
    ctx.moveTo(cx, cy); ctx.lineTo(cx + 68, cy + 36);
    ctx.moveTo(cx, cy); ctx.lineTo(cx - 68, cy + 36);
    ctx.stroke();
    drawBadgeCircle(ctx, cx, cy, 7 + Math.sin(t * 4) * 1.5, "#38bdf8", "", 8);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("משולש סימטרי Δ (12Ω) ← כוכב Y (R_Y = 12/3 = 4Ω)", cx, H - 10);
  } else {
    // 3-8 Real source
    ctx.strokeStyle = "#f59e0b";
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(36, 30, 148, 108);
    ctx.setLineDash([]);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(80, 56); ctx.lineTo(W - 56, 56); ctx.lineTo(W - 56, 118); ctx.lineTo(80, 118); ctx.closePath();
    ctx.stroke();
    drawFlowDots(ctx, [[80, 56], [W - 56, 56], [W - 56, 118], [80, 118], [80, 56]], t, 50, 26, "#38bdf8", 3.5);
    drawBadgeCircle(ctx, 80, 87, 18, "#e11d48", "E=12V", 9);
    drawResistorBox(ctx, 142, 56, 46, 22, "r=0.5Ω", "#f59e0b");
    drawResistorBox(ctx, W - 56, 87, 64, 24, "R=5.5Ω", "#2dd4bf");
    ctx.fillStyle = "#fcd34d";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("מתח הדקים: V = 12 - 2·0.5 = 11 V", W / 2, H - 12);
  }
}

/* =========================================================================
   CHAPTER 3 INTERACTIVE LABS (Series/Parallel/Mixed + Real Source/KVL)
   ========================================================================= */
function Chapter3Labs({ animRunning }: { animRunning: boolean }) {
  const [topology, setTopology] = useState<DcTopology>("mixed");
  const [voltage, setVoltage] = useState(24);
  const [r1, setR1] = useState(4);
  const [r2, setR2] = useState(6);
  const [r3, setR3] = useState(3);

  const [emf, setEmf] = useState(12);
  const [rInt, setRInt] = useState(0.5);
  const [rLoad, setRLoad] = useState(5.5);

  const netCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const srcCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const net = useMemo(() => solveDcNetwork(topology, voltage, r1, r2, r3), [topology, voltage, r1, r2, r3]);
  const src = useMemo(() => calculateRealSourceTerminalVoltage(emf, rInt, rLoad), [emf, rInt, rLoad]);

  const liveRef = useRef({ animRunning, topology, voltage, r1, r2, r3, net, emf, rInt, rLoad, src });
  useEffect(() => {
    liveRef.current = { animRunning, topology, voltage, r1, r2, r3, net, emf, rInt, rLoad, src };
  }, [animRunning, topology, voltage, r1, r2, r3, net, emf, rInt, rLoad, src]);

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

      // Lab 1: Series / Parallel / Mixed DC network
      const c1 = netCanvasRef.current;
      if (c1 && isCanvasVisible(c1)) {
        const ctx = c1.getContext("2d");
        if (ctx) {
          const W = c1.width;
          const H = c1.height;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          ctx.strokeStyle = "#64748b";
          ctx.lineWidth = 3;

          if (cur.topology === "series") {
            ctx.strokeRect(56, 46, W - 112, H - 96);
            drawFlowDots(
              ctx,
              [[56, 46], [W - 56, 46], [W - 56, H - 50], [56, H - 50], [56, 46]],
              t,
              Math.min(140, cur.net.iTotal * 20),
              26,
              "#38bdf8",
              4,
            );
            drawBadgeCircle(ctx, 56, H / 2 - 2, 22, "#e11d48", `${cur.voltage}V`, 11);
            drawResistorBox(ctx, 145, 46, 62, 26, `R₁ ${cur.r1}Ω`, "#38bdf8");
            drawResistorBox(ctx, 232, 46, 62, 26, `R₂ ${cur.r2}Ω`, "#2dd4bf");
            drawResistorBox(ctx, 320, 46, 62, 26, `R₃ ${cur.r3}Ω`, "#fbbf24");
          } else if (cur.topology === "parallel") {
            ctx.beginPath();
            ctx.moveTo(56, 42); ctx.lineTo(W - 56, 42);
            ctx.moveTo(56, H - 50); ctx.lineTo(W - 56, H - 50);
            ctx.moveTo(56, 42); ctx.lineTo(56, H - 50);
            ctx.moveTo(165, 42); ctx.lineTo(165, H - 50);
            ctx.moveTo(270, 42); ctx.lineTo(270, H - 50);
            ctx.moveTo(375, 42); ctx.lineTo(375, H - 50);
            ctx.stroke();
            drawFlowDots(ctx, [[165, 42], [165, H - 50]], t, Math.min(130, cur.net.currents[0] * 18), 22, "#38bdf8", 3.5);
            drawFlowDots(ctx, [[270, 42], [270, H - 50]], t, Math.min(130, cur.net.currents[1] * 18), 22, "#2dd4bf", 3.5);
            drawFlowDots(ctx, [[375, 42], [375, H - 50]], t, Math.min(130, cur.net.currents[2] * 18), 22, "#fbbf24", 3.5);
            drawBadgeCircle(ctx, 56, H / 2 - 4, 22, "#e11d48", `${cur.voltage}V`, 11);
            drawResistorBox(ctx, 165, H / 2 - 4, 58, 26, `R₁ ${cur.r1}Ω`, "#38bdf8");
            drawResistorBox(ctx, 270, H / 2 - 4, 58, 26, `R₂ ${cur.r2}Ω`, "#2dd4bf");
            drawResistorBox(ctx, 375, H / 2 - 4, 58, 26, `R₃ ${cur.r3}Ω`, "#fbbf24");
          } else {
            // Mixed: R1 series + (R2 || R3)
            ctx.beginPath();
            ctx.moveTo(52, 44); ctx.lineTo(W - 56, 44);
            ctx.moveTo(52, H - 50); ctx.lineTo(W - 56, H - 50);
            ctx.moveTo(52, 44); ctx.lineTo(52, H - 50);
            ctx.moveTo(255, 44); ctx.lineTo(255, H - 50);
            ctx.moveTo(384, 44); ctx.lineTo(384, H - 50);
            ctx.stroke();
            drawFlowDots(ctx, [[52, 44], [255, 44]], t, Math.min(140, cur.net.iTotal * 18), 22, "#38bdf8", 4);
            drawFlowDots(ctx, [[255, 44], [255, H - 50]], t, Math.min(140, cur.net.currents[1] * 18), 22, "#2dd4bf", 3.5);
            drawFlowDots(ctx, [[384, 44], [384, H - 50]], t, Math.min(140, cur.net.currents[2] * 18), 22, "#fbbf24", 3.5);
            drawBadgeCircle(ctx, 52, H / 2 - 3, 22, "#e11d48", `${cur.voltage}V`, 11);
            drawResistorBox(ctx, 152, 44, 62, 26, `R₁ ${cur.r1}Ω`, "#38bdf8");
            drawResistorBox(ctx, 255, H / 2 - 3, 60, 26, `R₂ ${cur.r2}Ω`, "#2dd4bf");
            drawResistorBox(ctx, 384, H / 2 - 3, 60, 26, `R₃ ${cur.r3}Ω`, "#fbbf24");
          }

          ctx.fillStyle = "#e2e8f0";
          ctx.font = "800 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(
            `R_T = ${cur.net.rTotal.toFixed(2)} Ω  |  I_T = ${cur.net.iTotal.toFixed(2)} A  |  P_T = ${cur.net.pTotal.toFixed(1)} W`,
            W / 2,
            H - 16,
          );
        }
      }

      // Lab 2: Real source KVL voltage drop bar
      const c2 = srcCanvasRef.current;
      if (c2 && isCanvasVisible(c2)) {
        const ctx = c2.getContext("2d");
        if (ctx) {
          const W = c2.width;
          const H = c2.height;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const totalBarW = W - 80;
          const vRatio = cur.emf > 0 ? cur.src.terminalVoltageV / cur.emf : 0;
          const dropRatio = 1 - vRatio;

          ctx.fillStyle = "#059669";
          ctx.fillRect(40, 74, totalBarW * vRatio, 46);
          ctx.fillStyle = "#e11d48";
          ctx.fillRect(40 + totalBarW * vRatio, 74, totalBarW * dropRatio, 46);
          ctx.strokeStyle = "#f8fafc";
          ctx.lineWidth = 2;
          ctx.strokeRect(40, 74, totalBarW, 46);

          // Animated pulse dot showing loop current
          drawFlowDots(ctx, [[40, 154], [W - 40, 154]], t, Math.min(140, cur.src.currentA * 22), 26, "#38bdf8", 4);

          ctx.fillStyle = "#f8fafc";
          ctx.font = "800 13px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`חוק הלולאות (KVL): E = ${cur.emf} V = V_הדקים + I·r`, W / 2, 34);
          ctx.fillStyle = "#6ee7b7";
          ctx.fillText(`מתח על העומס: ${cur.src.terminalVoltageV.toFixed(2)} V`, W / 2 - 90, 62);
          ctx.fillStyle = "#fda4af";
          ctx.fillText(`מפולת פנימית I·r: ${cur.src.internalDropV.toFixed(2)} V`, W / 2 + 100, 62);
          ctx.fillStyle = "#38bdf8";
          ctx.fillText(`זרם מעגל I = ${cur.src.currentA.toFixed(2)} A | יעילות מתח: ${cur.src.efficiencyPct.toFixed(1)}%`, W / 2, H - 22);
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
          <h3 className={styles.simTitle}>🔌 סימולטור 1: מעגלי DC — טורי, מקבילי ומעורב בזמן אמת</h3>
          <p className={styles.simSub}>
            החלף סוג חיבור ושנה את הנגדים כדי לראות כיצד הזרם מתפצל בין הענפים וכיצד מתחלק המתח:
          </p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.btnRow}>
              <button type="button" className={`${styles.actionBtn} ${topology === "series" ? "" : styles.actionBtnSecondary}`} onClick={() => setTopology("series")}>טורי</button>
              <button type="button" className={`${styles.actionBtn} ${topology === "parallel" ? "" : styles.actionBtnSecondary}`} onClick={() => setTopology("parallel")}>מקבילי</button>
              <button type="button" className={`${styles.actionBtn} ${topology === "mixed" ? "" : styles.actionBtnSecondary}`} onClick={() => setTopology("mixed")}>מעורב (R₁ + R₂||R₃)</button>
            </div>
            <div className={styles.sliderRow}>
              <label><span>מתח מקור <MathInline>V</MathInline>:</span><MathLtr>{voltage} V</MathLtr></label>
              <input type="range" min={6} max={48} step={1} value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>נגד <MathInline>R₁</MathInline>:</span><MathLtr>{r1} Ω</MathLtr></label>
              <input type="range" min={1} max={20} step={1} value={r1} onChange={(e) => setR1(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>נגד <MathInline>R₂</MathInline>:</span><MathLtr>{r2} Ω</MathLtr></label>
              <input type="range" min={1} max={20} step={1} value={r2} onChange={(e) => setR2(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>נגד <MathInline>R₃</MathInline>:</span><MathLtr>{r3} Ω</MathLtr></label>
              <input type="range" min={1} max={20} step={1} value={r3} onChange={(e) => setR3(Number(e.target.value))} />
            </div>
            <div className={styles.readoutBox}>
              <div style={{ marginBottom: 5 }}>
                <MathLtr>R<sub>T</sub> = {net.rTotal.toFixed(2)} Ω | I<sub>T</sub> = {net.iTotal.toFixed(2)} A</MathLtr>
              </div>
              <div style={{ fontSize: "0.86rem", color: "#334155" }}>
                זרמים: <MathLtr>I₁={net.currents[0].toFixed(2)}A, I₂={net.currents[1].toFixed(2)}A, I₃={net.currents[2].toFixed(2)}A</MathLtr>
              </div>
              <div style={{ fontSize: "0.86rem", color: "#0369a1" }}>
                מתחים: <MathLtr>V₁={net.voltages[0].toFixed(1)}V, V₂={net.voltages[1].toFixed(1)}V, V₃={net.voltages[2].toFixed(1)}V</MathLtr>
              </div>
            </div>
          </div>

          <div className={styles.canvasStage}>
            <div className={styles.canvasCaptionBar}>
              <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />מהירות הנקודות בכל ענף פרופורציונלית לזרם</span>
            </div>
            <canvas ref={netCanvasRef} className={styles.animCanvas} width={440} height={250} aria-label="סימולטור מעגלי זרם ישר" />
          </div>
        </div>
      </section>

      <section className={styles.simCard}>
        <div className={styles.simHeader}>
          <h3 className={styles.simTitle}>🔋 סימולטור 2: חוק הלולאות (KVL) ומקור מתח מעשי (V = E - I·r)</h3>
          <p className={styles.simSub}>
            ראה מה קורה למתח ההדקים של מצבר או ספק כאשר העומס גדל (התנגדות העומס R קטנה) או כשההתנגדות הפנימית r גדלה:
          </p>
        </div>
        <div className={styles.simGrid}>
          <div className={styles.controlPanel}>
            <div className={styles.sliderRow}>
              <label><span>כא״מ המקור <MathInline>E</MathInline>:</span><MathLtr>{emf} V</MathLtr></label>
              <input type="range" min={6} max={24} step={1} value={emf} onChange={(e) => setEmf(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>התנגדות פנימית <MathInline>r</MathInline>:</span><MathLtr>{rInt} Ω</MathLtr></label>
              <input type="range" min={0} max={3} step={0.1} value={rInt} onChange={(e) => setRInt(Number(e.target.value))} />
            </div>
            <div className={styles.sliderRow}>
              <label><span>התנגדות העומס <MathInline>R</MathInline>:</span><MathLtr>{rLoad} Ω</MathLtr></label>
              <input type="range" min={0.5} max={20} step={0.5} value={rLoad} onChange={(e) => setRLoad(Number(e.target.value))} />
            </div>
            <div className={styles.readoutBox}>
              <div style={{ marginBottom: 5 }}>
                <MathLtr>V = E - I·r = {emf} - {src.currentA.toFixed(2)} · {rInt} = {src.terminalVoltageV.toFixed(2)} V</MathLtr>
              </div>
              <div style={{ fontSize: "0.88rem", color: "#e11d48" }}>
                איבוד מתח פנימי: <MathLtr>ΔV<sub>r</sub> = {src.internalDropV.toFixed(2)} V</MathLtr>
              </div>
            </div>
          </div>

          <div className={styles.canvasStage}>
            <div className={styles.canvasCaptionBar}>
              <span><span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />חלוקת הכא״מ בין מתח ההדקים למפולת הפנימית</span>
            </div>
            <canvas ref={srcCanvasRef} className={styles.animCanvas} width={440} height={210} aria-label="סימולטור מקור מעשי ו-KVL" />
          </div>
        </div>
      </section>
    </div>
  );
}

/* =========================================================================
   CHAPTER 3 FULL DEFINITION
   ========================================================================= */
export const CHAPTER_3_DC_CIRCUITS: ChapterDefinition = {
  chapterId: "dc-circuits",
  chapterNumber: 3,
  shortTitle: "מעגלי זרם ישר וקירכהוף",
  fullTitle: "פרק 3: מעגלי זרם ישר (טורי, מקבילי, מעורב) וחוקי קירכהוף",
  badgeText: "תרגילים 3-1 עד 3-11",
  notebookTabLabel: "מחברת פתרונות (3-1 עד 3-11)",
  quizBannerTitle: "מבחן תרגול מסכם (תרגילים 3-1 עד 3-8)",
  decisionCards: [
    {
      color: "#0284c7",
      question: "1. נגדים מחוברים אחד אחרי השני במסלול יחיד?",
      equation: <MathLtr>R<sub>T</sub> = R<sub>1</sub> + R<sub>2</sub> + ...</MathLtr>,
      exercisesHint: "מתאים לשאלות: 3-1, 3-4",
    },
    {
      color: "#0d9488",
      question: "2. נגדים מחוברים בין אותן שתי נקודות (במקביל)?",
      equation: <MathLtr>R<sub>T</sub> = <Frac num="R₁ · R₂" den="R₁ + R₂" /></MathLtr>,
      exercisesHint: "מתאים לשאלות: 3-2, 3-3, 3-5",
    },
    {
      color: "#e11d48",
      question: "3. נדרש לחשב זרמים בצומת או מפלי מתח בלולאה סגורה?",
      equation: <MathLtr>ΣI<sub>in</sub> = ΣI<sub>out</sub> | ΣV = 0</MathLtr>,
      exercisesHint: "מתאים לשאלות: 3-6, 3-7",
    },
    {
      color: "#d97706",
      question: "4. לסוללה או למקור יש כא״מ E והתנגדות פנימית r?",
      equation: <MathLtr>V = E - I · r</MathLtr>,
      exercisesHint: "מתאים לשאלה: 3-8",
    },
  ],
  constantsRows: [
    {
      name: "כלל הזרם בחיבור טורי",
      symbol: <MathLtr>I<sub>T</sub></MathLtr>,
      value: <MathLtr>I<sub>T</sub> = I<sub>1</sub> = I<sub>2</sub> = ...</MathLtr>,
      note: "אותו זרם בדיוק עובר בכל הנגדים הטוריים; המתחים מסתכמים למתח המקור.",
    },
    {
      name: "כלל המתח בחיבור מקבילי",
      symbol: <MathLtr>V<sub>T</sub></MathLtr>,
      value: <MathLtr>V<sub>T</sub> = V<sub>1</sub> = V<sub>2</sub> = ...</MathLtr>,
      note: "המתח זהה על כל ענף; הזרמים מסתכמים והתנגדות השקולה תמיד קטנה מהנגד הקטן ביותר.",
    },
    {
      name: "מחלק מתח (2 נגדים טוריים)",
      symbol: <MathLtr>V<sub>2</sub></MathLtr>,
      value: <MathLtr>V · <Frac num="R₂" den="R₁ + R₂" /></MathLtr>,
      note: "הנגד הגדול יותר מקבל חלק גדול יותר מהמתח.",
    },
    {
      name: "מחלק זרם (2 נגדים מקביליים)",
      symbol: <MathLtr>I<sub>1</sub></MathLtr>,
      value: <MathLtr>I<sub>T</sub> · <Frac num="R₂" den="R₁ + R₂" /></MathLtr>,
      note: "במונה מופיע הנגד הנגדי! הזרם הגדול יותר זורם בענף בעל ההתנגדות הקטנה יותר.",
    },
  ],
  formulas: [
    {
      id: "f3-series",
      badge: "נוסחה 1",
      color: "#0284c7",
      animKey: "series",
      title: "חיבור טורי ומחלק מתח",
      eq: <MathLtr>R<sub>T</sub> = R<sub>1</sub> + R<sub>2</sub> + R<sub>3</sub></MathLtr>,
      unit: <>אוהם (<MathInline>Ω</MathInline>)</>,
      isolated: <MathLtr>V<sub>k</sub> = V<sub>T</sub> · <Frac num={<>R<sub>k</sub></>} den={<>R<sub>T</sub></>} /></MathLtr>,
      meaning: "בחיבור טורי הזרם עובר דרך כל הרכיבים בזה אחר זה, לכן ההתנגדויות מצטברות ומתח המקור מתחלק ביחס ישר להתנגדויות.",
      symbols: [
        <span key="1"><MathLtr>R<sub>T</sub></MathLtr> — התנגדות שקולה כוללת.</span>,
        <span key="2"><MathLtr>V<sub>k</sub></MathLtr> — מפל המתח על הנגד <MathInline>R_k</MathInline>.</span>,
      ],
      when: <>כאשר כל הרכיבים יושבים על חוט אחד ללא התפצלות (כמו שרשרת).</>,
      exercises: ["3-1", "3-4"],
      pitfall: <><strong>נתק אחד משבית הכל:</strong> אם רכיב אחד בטור נשרף, הזרם בכל המעגל הופך לאפס.</>,
    },
    {
      id: "f3-parallel",
      badge: "נוסחה 2",
      color: "#0d9488",
      animKey: "parallel",
      title: "חיבור מקבילי ומחלק זרם",
      eq: <MathLtr><Frac num="1" den={<>R<sub>T</sub></>} /> = <Frac num="1" den={<>R<sub>1</sub></>} /> + <Frac num="1" den={<>R<sub>2</sub></>} /></MathLtr>,
      unit: <>אוהם (<MathInline>Ω</MathInline>)</>,
      isolated: <><MathLtr>R<sub>T</sub> = <Frac num="R₁ · R₂" den="R₁ + R₂" /></MathLtr>{" | "}<MathLtr>I<sub>1</sub> = I<sub>T</sub> · <Frac num="R₂" den="R₁ + R₂" /></MathLtr></>,
      meaning: "הוספת ענף מקבילי פותחת עוד נתיב לזרם, ולכן ההתנגדות השקולה תמיד קטנה יותר מכל נגד בודד במעגל.",
      symbols: [
        <span key="1"><MathLtr>R<sub>T</sub></MathLtr> — התנגדות שקולה במקביל (קטנה מהקטן שבנגדים).</span>,
        <span key="2"><MathLtr>I<sub>1</sub>, I<sub>2</sub></MathLtr> — זרמי הענפים המקביליים.</span>,
      ],
      when: <>כאשר שני נגדים או יותר מחוברים לאותם שני צמתים (כמו שקעים בבית — תמיד במקביל!).</>,
      exercises: ["3-2", "3-3", "3-5"],
      pitfall: <><strong>הטעות הנפוצה ביותר:</strong> לשכוח להפוך את התוצאה של <MathInline>1/R_T</MathInline>! בנוסף, נוסחת &quot;מכפלה חלקי סכום&quot; תקפה לשני נגדים בלבד.</>,
    },
    {
      id: "f3-kirchhoff",
      badge: "נוסחה 3",
      color: "#e11d48",
      animKey: "kirchhoff",
      title: "חוקי קירכהוף — זרמים בצומת (KCL) ומתחים בלולאה (KVL)",
      eq: <MathLtr>ΣI<sub>in</sub> = ΣI<sub>out</sub> &nbsp;|&nbsp; ΣV<sub>loop</sub> = 0</MathLtr>,
      unit: <>אמפר (<MathInline>A</MathInline>) ווולט (<MathInline>V</MathInline>)</>,
      isolated: <MathLtr>V<sub>source</sub> = V<sub>1</sub> + V<sub>2</sub> + ...</MathLtr>,
      meaning: "KCL מבטא שימור מטען (מה שנכנס לצומת חייב לצאת). KVL מבטא שימור אנרגיה (סכום העליות והירידות במתח לאורך מסלול סגור הוא אפס).",
      symbols: [
        <span key="1"><MathLtr>ΣI<sub>in</sub>, ΣI<sub>out</sub></MathLtr> — סכום הזרמים הנכנסים והיוצאים מצומת.</span>,
        <span key="2"><MathLtr>ΣV<sub>loop</sub></MathLtr> — סכום אלגברי של מתחים בלולאה סגורה.</span>,
      ],
      when: <>כשנתונים כמה זרמים סביב צומת וחסר אחד, או כשנתונים מפלי מתח בלולאה וחסר מתח אחד.</>,
      exercises: ["3-6", "3-7"],
      pitfall: <><strong>שמרו על כיוון סיבוב עקבי בלולאה:</strong> מקור ממינוס לפלוס הוא עליית מתח (<MathInline>+</MathInline>), ומעבר בנגד עם כיוון הזרם הוא מפל מתח (<MathInline>-</MathInline>).</>,
    },
    {
      id: "f3-source",
      badge: "נוסחה 4",
      color: "#d97706",
      animKey: "source",
      title: "מקור מתח מעשי (כא״מ והתנגדות פנימית)",
      eq: <MathLtr>V = E - I · r</MathLtr>,
      unit: <>וולט (<MathInline>V</MathInline>)</>,
      isolated: <MathLtr>I = <Frac num="E" den="R + r" /></MathLtr>,
      meaning: "לכל מצבר או גנרטור אמיתי יש התנגדות פנימית r. כשזורם זרם בעומס, חלק מהכא״מ E 'מתבזבז' פנימית (I·r) ומתח ההדקים V יורד.",
      symbols: [
        <span key="1"><MathLtr>E</MathLtr> — כוח אלקטרו-מניע (מתח במעגל פתוח / ללא עומס).</span>,
        <span key="2"><MathLtr>r</MathLtr> — התנגדות פנימית של המקור.</span>,
        <span key="3"><MathLtr>V</MathLtr> — מתח ההדקים בפועל בזמן עבודה.</span>,
      ],
      when: <>כאשר מזכירים <strong>&quot;כא״מ&quot;, &quot;התנגדות פנימית&quot;, &quot;מתח הדקים&quot;</strong> או &quot;מתח בריקם לעומת בעומס&quot;.</>,
      exercises: ["3-8"],
      pitfall: <><strong>במעגל פתוח (<MathInline>I = 0</MathInline>):</strong> אין מפולת פנימית ולכן <MathInline>V = E</MathInline>.</>,
    },
  ],
  exercises: [
    {
      id: "3-1",
      topic: "חיבור טורי",
      title: "פתרון מעגל טורי מלא (שלושה נגדים)",
      statement: "שלושה נגדים R₁ = 2 Ω, R₂ = 4 Ω, R₃ = 6 Ω מחוברים בטור למקור 24 V. חשבו R_T, I ואת המתח על כל נגד.",
      approach: "מחברים את שלושת הנגדים לקבלת R_T, מוצאים את הזרם המשותף I = V/R_T, ומחשבים V_k = I·R_k לכל נגד.",
      animCaption: "מעגל טורי: זרם אחיד 2 A ומתחים 4V, 8V, 12V",
      given: [<MathLtr key="1">V = 24 V</MathLtr>, <MathLtr key="2">R₁ = 2 Ω, R₂ = 4 Ω, R₃ = 6 Ω</MathLtr>],
      steps: [
        { label: "שלב 1 — התנגדות שקולה:", content: <MathLtr>R<sub>T</sub> = 2 + 4 + 6 = 12 Ω</MathLtr> },
        { label: "שלב 2 — הזרם הכולל (והמשותף):", content: <MathLtr>I = <Frac num="24" den="12" /> = 2 A</MathLtr> },
        { label: "שלב 3 — מפלי המתח ובדיקת KVL:", content: <MathLtr>V₁ = 4 V, V₂ = 8 V, V₃ = 12 V (4 + 8 + 12 = 24 V ✓)</MathLtr> },
      ],
      finalAnswer: <><MathLtr>R<sub>T</sub> = 12 Ω</MathLtr> | <MathLtr>I = 2 A</MathLtr> | <MathLtr>4V, 8V, 12V</MathLtr></>,
    },
    {
      id: "3-2",
      topic: "חיבור מקבילי",
      title: "פתרון מעגל מקבילי של שני נגדים",
      statement: "שני נגדים R₁ = 6 Ω ו-R₂ = 3 Ω מחוברים במקביל למקור 12 V. מצאו את R_T, את זרם כל ענף ואת הזרם הכולל.",
      approach: "מחשבים R_T בעזרת מכפלה חלקי סכום, ומוצאים זרם לכל ענף בעזרת המתח המשותף 12 V.",
      animCaption: "מעגל מקבילי: מתח משותף 12 V וזרמי ענפים 2 A ו-4 A",
      given: [<MathLtr key="1">V = 12 V</MathLtr>, <MathLtr key="2">R₁ = 6 Ω, R₂ = 3 Ω</MathLtr>],
      steps: [
        { label: "שלב 1 — התנגדות שקולה במקביל:", content: <MathLtr>R<sub>T</sub> = <Frac num="6 · 3" den="6 + 3" /> = <Frac num="18" den="9" /> = 2 Ω</MathLtr> },
        { label: "שלב 2 — זרמי הענפים:", content: <MathLtr>I₁ = <Frac num="12" den="6" /> = 2 A &nbsp;|&nbsp; I₂ = <Frac num="12" den="3" /> = 4 A</MathLtr> },
        { label: "שלב 3 — הזרם הכולל:", content: <MathLtr>I<sub>T</sub> = I₁ + I₂ = 2 + 4 = 6 A (= <Frac num="12" den="2" /> ✓)</MathLtr> },
      ],
      finalAnswer: <><MathLtr>R<sub>T</sub> = 2 Ω</MathLtr> | <MathLtr>I₁ = 2 A, I₂ = 4 A, I<sub>T</sub> = 6 A</MathLtr></>,
    },
    {
      id: "3-3",
      topic: "חיבור מעורב",
      title: "מעגל מעורב: נגד טורי וענף מקבילי",
      statement: "במעגל של 24 V מחובר נגד R₁ = 4 Ω בטור למקביל של R₂ = 6 Ω ו-R₃ = 3 Ω. חשבו R_T, I_T, V₁, V₂ וזרמי הענפים.",
      approach: "מצמצמים קודם את הזוג המקבילי R₂||R₃ לנגד שקול אחד, מחברים בטור ל-R₁, מוצאים I_T, ואז 'פורסים' חזרה את המתחים והזרמים.",
      animCaption: "צמצום מעורב: (6 || 3) = 2 Ω ועוד 4 Ω = 6 Ω",
      given: [<MathLtr key="1">V = 24 V</MathLtr>, <MathLtr key="2">R₁ = 4 Ω</MathLtr>, <MathLtr key="3">R₂ = 6 Ω || R₃ = 3 Ω</MathLtr>],
      steps: [
        { label: "שלב 1 — צמצום הענף המקבילי וחיבור ל-R₁:", content: <MathLtr>R<sub>23</sub> = <Frac num="6 · 3" den="6 + 3" /> = 2 Ω ⇒ R<sub>T</sub> = 4 + 2 = 6 Ω</MathLtr> },
        { label: "שלב 2 — זרם כולל ומפלי מתח:", content: <MathLtr>I<sub>T</sub> = <Frac num="24" den="6" /> = 4 A ⇒ V₁ = 4 · 4 = 16 V, V<sub>23</sub> = 24 - 16 = 8 V</MathLtr> },
        { label: "שלב 3 — התפצלות הזרם במקביל:", content: <MathLtr>I₂ = <Frac num="8" den="6" /> ≈ 1.33 A &nbsp;|&nbsp; I₃ = <Frac num="8" den="3" /> ≈ 2.67 A</MathLtr> },
      ],
      finalAnswer: <><MathLtr>R<sub>T</sub> = 6 Ω</MathLtr> | <MathLtr>I<sub>T</sub> = 4 A</MathLtr> | <MathLtr>V₁ = 16 V, V<sub>23</sub> = 8 V</MathLtr></>,
    },
    {
      id: "3-4",
      topic: "מחלק מתח",
      title: "חישוב מתח יציאה במחלק מתח טורי",
      statement: "שני נגדים R₁ = 10 Ω ו-R₂ = 20 Ω מחוברים בטור למקור 30 V. מהו המתח על R₂ בשיטת מחלק המתח?",
      approach: "מציבים ישירות בנוסחת מחלק המתח מבלי לחשב זרם ביניים.",
      animCaption: "מחלק מתח: R₂ מקבל שני שלישים מהמתח (20 V)",
      given: [<MathLtr key="1">V = 30 V</MathLtr>, <MathLtr key="2">R₁ = 10 Ω, R₂ = 20 Ω</MathLtr>],
      steps: [
        { label: "שלב 1 — נוסחת מחלק מתח:", content: <MathLtr>V₂ = V · <Frac num="R₂" den="R₁ + R₂" /></MathLtr> },
        { label: "שלב 2 — הצבה וחישוב:", content: <MathLtr>V₂ = 30 · <Frac num="20" den="10 + 20" /> = 30 · <Frac num="20" den="30" /> = 20 V</MathLtr> },
      ],
      finalAnswer: <MathLtr>V₂ = 20 V</MathLtr>,
    },
    {
      id: "3-5",
      topic: "מחלק זרם",
      title: "פיצול זרם ראשי של 12 A בין שני נגדים מקביליים",
      statement: "זרם כולל של 12 A נכנס לשני נגדים מקביליים R₁ = 6 Ω ו-R₂ = 3 Ω. חשבו את I₁ ו-I₂ באמצעות מחלק זרם.",
      approach: "במחלק זרם כופלים בנגד הנגדי חלקי סכום הנגדים. בדיקה: הזרם הגדול יותר יזרום ב-3 Ω.",
      animCaption: "מחלק זרם: 8 A בענף 3 Ω ו-4 A בענף 6 Ω",
      given: [<MathLtr key="1">I<sub>T</sub> = 12 A</MathLtr>, <MathLtr key="2">R₁ = 6 Ω, R₂ = 3 Ω</MathLtr>],
      steps: [
        { label: "שלב 1 — חישוב I₁ (הנגד הנגדי במונה הוא R₂):", content: <MathLtr>I₁ = 12 · <Frac num="3" den="6 + 3" /> = 12 · <Frac num="3" den="9" /> = 4 A</MathLtr> },
        { label: "שלב 2 — חישוב I₂:", content: <MathLtr>I₂ = 12 - 4 = 8 A</MathLtr> },
      ],
      finalAnswer: <><MathLtr>I₁ = 4 A</MathLtr> | <MathLtr>I₂ = 8 A</MathLtr></>,
    },
    {
      id: "3-6",
      topic: "חוק קירכהוף לזרמים (KCL)",
      title: "מציאת זרם חסר בצומת חשמלי",
      statement: "אל צומת נכנסים שני זרמים: I₁ = 5 A ו-I₂ = 3 A. מהצומת יוצאים I₃ = 6 A וזרם לא ידוע I₄. מהו גודל I₄?",
      approach: "משווים את סכום הזרמים הנכנסים לסכום הזרמים היוצאים מהצומת (KCL).",
      animCaption: "שימור מטען בצומת: 5 A + 3 A = 6 A + I₄",
      given: [<MathLtr key="1">I<sub>in</sub>: 5 A, 3 A</MathLtr>, <MathLtr key="2">I<sub>out</sub>: 6 A, I₄</MathLtr>],
      steps: [
        { label: "שלב 1 — משוואת צומת KCL:", content: <MathLtr>I₁ + I₂ = I₃ + I₄</MathLtr> },
        { label: "שלב 2 — הצבה ובידוד:", content: <MathLtr>5 + 3 = 6 + I₄ ⇒ I₄ = 8 - 6 = 2 A</MathLtr> },
      ],
      finalAnswer: <><MathLtr>I₄ = 2 A</MathLtr> (יוצא מהצומת)</>,
    },
    {
      id: "3-7",
      topic: "חוק קירכהוף למתחים (KVL)",
      title: "מציאת מפל מתח חסר בלולאה סגורה",
      statement: "בלולאה סגורה מחובר מקור של 24 V ושלושה נגדים. על הנגד הראשון נופלים 9 V ועל השלישי 5 V. מהו מפל המתח על הנגד השני?",
      approach: "לפי KVL סכום מפלי המתח על הצרכנים שווה למתח המקור.",
      animCaption: "לולאת KVL: 24 V = 9 V + V₂ + 5 V",
      given: [<MathLtr key="1">V<sub>source</sub> = 24 V</MathLtr>, <MathLtr key="2">V₁ = 9 V, V₃ = 5 V</MathLtr>],
      steps: [
        { label: "שלב 1 — משוואת לולאה KVL:", content: <MathLtr>24 - 9 - V₂ - 5 = 0</MathLtr> },
        { label: "שלב 2 — בידוד V₂:", content: <MathLtr>V₂ = 24 - 14 = 10 V</MathLtr> },
      ],
      finalAnswer: <MathLtr>V₂ = 10 V</MathLtr>,
    },
    {
      id: "3-8",
      topic: "מקור מתח מעשי",
      title: "חישוב זרם ומתח הדקים של מצבר בעומס",
      statement: "למצבר כא״מ E = 12 V והתנגדות פנימית r = 0.5 Ω. מחברים אליו עומס של R = 5.5 Ω. חשבו את הזרם ואת מתח ההדקים V.",
      approach: "ההתנגדות הפנימית מחוברת בטור לעומס (R + r = 6 Ω). מוצאים I ואז מחסרים I·r מהכא״מ.",
      animCaption: "מצבר 12 V עם r = 0.5 Ω מאבד 1 V פנימית ← 11 V על העומס",
      given: [<MathLtr key="1">E = 12 V</MathLtr>, <MathLtr key="2">r = 0.5 Ω</MathLtr>, <MathLtr key="3">R = 5.5 Ω</MathLtr>],
      steps: [
        { label: "שלב 1 — חישוב זרם המעגל:", content: <MathLtr>I = <Frac num="E" den="R + r" /> = <Frac num="12" den="5.5 + 0.5" /> = <Frac num="12" den="6" /> = 2 A</MathLtr> },
        { label: "שלב 2 — חישוב מתח ההדקים:", content: <MathLtr>V = E - I · r = 12 - 2 · 0.5 = 11 V</MathLtr> },
      ],
      finalAnswer: <><MathLtr>I = 2 A</MathLtr> | <MathLtr>V = 11 V</MathLtr></>,
    },
    {
      id: "3-9",
      topic: "חיבור סוללות ומצברים",
      title: "השוואת חיבור 4 תאים בטור לעומת במקביל",
      statement: "נתונים 4 תאים זהים, כל אחד במתח 1.5 V וקיבולת 2 Ah. מהו המתח הכולל והקיבולת הכוללת בחיבור טורי ובחיבור מקבילי?",
      approach: "בטור המתחים מתחברים והקיבולת נשארת קבועה; במקביל המתח נשאר זהה והקיבולות (Ah) מתחברות.",
      animCaption: "4 תאי 1.5V/2Ah: בטור 6V/2Ah, במקביל 1.5V/8Ah",
      given: [<MathLtr key="1">n = 4 תאים</MathLtr>, <MathLtr key="2">E<sub>cell</sub> = 1.5 V, C<sub>cell</sub> = 2 Ah</MathLtr>],
      steps: [
        { label: "שלב 1 — חיבור טורי:", content: <MathLtr>E<sub>T</sub> = 4 · 1.5 = 6 V &nbsp;|&nbsp; C<sub>T</sub> = 2 Ah</MathLtr> },
        { label: "שלב 2 — חיבור מקבילי:", content: <MathLtr>E<sub>T</sub> = 1.5 V &nbsp;|&nbsp; C<sub>T</sub> = 4 · 2 = 8 Ah</MathLtr> },
      ],
      finalAnswer: <>בטור: <MathLtr>6 V, 2 Ah</MathLtr> | במקביל: <MathLtr>1.5 V, 8 Ah</MathLtr></>,
    },
    {
      id: "3-10",
      topic: "גשר ויטסטון",
      title: "מציאת נגד נעלם בגשר ויטסטון מאוזן",
      statement: "בגשר ויטסטון מאוזן (זרם בגלוונומטר I_g = 0) נתונים R₁ = 10 Ω, R₂ = 20 Ω ו-R₃ = 15 Ω. מצאו את הנגד הנעלם R_x.",
      approach: "בתנאי איזון של גשר ויטסטון מכפלת הזרועות הנגדיות שווה: R₁ · R_x = R₂ · R₃.",
      animCaption: "גשר ויטסטון מאוזן (Ig = 0) ⇒ R_x = 30 Ω",
      given: [<MathLtr key="1">R₁ = 10 Ω, R₂ = 20 Ω</MathLtr>, <MathLtr key="2">R₃ = 15 Ω, I<sub>g</sub> = 0</MathLtr>],
      steps: [
        { label: "שלב 1 — תנאי איזון גשר ויטסטון:", content: <MathLtr>R₁ · R<sub>x</sub> = R₂ · R₃</MathLtr> },
        { label: "שלב 2 — בידוד R_x והצבה:", content: <MathLtr>R<sub>x</sub> = <Frac num="20 · 15" den="10" /> = <Frac num="300" den="10" /> = 30 Ω</MathLtr> },
      ],
      finalAnswer: <MathLtr>R<sub>x</sub> = 30 Ω</MathLtr>,
    },
    {
      id: "3-11",
      topic: "המרת משולש–כוכב (Δ ↔ Y)",
      title: "המרת רשת נגדים סימטרית ממשולש (Δ) לכוכב (Y)",
      statement: "שלושה נגדים זהים של 12 Ω מחוברים במשולש (Δ). מהו ערכו של כל נגד ברשת כוכב (Y) שקולה?",
      approach: "במערכת סימטרית (כל הנגדים שווים), נגד בכוכב קטן פי 3 מנגד במשולש: R_Y = R_Δ / 3.",
      animCaption: "המרה סימטרית Δ → Y: כל נגד של 12 Ω הופך ל-4 Ω",
      given: [<MathLtr key="1">R<sub>Δ</sub> = 12 Ω (סימטרי)</MathLtr>, <MathLtr key="2">R<sub>Y</sub> = ?</MathLtr>],
      steps: [
        { label: "שלב 1 — נוסחת המרה סימטרית:", content: <MathLtr>R<sub>Y</sub> = <Frac num="R_Δ" den="3" /></MathLtr> },
        { label: "שלב 2 — הצבה וחישוב:", content: <MathLtr>R<sub>Y</sub> = <Frac num="12" den="3" /> = 4 Ω</MathLtr> },
      ],
      finalAnswer: <MathLtr>R<sub>Y</sub> = 4 Ω</MathLtr>,
    },
  ],
  quiz: [
    {
      id: "q3-1",
      tag: "שאלה 3-1",
      question: "שלושה נגדים 2 Ω, 4 Ω ו-6 Ω מחוברים בטור למקור 24 V. מהו הזרם במעגל?",
      options: [<MathLtr key="1">2 A</MathLtr>, <MathLtr key="2">12 A</MathLtr>, <MathLtr key="3">4 A</MathLtr>, <MathLtr key="4">0.5 A</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">R<sub>T</sub> = 2 + 4 + 6 = 12 Ω ⇒ I = <Frac num="24" den="12" /> = 2 A</MathLtr>],
    },
    {
      id: "q3-2",
      tag: "שאלה 3-2",
      question: "מהי ההתנגדות השקולה של 6 Ω ו-3 Ω בחיבור מקבילי?",
      options: [<MathLtr key="1">2 Ω</MathLtr>, <MathLtr key="2">9 Ω</MathLtr>, <MathLtr key="3">4.5 Ω</MathLtr>, <MathLtr key="4">0.5 Ω</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">R<sub>T</sub> = <Frac num="6 · 3" den="6 + 3" /> = <Frac num="18" den="9" /> = 2 Ω</MathLtr>],
    },
    {
      id: "q3-3",
      tag: "שאלה 3-3",
      question: "במעגל מעורב: 4 Ω בטור למקביל (6 Ω || 3 Ω) עם מקור 24 V. מהו הזרם הכולל?",
      options: [<MathLtr key="1">4 A</MathLtr>, <MathLtr key="2">6 A</MathLtr>, <MathLtr key="3">1.85 A</MathLtr>, <MathLtr key="4">2 A</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">R<sub>T</sub> = 4 + 2 = 6 Ω ⇒ I<sub>T</sub> = <Frac num="24" den="6" /> = 4 A</MathLtr>],
    },
    {
      id: "q3-4",
      tag: "שאלה 3-4",
      question: "במחלק מתח טורי (10 Ω ו-20 Ω על 30 V), איזה מתח נופל על הנגד של 20 Ω?",
      options: [<MathLtr key="1">20 V</MathLtr>, <MathLtr key="2">10 V</MathLtr>, <MathLtr key="3">15 V</MathLtr>, <MathLtr key="4">25 V</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">V₂ = 30 · <Frac num="20" den="10 + 20" /> = 20 V</MathLtr>],
    },
    {
      id: "q3-5",
      tag: "שאלה 3-5",
      question: "זרם של 12 A מתפצל לשני נגדים מקביליים 6 Ω ו-3 Ω. כמה זרם זורם בנגד של 3 Ω?",
      options: [<MathLtr key="1">8 A</MathLtr>, <MathLtr key="2">4 A</MathLtr>, <MathLtr key="3">6 A</MathLtr>, <MathLtr key="4">9 A</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">I(3Ω) = 12 · <Frac num="6" den="6 + 3" /> = 8 A</MathLtr>],
    },
    {
      id: "q3-6",
      tag: "שאלה 3-6",
      question: "לצומת נכנסים 5 A ו-3 A, ויוצא זרם אחד של 6 A. מהו הזרם הנוסף היוצא מהצומת?",
      options: [<MathLtr key="1">2 A</MathLtr>, <MathLtr key="2">14 A</MathLtr>, <MathLtr key="3">8 A</MathLtr>, <MathLtr key="4">4 A</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">5 + 3 = 6 + I₄ ⇒ I₄ = 2 A</MathLtr>],
    },
    {
      id: "q3-7",
      tag: "שאלה 3-7",
      question: "בלולאה של 24 V יש 3 נגדים; על שניים מהם נופלים 9 V ו-5 V. מה המתח על השלישי?",
      options: [<MathLtr key="1">10 V</MathLtr>, <MathLtr key="2">14 V</MathLtr>, <MathLtr key="3">15 V</MathLtr>, <MathLtr key="4">19 V</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">V₂ = 24 - 9 - 5 = 10 V</MathLtr>],
    },
    {
      id: "q3-8",
      tag: "שאלה 3-8",
      question: "למצבר E = 12 V ו-r = 0.5 Ω, והזרם בעומס הוא 2 A. מהו מתח ההדקים V?",
      options: [<MathLtr key="1">11 V</MathLtr>, <MathLtr key="2">12 V</MathLtr>, <MathLtr key="3">13 V</MathLtr>, <MathLtr key="4">10 V</MathLtr>],
      correct: 0,
      explanation: [<MathLtr key="e">V = E - I · r = 12 - 2 · 0.5 = 11 V</MathLtr>],
    },
  ],
  renderFormulaAnim: renderCh3FormulaAnim,
  renderExerciseAnim: renderCh3ExerciseAnim,
  renderLabs: ({ animRunning }) => <Chapter3Labs animRunning={animRunning} />,
};
