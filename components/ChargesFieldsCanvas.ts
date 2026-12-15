import type { FieldPointId } from "../lib/charges-fields";

export type ElectronParticle = {
  dir: "in" | "out";
  prog: number;
  angle: number;
};

export type FormulaAnimKey = "charge" | "coulomb" | "field-test" | "field-point";

export type ExerciseId =
  | "1-1"
  | "1-2"
  | "1-3"
  | "1-4"
  | "1-5"
  | "1-6"
  | "1-7"
  | "1-8"
  | "1-9"
  | "1-10";

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 3,
) {
  const headLen = 8.5;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawChargeCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  label: string,
  fontSize = 12,
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 ${fontSize}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x, y + 1);
  ctx.restore();
}

function drawGridBg(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
  ctx.lineWidth = 1;
  for (let gx = 0; gx < W; gx += 20) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 0; gy < H; gy += 20) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }
}

export function renderFormulaCanvas(
  key: FormulaAnimKey,
  canvas: HTMLCanvasElement,
  t: number,
) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  if (key === "charge") {
    const cx = 56;
    const cy = H / 2;
    drawChargeCircle(ctx, cx, cy, 13, "#e11d48", "+p", 11);
    for (let i = 0; i < 3; i++) {
      const a = t * 1.9 + (i / 3) * Math.PI * 2;
      drawChargeCircle(
        ctx,
        cx + 28 * Math.cos(a),
        cy + 28 * Math.sin(a),
        6,
        i === 2 ? "#f59e0b" : "#0284c7",
        "-",
        10,
      );
    }
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("עודף/חוסר אלקטרונים (ΔN)", W - 10, 32);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("קובע את המטען Q בקולון", W - 10, 54);
  } else if (key === "coulomb") {
    const d = Math.sin(t * 2.4) * 5;
    const x1 = 48 + d;
    const x2 = 152 - d;
    const cy = H / 2;
    drawChargeCircle(ctx, x1, cy, 13, "#e11d48", "q₁", 11);
    drawChargeCircle(ctx, x2, cy, 13, "#0284c7", "q₂", 11);
    drawArrow(ctx, x1 + 17, cy, x1 + 40, cy, "#2dd4bf", 2.5);
    drawArrow(ctx, x2 - 17, cy, x2 - 40, cy, "#2dd4bf", 2.5);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("כוח הדדי F בין 2 מטענים", W - 10, 32);
    ctx.fillStyle = "#5eead4";
    ctx.fillText("תלוי הפוך בריבוע המרחק r²", W - 10, 54);
  } else if (key === "field-test") {
    const shift = (t * 32) % 28;
    [22, 41, 60].forEach((ry) => {
      for (let px = 14 + shift; px < 165; px += 28) {
        drawArrow(ctx, px - 5, ry, px + 5, ry, "rgba(56,189,248,0.55)", 1.8);
      }
    });
    drawChargeCircle(ctx, 76, 41, 12, "#d97706", "+q", 10);
    drawArrow(ctx, 92, 41, 140, 41, "#fbbf24", 3);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("שדה E מפעיל כוח F", W - 10, 32);
    ctx.fillStyle = "#fef08a";
    ctx.fillText("על מטען בוחן q בנקודה", W - 10, 54);
  } else if (key === "field-point") {
    const cx = 68;
    const cy = H / 2;
    const prog = (t * 0.8) % 1;
    ctx.strokeStyle = `rgba(244,63,94,${((1 - prog) * 0.65).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 11 + prog * 30, 0, Math.PI * 2);
    ctx.stroke();
    drawChargeCircle(ctx, cx, cy, 12, "#e11d48", "+Q", 10);
    drawArrow(ctx, cx + 16, cy, cx + 40, cy, "#f43f5e", 2.5);
    drawArrow(ctx, cx - 16, cy, cx - 40, cy, "#f43f5e", 2.5);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("מטען מקור בודד Q", W - 10, 32);
    ctx.fillStyle = "#fda4af";
    ctx.fillText("יוצר שדה E במרחק r", W - 10, 54);
  }
}

export function renderNotebookCanvas(
  id: ExerciseId,
  canvas: HTMLCanvasElement,
  t: number,
  ex10PreviewSign: 1 | -1,
) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  drawGridBg(ctx, W, H);

  if (id === "1-1") {
    const cx = 112;
    const cy = H / 2;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, 40, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    drawChargeCircle(ctx, cx, cy, 17, "#e11d48", "8p⁺", 11);

    for (let i = 0; i < 2; i++) {
      const a = t * 1.8 + i * Math.PI;
      drawChargeCircle(ctx, cx + 40 * Math.cos(a), cy + 40 * Math.sin(a), 7, "#0284c7", "-", 11);
    }
    for (let i = 0; i < 8; i++) {
      const a = -t * 1.1 + (i / 8) * Math.PI * 2;
      const isExcess = i >= 6;
      drawChargeCircle(
        ctx,
        cx + 72 * Math.cos(a),
        cy + 72 * Math.sin(a),
        isExcess ? 8.5 : 7,
        isExcess ? "#f59e0b" : "#0284c7",
        "-",
        11,
      );
    }

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("8 פרוטונים (+) בגרעין", W - 16, 46);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("8 אלקטרונים מאוזנים (-)", W - 16, 76);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("2 אלקטרונים עודפים (-)", W - 16, 106);
    ctx.fillStyle = "#5eead4";
    ctx.fillText("סה״כ: אניון (Q < 0)", W - 16, 136);
  } else if (id === "1-2") {
    const lx = 98;
    const rx = 275;
    const by = 126;

    ctx.save();
    ctx.translate(lx, by - 34);
    ctx.rotate(Math.sin(t * 2.4) * 0.03);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-54, 0);
    ctx.lineTo(54, 0);
    ctx.stroke();
    drawChargeCircle(ctx, -38, -14, 11, "#e11d48", "+", 12);
    drawChargeCircle(ctx, 38, -14, 11, "#0284c7", "-", 12);
    ctx.restore();

    ctx.fillStyle = "#10b981";
    ctx.beginPath();
    ctx.moveTo(lx, by - 31);
    ctx.lineTo(lx - 11, by - 13);
    ctx.lineTo(lx + 11, by - 13);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("מאוזן: אטום / נייטרון", lx, by + 12);
    ctx.fillText("(נייטרלי Q = 0)", lx, by + 29);

    ctx.save();
    ctx.translate(rx, by - 34);
    ctx.rotate(0.24 + Math.sin(t * 2) * 0.03);
    ctx.strokeStyle = "#f43f5e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-54, 0);
    ctx.lineTo(54, 0);
    ctx.stroke();
    drawChargeCircle(ctx, -40, -14, 11, "#e11d48", "+", 12);
    drawChargeCircle(ctx, 30, -14, 11, "#0284c7", "-", 12);
    drawChargeCircle(ctx, 48, -14, 11, "#0284c7", "-", 12);
    ctx.restore();

    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.moveTo(rx, by - 31);
    ctx.lineTo(rx - 11, by - 13);
    ctx.lineTo(rx + 11, by - 13);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fda4af";
    ctx.fillText("לא מאוזן: יון / חלקיק", rx, by + 12);
    ctx.fillText("(טעון Q ≠ 0)", rx, by + 29);
  } else if (id === "1-3") {
    const pull = Math.sin(t * 2.4) * 14;
    const x1 = 98 + pull;
    const x2 = W - 98 - pull;
    const cy = H / 2;

    ctx.strokeStyle = "rgba(45, 212, 191, 0.35)";
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(x1, cy);
    ctx.lineTo(x2, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    drawChargeCircle(ctx, x1, cy, 21, "#e11d48", "+q₁", 12);
    drawChargeCircle(ctx, x2, cy, 21, "#0284c7", "-q₂", 12);

    drawArrow(ctx, x1 + 26, cy, x1 + 64, cy, "#2dd4bf", 3.5);
    drawArrow(ctx, x2 - 26, cy, x2 - 64, cy, "#2dd4bf", 3.5);

    ctx.fillStyle = "#5eead4";
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("מטענים מנוגדים (+ ו- -) מושכים זה את זה", W / 2, 26);
  } else if (id === "1-4") {
    const ax = 86;
    const bx = W - 86;
    const cy = H / 2 + 12;
    const cycle = (t * 0.65) % 1;

    ctx.strokeStyle = "rgba(248, 250, 252, 0.25)";
    ctx.beginPath();
    ctx.arc(ax, cy, 40, 0, Math.PI * 2);
    ctx.stroke();
    drawChargeCircle(ctx, ax, cy, 19, cycle > 0.5 ? "#e11d48" : "#64748b", cycle > 0.5 ? "א׳ (+)" : "א׳ (0)", 11);

    ctx.beginPath();
    ctx.arc(bx, cy, 40, 0, Math.PI * 2);
    ctx.stroke();
    drawChargeCircle(ctx, bx, cy, 19, cycle > 0.75 ? "#0284c7" : "#64748b", cycle > 0.75 ? "ב׳ (-)" : "ב׳ (0)", 11);

    const u = Math.min(1, cycle * 1.25);
    const ex = (1 - u) * (1 - u) * ax + 2 * (1 - u) * u * (W / 2) + u * u * bx;
    const ey = (1 - u) * (1 - u) * (cy - 40) + 2 * (1 - u) * u * 16 + u * u * (cy - 40);
    drawChargeCircle(ctx, ex, ey, 9, "#38bdf8", "e⁻", 10);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("א׳ מוסר אלקטרון ← קטיון (+) | ב׳ מקבל ← אניון (-)", W / 2, H - 12);
  } else if (id === "1-5") {
    const cx = 118;
    const cy = H / 2;
    const rad = 56;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    drawChargeCircle(ctx, cx, cy, 17, "#e11d48", "p⁺", 12);

    const a = t * 1.7;
    const ex = cx + rad * Math.cos(a);
    const ey = cy + rad * Math.sin(a);
    drawChargeCircle(ctx, ex, ey, 10, "#0284c7", "e⁻", 10);
    drawArrow(
      ctx,
      ex - 10 * Math.cos(a),
      ey - 10 * Math.sin(a),
      ex - 34 * Math.cos(a),
      ey - 34 * Math.sin(a),
      "#fbbf24",
      3,
    );

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("r = 5.3 × 10⁻¹¹ m", W - 14, 54);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("כוח משיכה חשמלי:", W - 14, 84);
    ctx.fillText("F ≈ 8.2 × 10⁻⁸ N", W - 14, 106);
  } else if (id === "1-6") {
    const push = Math.sin(t * 2.5) * 8;
    const x1 = 96 - push;
    const x2 = W - 96 + push;
    const cy = H / 2;

    ctx.strokeStyle = "#94a3b8";
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(x1, cy);
    ctx.lineTo(x2, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    drawChargeCircle(ctx, x1, cy, 21, "#e11d48", "1 C", 12);
    drawChargeCircle(ctx, x2, cy, 21, "#e11d48", "1 C", 12);

    drawArrow(ctx, x1 - 24, cy, x1 - 60, cy, "#f97316", 3.5);
    drawArrow(ctx, x2 + 24, cy, x2 + 60, cy, "#f97316", 3.5);

    ctx.fillStyle = "#fdba74";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("F = 1 N (דחייה)", W / 2, cy - 22);
    ctx.fillStyle = "#f8fafc";
    ctx.fillText("r ≈ 94,868.3 m", W / 2, cy + 28);
  } else if (id === "1-7") {
    const pulse = Math.sin(t * 3) * 6;
    const x1 = 78;
    const x2 = W - 96 + pulse;
    const cy = H / 2;

    ctx.strokeStyle = "#94a3b8";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x1, cy);
    ctx.lineTo(x2, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    drawChargeCircle(ctx, x1, cy, 21, "#e11d48", "+Q", 12);
    drawChargeCircle(ctx, x2, cy, 17, "#e11d48", "+q", 11);
    drawArrow(ctx, x2 + 20, cy, x2 + 62, cy, "#f97316", 3.5);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("r = 5 cm = 0.05 m", (x1 + x2) / 2, cy - 16);
    ctx.fillStyle = "#fdba74";
    ctx.fillText("נדחה: F = 7.2 N ⟹ Q > 0", W / 2, H - 15);
  } else if (id === "1-8") {
    const pullTop = Math.sin(t * 2.5) * 6;
    const pullBot = Math.sin(t * 2.5) * 2;
    const yTop = 48;
    const yBot = 124;

    drawChargeCircle(ctx, 90 + pullTop, yTop, 15, "#0284c7", "-1C", 10);
    drawChargeCircle(ctx, 210 - pullTop, yTop, 15, "#e11d48", "+0.5", 10);
    drawArrow(ctx, 108 + pullTop, yTop, 140 + pullTop, yTop, "#2dd4bf", 3);
    drawArrow(ctx, 192 - pullTop, yTop, 160 - pullTop, yTop, "#2dd4bf", 3);
    ctx.fillStyle = "#5eead4";
    ctx.font = "800 11px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("r = 3 m: F₁", W - 12, yTop + 4);

    ctx.strokeStyle = "rgba(148,163,184,0.22)";
    ctx.beginPath();
    ctx.moveTo(12, 86);
    ctx.lineTo(W - 12, 86);
    ctx.stroke();

    drawChargeCircle(ctx, 46 + pullBot, yBot, 15, "#0284c7", "-1C", 10);
    drawChargeCircle(ctx, 254 - pullBot, yBot, 15, "#e11d48", "+0.5", 10);
    drawArrow(ctx, 64 + pullBot, yBot, 84 + pullBot, yBot, "#fbbf24", 2.5);
    drawArrow(ctx, 236 - pullBot, yBot, 216 - pullBot, yBot, "#fbbf24", 2.5);
    ctx.fillStyle = "#fcd34d";
    ctx.fillText("r = 6 m: F₁/4", W - 12, yBot + 4);
  } else if (id === "1-9") {
    const shift = (t * 45) % 40;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
    ctx.lineWidth = 2;
    [34, 88, 142].forEach((ry) => {
      ctx.beginPath();
      ctx.moveTo(16, ry);
      ctx.lineTo(W - 16, ry);
      ctx.stroke();
      for (let px = 20 + shift; px < W - 20; px += 40) {
        drawArrow(ctx, px - 8, ry, px + 8, ry, "rgba(56, 189, 248, 0.6)", 2);
      }
    });

    const wobble = Math.sin(t * 3) * 5;
    drawChargeCircle(ctx, 120 + wobble, 88, 17, "#d97706", "+q", 12);
    drawArrow(ctx, 140 + wobble, 88, 224 + wobble, 88, "#fbbf24", 3.5);

    ctx.fillStyle = "#fef08a";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("F = 5 N  ⟹  E = F / q = 2.5 × 10⁴ N/C", W / 2, 20);
  } else if (id === "1-10") {
    const cx = 135;
    const cy = H / 2;
    const sgn = ex10PreviewSign;
    const col = sgn > 0 ? "#f43f5e" : "#38bdf8";

    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(18, cy);
    ctx.lineTo(W - 18, cy);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, 12);
    ctx.lineTo(cx, H - 12);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let k = 0; k < 3; k++) {
      const prog = (t * 0.7 + k / 3) % 1;
      const rad = sgn > 0 ? 18 + prog * 155 : 173 - prog * 155;
      ctx.strokeStyle =
        sgn > 0
          ? `rgba(244, 63, 94, ${((1 - prog) * 0.45).toFixed(2)})`
          : `rgba(56, 189, 248, ${(prog * 0.45).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawChargeCircle(ctx, cx, cy, 15, col, sgn > 0 ? "+X" : "-X", 11);

    const pts = [
      { name: "A", x: 38, y: cy, dx: -1, dy: 0 },
      { name: "B", x: cx, y: 24, dx: 0, dy: -1 },
      { name: "G", x: 235, y: cy, dx: 1, dy: 0 },
      { name: "D", x: 310, y: cy, dx: 1, dy: 0 },
      { name: "H", x: cx, y: H - 24, dx: 0, dy: 1 },
    ];

    pts.forEach((p) => {
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "800 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.name, p.x + (p.dx === 0 ? -12 : 0), p.y + (p.dy === 0 ? -12 : 4));

      drawArrow(
        ctx,
        p.x + p.dx * sgn * 5,
        p.y + p.dy * sgn * 5,
        p.x + p.dx * sgn * 24,
        p.y + p.dy * sgn * 24,
        col,
        2.5,
      );
    });
  }
}

export function renderAtomLabCanvas(
  canvas: HTMLCanvasElement,
  t: number,
  protons: number,
  electrons: number,
  particles: ElectronParticle[],
) {
  if (canvas.getBoundingClientRect().width === 0) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  const cx = W / 2;
  const cy = H / 2;
  ctx.clearRect(0, 0, W, H);
  drawGridBg(ctx, W, H);

  ctx.strokeStyle = "rgba(148, 163, 184, 0.32)";
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.arc(cx, cy, 55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 102, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < protons; i++) {
    const ang = (i / protons) * Math.PI * 2 + 0.3;
    const rad = i === 0 ? 0 : 14;
    drawChargeCircle(ctx, cx + rad * Math.cos(ang), cy + rad * Math.sin(ang), 8, "#e11d48", "+", 11);
  }

  const innerCount = Math.min(2, electrons);
  const outerCount = Math.max(0, electrons - 2);

  for (let i = 0; i < innerCount; i++) {
    const a = t * 1.9 + (i / innerCount) * Math.PI * 2;
    drawChargeCircle(ctx, cx + 55 * Math.cos(a), cy + 55 * Math.sin(a), 9, "#0284c7", "-", 12);
  }
  for (let i = 0; i < outerCount; i++) {
    const a = -t * 1.15 + (i / outerCount) * Math.PI * 2;
    const isExcess = i + 2 >= protons;
    drawChargeCircle(
      ctx,
      cx + 102 * Math.cos(a),
      cy + 102 * Math.sin(a),
      isExcess ? 10.5 : 9,
      isExcess ? "#f59e0b" : "#0284c7",
      "-",
      12,
    );
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.prog += 0.035;
    if (pt.prog >= 1) {
      particles.splice(i, 1);
      continue;
    }
    const u = pt.dir === "in" ? 1 - pt.prog : pt.prog;
    const rDist = 102 + u * 110;
    const px = cx + rDist * Math.cos(pt.angle);
    const py = cy + rDist * Math.sin(pt.angle);
    drawChargeCircle(ctx, px, py, 10, "#38bdf8", "e⁻", 11);
  }
}

export function renderCoulombLabCanvas(
  canvas: HTMLCanvasElement,
  t: number,
  q1: number,
  q2: number,
  r: number,
) {
  if (canvas.getBoundingClientRect().width === 0) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  const cy = H / 2 - 8;
  ctx.clearRect(0, 0, W, H);
  drawGridBg(ctx, W, H);

  const halfGap = 36 + r * 22;
  const isAttract = q1 * q2 < 0;
  const hasForce = q1 !== 0 && q2 !== 0;
  const mag = hasForce ? Math.min(68, 16 + (Math.abs(q1 * q2) / (r * r)) * 4.5) : 0;
  const jitter = hasForce ? Math.sin(t * 4) * (isAttract ? 4 : -4) : 0;

  const x1 = W / 2 - halfGap + jitter;
  const x2 = W / 2 + halfGap - jitter;

  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(x1, cy);
  ctx.lineTo(x2, cy);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "800 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`r = ${r} m`, W / 2, cy - 16);

  const c1Col = q1 > 0 ? "#e11d48" : q1 < 0 ? "#0284c7" : "#64748b";
  const c2Col = q2 > 0 ? "#e11d48" : q2 < 0 ? "#0284c7" : "#64748b";
  drawChargeCircle(ctx, x1, cy, 24, c1Col, `${q1}μC`, 12);
  drawChargeCircle(ctx, x2, cy, 24, c2Col, `${q2}μC`, 12);

  if (hasForce) {
    const fCol = isAttract ? "#2dd4bf" : "#f97316";
    if (isAttract) {
      drawArrow(ctx, x1 + 28, cy + 44, x1 + 28 + mag, cy + 44, fCol, 3.5);
      drawArrow(ctx, x2 - 28, cy + 44, x2 - 28 - mag, cy + 44, fCol, 3.5);
    } else {
      drawArrow(ctx, x1 - 28, cy + 44, x1 - 28 - mag, cy + 44, fCol, 3.5);
      drawArrow(ctx, x2 + 28, cy + 44, x2 + 28 + mag, cy + 44, fCol, 3.5);
    }
    ctx.fillStyle = fCol;
    ctx.fillText(isAttract ? "כוח משיכה הדדי (F₁₂ = F₂₁)" : "כוח דחייה הדדי (F₁₂ = F₂₁)", W / 2, cy + 72);
  }
}

export function renderFieldLabCanvas(
  canvas: HTMLCanvasElement,
  t: number,
  sign: 1 | -1,
  selectedPoint: FieldPointId,
) {
  if (canvas.getBoundingClientRect().width === 0) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  const cx = 165;
  const cy = H / 2;
  const col = sign > 0 ? "#f43f5e" : "#38bdf8";
  ctx.clearRect(0, 0, W, H);
  drawGridBg(ctx, W, H);

  ctx.strokeStyle = "rgba(148, 163, 184, 0.3)";
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(16, cy);
  ctx.lineTo(W - 16, cy);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, 14);
  ctx.lineTo(cx, H - 14);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let k = 0; k < 4; k++) {
    const prog = (t * 0.65 + k / 4) % 1;
    const rad = sign > 0 ? 22 + prog * 210 : 232 - prog * 210;
    ctx.strokeStyle =
      sign > 0
        ? `rgba(244, 63, 94, ${((1 - prog) * 0.4).toFixed(2)})`
        : `rgba(56, 189, 248, ${(prog * 0.4).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawChargeCircle(ctx, cx, cy, 19, col, sign > 0 ? "+Q" : "-Q", 13);

  const points: Array<{ id: FieldPointId; x: number; y: number; dx: number; dy: number; len: number }> = [
    { id: "A", x: 45, y: cy, dx: -1, dy: 0, len: 26 },
    { id: "B", x: cx, y: 34, dx: 0, dy: -1, len: 38 },
    { id: "G", x: 285, y: cy, dx: 1, dy: 0, len: 26 },
    { id: "D", x: 375, y: cy, dx: 1, dy: 0, len: 18 },
    { id: "H", x: cx, y: H - 34, dx: 0, dy: 1, len: 38 },
  ];

  points.forEach((p) => {
    const isSel = selectedPoint === p.id;
    if (isSel) {
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = isSel ? "#fbbf24" : "#f8fafc";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "800 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(p.id, p.x + (p.dx === 0 ? -16 : 0), p.y + (p.dy === 0 ? -15 : 4));

    drawArrow(
      ctx,
      p.x + p.dx * sign * 6,
      p.y + p.dy * sign * 6,
      p.x + p.dx * sign * (6 + p.len),
      p.y + p.dy * sign * (6 + p.len),
      isSel ? "#fbbf24" : col,
      isSel ? 4 : 3,
    );
  });
}
