"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  EXAM_SKETCH_TEMPLATES,
  getSketchTemplateById,
  type SketchTemplateId,
} from "../../lib/exam-sketching";
import { prepareHiDpiCanvas } from "../electrical-theory/canvasPrimitives";
import { SpeakButton } from "../SpeakButton";
import styles from "./ExamPrepHub.module.css";

type Stroke = {
  color: string;
  width: number;
  points: { x: number; y: number }[];
};

type Stamp = {
  id: string;
  symbol: string;
  x: number;
  y: number;
  color: string;
};

const PEN_COLORS = [
  { id: "ink", label: "עט שחור", hex: "#0f172a" },
  { id: "phase", label: "אדום (כוח/פאזה)", hex: "#dc2626" },
  { id: "neutral", label: "כחול (מתח/אפס)", hex: "#2563eb" },
  { id: "earth", label: "ירוק (הארקה/פתרון)", hex: "#059669" },
  { id: "highlight", label: "כתום (נתונים)", hex: "#d97706" },
] as const;

const SYMBOL_STAMPS = [
  { id: "plus", label: "+ מטען", symbol: "⊕" },
  { id: "minus", label: "− מטען", symbol: "⊖" },
  { id: "arrow", label: "→ חץ", symbol: "→" },
  { id: "resistor", label: "▬ נגד", symbol: "▬[R]" },
  { id: "ground", label: "⏚ הארקה", symbol: "⏚" },
  { id: "source", label: "⟁ מקור", symbol: "(~)" },
] as const;

const CANVAS_W = 540;
const CANVAS_H = 310;

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  lineWidth = 2.6,
) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 10;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawNotebookGrid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#fffdf7";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(14, 165, 233, 0.14)";
  ctx.lineWidth = 1;
  for (let x = 22; x < w; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 22; y < h; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  // Margin line on right (RTL notebook look)
  ctx.strokeStyle = "rgba(225, 29, 72, 0.25)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(w - 34, 0);
  ctx.lineTo(w - 34, h);
  ctx.stroke();
}

function renderReferenceSketch(
  ctx: CanvasRenderingContext2D,
  id: SketchTemplateId,
  step: 1 | 2 | 3,
  alpha = 1,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const ink = "#0f172a";
  const red = "#dc2626";
  const blue = "#2563eb";
  const green = "#059669";
  const amber = "#b45309";

  if (id === "coulomb-vectors") {
    // Step 1: Axis + two charges + midpoint
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(55, 160);
    ctx.lineTo(465, 160);
    ctx.stroke();

    // q1 (+)
    ctx.fillStyle = "#fee2e2";
    ctx.strokeStyle = red;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(110, 160, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = red;
    ctx.font = "900 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("+", 110, 168);

    // q2 (-)
    ctx.fillStyle = "#dbeafe";
    ctx.strokeStyle = blue;
    ctx.beginPath();
    ctx.arc(410, 160, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = blue;
    ctx.fillText("−", 410, 168);

    // Midpoint P
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(260, 160, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.fillText("P (אמצע)", 260, 186);

    if (step >= 2) {
      ctx.fillStyle = amber;
      ctx.font = "800 13px ui-monospace, monospace";
      ctx.fillText("q₁ = +4 µC", 110, 122);
      ctx.fillText("q₂ = -9 µC", 410, 122);
      ctx.strokeStyle = amber;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(110, 212);
      ctx.lineTo(410, 212);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText("0.15 m", 185, 232);
      ctx.fillText("0.15 m", 335, 232);
      ctx.fillText("r = 0.30 m (SI!)", 260, 256);
    }
    if (step >= 3) {
      drawArrow(ctx, 260, 146, 338, 146, red, 3);
      drawArrow(ctx, 260, 130, 355, 130, blue, 3);
      ctx.fillStyle = red;
      ctx.font = "800 12px ui-monospace, monospace";
      ctx.fillText("E₁ (יוצא מ-+)", 305, 114);
      ctx.fillStyle = blue;
      ctx.fillText("E₂ (נמשך ל-−)", 305, 96);

      ctx.fillStyle = green;
      ctx.font = "900 14px system-ui, sans-serif";
      ctx.fillText("✓ שני החצים ימינה ← מחברים: E_tot = E₁ + E₂", 255, 52);
    }
  } else if (id === "dc-circuit") {
    // Step 1: Clean rectangular DC schematic
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(95, 76);
    ctx.lineTo(410, 76);
    ctx.moveTo(95, 240);
    ctx.lineTo(410, 240);
    ctx.moveTo(95, 76);
    ctx.lineTo(95, 136);
    ctx.moveTo(95, 180);
    ctx.lineTo(95, 240);
    // Parallel branches
    ctx.moveTo(315, 76);
    ctx.lineTo(315, 240);
    ctx.moveTo(410, 76);
    ctx.lineTo(410, 240);
    ctx.stroke();

    // Battery symbol
    ctx.strokeStyle = red;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(74, 136);
    ctx.lineTo(116, 136);
    ctx.stroke();
    ctx.strokeStyle = blue;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(84, 152);
    ctx.lineTo(106, 152);
    ctx.moveTo(95, 152);
    ctx.lineTo(95, 180);
    ctx.stroke();

    // Resistors R1, R2, R3
    const drawRes = (x: number, y: number, w: number, h: number, label: string) => {
      ctx.fillStyle = "#fffbeb";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = ink;
      ctx.font = "800 12px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(label, x + w / 2, y + h / 2 + 4);
    };
    drawRes(165, 62, 74, 28, "R₁");
    drawRes(299, 125, 32, 62, "R₂");
    drawRes(394, 125, 32, 62, "R₃");

    if (step >= 2) {
      ctx.fillStyle = amber;
      ctx.font = "800 13px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("U = 24V", 52, 152);
      ctx.fillText("4 Ω", 202, 50);
      ctx.fillText("6 Ω", 272, 160);
      ctx.fillText("12 Ω", 452, 160);

      // Parallel grouping cloud
      ctx.strokeStyle = green;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(256, 102, 212, 114);
      ctx.setLineDash([]);
      ctx.fillStyle = green;
      ctx.font = "800 12.5px system-ui, sans-serif";
      ctx.fillText("צמצום מקבילי: R₂₃ = 4 Ω", 362, 272);
    }
    if (step >= 3) {
      drawArrow(ctx, 108, 60, 156, 60, red, 3);
      ctx.fillStyle = red;
      ctx.font = "900 12.5px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("I_tot = 24/8 = 3A", 142, 34);
      ctx.fillStyle = blue;
      ctx.fillText("U₁ = 3A × 4Ω = 12V ✓", 345, 34);
    }
  } else if (id === "power-triangle") {
    // Step 1: Right triangle P, Q1, S1
    const ox = 85;
    const oy = 245;
    const px = 390;
    const q1y = 65;
    const q2y = 175;

    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(px, oy);
    ctx.lineTo(px, q1y);
    ctx.closePath();
    ctx.stroke();

    // Right angle marker
    ctx.strokeRect(px - 14, oy - 14, 14, 14);
    ctx.fillStyle = ink;
    ctx.font = "900 14px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText("P = 40 kW (בסיס קבוע!)", (ox + px) / 2, oy + 26);

    if (step >= 2) {
      // Improved S2 & Q2
      ctx.strokeStyle = green;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(px, q2y);
      ctx.stroke();

      ctx.fillStyle = amber;
      ctx.font = "800 13px ui-monospace, monospace";
      ctx.fillText("S₁ (cos φ₁ = 0.6)", 202, 134);
      ctx.fillStyle = green;
      ctx.fillText("S₂ (cos φ₂ = 0.95)", 246, 206);
      ctx.fillText("Q₂", px + 24, 214);
      ctx.fillStyle = ink;
      ctx.fillText("Q₁", px + 24, 128);
    }
    if (step >= 3) {
      drawArrow(ctx, px + 52, q1y + 6, px + 52, q2y - 4, red, 3.2);
      ctx.fillStyle = red;
      ctx.font = "900 13px ui-monospace, monospace";
      ctx.fillText("Q_C", px + 76, (q1y + q2y) / 2 + 4);
      ctx.font = "900 13.5px system-ui, sans-serif";
      ctx.fillText("✓ מהציור: Q_C = Q₁ − Q₂ = P·(tan φ₁ − tan φ₂)", 250, 36);
    }
  } else if (id === "ac-impedance") {
    const ox = 120;
    const oy = 185;
    // Step 1: Horizontal R arrow
    drawArrow(ctx, ox, oy, 290, oy, ink, 3);
    ctx.fillStyle = ink;
    ctx.font = "900 14px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText("R = 6 Ω", 205, oy + 24);

    if (step >= 2) {
      // XL up, XC down
      drawArrow(ctx, 290, oy, 290, 52, red, 2.8);
      drawArrow(ctx, 290, oy, 290, 260, blue, 2.8);
      ctx.fillStyle = red;
      ctx.font = "800 13px ui-monospace, monospace";
      ctx.fillText("X_L = 14 Ω ↑", 358, 86);
      ctx.fillStyle = blue;
      ctx.fillText("X_C = 6 Ω ↓", 356, 246);
    }
    if (step >= 3) {
      // Net X = 8 up & Hypotenuse Z = 10
      drawArrow(ctx, 304, oy, 304, 98, amber, 3.2);
      drawArrow(ctx, ox, oy, 290, 98, green, 3.4);
      ctx.fillStyle = amber;
      ctx.font = "800 12.5px ui-monospace, monospace";
      ctx.fillText("X = 14−6 = 8 Ω", 386, 146);
      ctx.fillStyle = green;
      ctx.font = "900 14px ui-monospace, monospace";
      ctx.fillText("Z = √(6² + 8²) = 10 Ω ✓", 185, 118);
      ctx.font = "800 13px system-ui, sans-serif";
      ctx.fillText("חץ נטו למעלה ← אופי השראתי", 250, 34);
    }
  } else if (id === "three-phase-yd") {
    // Left: Star (Y), Right: Delta (Δ)
    const yx = 145;
    const yy = 160;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    // Star branches
    ctx.beginPath();
    ctx.moveTo(yx, yy);
    ctx.lineTo(yx, yy - 78);
    ctx.moveTo(yx, yy);
    ctx.lineTo(yx - 68, yy + 48);
    ctx.moveTo(yx, yy);
    ctx.lineTo(yx + 68, yy + 48);
    ctx.stroke();
    ctx.fillStyle = blue;
    ctx.beginPath();
    ctx.arc(yx, yy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "900 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("כוכב (Y)", yx, 46);
    ctx.fillText("N", yx + 14, yy - 6);

    // Delta triangle
    const dx = 370;
    const dy = 160;
    ctx.strokeStyle = ink;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 74);
    ctx.lineTo(dx - 68, dy + 48);
    ctx.lineTo(dx + 68, dy + 48);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = red;
    ctx.fillText("משולש (Δ)", dx, 46);

    if (step >= 2) {
      ctx.fillStyle = amber;
      ctx.font = "800 12px ui-monospace, monospace";
      ctx.fillText("U_ph = 230V", yx - 42, yy - 32);
      ctx.fillText("U_L = 400V", yx, yy + 74);
      ctx.fillStyle = red;
      ctx.fillText("U_ph = U_L = 400V!", dx, dy + 74);
    }
    if (step >= 3) {
      drawArrow(ctx, yx - 16, yy - 76, yx - 16, yy - 34, green, 2.5);
      drawArrow(ctx, dx, dy - 102, dx, dy - 78, green, 2.5);
      ctx.fillStyle = green;
      ctx.font = "900 12.5px system-ui, sans-serif";
      ctx.fillText("I_L = I_ph", yx, 272);
      ctx.fillText("I_L = √3·I_ph  ⇒  P_Δ = 3·P_Y ✓", dx - 18, 272);
    }
  } else if (id === "fault-loop-lt") {
    // Step 1: Transformer on left, metal appliance on right, earth line bottom
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(46, 95, 84, 86);
    ctx.strokeRect(378, 95, 96, 86);
    ctx.fillStyle = ink;
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("שנאי חח״י", 88, 134);
    ctx.fillText("230V", 88, 154);
    ctx.fillText("גוף מתכתי", 426, 134);
    ctx.fillText("(קצר!)", 426, 154);

    // Phase wire & ground
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(130, 114);
    ctx.lineTo(378, 114);
    ctx.stroke();

    // Earth return dashed line
    ctx.strokeStyle = green;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(88, 181);
    ctx.lineTo(88, 244);
    ctx.lineTo(426, 244);
    ctx.lineTo(426, 181);
    ctx.stroke();
    ctx.setLineDash([]);

    if (step >= 2) {
      ctx.fillStyle = red;
      ctx.font = "900 18px system-ui, sans-serif";
      ctx.fillText("⚡ X", 380, 118);
      ctx.fillStyle = amber;
      ctx.font = "800 12.5px ui-monospace, monospace";
      ctx.fillText("R_s = 2 Ω", 88, 268);
      ctx.fillText("R_E = 4 Ω", 426, 268);
      ctx.fillText("אדמה (TT)", 256, 266);
    }
    if (step >= 3) {
      drawArrow(ctx, 185, 98, 310, 98, red, 3);
      drawArrow(ctx, 315, 228, 185, 228, red, 3);
      ctx.fillStyle = red;
      ctx.font = "900 13px system-ui, sans-serif";
      ctx.fillText("לולאה בטור: Z_LT = 2 + 4 = 6 Ω ⇒ I_k = 230/6 = 38.3A", 252, 50);
    }
  } else if (id === "cable-voltage-drop") {
    // Step 1: Single-line diagram
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.strokeRect(42, 116, 94, 72);
    ctx.beginPath();
    ctx.moveTo(136, 152);
    ctx.lineTo(380, 152);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(424, 152, 42, 0, Math.PI * 2);
    ctx.stroke();

    // 3 slashes for 3-phase
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.moveTo(252 + dx, 164);
      ctx.lineTo(264 + dx, 140);
      ctx.stroke();
    }

    ctx.fillStyle = ink;
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("לוח ראשי", 89, 148);
    ctx.fillText("400V (3~)", 89, 168);
    ctx.fillText("לוח משנה", 424, 148);
    ctx.fillText("I = 32A", 424, 168);

    if (step >= 2) {
      ctx.fillStyle = amber;
      ctx.font = "800 12.5px ui-monospace, monospace";
      ctx.fillText("Cu 4×10 mm² | L = 50 m | γ = 56", 258, 118);
      ctx.fillStyle = blue;
      ctx.fillText("3~ (///) ⇒ מקדם √3 ו-U = 400V", 258, 198);
    }
    if (step >= 3) {
      drawArrow(ctx, 155, 72, 365, 72, red, 3);
      ctx.fillStyle = red;
      ctx.font = "900 13px ui-monospace, monospace";
      ctx.fillText("ΔU = 4.45 V  ⇒  ΔU% = 1.11% ≤ 5% ✓", 258, 52);
    }
  } else {
    // contactor-ladder
    // Step 1: Top L rail, bottom N rail
    ctx.strokeStyle = red;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(46, 52);
    ctx.lineTo(476, 52);
    ctx.stroke();
    ctx.strokeStyle = blue;
    ctx.beginPath();
    ctx.moveTo(46, 256);
    ctx.lineTo(476, 256);
    ctx.stroke();

    ctx.fillStyle = red;
    ctx.font = "900 13px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText("L (230V)", 48, 42);
    ctx.fillStyle = blue;
    ctx.fillText("N", 48, 276);

    // Main vertical branch
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(185, 52);
    ctx.lineTo(185, 256);
    ctx.stroke();

    const drawNode = (x: number, y: number, label: string, bg: string) => {
      ctx.fillStyle = bg;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.fillRect(x - 46, y - 13, 92, 26);
      ctx.strokeRect(x - 46, y - 13, 92, 26);
      ctx.fillStyle = ink;
      ctx.font = "800 11.5px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(label, x, y + 4);
    };

    if (step >= 2) {
      drawNode(185, 84, "OL 95-96 NC", "#fef3c7");
      drawNode(185, 124, "Stop (NC)", "#fee2e2");
      drawNode(185, 170, "Start (NO)", "#dcfce7");
      drawNode(185, 220, "סליל KM1", "#dbeafe");
    }
    if (step >= 3) {
      // Self-holding branch parallel ONLY to Start!
      ctx.strokeStyle = green;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(185, 146);
      ctx.lineTo(340, 146);
      ctx.lineTo(340, 196);
      ctx.lineTo(185, 196);
      ctx.stroke();
      drawNode(340, 170, "KM1 13-14", "#ecfdf5");
      ctx.fillStyle = green;
      ctx.font = "900 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("✓ במקביל ל-Start בלבד (מתחת ל-Stop!)", 352, 118);
    }
  }

  ctx.restore();
}

export function SketchingTrainerLab() {
  const [templateId, setTemplateId] = useState<SketchTemplateId>("coulomb-vectors");
  const [guideStep, setGuideStep] = useState<1 | 2 | 3>(3);
  const [showTraceGhost, setShowTraceGhost] = useState(true);
  const [compareOverlay, setCompareOverlay] = useState(false);
  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0].hex);
  const [activeStamp, setActiveStamp] = useState<string | null>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [stamps, setStamps] = useState<Stamp[]>([]);
  const [pickedCheck, setPickedCheck] = useState<number | null>(null);

  const refCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const padCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingStrokeRef = useRef<Stroke | null>(null);

  const template = useMemo(() => getSketchTemplateById(templateId), [templateId]);

  // Draw Reference Step-by-Step Canvas
  useEffect(() => {
    const canvas = refCanvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (!ctx) return;
    drawNotebookGrid(ctx, CANVAS_W, CANVAS_H);
    renderReferenceSketch(ctx, templateId, guideStep, 1);
  }, [templateId, guideStep]);

  // Draw User Interactive Freehand Canvas
  const redrawPad = useCallback(
    (activeStroke: Stroke | null = null) => {
      const canvas = padCanvasRef.current;
      if (!canvas) return;
      const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
      if (!ctx) return;

      drawNotebookGrid(ctx, CANVAS_W, CANVAS_H);

      if (showTraceGhost) {
        renderReferenceSketch(ctx, templateId, guideStep, 0.22);
      }

      const allStrokes = activeStroke ? [...strokes, activeStroke] : strokes;
      for (const s of allStrokes) {
        if (s.points.length < 2) continue;
        ctx.save();
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(s.points[0]!.x, s.points[0]!.y);
        for (let i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i]!.x, s.points[i]!.y);
        }
        ctx.stroke();
        ctx.restore();
      }

      for (const st of stamps) {
        ctx.save();
        ctx.fillStyle = st.color;
        ctx.font = "900 19px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillText(st.symbol, st.x, st.y + 6);
        ctx.restore();
      }

      if (compareOverlay) {
        renderReferenceSketch(ctx, templateId, 3, 0.65);
      }
    },
    [strokes, stamps, showTraceGhost, compareOverlay, templateId, guideStep],
  );

  useEffect(() => {
    redrawPad(null);
  }, [redrawPad]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * CANVAS_W,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * CANVAS_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getPointerPos(e);
    if (activeStamp) {
      setStamps((prev) => [
        ...prev,
        { id: `${Date.now()}-${prev.length}`, symbol: activeStamp, x: pt.x, y: pt.y, color: penColor },
      ]);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    const nextStroke: Stroke = { color: penColor, width: 3.2, points: [pt] };
    drawingStrokeRef.current = nextStroke;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const active = drawingStrokeRef.current;
    if (!active) return;
    const pt = getPointerPos(e);
    active.points.push(pt);
    redrawPad(active);
  };

  const handlePointerUp = () => {
    const active = drawingStrokeRef.current;
    if (!active) return;
    drawingStrokeRef.current = null;
    if (active.points.length >= 2) {
      setStrokes((prev) => [...prev, active]);
    }
  };

  const switchTemplate = (nextId: SketchTemplateId) => {
    setTemplateId(nextId);
    setGuideStep(3);
    setCompareOverlay(false);
    setStrokes([]);
    setStamps([]);
    setPickedCheck(null);
    setActiveStamp(null);
  };

  return (
    <section className={styles.card} aria-label="סדנת למד לשרטט לפני הפתרון">
      <div className={styles.cardHead}>
        <div>
          <h2>✏️ למד לשרטט ב-10 שניות לפני הפתרון (סדנת טיוטה מעשית)</h2>
          <p>
            במבחני חשמל, שרטוט מהיר של 3 צעדים חושף מיד אם מחברים/מחסרים, איפה ה-√3, ומה מסלול התקלה. תרגל כאן על דף טיוטה חי עם שכבת עקיבה!
          </p>
        </div>
        <span className={styles.tagPill}>{template.categoryHe}</span>
      </div>

      {/* 8 Template Selector Chips */}
      <div className={styles.chipRow} style={{ marginBottom: "1rem" }} role="group" aria-label="בחירת סוג שרטוט">
        {EXAM_SKETCH_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            className={`${styles.chipBtn} ${templateId === tpl.id ? styles.chipBtnActive : ""}`}
            onClick={() => switchTemplate(tpl.id)}
          >
            {tpl.icon} {tpl.number}. {tpl.shortTitleHe}
          </button>
        ))}
      </div>

      {/* Sample Exam Word Problem + 2-color highlight */}
      <div
        style={{
          background: "#fffbeb",
          border: "1px solid #fcd34d",
          borderRight: "4px solid #d97706",
          borderRadius: 12,
          padding: "0.9rem 1rem",
          marginBottom: "1rem",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6, marginBottom: 4 }}>
          <strong style={{ color: "#92400e", fontSize: "0.95rem" }}>
            {template.titleHe} — שאלה לדוגמה מהבחינה:
          </strong>
          <SpeakButton text={template.sampleProblemHe} label="הקרא שאלה" compact />
        </div>
        <p style={{ margin: "0 0 0.55rem", color: "#0f172a", fontWeight: 700, lineHeight: 1.55 }}>
          {template.sampleProblemHe}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", fontSize: "0.84rem", fontWeight: 700 }}>
          <span style={{ background: "#fef08a", color: "#713f12", padding: "3px 9px", borderRadius: 8 }}>
            🟡 נתונים: {template.givensYellowHe}
          </span>
          <span style={{ background: "#fce7f3", color: "#9d174d", padding: "3px 9px", borderRadius: 8 }}>
            🩷 מבוקש: {template.unknownPinkHe}
          </span>
        </div>
      </div>

      {/* 3-Step Visual Sketching Method Bar */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "0.65rem",
          marginBottom: "1rem",
        }}
      >
        {template.steps.map((st) => {
          const active = guideStep >= st.stepNumber;
          return (
            <button
              key={st.stepNumber}
              type="button"
              onClick={() => setGuideStep(st.stepNumber)}
              style={{
                textAlign: "right",
                padding: "0.75rem 0.9rem",
                borderRadius: 12,
                border: guideStep === st.stepNumber ? "2px solid #0284c7" : "1px solid #cbd5e1",
                background: active ? "#f0f9ff" : "#f8fafc",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                <strong style={{ color: "#0369a1", fontSize: "0.88rem" }}>
                  שלב {st.stepNumber}: {st.titleHe}
                </strong>
                <span style={{ fontSize: "0.74rem", fontWeight: 800, color: "#64748b" }}>{st.secondsHint}</span>
              </div>
              <p style={{ margin: 0, fontSize: "0.82rem", color: "#334155", lineHeight: 1.45 }}>{st.actionHe}</p>
            </button>
          );
        })}
      </div>

      {/* Dual Canvas Grid: Left = Guided Expert Sketch, Right = Your Interactive Draft Pad */}
      <div className={styles.refLabGrid}>
        {/* Expert Guided Sketch */}
        <div className={styles.controlsPanel} style={{ background: "#ffffff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
            <strong style={{ color: "#0f172a", fontSize: "0.94rem" }}>
              📘 שרטוט המומחה (שלב {guideStep} מתוך 3)
            </strong>
            <div className={styles.chipRow}>
              {([1, 2, 3] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`${styles.chipBtn} ${guideStep === n ? styles.chipBtnActive : ""}`}
                  onClick={() => setGuideStep(n)}
                >
                  שלב {n}
                </button>
              ))}
            </div>
          </div>

          <canvas
            ref={refCanvasRef}
            className={styles.stageCanvas}
            style={{ background: "#fffdf7", border: "1px solid #cbd5e1" }}
            aria-label={`שרטוט מודרך: ${template.titleHe}`}
          />

          <div
            style={{
              background: "#ecfdf5",
              border: "1px solid #6ee7b7",
              borderRadius: 10,
              padding: "0.65rem 0.85rem",
              fontSize: "0.85rem",
              color: "#065f46",
              lineHeight: 1.5,
            }}
          >
            <strong>💡 למה השרטוט פתר את השאלה:</strong> {template.visualInsightHe}
            <div
              dir="ltr"
              style={{
                marginTop: 6,
                fontFamily: "ui-monospace, monospace",
                fontWeight: 800,
                color: "#0369a1",
                textAlign: "left",
              }}
            >
              {template.formulaAnchorLtr}
            </div>
          </div>

          <div
            style={{
              background: "#fff1f2",
              border: "1px solid #fda4af",
              borderRadius: 10,
              padding: "0.55rem 0.85rem",
              fontSize: "0.82rem",
              color: "#9f1239",
            }}
          >
            <strong>⚠️ טעות שרטוט נפוצה:</strong> {template.commonMistakeHe}
          </div>
        </div>

        {/* User Freehand Practice Pad */}
        <div className={styles.controlsPanel} style={{ background: "#ffffff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
            <strong style={{ color: "#0f172a", fontSize: "0.94rem" }}>
              ✍️ דף הטיוטה שלך — שרטט בעכבר או באצבע
            </strong>
            <div className={styles.chipRow}>
              <button
                type="button"
                className={`${styles.chipBtn} ${showTraceGhost ? styles.chipBtnActive : ""}`}
                onClick={() => setShowTraceGhost((v) => !v)}
              >
                {showTraceGhost ? "👻 עקיבה: פעילה" : "👻 הפעל עקיבה"}
              </button>
              <button
                type="button"
                className={`${styles.chipBtn} ${compareOverlay ? styles.chipBtnActive : ""}`}
                onClick={() => setCompareOverlay((v) => !v)}
              >
                🔍 השווה למומחה
              </button>
            </div>
          </div>

          {/* Drawing Toolbar: Colors & Stamps */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
            {PEN_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setPenColor(c.hex);
                  setActiveStamp(null);
                }}
                title={c.label}
                aria-label={c.label}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  background: c.hex,
                  border: penColor === c.hex && !activeStamp ? "3px solid #38bdf8" : "2px solid #cbd5e1",
                  cursor: "pointer",
                }}
              />
            ))}
            <span style={{ fontSize: "0.76rem", color: "#64748b", margin: "0 4px" }}>| חותמות:</span>
            {SYMBOL_STAMPS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`${styles.chipBtn} ${activeStamp === s.symbol ? styles.chipBtnActive : ""}`}
                onClick={() => setActiveStamp((prev) => (prev === s.symbol ? null : s.symbol))}
                style={{ padding: "3px 8px", fontSize: "0.78rem" }}
              >
                {s.label}
              </button>
            ))}
          </div>

          <canvas
            ref={padCanvasRef}
            className={styles.stageCanvas}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{
              background: "#fffdf7",
              border: "2px dashed #0284c7",
              cursor: activeStamp ? "copy" : "crosshair",
              touchAction: "none",
            }}
            aria-label="דף טיוטה אינטראקטיבי לשרטוט חופשי"
          />

          <div className={styles.chipRow}>
            <button
              type="button"
              className={styles.secondaryBtn}
              disabled={strokes.length === 0 && stamps.length === 0}
              onClick={() => {
                if (strokes.length > 0) setStrokes((prev) => prev.slice(0, -1));
                else if (stamps.length > 0) setStamps((prev) => prev.slice(0, -1));
              }}
            >
              ↩️ בטל צעד
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                setStrokes([]);
                setStamps([]);
                setCompareOverlay(false);
              }}
            >
              🧹 נקה דף
            </button>
            <button
              type="button"
              className={styles.tealBtn}
              onClick={() => {
                setShowTraceGhost(false);
                setCompareOverlay(false);
                setStrokes([]);
                setStamps([]);
              }}
            >
              🧠 אתגר מהזיכרון (בלי עקיבה)
            </button>
          </div>
        </div>
      </div>

      {/* Quick Visual Insight Check Question */}
      <div
        style={{
          marginTop: "1rem",
          background: "#f8fafc",
          border: "1px solid #cbd5e1",
          borderRadius: 12,
          padding: "0.9rem 1rem",
        }}
      >
        <strong style={{ display: "block", color: "#0f172a", marginBottom: "0.55rem", fontSize: "0.94rem" }}>
          🎯 בדיקת הבנה מתוך השרטוט: {template.checkQuestion.promptHe}
        </strong>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8 }}>
          {template.checkQuestion.options.map((opt, idx) => {
            const isPicked = pickedCheck === idx;
            const isRight = idx === template.checkQuestion.correctIndex;
            const bg =
              pickedCheck === null
                ? "#ffffff"
                : isRight
                  ? "#ecfdf5"
                  : isPicked
                    ? "#fff1f2"
                    : "#ffffff";
            const border =
              pickedCheck === null
                ? "#cbd5e1"
                : isRight
                  ? "#10b981"
                  : isPicked
                    ? "#f43f5e"
                    : "#cbd5e1";
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setPickedCheck(idx)}
                style={{
                  textAlign: "right",
                  padding: "0.65rem 0.85rem",
                  borderRadius: 10,
                  border: `2px solid ${border}`,
                  background: bg,
                  color: "#0f172a",
                  fontWeight: 700,
                  fontSize: "0.86rem",
                  cursor: "pointer",
                }}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {pickedCheck !== null && (
          <p
            style={{
              margin: "0.6rem 0 0",
              fontSize: "0.86rem",
              fontWeight: 800,
              color: pickedCheck === template.checkQuestion.correctIndex ? "#047857" : "#be123c",
            }}
          >
            {pickedCheck === template.checkQuestion.correctIndex ? "✅ " : "❌ "}
            {template.checkQuestion.explanationHe}
          </p>
        )}
      </div>
    </section>
  );
}
