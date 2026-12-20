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
   5. COMPLETE INSTALLATION INSPECTION SIMULATOR (BEFORE IEC CONNECTION)
   Stages: Continuity -> Megger 500V DC -> Fault Loop LT -> RCD 30mA Test
   ========================================================================= */

type InspectionStage = "continuity" | "megger" | "lt" | "rcd";
type RcdTestMode = "0.5x" | "1x" | "5x";

export function InstallationInspectionCanvas() {
  const [stage, setStage] = useState<InspectionStage>("continuity");
  const [mainBreakerOff, setMainBreakerOff] = useState(true);
  const [insulationMOhm, setInsulationMOhm] = useState(12.5);
  const [isNewInstall, setIsNewInstall] = useState(true);
  const [metalPanel, setMetalPanel] = useState(true);
  const [zLtOhm, setZLtOhm] = useState(0.95);
  const [rcdMode, setRcdMode] = useState<RcdTestMode>("1x");
  const [peLooseFault, setPeLooseFault] = useState(false);

  const peOhm = peLooseFault ? 1.85 : 0.08;
  const continuityPass = peOhm <= 0.2;

  const meggerMinMOhm = isNewInstall ? 1.5 : 0.25;
  const meggerSafe = mainBreakerOff;
  const meggerPass = meggerSafe && insulationMOhm >= meggerMinMOhm;

  const ikAmps = Math.round(230 / Math.max(0.1, zLtOhm));
  // Metal panel checks against upstream 40A C-type (~400A mag or 5s ~240A); insulated panel checks C16 outgoing (~160A)
  const requiredIk = metalPanel ? 240 : 160;
  const ltPass = ikAmps >= requiredIk;

  const rcdTripMs = rcdMode === "0.5x" ? null : rcdMode === "1x" ? 28 : 14;
  const rcdPass =
    rcdMode === "0.5x"
      ? rcdTripMs === null
      : rcdMode === "1x"
        ? rcdTripMs !== null && rcdTripMs <= 300
        : rcdTripMs !== null && rcdTripMs <= 40;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    stage,
    mainBreakerOff,
    insulationMOhm,
    meggerMinMOhm,
    meggerSafe,
    meggerPass,
    metalPanel,
    zLtOhm,
    ikAmps,
    requiredIk,
    ltPass,
    rcdMode,
    rcdTripMs,
    rcdPass,
    peOhm,
    continuityPass,
  });

  useEffect(() => {
    stateRef.current = {
      stage,
      mainBreakerOff,
      insulationMOhm,
      meggerMinMOhm,
      meggerSafe,
      meggerPass,
      metalPanel,
      zLtOhm,
      ikAmps,
      requiredIk,
      ltPass,
      rcdMode,
      rcdTripMs,
      rcdPass,
      peOhm,
      continuityPass,
    };
  }, [
    stage,
    mainBreakerOff,
    insulationMOhm,
    meggerMinMOhm,
    meggerSafe,
    meggerPass,
    metalPanel,
    zLtOhm,
    ikAmps,
    requiredIk,
    ltPass,
    rcdMode,
    rcdTripMs,
    rcdPass,
    peOhm,
    continuityPass,
  ]);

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
        const H = 270;
        const ctx = prepareHiDpiCanvas(canvas, W, H);
        if (ctx) {
          const s = stateRef.current;
          ctx.fillStyle = "#0b1222";
          ctx.fillRect(0, 0, W, H);
          drawGridBg(ctx, W, H, 22);

          // Top status header
          ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
          ctx.fillRect(0, 0, W, 30);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "800 11.5px system-ui, sans-serif";
          ctx.textAlign = "right";
          const titleMap: Record<InspectionStage, string> = {
            continuity: "שלב 1: בדיקת רציפות מוליך הארקה (PE) בין פס הארקות לשקע",
            megger: "שלב 2: בדיקת התנגדות בידוד (מגר 500V DC — חובה מתקן מנותק!)",
            lt: "שלב 3: מדידת עכבת לולאת תקלה (LT) — השוואת לוח מתכת מול מבודד",
            rcd: "שלב 4: בדיקת מפסק מגן 30mA (0.5× / 1× / 5× IΔn)",
          };
          ctx.fillText(titleMap[s.stage], W - 12, 19);

          if (s.stage === "continuity") {
            // Earth bar on left, socket PE pin on right, multimeter in middle
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = "#eab308";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(30, 88, 96, 84, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#fef08a";
            ctx.font = "800 12px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("פס הארקות", 78, 126);
            ctx.fillText("(PE Bar)", 78, 144);

            // Socket on right
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = "#38bdf8";
            ctx.beginPath();
            ctx.roundRect(412, 88, 96, 84, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#e0f2fe";
            ctx.fillText("בית תקע קצה", 460, 126);
            ctx.fillText("(פין הארקה)", 460, 144);

            // Animated PE wire with pulse
            const wireColor = s.continuityPass ? "#10b981" : "#f43f5e";
            ctx.strokeStyle = wireColor;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(126, 130);
            ctx.lineTo(412, 130);
            ctx.stroke();

            if (s.continuityPass) {
              const px = 132 + ((t * 150) % 274);
              ctx.fillStyle = "#a7f3d0";
              ctx.beginPath();
              ctx.arc(px, 130, 5.5, 0, Math.PI * 2);
              ctx.fill();
            } else {
              // Loose terminal spark
              ctx.fillStyle = "#f43f5e";
              ctx.font = "900 14px system-ui, sans-serif";
              ctx.fillText("⚡ מגע רופף!", 270, 114);
            }

            // Digital meter readout box
            ctx.fillStyle = "#0f172a";
            ctx.strokeStyle = wireColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(188, 184, 164, 58, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = wireColor;
            ctx.font = "900 21px ui-monospace, monospace";
            ctx.fillText(`R = ${s.peOhm.toFixed(2)} Ω`, 270, 211);
            ctx.font = "800 11px system-ui, sans-serif";
            ctx.fillText(s.continuityPass ? "רציפות תקינה (≤ 0.2 Ω) ✓" : "תקלה! מעל 0.2 Ω ✗", 270, 232);
          } else if (s.stage === "megger") {
            // Safety breaker icon
            ctx.fillStyle = s.meggerSafe ? "#064e3b" : "#7f1d1d";
            ctx.strokeStyle = s.meggerSafe ? "#10b981" : "#f43f5e";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.roundRect(32, 62, 140, 74, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.font = "800 12px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("מפסק ראשי בלוח", 102, 89);
            ctx.fillStyle = s.meggerSafe ? "#6ee7b7" : "#fecdd3";
            ctx.font = "900 14px system-ui, sans-serif";
            ctx.fillText(s.meggerSafe ? "OFF — מנותק ✓" : "ON — סכנה! ⛔", 102, 115);

            // Cable insulation cross-section
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = "#64748b";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(204, 62, 304, 74, 10);
            ctx.fill();
            ctx.stroke();

            // L & PE parallel conductors
            ctx.strokeStyle = "#d97706";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(224, 84);
            ctx.lineTo(488, 84);
            ctx.stroke();
            ctx.strokeStyle = "#eab308";
            ctx.beginPath();
            ctx.moveTo(224, 116);
            ctx.lineTo(488, 116);
            ctx.stroke();

            // 500V DC test field arrows
            if (s.meggerSafe) {
              const pulse = 0.5 + 0.4 * Math.sin(t * 5);
              ctx.globalAlpha = pulse;
              for (let x = 250; x <= 460; x += 42) {
                drawArrow(ctx, x, 89, x, 111, s.meggerPass ? "#38bdf8" : "#f43f5e", 2);
              }
              ctx.globalAlpha = 1;
            }

            // Insulation meter bar
            const bx = 48;
            const by = 166;
            const bw = 444;
            ctx.fillStyle = "#1e293b";
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, 22, 11);
            ctx.fill();
            const fracFill = Math.min(1, s.insulationMOhm / 20);
            ctx.fillStyle = !s.meggerSafe ? "#f43f5e" : s.meggerPass ? "#10b981" : "#f43f5e";
            ctx.beginPath();
            ctx.roundRect(bx, by, Math.max(12, bw * fracFill), 22, 11);
            ctx.fill();

            ctx.fillStyle = "#f8fafc";
            ctx.font = "900 17px ui-monospace, monospace";
            ctx.textAlign = "center";
            ctx.fillText(
              s.meggerSafe
                ? `R_iso = ${s.insulationMOhm.toFixed(2)} MΩ  (מינימום: ${s.meggerMinMOhm} MΩ)`
                : "עצור! נתק מפסק ראשי לפני בדיקת 500V DC",
              W / 2,
              224,
            );
            ctx.fillStyle = s.meggerPass ? "#6ee7b7" : "#fda4af";
            ctx.font = "800 12px system-ui, sans-serif";
            ctx.fillText(
              !s.meggerSafe
                ? "אסור לחבר מגר למעגל חי!"
                : s.meggerPass
                  ? "בידוד תקין לפי תקנות החשמל ✓"
                  : "כשל בידוד / רטיבות במוליכים ✗",
              W / 2,
              246,
            );
          } else if (s.stage === "lt") {
            // Transformer -> Upstream Breaker -> Panel (Metal or Insulated) -> Fault Loop
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = s.metalPanel ? "#f59e0b" : "#38bdf8";
            ctx.lineWidth = s.metalPanel ? 3.5 : 2;
            ctx.beginPath();
            ctx.roundRect(195, 58, 175, 118, 12);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#f8fafc";
            ctx.font = "900 12.5px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(s.metalPanel ? "לוח מתכת (חייב הארקה)" : "לוח מבודד (סוג II)", 282, 82);
            ctx.fillStyle = "#94a3b8";
            ctx.font = "700 11px system-ui, sans-serif";
            ctx.fillText(
              s.metalPanel ? "נבדק מול המבטח שלפני הלוח (40A)" : "נבדק מול המבטח היוצא (16A)",
              282,
              102,
            );

            // Animated fault current loop arrows
            const loopColor = s.ltPass ? "#10b981" : "#f43f5e";
            ctx.strokeStyle = loopColor;
            ctx.lineWidth = 3;
            ctx.setLineDash([8, 6]);
            ctx.lineDashOffset = -t * 48;
            ctx.strokeRect(56, 78, 428, 86);
            ctx.setLineDash([]);

            ctx.fillStyle = "#0f172a";
            ctx.fillRect(28, 92, 66, 58);
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 2;
            ctx.strokeRect(28, 92, 66, 58);
            ctx.fillStyle = "#7dd3fc";
            ctx.font = "800 11px system-ui, sans-serif";
            ctx.fillText("שנאי 230V", 61, 125);

            // Readout banner
            ctx.fillStyle = "#0f172a";
            ctx.strokeStyle = loopColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(62, 192, 416, 62, 12);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.font = "900 17px ui-monospace, monospace";
            ctx.fillText(`Z_LT = ${s.zLtOhm.toFixed(2)} Ω  ⇒  Ik = ${s.ikAmps} A  (נדרש ≥ ${s.requiredIk} A)`, W / 2, 219);
            ctx.fillStyle = loopColor;
            ctx.font = "800 12px system-ui, sans-serif";
            ctx.fillText(
              s.ltPass
                ? "עכבת לולאת התקלה תקינה — המבטח ינתק בזמן ✓"
                : "עכבה גבוהה מדי! זרם הקצר לא ינתק את המבטח בזמן ✗",
              W / 2,
              241,
            );
          } else {
            // RCD Oscilloscope sine-wave trip timing
            const ox = 46;
            const oy = 52;
            const ow = 448;
            const oh = 136;
            ctx.fillStyle = "#0f172a";
            ctx.strokeStyle = "#334155";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(ox, oy, ow, oh, 10);
            ctx.fill();
            ctx.stroke();

            const midY = oy + oh / 2;
            ctx.strokeStyle = "rgba(148,163,184,0.3)";
            ctx.beginPath();
            ctx.moveTo(ox, midY);
            ctx.lineTo(ox + ow, midY);
            ctx.stroke();

            // Cutoff X coordinate based on trip time
            const tripX = s.rcdTripMs === null ? ox + ow : ox + Math.min(ow - 20, 80 + s.rcdTripMs * 4.5);

            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            for (let x = 0; x <= ow; x += 2) {
              const px = ox + x;
              const y =
                px <= tripX
                  ? midY + Math.sin((x / 36) * Math.PI * 2 - t * 4) * (s.rcdMode === "5x" ? 44 : 30)
                  : midY;
              if (x === 0) ctx.moveTo(px, y);
              else ctx.lineTo(px, y);
            }
            ctx.stroke();

            if (s.rcdTripMs !== null) {
              ctx.strokeStyle = "#10b981";
              ctx.lineWidth = 2;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.moveTo(tripX, oy + 8);
              ctx.lineTo(tripX, oy + oh - 8);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = "#6ee7b7";
              ctx.font = "900 12px ui-monospace, monospace";
              ctx.textAlign = "left";
              ctx.fillText(`TRIP: ${s.rcdTripMs} ms ✓`, tripX + 8, oy + 26);
            }

            ctx.fillStyle = "#f8fafc";
            ctx.font = "800 13px system-ui, sans-serif";
            ctx.textAlign = "center";
            const summary =
              s.rcdMode === "0.5x"
                ? "בדיקת 0.5×IΔn (15 mA): ממסר הפחת אינו מנתק (ללא קפיצות שווא) ✓"
                : s.rcdMode === "1x"
                  ? "בדיקת 1×IΔn (30 mA): ניתוק תוך 28 ms (תקן: עד 300 ms) ✓"
                  : "בדיקת 5×IΔn (150 mA): ניתוק מהיר תוך 14 ms (תקן: עד 40 ms) ✓";
            ctx.fillText(summary, W / 2, 224);
          }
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
          <h3>🧪 סימולטור בדיקת מתקן שלם לפני חיבור חח״י</h3>
          <p>תרגל את 4 בדיקות החובה לפי הסדר: רציפות הארקה → מגר בידוד → לולאת תקלה LT → בדיקת ממסר פחת 30mA.</p>
        </div>
        <div className={styles.chipRow}>
          {(
            [
              ["continuity", "1. רציפות PE"],
              ["megger", "2. מגר 500V"],
              ["lt", "3. לולאת תקלה LT"],
              ["rcd", "4. בדיקת פחת"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`${styles.chipBtn} ${stage === id ? styles.chipBtnActive : ""}`}
              onClick={() => setStage(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.refLabGrid}>
        <ZoomableCanvasBox label="בדיקת מתקן שלם לפני חיבור חח״י">
          <canvas ref={canvasRef} className={styles.stageCanvas} aria-label="סימולטור בדיקת מתקן חשמלי לפני חיבור" />
        </ZoomableCanvasBox>

        <div className={styles.controlsPanel}>
          {stage === "continuity" && (
            <>
              <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.55 }}>
                בודקים רציפות בין פס ההארקות בלוח לכל שקע וגוף מתכתי (<span dir="ltr">R ≤ 0.2 Ω</span>).
              </p>
              <button
                type="button"
                className={peLooseFault ? styles.dangerBtn : styles.secondaryBtn}
                onClick={() => setPeLooseFault((v) => !v)}
              >
                {peLooseFault ? "🔧 תקן מגע הארקה רופף" : "⚡ הדמה תקלת מגע הארקה רופף"}
              </button>
            </>
          )}

          {stage === "megger" && (
            <>
              <div className={styles.chipRow}>
                <button
                  type="button"
                  className={`${styles.chipBtn} ${mainBreakerOff ? styles.chipBtnActive : ""}`}
                  onClick={() => setMainBreakerOff(true)}
                >
                  מפסק ראשי OFF (בטוח)
                </button>
                <button
                  type="button"
                  className={`${styles.chipBtn} ${!mainBreakerOff ? styles.chipBtnActive : ""}`}
                  onClick={() => setMainBreakerOff(false)}
                >
                  מפסק ראשי ON (סכנה)
                </button>
              </div>
              <div className={styles.chipRow}>
                <button
                  type="button"
                  className={`${styles.chipBtn} ${isNewInstall ? styles.chipBtnActive : ""}`}
                  onClick={() => setIsNewInstall(true)}
                >
                  מתקן חדש (≥ 1.5 MΩ)
                </button>
                <button
                  type="button"
                  className={`${styles.chipBtn} ${!isNewInstall ? styles.chipBtnActive : ""}`}
                  onClick={() => setIsNewInstall(false)}
                >
                  מתקן קיים (≥ 0.25 MΩ)
                </button>
              </div>
              <label className={styles.sliderLabel}>
                <span>התנגדות בידוד נמדדת: <strong dir="ltr">{insulationMOhm.toFixed(2)} MΩ</strong></span>
                <input
                  type="range"
                  min={0.1}
                  max={20}
                  step={0.1}
                  value={insulationMOhm}
                  onChange={(e) => setInsulationMOhm(Number(e.target.value))}
                />
              </label>
            </>
          )}

          {stage === "lt" && (
            <>
              <div className={styles.chipRow}>
                <button
                  type="button"
                  className={`${styles.chipBtn} ${metalPanel ? styles.chipBtnActive : ""}`}
                  onClick={() => setMetalPanel(true)}
                >
                  לוח מתכת (מול מבטח 40A מזין)
                </button>
                <button
                  type="button"
                  className={`${styles.chipBtn} ${!metalPanel ? styles.chipBtnActive : ""}`}
                  onClick={() => setMetalPanel(false)}
                >
                  לוח מבודד (מול מא״ז 16A יוצא)
                </button>
              </div>
              <label className={styles.sliderLabel}>
                <span>עכבת לולאת תקלה נמדדת: <strong dir="ltr">Z_LT = {zLtOhm.toFixed(2)} Ω</strong></span>
                <input
                  type="range"
                  min={0.4}
                  max={3.0}
                  step={0.05}
                  value={zLtOhm}
                  onChange={(e) => setZLtOhm(Number(e.target.value))}
                />
              </label>
            </>
          )}

          {stage === "rcd" && (
            <>
              <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.55 }}>
                בחר זרם בדיקה לממסר פחת <span dir="ltr">30 mA</span> וצפה בגל הזרם וזמן הניתוק:
              </p>
              <div className={styles.chipRow}>
                {(
                  [
                    ["0.5x", "0.5×IΔn (15mA)"],
                    ["1x", "1×IΔn (30mA)"],
                    ["5x", "5×IΔn (150mA)"],
                  ] as const
                ).map(([m, lbl]) => (
                  <button
                    key={m}
                    type="button"
                    className={`${styles.chipBtn} ${rcdMode === m ? styles.chipBtnActive : ""}`}
                    onClick={() => setRcdMode(m)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   6. EV CHARGING (MODE 3) + DYNAMIC LOAD MANAGEMENT (DLM) + 6mA DC LEAKAGE
   ========================================================================= */

export function EvDlmChargingCanvas() {
  const [mainBreakerA, setMainBreakerA] = useState<25 | 40>(25);
  const [acOn, setAcOn] = useState(true);       // 6A
  const [boilerOn, setBoilerOn] = useState(false); // 10A
  const [ovenOn, setOvenOn] = useState(false);     // 12A
  const [dcLeakMa, setDcLeakMa] = useState(2);     // 0..10 mA DC
  const [rcdTypeBOr6mA, setRcdTypeBOr6mA] = useState(true);

  const houseLoadA = 3 + (acOn ? 6 : 0) + (boilerOn ? 10 : 0) + (ovenOn ? 12 : 0);
  const availableForEv = Math.max(0, mainBreakerA - 1 - houseLoadA);
  const dcFaultTripped = rcdTypeBOr6mA && dcLeakMa >= 6;
  const rcdBlindedDanger = !rcdTypeBOr6mA && dcLeakMa >= 6;
  const evCurrentA = dcFaultTripped
    ? 0
    : availableForEv < 6
      ? 0
      : Math.min(16, availableForEv);
  const totalMainA = houseLoadA + evCurrentA;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    mainBreakerA,
    houseLoadA,
    evCurrentA,
    totalMainA,
    dcLeakMa,
    dcFaultTripped,
    rcdBlindedDanger,
    rcdTypeBOr6mA,
  });

  useEffect(() => {
    stateRef.current = {
      mainBreakerA,
      houseLoadA,
      evCurrentA,
      totalMainA,
      dcLeakMa,
      dcFaultTripped,
      rcdBlindedDanger,
      rcdTypeBOr6mA,
    };
  }, [mainBreakerA, houseLoadA, evCurrentA, totalMainA, dcLeakMa, dcFaultTripped, rcdBlindedDanger, rcdTypeBOr6mA]);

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
        const H = 270;
        const ctx = prepareHiDpiCanvas(canvas, W, H);
        if (ctx) {
          const s = stateRef.current;
          ctx.fillStyle = "#0b1222";
          ctx.fillRect(0, 0, W, H);
          drawGridBg(ctx, W, H, 22);

          // Main Panel + CT Sensor (Left)
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(22, 46, 134, 128, 10);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#f8fafc";
          ctx.font = "900 11.5px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`לוח ראשי 3×${s.mainBreakerA}A`, 89, 68);
          ctx.fillStyle = "#7dd3fc";
          ctx.font = "800 11px ui-monospace, monospace";
          ctx.fillText(`צריכת בית: ${s.houseLoadA}A`, 89, 92);
          ctx.fillText(`סה״כ CT: ${s.totalMainA}/${s.mainBreakerA}A`, 89, 114);

          // Load bar inside main panel
          const loadRatio = Math.min(1, s.totalMainA / s.mainBreakerA);
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(36, 130, 106, 14);
          ctx.fillStyle = loadRatio > 0.92 ? "#f59e0b" : "#10b981";
          ctx.fillRect(36, 130, 106 * loadRatio, 14);
          ctx.fillStyle = "#cbd5e1";
          ctx.font = "700 10px system-ui, sans-serif";
          ctx.fillText("מניעת קפיצת ראשי ✓", 89, 162);

          // EV Charger Box (Middle)
          const evBorder = s.rcdBlindedDanger ? "#f43f5e" : s.dcFaultTripped ? "#f59e0b" : "#10b981";
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = evBorder;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(198, 46, 142, 128, 10);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.font = "900 11.5px system-ui, sans-serif";
          ctx.fillText("עמדת EV (Mode 3)", 269, 68);
          ctx.fillStyle = s.evCurrentA > 0 ? "#38bdf8" : "#fbbf24";
          ctx.font = "900 19px ui-monospace, monospace";
          ctx.fillText(`${s.evCurrentA} A`, 269, 99);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "700 10px system-ui, sans-serif";
          ctx.fillText(
            s.rcdTypeBOr6mA ? "פחת: Type A + 6mA DC" : "פחת: Type A רגיל בלבד",
            269,
            122,
          );

          // Control Pilot PWM mini-wave inside charger
          const duty = s.evCurrentA / 20;
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let i = 0; i < 4; i++) {
            const bx = 216 + i * 26;
            const highW = Math.max(3, 26 * duty);
            ctx.moveTo(bx, 158);
            ctx.lineTo(bx, 142);
            ctx.lineTo(bx + highW, 142);
            ctx.lineTo(bx + highW, 158);
            ctx.lineTo(bx + 26, 158);
          }
          ctx.stroke();

          // EV Car Silhouette (Right)
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = s.evCurrentA > 0 ? "#10b981" : "#64748b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(386, 62, 130, 96, 14);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#f8fafc";
          ctx.font = "900 13px system-ui, sans-serif";
          ctx.fillText("🚗 רכב חשמלי", 451, 98);
          ctx.fillStyle = s.evCurrentA > 0 ? "#6ee7b7" : "#fbbf24";
          ctx.font = "800 11.5px system-ui, sans-serif";
          ctx.fillText(
            s.dcFaultTripped
              ? "נותק בהגנת 6mA DC"
              : s.evCurrentA > 0
                ? `נטען (${(s.evCurrentA * 0.69).toFixed(1)} kW)`
                : "השהיית DLM (עומס בית)",
            451,
            124,
          );

          // Animated power flow dots from panel -> EV -> car
          if (s.evCurrentA > 0) {
            const p1 = (t * (0.6 + s.evCurrentA / 20)) % 1;
            ctx.fillStyle = "#38bdf8";
            ctx.beginPath();
            ctx.arc(156 + p1 * 42, 108, 4, 0, Math.PI * 2);
            ctx.arc(340 + p1 * 46, 108, 4, 0, Math.PI * 2);
            ctx.fill();
          }

          // Bottom DC Leakage & DLM Status Banner
          const statusColor = s.rcdBlindedDanger ? "#f43f5e" : s.dcFaultTripped ? "#f59e0b" : "#10b981";
          ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
          ctx.strokeStyle = statusColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(22, 194, 494, 58, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.font = "800 12.5px system-ui, sans-serif";
          ctx.textAlign = "center";
          const bannerText = s.rcdBlindedDanger
            ? `⛔ סכנה! זליגת ${s.dcLeakMa}mA DC מעוורת פחת Type A רגיל (לא ינתק בחישמול!)`
            : s.dcFaultTripped
              ? `✅ הגנה פעלה! זליגת ${s.dcLeakMa}mA DC זוהתה ונותקה מיד (סף ≥ 6mA DC)`
              : `✅ ניהול עומסים DLM פעיל · זליגת DC תקינה (${s.dcLeakMa}mA < 6mA) · אות CP מווסת ל-${s.evCurrentA}A`;
          ctx.fillText(bannerText, W / 2, 228);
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
          <h3>🚗 סימולטור עמדת טעינה EV + ניהול עומסים (DLM) וזליגת 6mA DC</h3>
          <p>הפעל עומסים בבית וראה כיצד בקר ה-DLM מווסת את הטעינה דרך אות CP, ומה קורה לפחת Type A בזליגת DC.</p>
        </div>
        <div className={styles.chipRow}>
          <button
            type="button"
            className={`${styles.chipBtn} ${mainBreakerA === 25 ? styles.chipBtnActive : ""}`}
            onClick={() => setMainBreakerA(25)}
          >
            חיבור 3×25A
          </button>
          <button
            type="button"
            className={`${styles.chipBtn} ${mainBreakerA === 40 ? styles.chipBtnActive : ""}`}
            onClick={() => setMainBreakerA(40)}
          >
            חיבור 3×40A
          </button>
        </div>
      </div>

      <div className={styles.refLabGrid}>
        <ZoomableCanvasBox label="עמדת טעינה EV + DLM וזליגת 6mA DC">
          <canvas ref={canvasRef} className={styles.stageCanvas} aria-label="סימולטור עמדת טעינה EV עם DLM וזליגת DC" />
        </ZoomableCanvasBox>

        <div className={styles.controlsPanel}>
          <div className={styles.dipBlock}>
            <strong>צרכני בית פעילים (נמדדים ע״י שנאי זרם CT):</strong>
            <div className={styles.chipRow}>
              <button
                type="button"
                className={`${styles.chipBtn} ${acOn ? styles.chipBtnActive : ""}`}
                onClick={() => setAcOn((v) => !v)}
              >
                ❄️ מזגן (6A)
              </button>
              <button
                type="button"
                className={`${styles.chipBtn} ${boilerOn ? styles.chipBtnActive : ""}`}
                onClick={() => setBoilerOn((v) => !v)}
              >
                🚿 דוד (10A)
              </button>
              <button
                type="button"
                className={`${styles.chipBtn} ${ovenOn ? styles.chipBtnActive : ""}`}
                onClick={() => setOvenOn((v) => !v)}
              >
                🔥 תנור (12A)
              </button>
            </div>
          </div>

          <div className={styles.dipBlock}>
            <strong>סוג הגנת פחת בעמדה:</strong>
            <div className={styles.chipRow}>
              <button
                type="button"
                className={`${styles.chipBtn} ${rcdTypeBOr6mA ? styles.chipBtnActive : ""}`}
                onClick={() => setRcdTypeBOr6mA(true)}
              >
                Type A + 6mA DC / Type B ✓
              </button>
              <button
                type="button"
                className={`${styles.chipBtn} ${!rcdTypeBOr6mA ? styles.chipBtnActive : ""}`}
                onClick={() => setRcdTypeBOr6mA(false)}
              >
                Type A רגיל (לא תקני ל-EV)
              </button>
            </div>
          </div>

          <label className={styles.sliderLabel}>
            <span>זרם זליגת DC מהרכב: <strong dir="ltr">{dcLeakMa} mA DC</strong></span>
            <input
              type="range"
              min={0}
              max={10}
              step={1}
              value={dcLeakMa}
              onChange={(e) => setDcLeakMa(Number(e.target.value))}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
