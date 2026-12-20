"use client";

import { useEffect, useRef, useState } from "react";
import {
  drawArrow,
  drawGridBg,
  isCanvasVisible,
  isGlobalMotionActive,
  prepareHiDpiCanvas,
} from "../electrical-theory/canvasPrimitives";
import styles from "./ExamPrepHub.module.css";
import { ZoomableCanvasBox } from "./ZoomableCanvasBox";

/* =========================================================================
   1. WET ROOM ZONES (0, 1, 2, 3) INTERACTIVE CANVAS
   ========================================================================= */

type WetZoneId = "0" | "1" | "2" | "3";

const WET_ZONE_DETAILS: Record<
  WetZoneId,
  {
    name: string;
    bounds: string;
    ip: string;
    voltage: string;
    allowed: string;
    forbidden: string;
    accent: string;
  }
> = {
  "0": {
    name: "אזור 0 — פנים האמבטיה / אגן המקלחת",
    bounds: "חלל הפנימי שבו מצטברים מים בפועל",
    ip: "IPX7 (טבילה במים)",
    voltage: "מתח נמוך מאוד בטיחותי SELV עד 12V AC (ספק מחוץ לאזורים 0–2)",
    allowed: "רק ציוד ייעודי לטבילה באמבט (כגון תאורת ג׳קוזי 12V IPX7)",
    forbidden: "אסורים שקעים, מפסקים, קופסאות חיבורים, דודים או 230V",
    accent: "#f43f5e",
  },
  "1": {
    name: "אזור 1 — מעל האמבטיה / תא המקלחת",
    bounds: "מהאגן ועד גובה 2.25 מ׳ מהרצפה (או ראש המקלחת הגבוה יותר)",
    ip: "IPX4 (או IPX5 בסילוני מים)",
    voltage: "SELV 12V, או מחמם מים / אוורור ייעודי בהזנה קבועה + פחת 30mA",
    allowed: "מחמם מים קבוע מאושר לאזור 1, ונטה/תאורה ייעודית מוגנת מים",
    forbidden: "אסורים בתי תקע (שקעים) 230V ומפסקים רגילים",
    accent: "#f59e0b",
  },
  "2": {
    name: "אזור 2 — רצועת הביטחון (60 ס״מ סביב אזור 1)",
    bounds: "מרחק אופקי 0.60 מ׳ מגבול אזור 1 ועד גובה 2.25 מ׳",
    ip: "IPX4 מינימום",
    voltage: "230V מוגן פחת 30mA לציוד מאושר, או שנאי מבדל למכונת גילוח",
    allowed: "גופי תאורה IPX4, שקע מכונת גילוח עם שנאי מבדל תקני, מחמם קבוע",
    forbidden: "אסור שקע כוח רגיל (למכונת כביסה/מייבש) או לוח חשמל",
    accent: "#38bdf8",
  },
  "3": {
    name: "אזור 3 — מעבר ל-60 ס״מ מאזור 2",
    bounds: "מעבר ל-0.60 מ׳ מגבול אזור 2 (או מחוץ לחדר הרטוב)",
    ip: "IPX1 ומעלה (מומלץ מוגן מים בקרבת לחות)",
    voltage: "230V עם הגנת מפסק מגן 30mA חובה לכל המעגלים בחדר",
    allowed: "שקעים (למכונת כביסה/מייבש), מפסקים, קופסאות חיבורים",
    forbidden: "לוח חשמל ראשי/משני (אסור בתוך חדר אמבטיה)",
    accent: "#10b981",
  },
};

export function WetRoomZonesCanvas() {
  const [zone, setZone] = useState<WetZoneId>("1");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const zoneRef = useRef<WetZoneId>(zone);
  useEffect(() => {
    zoneRef.current = zone;
  }, [zone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    let t = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (isCanvasVisible(canvas)) {
        if (isGlobalMotionActive()) t += dt;
        const W = 540;
        const H = 290;
        const ctx = prepareHiDpiCanvas(canvas, W, H);
        if (ctx) {
          const active = zoneRef.current;
          ctx.fillStyle = "#0b1222";
          ctx.fillRect(0, 0, W, H);
          drawGridBg(ctx, W, H, 24);

          const floorY = 248;
          const ceilingY = 36;
          const h225Y = 74;
          const tubX1 = 36;
          const tubX2 = 216;
          const tubTopY = 196;
          const z2X2 = 342;
          const z3X2 = 508;

          // Floor & Left Wall
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(24, floorY, 492, 16);
          ctx.fillRect(24, ceilingY, 12, floorY - ceilingY);

          const drawZoneRect = (
            id: WetZoneId,
            x: number,
            y: number,
            w: number,
            h: number,
            color: string,
            label: string,
            sub: string,
          ) => {
            const isSel = active === id;
            const pulse = isSel ? 0.24 + 0.08 * Math.sin(t * 4) : 0.09;
            ctx.save();
            ctx.fillStyle = color;
            ctx.globalAlpha = pulse;
            ctx.fillRect(x, y, w, h);
            ctx.globalAlpha = isSel ? 1 : 0.45;
            ctx.strokeStyle = color;
            ctx.lineWidth = isSel ? 2.6 : 1.2;
            ctx.setLineDash(isSel ? [] : [5, 4]);
            ctx.strokeRect(x, y, w, h);
            ctx.setLineDash([]);
            ctx.fillStyle = isSel ? "#ffffff" : "#cbd5e1";
            ctx.font = isSel ? "900 13px system-ui, sans-serif" : "700 12px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(label, x + w / 2, y + 22);
            ctx.font = "700 10.5px ui-monospace, monospace";
            ctx.fillStyle = color;
            ctx.fillText(sub, x + w / 2, y + 38);
            ctx.restore();
          };

          // Zone 3 (right of 0.60m + above 2.25m)
          drawZoneRect("3", z2X2, ceilingY, z3X2 - z2X2, floorY - ceilingY, "#10b981", "אזור 3", "IPX1+ / RCD 30mA");
          // Zone 2 (0.60m strip)
          drawZoneRect("2", tubX2, h225Y, z2X2 - tubX2, floorY - h225Y, "#38bdf8", "אזור 2", "0.60m · IPX4");
          // Zone 1 (above tub up to 2.25m)
          drawZoneRect("1", tubX1, h225Y, tubX2 - tubX1, tubTopY - h225Y, "#f59e0b", "אזור 1", "IPX4 / SELV");
          // Zone 0 (inside tub)
          drawZoneRect("0", tubX1 + 6, tubTopY + 6, tubX2 - tubX1 - 12, floorY - tubTopY - 12, "#f43f5e", "אזור 0", "IPX7 · 12V SELV");

          // Bathtub outline
          ctx.strokeStyle = "#e2e8f0";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(tubX1, tubTopY);
          ctx.lineTo(tubX1 + 6, floorY);
          ctx.lineTo(tubX2 - 6, floorY);
          ctx.lineTo(tubX2, tubTopY);
          ctx.closePath();
          ctx.stroke();

          // Shower head & animated water droplets
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(36, 98);
          ctx.lineTo(74, 98);
          ctx.lineTo(84, 108);
          ctx.stroke();

          ctx.fillStyle = "#38bdf8";
          for (let i = 0; i < 12; i++) {
            const p = ((t * 1.15 + i * 0.19) % 1);
            const dx = 76 + (i % 4) * 9 + p * 22;
            const dy = 112 + p * (tubTopY - 102);
            ctx.globalAlpha = 1 - p * 0.55;
            ctx.beginPath();
            ctx.ellipse(dx, dy, 1.8, 4.2, 0.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;

          // Dimension guides: 2.25m & 0.60m
          ctx.strokeStyle = "#e2e8f0";
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(36, h225Y);
          ctx.lineTo(z2X2 + 12, h225Y);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = "#f8fafc";
          ctx.font = "800 11px ui-monospace, monospace";
          ctx.textAlign = "left";
          ctx.fillText("H = 2.25 m", 42, h225Y - 6);

          drawArrow(ctx, tubX2 + 4, floorY - 16, z2X2 - 4, floorY - 16, "#7dd3fc", 1.8);
          drawArrow(ctx, z2X2 - 4, floorY - 16, tubX2 + 4, floorY - 16, "#7dd3fc", 1.8);
          ctx.fillStyle = "#bae6fd";
          ctx.textAlign = "center";
          ctx.fillText("0.60 m", (tubX2 + z2X2) / 2, floorY - 22);

          // Socket icon in Zone 3
          const sockX = 432;
          const sockY = 158;
          ctx.fillStyle = "#0f172a";
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(sockX - 18, sockY - 18, 36, 36, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#10b981";
          ctx.beginPath();
          ctx.arc(sockX - 6, sockY - 3, 2.5, 0, Math.PI * 2);
          ctx.arc(sockX + 6, sockY - 3, 2.5, 0, Math.PI * 2);
          ctx.arc(sockX, sockY + 7, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#a7f3d0";
          ctx.font = "700 10px system-ui, sans-serif";
          ctx.fillText("שקע מוגן 30mA", sockX, sockY + 32);

          // Shaver socket / IPX4 lamp in Zone 2
          const lampX = 280;
          const lampY = 122;
          ctx.fillStyle = "rgba(250, 204, 21, 0.25)";
          ctx.beginPath();
          ctx.arc(lampX, lampY, 16 + 2 * Math.sin(t * 3), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#facc15";
          ctx.beginPath();
          ctx.arc(lampX, lampY, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fef08a";
          ctx.font = "700 10px system-ui, sans-serif";
          ctx.fillText("תאורה IPX4", lampX, lampY + 26);

          // Top status ribbon
          ctx.fillStyle = "rgba(15,23,42,0.85)";
          ctx.fillRect(0, 0, W, 28);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "800 11.5px system-ui, sans-serif";
          ctx.textAlign = "right";
          ctx.fillText("חתך חדר אמבטיה לפי תקנות החשמל — לחץ על אזור 0 / 1 / 2 / 3", W - 12, 18);
        }
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const info = WET_ZONE_DETAILS[zone];

  return (
    <div className={styles.refLabCard}>
      <div className={styles.refLabHead}>
        <div>
          <h3>🛁 סימולטור אזורים בחדר רטוב (אזורים 0–3)</h3>
          <p>בחר אזור כדי לראות את גבולותיו, דרגת ה-IP הנדרשת והציוד המותר/האסור לפי תקנות החשמל.</p>
        </div>
        <div className={styles.chipRow}>
          {(["0", "1", "2", "3"] as const).map((z) => (
            <button
              key={z}
              type="button"
              className={`${styles.chipBtn} ${zone === z ? styles.chipBtnActive : ""}`}
              onClick={() => setZone(z)}
            >
              אזור {z}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.refLabGrid}>
        <ZoomableCanvasBox label="חדר רטוב — אזורים 0–3">
          <canvas
            ref={canvasRef}
            className={styles.stageCanvas}
            aria-label="חתך מונפש של אזורים 0 עד 3 בחדר אמבטיה"
          />
        </ZoomableCanvasBox>

        <div className={styles.infoStack} style={{ borderRightColor: info.accent }}>
          <h4>{info.name}</h4>
          <p><strong>גבולות:</strong> {info.bounds}</p>
          <p><strong>דרגת הגנה נדרשת:</strong> <span dir="ltr" className={styles.ltrBadge}>{info.ip}</span></p>
          <p><strong>מתח והגנות:</strong> {info.voltage}</p>
          <p className={styles.allowText}><strong>✅ מותר:</strong> {info.allowed}</p>
          <p className={styles.forbidText}><strong>⛔ אסור:</strong> {info.forbidden}</p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   2. IP & IK PROTECTION RATING INTERACTIVE SIMULATOR
   ========================================================================= */

const IP_SOLID_LABELS: Record<number, string> = {
  0: "0 — ללא הגנה מחדירת מוצקים",
  1: "1 — מוגן מגופים מעל 50 מ״מ (גב יד)",
  2: "2 — מוגן מאצבעות (מעל 12.5 מ״מ)",
  3: "3 — מוגן מכלי עבודה (מעל 2.5 מ״מ)",
  4: "4 — מוגן מתיילים וברגים (מעל 1 מ״מ)",
  5: "5 — מוגן אבק (חדירה מוגבלת ללא נזק)",
  6: "6 — אטום לחלוטין לאבק (Dust-Tight)",
};

const IP_WATER_LABELS: Record<number, string> = {
  0: "0 — ללא הגנה ממים",
  1: "1 — טפטוף אנכי",
  2: "2 — טפטוף בזווית 15°",
  3: "3 — רסס מים עד 60°",
  4: "4 — התזת מים מכל כיוון (חדר רטוב)",
  5: "5 — סילוני מים בלחץ נמוך (חוץ / שטיפה)",
  6: "6 — סילוני מים חזקים (סערה / תעשייה)",
  7: "7 — טבילה זמנית במים עד 1 מ׳ (אזור 0)",
  8: "8 — טבילה ממושכת בעומק",
};

const IK_DATA: readonly { code: string; joules: string; useCase: string }[] = [
  { code: "IK00", joules: "0 J", useCase: "ללא הגנה מכנית" },
  { code: "IK05", joules: "0.7 J", useCase: "ציוד פנים עדין במשרד" },
  { code: "IK07", joules: "2 J", useCase: "לוחות ואביזרים במגורים" },
  { code: "IK08", joules: "5 J", useCase: "עמדות טעינה EV / מסדרונות ציבוריים" },
  { code: "IK09", joules: "10 J", useCase: "חניונים ותעשייה כבדה" },
  { code: "IK10", joules: "20 J", useCase: "עמידות ונדליזם מרבית (חניון/חוץ)" },
];

export function IpIkGuideCanvas() {
  const [solid, setSolid] = useState(5);
  const [water, setWater] = useState(5);
  const [ikIndex, setIkIndex] = useState(3); // IK08
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cfgRef = useRef({ solid, water, ikIndex });
  useEffect(() => {
    cfgRef.current = { solid, water, ikIndex };
  }, [solid, water, ikIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    let t = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (isCanvasVisible(canvas)) {
        if (isGlobalMotionActive()) t += dt;
        const W = 540;
        const H = 260;
        const ctx = prepareHiDpiCanvas(canvas, W, H);
        if (ctx) {
          const { solid: s, water: w, ikIndex: ik } = cfgRef.current;
          ctx.fillStyle = "#0b1222";
          ctx.fillRect(0, 0, W, H);
          drawGridBg(ctx, W, H, 22);

          // Enclosure box in center
          const bx = 205;
          const by = 68;
          const bw = 132;
          const bh = 148;
          const sealWidth = 2 + Math.floor((s + w) / 4);

          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = s >= 5 && w >= 4 ? "#10b981" : w >= 2 ? "#38bdf8" : "#f59e0b";
          ctx.lineWidth = sealWidth;
          ctx.beginPath();
          ctx.roundRect(bx, by, bw, bh, 12);
          ctx.fill();
          ctx.stroke();

          // Internal PCB / live components
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(bx + 18, by + 26, bw - 36, bh - 52);
          ctx.strokeStyle = "#334155";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx + 18, by + 26, bw - 36, bh - 52);

          // Rating label inside enclosure
          ctx.fillStyle = "#f8fafc";
          ctx.font = "900 22px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.fillText(`IP${s}${w}`, bx + bw / 2, by + 84);
          ctx.fillStyle = "#38bdf8";
          ctx.font = "800 14px ui-monospace, monospace";
          ctx.fillText(IK_DATA[ik].code, bx + bw / 2, by + 110);

          // Left side: Dust / Solid particles flying toward enclosure
          const dustBlocked = s >= 5;
          ctx.fillStyle = "#fbbf24";
          for (let i = 0; i < 14; i++) {
            const p = (t * 0.7 + i * 0.17) % 1;
            const maxX = dustBlocked ? bx - 6 : bx + 42;
            const px = 26 + p * (maxX - 26);
            const py = by + 18 + ((i * 23) % (bh - 36)) + Math.sin(t * 5 + i) * 3;
            ctx.globalAlpha = dustBlocked && p > 0.82 ? 0.35 : 0.9;
            ctx.beginPath();
            ctx.arc(px, py, s <= 2 ? 4 : 2.3, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#fde68a";
          ctx.font = "800 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(dustBlocked ? "אבק נעצר באטם ✓" : "חלקיקים / מגע", 104, 46);

          // Right side: Water jets / immersion
          const waterBlocked = w >= 4;
          if (w >= 7) {
            // Immersion water level
            ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
            const waveY = by - 8 + Math.sin(t * 3) * 3;
            ctx.fillRect(175, waveY, 192, H - waveY - 12);
          }
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = w >= 5 ? 2.5 : 1.5;
          for (let i = 0; i < 7; i++) {
            const p = (t * 1.1 + i * 0.21) % 1;
            const startX = 508;
            const endX = waterBlocked ? bx + bw + 6 : bx + bw - 34;
            const x = startX - p * (startX - endX);
            const y = by + 22 + i * 17;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 14, y - 3);
            ctx.stroke();
          }
          ctx.fillStyle = "#7dd3fc";
          ctx.font = "800 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(
            w >= 7 ? "טבילה במים (IPX7/8) ✓" : waterBlocked ? "התזות / סילונים נהדפים ✓" : "חדירת מים אפשרית",
            434,
            46,
          );

          // Top: Mechanical IK pendulum hammer
          const swing = Math.sin(t * 2.8);
          const pivotX = bx + bw / 2;
          const pivotY = 14;
          const armLen = 46;
          const angle = Math.PI / 2 + swing * 0.55;
          const hx = pivotX + Math.cos(angle) * armLen;
          const hy = pivotY + Math.sin(angle) * armLen;
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(pivotX, pivotY);
          ctx.lineTo(hx, hy);
          ctx.stroke();
          ctx.fillStyle = ik >= 3 ? "#10b981" : "#f43f5e";
          ctx.beginPath();
          ctx.arc(hx, hy, 6 + ik * 0.6, 0, Math.PI * 2);
          ctx.fill();

          // Bottom recommendation strip
          const rec =
            s >= 6 && w >= 5
              ? "מתאים לתעשייה, התקנת חוץ, שטיפה ומתקני PV / EV"
              : s >= 4 && w >= 4
                ? "מתאים לחדרים רטובים (אזורים 1–2) ולחות גבוהה"
                : "מתאים להתקנת פנים יבשה בלבד (מגורים / משרדים)";
          ctx.fillStyle = "rgba(15,23,42,0.88)";
          ctx.fillRect(0, H - 30, W, 30);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "700 11.5px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`${rec} · עמידות הלם: ${IK_DATA[ik].code} (${IK_DATA[ik].joules})`, W / 2, H - 11);
        }
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const ikInfo = IK_DATA[ikIndex];

  return (
    <div className={styles.refLabCard}>
      <div className={styles.refLabHead}>
        <div>
          <h3>🛡️ מדריך אינטראקטיבי לדרגות הגנה IP ו-IK</h3>
          <p>כוון את ספרת המוצקים, ספרת המים ועמידות המכות המכניות (IK) וצפה בהגנת המעטפת בזמן אמת.</p>
        </div>
        <div className={styles.chipRow}>
          <button type="button" className={styles.chipBtn} onClick={() => { setSolid(2); setWater(0); setIkIndex(2); }}>
            לוח פנים (IP20)
          </button>
          <button type="button" className={styles.chipBtn} onClick={() => { setSolid(4); setWater(4); setIkIndex(2); }}>
            חדר רטוב (IP44)
          </button>
          <button type="button" className={styles.chipBtn} onClick={() => { setSolid(6); setWater(5); setIkIndex(3); }}>
            עמדת EV / PV (IP65 IK08)
          </button>
        </div>
      </div>

      <div className={styles.refLabGrid}>
        <ZoomableCanvasBox label="דרגות הגנה IP / IK">
          <canvas ref={canvasRef} className={styles.stageCanvas} aria-label="סימולטור הגנת אבק, מים והלם IP IK" />
        </ZoomableCanvasBox>

        <div className={styles.controlsPanel}>
          <label className={styles.sliderLabel}>
            <span>ספרה 1 — מוצקים ואבק: <strong dir="ltr">IP{solid}X</strong></span>
            <input type="range" min={0} max={6} value={solid} onChange={(e) => setSolid(Number(e.target.value))} />
            <small>{IP_SOLID_LABELS[solid]}</small>
          </label>

          <label className={styles.sliderLabel}>
            <span>ספרה 2 — חדירת מים: <strong dir="ltr">IPX{water}</strong></span>
            <input type="range" min={0} max={8} value={water} onChange={(e) => setWater(Number(e.target.value))} />
            <small>{IP_WATER_LABELS[water]}</small>
          </label>

          <label className={styles.sliderLabel}>
            <span>עמידות הלם מכני: <strong dir="ltr">{ikInfo.code} ({ikInfo.joules})</strong></span>
            <input
              type="range"
              min={0}
              max={IK_DATA.length - 1}
              value={ikIndex}
              onChange={(e) => setIkIndex(Number(e.target.value))}
            />
            <small>{ikInfo.useCase}</small>
          </label>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   3. PANEL SEPARATION FORMS (IEC 61439-2: Form 1..4b)
   ========================================================================= */

type PanelFormId = "1" | "2a" | "2b" | "3a" | "3b" | "4a" | "4b";

const PANEL_FORMS: Record<
  PanelFormId,
  {
    title: string;
    busbarFromUnits: boolean;
    unitsFromUnits: boolean;
    terminalsFromBusbars: boolean;
    terminalsFromUnits: boolean;
    terminalsFromEachOther: boolean;
    summary: string;
  }
> = {
  "1": {
    title: "Form 1 — ללא הפרדה פנימית",
    busbarFromUnits: false,
    unitsFromUnits: false,
    terminalsFromBusbars: false,
    terminalsFromUnits: false,
    terminalsFromEachOther: false,
    summary: "אין מחיצות פנימיות בין פסי הצבירה, היחידות הפונקציונליות וההדקים. מתאים ללוחות קטנים שבהם עובדים רק בהפסקת חשמל מלאה.",
  },
  "2a": {
    title: "Form 2a — הפרדת פסי צבירה מהיחידות (הדקים לא מופרדים מפסי צבירה)",
    busbarFromUnits: true,
    unitsFromUnits: false,
    terminalsFromBusbars: false,
    terminalsFromUnits: false,
    terminalsFromEachOther: false,
    summary: "פסי הצבירה מופרדים מהמפסקים, אך הדקי הכבלים אינם מופרדים מפסי הצבירה.",
  },
  "2b": {
    title: "Form 2b — הפרדת פסי צבירה מהיחידות ומההדקים",
    busbarFromUnits: true,
    unitsFromUnits: false,
    terminalsFromBusbars: true,
    terminalsFromUnits: false,
    terminalsFromEachOther: false,
    summary: "פסי הצבירה מבודדים במחיצה הן מהמפסקים והן מאזור הדקי הכבלים היוצאים.",
  },
  "3a": {
    title: "Form 3a — הפרדת פסי צבירה + הפרדה בין יחידות (הדקים משותפים)",
    busbarFromUnits: true,
    unitsFromUnits: true,
    terminalsFromBusbars: false,
    terminalsFromUnits: true,
    terminalsFromEachOther: false,
    summary: "היחידות הפונקציונליות מופרדות זו מזו ומפסי הצבירה, אך הדקי היציאה אינם מופרדים מפסי הצבירה.",
  },
  "3b": {
    title: "Form 3b — הפרדת פסי צבירה + הפרדה בין יחידות + הפרדת הדקים מפסי צבירה",
    busbarFromUnits: true,
    unitsFromUnits: true,
    terminalsFromBusbars: true,
    terminalsFromUnits: true,
    terminalsFromEachOther: false,
    summary: "נפוץ מאוד בלוחות משנה ותעשייה: כל מפסק בתא נפרד, ופסי הצבירה מוגנים מאזור החיבורים (ההדקים עדיין בתא משותף ביניהם).",
  },
  "4a": {
    title: "Form 4a — הפרדה מלאה כולל הדקים בתוך תא כל יחידה",
    busbarFromUnits: true,
    unitsFromUnits: true,
    terminalsFromBusbars: true,
    terminalsFromUnits: false,
    terminalsFromEachOther: true,
    summary: "כל יחידה והדקי הכבל שלה מופרדים לגמרי מהיחידות האחרות ומפסי הצבירה — מאפשר תחזוקה בטוחה של יציאה אחת.",
  },
  "4b": {
    title: "Form 4b — רמת המידור הגבוהה ביותר (הדקים בתא נפרד משלהם)",
    busbarFromUnits: true,
    unitsFromUnits: true,
    terminalsFromBusbars: true,
    terminalsFromUnits: true,
    terminalsFromEachOther: true,
    summary: "מידור מרבי: פסי צבירה, כל יחידה פונקציונלית וכל תא הדקים מופרדים זה מזה במחיצות נפרדות. נפוץ בלוחות ראשיים קריטיים.",
  },
};

export function PanelFormsCanvas() {
  const [formId, setFormId] = useState<PanelFormId>("3b");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const formRef = useRef<PanelFormId>(formId);
  useEffect(() => {
    formRef.current = formId;
  }, [formId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    let t = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (isCanvasVisible(canvas)) {
        if (isGlobalMotionActive()) t += dt;
        const W = 540;
        const H = 260;
        const ctx = prepareHiDpiCanvas(canvas, W, H);
        if (ctx) {
          const spec = PANEL_FORMS[formRef.current];
          ctx.fillStyle = "#0b1222";
          ctx.fillRect(0, 0, W, H);
          drawGridBg(ctx, W, H, 22);

          // Outer cabinet
          ctx.fillStyle = "#111c33";
          ctx.strokeStyle = "#64748b";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(26, 28, 488, 206, 12);
          ctx.fill();
          ctx.stroke();

          // Left zone: Busbars (L1, L2, L3)
          const busColors = ["#d97706", "#94a3b8", "#38bdf8"];
          const busLabels = ["L1", "L2", "L3"];
          for (let i = 0; i < 3; i++) {
            const x = 56 + i * 24;
            ctx.fillStyle = busColors[i];
            ctx.fillRect(x, 48, 8, 166);
            // Animated current pulse
            const py = 54 + ((t * 55 + i * 44) % 150);
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(x + 4, py, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#cbd5e1";
            ctx.font = "800 10px ui-monospace, monospace";
            ctx.textAlign = "center";
            ctx.fillText(busLabels[i], x + 4, 44);
          }

          // Center zone: 3 Functional Units (Breakers)
          for (let u = 0; u < 3; u++) {
            const ux = 166;
            const uy = 48 + u * 56;
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(ux, uy, 146, 44, 7);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#f8fafc";
            ctx.font = "800 11.5px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(`יחידה פונקציונלית ${u + 1}`, ux + 73, uy + 26);

            // Outgoing Terminal blocks (Right)
            const tx = 360;
            const ty = uy + 6;
            ctx.fillStyle = "#0f172a";
            ctx.strokeStyle = "#10b981";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(tx, ty, 128, 32, 6);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#a7f3d0";
            ctx.font = "700 11px system-ui, sans-serif";
            ctx.fillText(`הדקי יציאה ${u + 1}`, tx + 64, ty + 20);

            // Feed lines
            ctx.strokeStyle = "rgba(148,163,184,0.45)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(116, uy + 22);
            ctx.lineTo(ux, uy + 22);
            ctx.moveTo(ux + 146, uy + 22);
            ctx.lineTo(tx, uy + 22);
            ctx.stroke();
          }

          // Glowing Internal Barriers
          const barrierGlow = 0.72 + 0.25 * Math.sin(t * 3.5);
          const drawBarrier = (x1: number, y1: number, x2: number, y2: number, color = "#f59e0b") => {
            ctx.save();
            ctx.strokeStyle = color;
            ctx.globalAlpha = barrierGlow;
            ctx.lineWidth = 4.5;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            ctx.restore();
          };

          if (spec.busbarFromUnits) {
            drawBarrier(142, 36, 142, 226, "#f59e0b");
          }
          if (spec.unitsFromUnits) {
            drawBarrier(150, 98, 330, 98, "#f59e0b");
            drawBarrier(150, 154, 330, 154, "#f59e0b");
          }
          if (spec.terminalsFromBusbars || spec.terminalsFromUnits) {
            drawBarrier(338, 36, 338, 226, spec.terminalsFromUnits ? "#fb7185" : "#38bdf8");
          }
          if (spec.terminalsFromEachOther) {
            drawBarrier(344, 98, 504, 98, "#fb7185");
            drawBarrier(344, 154, 504, 154, "#fb7185");
          }

          // Top Legend
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "800 11.5px system-ui, sans-serif";
          ctx.textAlign = "right";
          ctx.fillText(`תקן IEC 61439-2 — מידור Form ${formRef.current} (קווים זוהרים = מחיצות הפרדה)`, W - 18, 19);
        }
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const spec = PANEL_FORMS[formId];

  return (
    <div className={styles.refLabCard}>
      <div className={styles.refLabHead}>
        <div>
          <h3>🗄️ רמות הפרדה ומידור בלוחות חשמל (Form 1–4b)</h3>
          <p>בחר רמת מידור לפי תקן <span dir="ltr">IEC 61439-2</span> וראה אילו מחיצות מפרידות בין פסי צבירה, יחידות והדקים.</p>
        </div>
        <div className={styles.chipRow}>
          {(["1", "2a", "2b", "3a", "3b", "4a", "4b"] as const).map((f) => (
            <button
              key={f}
              type="button"
              className={`${styles.chipBtn} ${formId === f ? styles.chipBtnActive : ""}`}
              onClick={() => setFormId(f)}
            >
              <span dir="ltr">Form {f}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.refLabGrid}>
        <ZoomableCanvasBox label="מידור לוחות Form 1–4b">
          <canvas ref={canvasRef} className={styles.stageCanvas} aria-label="תרשים מידור לוח חשמל IEC 61439-2" />
        </ZoomableCanvasBox>

        <div className={styles.infoStack}>
          <h4>{spec.title}</h4>
          <p>{spec.summary}</p>
          <ul className={styles.checkList}>
            <li>{spec.busbarFromUnits ? "✅" : "❌"} הפרדת פסי צבירה מהיחידות</li>
            <li>{spec.unitsFromUnits ? "✅" : "❌"} הפרדת יחידות פונקציונליות זו מזו</li>
            <li>{spec.terminalsFromBusbars ? "✅" : "❌"} הפרדת הדקים מפסי צבירה</li>
            <li>{spec.terminalsFromUnits ? "✅" : "❌"} הפרדת הדקים מהיחידות</li>
            <li>{spec.terminalsFromEachOther ? "✅" : "❌"} הפרדת הדקי יציאה זה מזה</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   4. ELECTRONIC CIRCUIT BREAKER LSI CALIBRATION SIMULATOR (DIP SWITCHES)
   ========================================================================= */

export function ElectronicBreakerLsiCanvas() {
  const [inAmps, setInAmps] = useState(80);
  const [lDip, setLDip] = useState<[boolean, boolean, boolean, boolean]>([false, true, true, false]); // 0.4 + 0.1 + 0.2 = 0.7
  const [sDip, setSDip] = useState<[boolean, boolean, boolean, boolean]>([true, true, false, false]); // 1 + 2 = 3
  const [neutralFull, setNeutralFull] = useState(true);
  const [faultCurrentA, setFaultCurrentA] = useState(420);

  const lWeights = [0.05, 0.1, 0.2, 0.2] as const;
  const sWeights = [1, 2, 3, 4] as const;

  const lFactor = Number((0.4 + lWeights.reduce((acc, w, i) => acc + (lDip[i] ? w : 0), 0)).toFixed(2));
  const sFactor = Math.max(1, sWeights.reduce((acc, w, i) => acc + (sDip[i] ? w : 0), 0));
  const i1Thermal = Math.round(inAmps * lFactor);
  const i2Magnetic = Math.round(inAmps * sFactor);
  const iNeutral = neutralFull ? i1Thermal : Math.round(i1Thermal * 0.5);
  const magneticTripsFast = faultCurrentA >= i2Magnetic;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ inAmps, i1Thermal, i2Magnetic, faultCurrentA, magneticTripsFast });
  useEffect(() => {
    stateRef.current = { inAmps, i1Thermal, i2Magnetic, faultCurrentA, magneticTripsFast };
  }, [inAmps, i1Thermal, i2Magnetic, faultCurrentA, magneticTripsFast]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    let t = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (isCanvasVisible(canvas)) {
        if (isGlobalMotionActive()) t += dt;
        const W = 540;
        const H = 260;
        const ctx = prepareHiDpiCanvas(canvas, W, H);
        if (ctx) {
          const { i1Thermal: i1, i2Magnetic: i2, faultCurrentA: ik, magneticTripsFast: ok } = stateRef.current;
          ctx.fillStyle = "#0b1222";
          ctx.fillRect(0, 0, W, H);
          drawGridBg(ctx, W, H, 22);

          // Axes for I-t Trip Curve (log-like display)
          const gx = 58;
          const gy = 36;
          const gw = 446;
          const gh = 178;

          ctx.strokeStyle = "#64748b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx, gy + gh);
          ctx.lineTo(gx + gw, gy + gh);
          ctx.stroke();

          ctx.fillStyle = "#94a3b8";
          ctx.font = "700 11px ui-monospace, monospace";
          ctx.textAlign = "right";
          ctx.fillText("t [s]", gx - 8, gy + 12);
          ctx.textAlign = "center";
          ctx.fillText("I [A] (זרם קצר / עומס יתר)", gx + gw / 2, gy + gh + 28);

          const maxI = Math.max(1200, i2 * 1.4, ik * 1.15);
          const xOf = (amps: number) => gx + Math.min(1, Math.max(0.04, Math.log10(1 + (amps / maxI) * 9))) * gw;

          const xI1 = xOf(i1);
          const xI2 = xOf(i2);
          const xIk = xOf(ik);

          // Draw LSI curve: Thermal inverse slope -> Short-time shelf -> Instantaneous drop
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(xI1, gy + 12);
          ctx.quadraticCurveTo(xI1 + (xI2 - xI1) * 0.28, gy + 108, xI2, gy + 114);
          ctx.lineTo(xI2, gy + 148);
          ctx.lineTo(gx + gw - 12, gy + 148);
          ctx.stroke();

          // Shaded trip region
          ctx.fillStyle = "rgba(56, 189, 248, 0.1)";
          ctx.beginPath();
          ctx.moveTo(xI1, gy + 12);
          ctx.quadraticCurveTo(xI1 + (xI2 - xI1) * 0.28, gy + 108, xI2, gy + 114);
          ctx.lineTo(xI2, gy + 148);
          ctx.lineTo(gx + gw - 12, gy + 148);
          ctx.lineTo(gx + gw - 12, gy + 12);
          ctx.closePath();
          ctx.fill();

          // Vertical markers for I1, I2, Ik
          const drawVMarker = (x: number, label: string, color: string, labelY: number) => {
            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.6;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(x, gy + 6);
            ctx.lineTo(x, gy + gh);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = color;
            ctx.font = "800 11px ui-monospace, monospace";
            ctx.textAlign = "center";
            ctx.fillText(label, x, labelY);
            ctx.restore();
          };

          drawVMarker(xI1, `I1=${i1}A`, "#fbbf24", gy + gh + 14);
          drawVMarker(xI2, `I2=${i2}A`, "#38bdf8", gy + gh + 14);
          drawVMarker(xIk, `Ik=${ik}A`, ok ? "#10b981" : "#f43f5e", gy + 20);

          // Pulsing dot at fault intersection
          const dotY = ok ? gy + 148 : gy + 74;
          const r = 6 + Math.sin(t * 6) * 2;
          ctx.fillStyle = ok ? "#10b981" : "#f43f5e";
          ctx.beginPath();
          ctx.arc(xIk, dotY, r, 0, Math.PI * 2);
          ctx.fill();

          // Status badge top right
          ctx.fillStyle = ok ? "rgba(16, 185, 129, 0.2)" : "rgba(244, 63, 94, 0.22)";
          ctx.strokeStyle = ok ? "#10b981" : "#f43f5e";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(gx + 10, gy + 6, 200, 26, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = ok ? "#a7f3d0" : "#fecdd3";
          ctx.font = "800 11.5px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(ok ? "Ik ≥ I2 · ניתוק מגנטי מהיר תקין ✓" : "Ik < I2 · סכנה! המגנטי לא ינתק בזמן", gx + 110, gy + 23);
        }
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className={styles.refLabCard}>
      <div className={styles.refLabHead}>
        <div>
          <h3>🎛️ סימולטור כוונון מפסק זרם אלקטרוני (מתגי DIP: L / S / N)</h3>
          <p>
            במבחני רישוי נדרש לכוון הגנה תרמית (<span dir="ltr">L</span>) ומגנטית (<span dir="ltr">S</span>) ולוודא שזרם הקצר הצפוי <span dir="ltr">I_k</span> עולה על <span dir="ltr">I_2</span>.
          </p>
        </div>
        <div className={styles.chipRow}>
          {[63, 80, 100, 160].map((val) => (
            <button
              key={val}
              type="button"
              className={`${styles.chipBtn} ${inAmps === val ? styles.chipBtnActive : ""}`}
              onClick={() => setInAmps(val)}
            >
              <span dir="ltr">In = {val}A</span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.refLabGrid}>
        <ZoomableCanvasBox label="אופיין מפסק אלקטרוני LSI">
          <canvas ref={canvasRef} className={styles.stageCanvas} aria-label="אופיין ניתוק LSI של מפסק אלקטרוני" />
        </ZoomableCanvasBox>

        <div className={styles.controlsPanel}>
          <div className={styles.dipBlock}>
            <strong>מתגי L — הגנה תרמית (<span dir="ltr">I1 = In × (0.4 + Σ) = {i1Thermal} A</span>)</strong>
            <div className={styles.dipRow}>
              {lWeights.map((w, idx) => (
                <button
                  key={`${w}-${idx}`}
                  type="button"
                  className={`${styles.dipSwitch} ${lDip[idx] ? styles.dipSwitchOn : ""}`}
                  onClick={() =>
                    setLDip((prev) => prev.map((v, i) => (i === idx ? !v : v)) as [boolean, boolean, boolean, boolean])
                  }
                >
                  <span dir="ltr">+{w}</span>
                  <small>{lDip[idx] ? "ON" : "OFF"}</small>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.dipBlock}>
            <strong>מתגי S — הגנה מגנטית (<span dir="ltr">I2 = In × Σ = {i2Magnetic} A</span>)</strong>
            <div className={styles.dipRow}>
              {sWeights.map((w, idx) => (
                <button
                  key={w}
                  type="button"
                  className={`${styles.dipSwitch} ${sDip[idx] ? styles.dipSwitchOn : ""}`}
                  onClick={() =>
                    setSDip((prev) => prev.map((v, i) => (i === idx ? !v : v)) as [boolean, boolean, boolean, boolean])
                  }
                >
                  <span dir="ltr">×{w}</span>
                  <small>{sDip[idx] ? "ON" : "OFF"}</small>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.dipBlock}>
            <strong>הגנת מוליך האפס (N): <span dir="ltr">{neutralFull ? "100%" : "50%"} ({iNeutral} A)</span></strong>
            <div className={styles.chipRow}>
              <button
                type="button"
                className={`${styles.chipBtn} ${!neutralFull ? styles.chipBtnActive : ""}`}
                onClick={() => setNeutralFull(false)}
              >
                50% (אפס מוקטן)
              </button>
              <button
                type="button"
                className={`${styles.chipBtn} ${neutralFull ? styles.chipBtnActive : ""}`}
                onClick={() => setNeutralFull(true)}
              >
                100% (אפס מלא)
              </button>
            </div>
          </div>

          <label className={styles.sliderLabel}>
            <span>זרם קצר צפוי בלולאת התקלה: <strong dir="ltr">Ik = {faultCurrentA} A</strong></span>
            <input
              type="range"
              min={100}
              max={1500}
              step={20}
              value={faultCurrentA}
              onChange={(e) => setFaultCurrentA(Number(e.target.value))}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
