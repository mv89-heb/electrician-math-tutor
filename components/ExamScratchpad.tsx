"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { prepareHiDpiCanvas } from "./electrical-theory/canvasPrimitives";

type Stroke = {
  color: string;
  width: number;
  points: { x: number; y: number }[];
};

type Stamp = {
  symbol: string;
  x: number;
  y: number;
  color: string;
};

const PEN_COLORS = [
  { id: "ink", label: "שחור (דיו)", hex: "#0f172a" },
  { id: "phase", label: "אדום (כוח/חץ)", hex: "#dc2626" },
  { id: "neutral", label: "כחול (מתח/אפס)", hex: "#2563eb" },
  { id: "earth", label: "ירוק (הארקה/פתרון)", hex: "#059669" },
  { id: "amber", label: "כתום (נתון SI)", hex: "#d97706" },
] as const;

const STAMPS = ["⊕", "⊖", "→", "▬[R]", "⏚", "(~)"] as const;
const EMPTY_STROKES: Stroke[] = [];
const EMPTY_STAMPS: Stamp[] = [];
const PAD_W = 540;
const PAD_H = 220;

export function ExamScratchpad({
  questionKey,
  compact = false,
}: {
  /** Pass question id so user can clear or auto-clear per question */
  questionKey: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0].hex);
  const [activeStamp, setActiveStamp] = useState<string | null>(null);
  const [strokesByKey, setStrokesByKey] = useState<Record<string, Stroke[]>>({});
  const [stampsByKey, setStampsByKey] = useState<Record<string, Stamp[]>>({});

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrokeRef = useRef<Stroke | null>(null);

  const strokes = useMemo(() => strokesByKey[questionKey] ?? EMPTY_STROKES, [strokesByKey, questionKey]);
  const stamps = useMemo(() => stampsByKey[questionKey] ?? EMPTY_STAMPS, [stampsByKey, questionKey]);

  const redraw = useCallback(
    (liveStroke: Stroke | null = null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = prepareHiDpiCanvas(canvas, PAD_W, PAD_H);
      if (!ctx) return;

      // Warm exam draft notebook grid
      ctx.fillStyle = "#fffdf7";
      ctx.fillRect(0, 0, PAD_W, PAD_H);
      ctx.strokeStyle = "rgba(14, 165, 233, 0.14)";
      ctx.lineWidth = 1;
      for (let x = 20; x < PAD_W; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, PAD_H);
        ctx.stroke();
      }
      for (let y = 20; y < PAD_H; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(PAD_W, y);
        ctx.stroke();
      }

      const allStrokes = liveStroke ? [...strokes, liveStroke] : strokes;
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
        ctx.font = "900 17px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillText(st.symbol, st.x, st.y + 6);
        ctx.restore();
      }
    },
    [strokes, stamps],
  );

  useEffect(() => {
    if (open) redraw(null);
  }, [open, redraw]);

  const toCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * PAD_W,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * PAD_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toCanvasPoint(e);
    if (activeStamp) {
      setStampsByKey((prev) => ({
        ...prev,
        [questionKey]: [...(prev[questionKey] ?? []), { symbol: activeStamp, x: pt.x, y: pt.y, color: penColor }],
      }));
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    activeStrokeRef.current = { color: penColor, width: 2.8, points: [pt] };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const active = activeStrokeRef.current;
    if (!active) return;
    active.points.push(toCanvasPoint(e));
    redraw(active);
  };

  const handlePointerUp = () => {
    const active = activeStrokeRef.current;
    if (!active) return;
    activeStrokeRef.current = null;
    if (active.points.length >= 2) {
      setStrokesByKey((prev) => ({
        ...prev,
        [questionKey]: [...(prev[questionKey] ?? []), active],
      }));
    }
  };

  const hasContent = strokes.length > 0 || stamps.length > 0;

  return (
    <div style={{ margin: compact ? "0.55rem 0 0.75rem" : "0.75rem 0 1rem" }} dir="rtl">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "6px 12px",
          borderRadius: 10,
          border: open ? "1.5px solid #0284c7" : "1px solid #cbd5e1",
          background: open ? "#e0f2fe" : "#f8fafc",
          color: "#0369a1",
          fontWeight: 800,
          fontSize: "0.84rem",
          cursor: "pointer",
        }}
      >
        <span>✏️ {open ? "הסתר דף טיוטה לשרטוט" : "פתח דף טיוטה לשרטוט"}</span>
        {hasContent && <span style={{ fontSize: "0.75rem", color: "#059669" }}>• שמור לשאלה זו</span>}
      </button>

      {open && (
        <div
          style={{
            marginTop: 8,
            padding: "0.7rem",
            borderRadius: 12,
            border: "1.5px dashed #0284c7",
            background: "#ffffff",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", marginBottom: 8 }}>
            {PEN_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                title={c.label}
                aria-label={c.label}
                onClick={() => {
                  setPenColor(c.hex);
                  setActiveStamp(null);
                }}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  background: c.hex,
                  border: penColor === c.hex && !activeStamp ? "2.5px solid #38bdf8" : "1.5px solid #cbd5e1",
                  cursor: "pointer",
                }}
              />
            ))}
            {STAMPS.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => setActiveStamp((prev) => (prev === sym ? null : sym))}
                style={{
                  padding: "2px 7px",
                  borderRadius: 7,
                  border: activeStamp === sym ? "1.5px solid #0284c7" : "1px solid #cbd5e1",
                  background: activeStamp === sym ? "#0284c7" : "#f8fafc",
                  color: activeStamp === sym ? "#ffffff" : "#0f172a",
                  fontWeight: 800,
                  fontSize: "0.76rem",
                  cursor: "pointer",
                }}
              >
                {sym}
              </button>
            ))}
            <button
              type="button"
              disabled={!hasContent}
              onClick={() => {
                if (strokes.length > 0) {
                  setStrokesByKey((prev) => ({
                    ...prev,
                    [questionKey]: (prev[questionKey] ?? []).slice(0, -1),
                  }));
                } else if (stamps.length > 0) {
                  setStampsByKey((prev) => ({
                    ...prev,
                    [questionKey]: (prev[questionKey] ?? []).slice(0, -1),
                  }));
                }
              }}
              style={{
                marginRight: "auto",
                padding: "3px 9px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                background: "#f8fafc",
                color: "#334155",
                fontWeight: 700,
                fontSize: "0.78rem",
                cursor: hasContent ? "pointer" : "not-allowed",
                opacity: hasContent ? 1 : 0.5,
              }}
            >
              ↩️ בטל
            </button>
            <button
              type="button"
              disabled={!hasContent}
              onClick={() => {
                setStrokesByKey((prev) => ({ ...prev, [questionKey]: [] }));
                setStampsByKey((prev) => ({ ...prev, [questionKey]: [] }));
              }}
              style={{
                padding: "3px 9px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                background: "#f8fafc",
                color: "#334155",
                fontWeight: 700,
                fontSize: "0.78rem",
                cursor: hasContent ? "pointer" : "not-allowed",
                opacity: hasContent ? 1 : 0.5,
              }}
            >
              🧹 נקה
            </button>
          </div>

          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            aria-label="דף טיוטה נשלף לשרטוט השאלה"
            style={{
              display: "block",
              width: "100%",
              maxWidth: PAD_W,
              height: "auto",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              cursor: activeStamp ? "copy" : "crosshair",
              touchAction: "none",
            }}
          />
        </div>
      )}
    </div>
  );
}
