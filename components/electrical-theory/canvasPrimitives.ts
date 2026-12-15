/* =========================================================================
   SHARED HTML5 CANVAS DRAWING PRIMITIVES
   Safe, high-contrast, dark-stage physics & circuit drawing helpers.
   ========================================================================= */

export function isCanvasVisible(canvas: HTMLCanvasElement): boolean {
  if (typeof document !== "undefined" && document.hidden) return false;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  if (typeof window !== "undefined") {
    const vh = window.innerHeight || 900;
    if (rect.bottom < -120 || rect.top > vh + 120) return false;
  }
  return true;
}

/**
 * Checks whether global motion is currently active (respects user sidebar toggle
 * and OS prefers-reduced-motion unless explicitly overridden).
 */
export function isGlobalMotionActive(): boolean {
  if (typeof document !== "undefined") {
    if (document.hidden) return false;
    const attr = document.documentElement.dataset.motion;
    if (attr === "paused") return false;
    if (attr === "on") return true;
  }
  if (typeof window !== "undefined") {
    try {
      const saved = window.localStorage.getItem("sparky-motion-enabled-v1");
      if (saved === "0") return false;
      if (saved === "1") return true;
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
    } catch {
      return true;
    }
  }
  return true;
}

/**
 * Scales a canvas backing store to devicePixelRatio (capped at 2x) while keeping
 * all drawing coordinates in logical CSS pixels (logicalW x logicalH).
 */
export function prepareHiDpiCanvas(
  canvas: HTMLCanvasElement,
  logicalW: number,
  logicalH: number,
): CanvasRenderingContext2D | null {
  const dpr = Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
  const targetW = Math.round(logicalW * dpr);
  const targetH = Math.round(logicalH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function drawGridBg(ctx: CanvasRenderingContext2D, W: number, H: number, step = 20) {
  ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
  ctx.lineWidth = 1;
  for (let gx = 0; gx < W; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 0; gy < H; gy += step) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }
}

export function drawArrow(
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

export function drawBadgeCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  label: string,
  fontSize = 11,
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

export function drawResistorBox(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  label: string,
  stroke = "#38bdf8",
  fill = "#1e293b",
) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = "800 11px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, cx, cy + 1);
  ctx.restore();
}

/** Draws animated charge dots moving along a polyline at given speed (px/sec). */
export function drawFlowDots(
  ctx: CanvasRenderingContext2D,
  points: Array<[number, number]>,
  t: number,
  speed: number,
  spacing: number,
  color: string,
  radius = 3.5,
) {
  if (points.length < 2 || speed <= 0) return;

  const segments: Array<{ x1: number; y1: number; x2: number; y2: number; len: number }> = [];
  let totalLen = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len > 0) {
      segments.push({ x1, y1, x2, y2, len });
      totalLen += len;
    }
  }
  if (totalLen <= 0) return;

  const offset = (t * speed) % spacing;
  ctx.save();
  ctx.fillStyle = color;
  for (let d = offset; d < totalLen; d += spacing) {
    let rem = d;
    for (const seg of segments) {
      if (rem <= seg.len) {
        const u = rem / seg.len;
        const px = seg.x1 + (seg.x2 - seg.x1) * u;
        const py = seg.y1 + (seg.y2 - seg.y1) * u;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      rem -= seg.len;
    }
  }
  ctx.restore();
}
