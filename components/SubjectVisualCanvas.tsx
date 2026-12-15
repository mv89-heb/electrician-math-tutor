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

type InteractiveToggleState = {
  /** Used by control-switching (KM1 latched), installations (RCD tripped), electronics (filter cap on) */
  active: boolean;
  /** Used by technical-english / safety / plc step highlight */
  modeIdx: number;
};

const SUBJECT_META: Record<
  string,
  {
    title: string;
    subtitle: string;
    toggleOnLabel?: string;
    toggleOffLabel?: string;
    caption: string;
  }
> = {
  mathematics: {
    title: "📐 המחשה מונפשת: מתמטיקה שימושית לחשמל",
    subtitle: "מעגל היחידה, גל סינוס ויחסי המרת יחידות בזמן אמת (כלי העבודה של החשמלאי):",
    toggleOnLabel: "מצב גל וטריגונומטריה",
    toggleOffLabel: "מצב מאזני משוואה ויחידות",
    caption: "הנפשה חיה (Retina 60fps) — קשר בין מתמטיקה לגלי חשמל",
  },
  physics: {
    title: "🧲 המחשה מונפשת: פיזיקה והשראה אלקטרומגנטית",
    subtitle: "מגנט נע מול סליל משרה מתח חילופין והופך אנרגיה מכנית לחשמלית:",
    caption: "הנפשה חיה — חוק פאראדיי ושימור אנרגיה",
  },
  "technical-english": {
    title: "🏷️ סורק לוחית נתונים טכנית (Datasheet / Nameplate)",
    subtitle: "סריקה חיה של מונחי חובה באנגלית טכנית על לוחית מנוע תעשייתי:",
    caption: "סריקה אוטומטית של ערכי V, Hz, kW, cos φ ודרגת אטימות IP65",
  },
  "industrial-electronics": {
    title: "🔌 מעבדה מונפשת: גשר מיישר AC→DC וסינון קבל",
    subtitle: "הפעל או נתק את קבל הסינון וראה כיצד גל סינוס מתיישר למתח DC חלק:",
    toggleOnLabel: "קבל סינון מחובר (DC חלק)",
    toggleOffLabel: "ללא קבל סינון (DC פועם)",
    caption: "אוסצילוסקופ גשר דיודות — כניסת AC (כחול) מול יציאת DC (ירוק)",
  },
  "electrical-machines": {
    title: "⚙️ מעבדה מונפשת: שדה מגנטי מסתובב במנוע השראה תלת־פאזי",
    subtitle: "שלושת סלילי הסטטור יוצרים שדה מגנטי מסתובב המסובב את הרוטור (כלוב סנאי):",
    toggleOnLabel: "היפוך כיוון סיבוב (החלפת 2 פאזות)",
    toggleOffLabel: "כיוון סיבוב קדימה (L1-L2-L3)",
    caption: "שדה מסתובב סינכרוני + רוטור כלוב סנאי בתנועה",
  },
  "electrical-installations": {
    title: "🛡️ מעבדה מונפשת: לוח חשמל, הארקה וממסר פחת (RCD 30 mA)",
    subtitle: "לחץ על כפתור הדמיית זליגה כדי לראות כיצד ממסר הפחת מזהה הפרש זרם ומנתק תוך אלפיות שנייה:",
    toggleOnLabel: "🔄 אפס ממסר פחת (חבר מחדש)",
    toggleOffLabel: "⚡ הדמה זליגה לאדמה (בדוק פחת!)",
    caption: "זרימת פאזה ואפס תקינה מול ניתוק מיידי בזליגת 30 mA",
  },
  "installation-design": {
    title: "🗺️ המחשה מונפשת: תכנון לוח, חלוקת מעגלים ואיזון 3 פאזות",
    subtitle: "הדמיה חיה של חלוקת עומסים מאוזנת בין L1, L2 ו-L3 ומניעת עומס יתר:",
    caption: "איזון עומסים בזמן אמת בלוח תלת-פאזי (תאורה, שקעים, כוח)",
  },
  "practical-electrical-work": {
    title: "🧰 המחשה מונפשת: חיווט על פס DIN ובדיקת רציפות מנותקת",
    subtitle: "סדר עבודה נכון בלוח לימודי מנותק ממתח: מהדקים, צבעי מוליכים ובדיקת רציפות:",
    caption: "סביבת מעבדה מנותקת ממתח — בדיקת רציפות בטוחה",
  },
  "control-switching": {
    title: "🎛️ סימולטור חי: מעגל פיקוד הפעלה/עצירה עם החזקה עצמית (KM1)",
    subtitle: "לחץ על הפעלה ועצירה וראה כיצד מגע העזר KM1 (13-14) שומר על הסליל פעיל גם אחרי שחרור הלחצן:",
    toggleOnLabel: "⏹ לחץ עצירה (STOP - NC)",
    toggleOffLabel: "▶ לחץ הפעלה (START - NO)",
    caption: "מעגל פיקוד 24V: לחצן NC, לחצן NO, מגע החזקה עצמית וסליל KM1",
  },
  plc: {
    title: "🤖 המחשה מונפשת: מחזור סריקה של בקר מתוכנת (PLC Scan Cycle)",
    subtitle: "הבקר מבצע אלפי פעמים בשנייה: קריאת כניסות → הרצת לוגיקת Ladder → עדכון יציאות:",
    caption: "מחזור סריקה רציף (Input → Logic → Output)",
  },
  "electrical-measurements": {
    title: "📟 המחשה מונפשת: צבת זרם (Clamp Meter) והשוואת חישוב למדידה",
    subtitle: "צבת זרם מודדת את השדה המגנטי סביב מוליך בודד ללא ניתוק המעגל:",
    caption: "מדידת שדה מגנטי סביב מוליך בודד + חישוב סטיית מדידה (%)",
  },
  "technical-reporting": {
    title: "📋 המחשה מונפשת: דוח בדיקה טכני — מחושב מול נמדד",
    subtitle: "הפרדה ברורה בין ערך תיאורטי, ערך מדוד, סטיית מדידה ומסקנת תקינות:",
    caption: "השוואה חיה בין תוצאות חישוב ומדידה בדו״ח טכני",
  },
  safety: {
    title: "🦺 המחשה מונפשת: 5 כללי הזהב לעבודה בטוחה בחשמל",
    subtitle: "סדר פעולות מחייב לפני כל פעולה עיונית/מעשית מוסמכת: ניתוק, נעילה, וידוא היעדר מתח, הארקה וגידור:",
    caption: "סדר 5 כללי הזהב וציוד מגן אישי (PPE)",
  },
};

export function SubjectVisualCanvas({
  subjectId,
  unitId,
}: {
  subjectId: string;
  unitId: string;
}) {
  const [animRunning, setAnimRunning] = useState(true);
  const [interactive, setInteractive] = useState<InteractiveToggleState>({
    active: false,
    modeIdx: 0,
  });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const meta = SUBJECT_META[subjectId] ?? {
    title: "🌞 המחשה מונפשת: מערכות חשמל חכמות ואנרגיה מתחדשת",
    subtitle: "זרימת אנרגיה מפאנל סולארי דרך ממיר (Inverter) אל צרכני הבית החכם והאגירה:",
    caption: "הנפשה חיה (60fps) — מערכת סולארית ובית חכם",
  };

  const liveRef = useRef({ animRunning, subjectId, unitId, interactive });
  useEffect(() => {
    liveRef.current = { animRunning, subjectId, unitId, interactive };
  }, [animRunning, subjectId, unitId, interactive]);

  useEffect(() => {
    let rafId = 0;
    let t = 0;
    let lastTs = 0;

    const draw = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      const cur = liveRef.current;
      if (cur.animRunning && isGlobalMotionActive()) t += Math.min(dt, 0.05);

      const canvas = canvasRef.current;
      if (canvas && isCanvasVisible(canvas)) {
        const ctx = prepareHiDpiCanvas(canvas, 760, 230);
        if (ctx) {
          const W = 760;
          const H = 230;
          ctx.clearRect(0, 0, W, H);
          drawGridBg(ctx, W, H);

          const sid = cur.subjectId;

          if (sid === "mathematics") {
            if (!cur.interactive.active) {
              // Unit circle + live sine wave projection
              const cx = 135;
              const cy = H / 2 + 6;
              const r = 68;
              const ang = t * 1.5;
              ctx.strokeStyle = "rgba(148,163,184,0.35)";
              ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
              const px = cx + r * Math.cos(ang);
              const py = cy - r * Math.sin(ang);
              drawArrow(ctx, cx, cy, px, py, "#38bdf8", 3);
              ctx.strokeStyle = "rgba(251,191,36,0.5)";
              ctx.setLineDash([4, 4]);
              ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(255, py); ctx.stroke();
              ctx.setLineDash([]);

              ctx.strokeStyle = "#2dd4bf";
              ctx.lineWidth = 3;
              ctx.beginPath();
              for (let x = 0; x <= 460; x += 3) {
                const y = cy - Math.sin(ang - (x / 460) * Math.PI * 4) * r;
                if (x === 0) ctx.moveTo(255 + x, y); else ctx.lineTo(255 + x, y);
              }
              ctx.stroke();
              drawBadgeCircle(ctx, 255, py, 6, "#fbbf24", "", 8);
              ctx.fillStyle = "#f8fafc";
              ctx.font = "800 13px system-ui, sans-serif";
              ctx.textAlign = "center";
              ctx.fillText(`זווית θ = ${Math.round(((ang * 180) / Math.PI) % 360)}°  |  sin(θ) = ${Math.sin(ang).toFixed(2)}  |  cos(θ) = ${Math.cos(ang).toFixed(2)}`, W / 2, 24);
            } else {
              // Equation balance scale + unit prefix bars
              const tilt = Math.sin(t * 2) * 0.04;
              ctx.save();
              ctx.translate(W / 2, 132);
              ctx.rotate(tilt);
              ctx.strokeStyle = "#38bdf8";
              ctx.lineWidth = 5;
              ctx.beginPath(); ctx.moveTo(-180, 0); ctx.lineTo(180, 0); ctx.stroke();
              ctx.fillStyle = "#0284c7";
              ctx.fillRect(-165, -42, 110, 36);
              ctx.fillStyle = "#0d9488";
              ctx.fillRect(55, -42, 110, 36);
              ctx.fillStyle = "#fff";
              ctx.font = "800 14px system-ui, sans-serif";
              ctx.textAlign = "center";
              ctx.fillText("V = 230 V", -110, -20);
              ctx.fillText("I · R = 10·23", 110, -20);
              ctx.restore();
              ctx.fillStyle = "#fbbf24";
              ctx.font = "800 13px system-ui, sans-serif";
              ctx.textAlign = "center";
              ctx.fillText("איזון משוואה אלגברית: פעולה זהה בשני אגפים שומרת על השוויון", W / 2, 28);
            }
          } else if (sid === "industrial-electronics") {
            const filtered = cur.interactive.active;
            const cy = H / 2 + 8;
            ctx.strokeStyle = "rgba(148,163,184,0.35)";
            ctx.beginPath(); ctx.moveTo(30, cy); ctx.lineTo(310, cy); ctx.moveTo(420, cy + 44); ctx.lineTo(730, cy + 44); ctx.stroke();

            // Left: AC Input
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let x = 0; x <= 270; x += 3) {
              const y = cy - Math.sin((x / 270) * Math.PI * 4 - t * 3) * 52;
              if (x === 0) ctx.moveTo(34 + x, y); else ctx.lineTo(34 + x, y);
            }
            ctx.stroke();

            // Center: Diode Bridge Icon
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = "#f59e0b";
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.roundRect(326, 78, 76, 76, 12); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#fbbf24";
            ctx.font = "900 13px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("גשר", 364, 110);
            ctx.fillText("דיודות", 364, 128);

            // Right: Rectified Output
            ctx.strokeStyle = "#10b981";
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let x = 0; x <= 290; x += 3) {
              const s = Math.abs(Math.sin((x / 290) * Math.PI * 4 - t * 3));
              const val = filtered ? 0.84 + s * 0.14 : s;
              const y = cy + 44 - val * 88;
              if (x === 0) ctx.moveTo(428 + x, y); else ctx.lineTo(428 + x, y);
            }
            ctx.stroke();

            ctx.fillStyle = "#f8fafc";
            ctx.font = "800 13px system-ui, sans-serif";
            ctx.fillText("כניסת AC סינוסואידלית", 168, 28);
            ctx.fillStyle = "#6ee7b7";
            ctx.fillText(filtered ? "יציאת DC מיוצבת עם קבל סינון" : "יציאת DC פועמת (יישור גל מלא)", 574, 28);
          } else if (sid === "electrical-machines") {
            const rev = cur.interactive.active ? -1 : 1;
            const cx = W / 2;
            const cy = H / 2 + 8;
            // Stator ring
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 18;
            ctx.beginPath(); ctx.arc(cx, cy, 78, 0, Math.PI * 2); ctx.stroke();

            // 3 Stator poles pulsing 120 deg apart
            const pColors = ["#f43f5e", "#f59e0b", "#38bdf8"];
            for (let i = 0; i < 3; i++) {
              const a = (i * 2 * Math.PI) / 3;
              const intensity = 0.5 + 0.5 * Math.sin(t * 3 * rev - a);
              drawBadgeCircle(ctx, cx + 78 * Math.cos(a), cy + 78 * Math.sin(a), 14 + intensity * 4, pColors[i], `L${i + 1}`, 11);
            }

            // Rotating magnetic field arrow & squirrel cage rotor
            const fieldAng = t * 2.2 * rev;
            const rotorAng = t * 1.9 * rev; // Slight slip!
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(rotorAng);
            ctx.strokeStyle = "#10b981";
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
            for (let k = 0; k < 6; k++) {
              const ka = (k * Math.PI) / 3;
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(44 * Math.cos(ka), 44 * Math.sin(ka)); ctx.stroke();
            }
            ctx.restore();
            drawArrow(ctx, cx, cy, cx + 56 * Math.cos(fieldAng), cy + 56 * Math.sin(fieldAng), "#fbbf24", 4);

            ctx.fillStyle = "#fde047";
            ctx.font = "800 13px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(
              rev > 0 ? "שדה מגנטי מסתובב עם כיוון השעון (L1→L2→L3) | החלקת רוטור ~5%" : "החלפת שתי פאזות הופכת מיד את כיוון סיבוב המנוע!",
              W / 2,
              22,
            );
          } else if (sid === "electrical-installations") {
            const tripped = cur.interactive.active;
            // Distribution panel schematic: Supply -> Main -> RCD -> Load -> Earth
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = "#64748b";
            ctx.lineWidth = 2;
            ctx.strokeRect(44, 56, 110, 120);
            ctx.strokeRect(216, 56, 130, 120);
            ctx.strokeRect(430, 56, 130, 120);
            ctx.strokeRect(620, 56, 98, 120);

            // Phase (brown/orange) & Neutral (blue) wires
            ctx.strokeStyle = tripped ? "#475569" : "#f97316";
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(154, 86); ctx.lineTo(216, 86); ctx.moveTo(346, 86); ctx.lineTo(430, 86); ctx.stroke();
            ctx.strokeStyle = tripped ? "#475569" : "#38bdf8";
            ctx.beginPath(); ctx.moveTo(154, 144); ctx.lineTo(216, 144); ctx.moveTo(346, 144); ctx.lineTo(430, 144); ctx.stroke();

            if (!tripped) {
              drawFlowDots(ctx, [[154, 86], [430, 86]], t, 75, 28, "#fdba74", 4);
              drawFlowDots(ctx, [[430, 144], [154, 144]], t, 75, 28, "#7dd3fc", 4);
            } else {
              // Fault current going to earth (yellow-green)
              ctx.strokeStyle = "#eab308";
              ctx.lineWidth = 4;
              ctx.beginPath(); ctx.moveTo(560, 116); ctx.lineTo(620, 116); ctx.stroke();
              drawFlowDots(ctx, [[560, 116], [620, 116]], t, 90, 18, "#fef08a", 4.5);
            }

            ctx.fillStyle = "#f8fafc";
            ctx.font = "800 12px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("הזנה 230V", 99, 120);
            ctx.fillStyle = tripped ? "#f43f5e" : "#10b981";
            ctx.fillText(tripped ? "פחת קפץ! (OFF)" : "ממסר פחת (ON)", 281, 108);
            ctx.fillStyle = "#cbd5e1";
            ctx.fillText(tripped ? "ΔI ≥ 30 mA" : "I_L = I_N", 281, 128);
            ctx.fillStyle = "#f8fafc";
            ctx.fillText("צרכן / גוף מתכתי", 495, 120);
            ctx.fillStyle = "#eab308";
            ctx.fillText("הארקה PE ⏚", 669, 120);
            ctx.fillStyle = tripped ? "#fda4af" : "#6ee7b7";
            ctx.font = "800 13px system-ui, sans-serif";
            ctx.fillText(
              tripped ? "⚡ זליגה לאדמה זוהתה — ממסר הפחת ניתק את ההזנה תוך < 40 ms!" : "✓ מצב תקין: זרם הפאזה שווה לזרם החוזר באפס",
              W / 2,
              28,
            );
          } else if (sid === "control-switching") {
            const running = cur.interactive.active;
            // Control ladder rails
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(68, 46); ctx.lineTo(68, 186);
            ctx.moveTo(W - 68, 46); ctx.lineTo(W - 68, 186);
            // Main rung
            ctx.moveTo(68, 86); ctx.lineTo(W - 68, 86);
            // Self-holding branch around START
            ctx.moveTo(250, 86); ctx.lineTo(250, 146); ctx.lineTo(410, 146); ctx.lineTo(410, 86);
            ctx.stroke();

            if (running) {
              drawFlowDots(ctx, [[68, 86], [250, 86], [250, 146], [410, 146], [410, 86], [W - 68, 86]], t, 85, 28, "#10b981", 4);
            }

            drawBadgeCircle(ctx, 165, 86, 22, "#e11d48", "STOP", 10);
            drawBadgeCircle(ctx, 330, 86, 22, "#0284c7", "START", 9);
            drawBadgeCircle(ctx, 330, 146, 22, running ? "#10b981" : "#475569", "KM1", 10);
            drawBadgeCircle(ctx, 560, 86, 26, running ? "#f59e0b" : "#334155", "סליל KM1", 9);

            ctx.fillStyle = running ? "#6ee7b7" : "#cbd5e1";
            ctx.font = "800 13px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(
              running ? "✓ המגען נעול בהחזקה עצמית דרך מגע עזר KM1 (13-14) — המנוע פועל!" : "מצב המתנה: לחצו על START כדי להפעיל ולנעול את המגען KM1",
              W / 2,
              24,
            );
          } else if (sid === "technical-english") {
            const fields = [
              { x: 115, y: 108, en: "400V Δ / 690V Y", he: "מתח עבודה במשולש / כוכב" },
              { x: 295, y: 108, en: "50 Hz • 1450 RPM", he: "תדר רשת ומהירות סיבוב" },
              { x: 475, y: 108, en: "11 kW • cos φ 0.85", he: "הספק נקוב וגורם הספק" },
              { x: 645, y: 108, en: "IP65 • Cl. F", he: "אטימות לאבק/מים ודרגת בידוד" },
            ];
            const activeIdx = Math.floor(t * 0.7) % fields.length;
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.roundRect(30, 58, W - 60, 108, 14); ctx.fill(); ctx.stroke();

            fields.forEach((f, idx) => {
              const isAct = idx === activeIdx;
              ctx.fillStyle = isAct ? "#0284c7" : "#0f172a";
              ctx.strokeStyle = isAct ? "#38bdf8" : "#334155";
              ctx.beginPath(); ctx.roundRect(f.x - 76, f.y - 34, 152, 68, 10); ctx.fill(); ctx.stroke();
              ctx.fillStyle = "#ffffff";
              ctx.font = "900 13px ui-monospace, monospace";
              ctx.textAlign = "center";
              ctx.fillText(f.en, f.x, f.y - 4);
              ctx.fillStyle = isAct ? "#fef08a" : "#94a3b8";
              ctx.font = "700 11px system-ui, sans-serif";
              ctx.fillText(f.he, f.x, f.y + 18);
            });
            ctx.fillStyle = "#7dd3fc";
            ctx.font = "800 13px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("MOTOR NAMEPLATE — קריאת לוחית נתונים טכנית", W / 2, 30);
          } else if (sid === "plc") {
            const stages = [
              { x: 140, label: "1. קריאת כניסות", sub: "I0.0, I0.1, חיישנים", col: "#0284c7" },
              { x: 380, label: "2. הרצת Ladder", sub: "AND / OR / NOT / טיימר", col: "#f59e0b" },
              { x: 620, label: "3. עדכון יציאות", sub: "Q0.0, Q0.1, מגענים", col: "#10b981" },
            ];
            const activeStage = Math.floor(t * 1.4) % 3;
            stages.forEach((st, i) => {
              const act = i === activeStage;
              ctx.fillStyle = act ? st.col : "#1e293b";
              ctx.strokeStyle = st.col;
              ctx.lineWidth = act ? 3.5 : 2;
              ctx.beginPath(); ctx.roundRect(st.x - 95, 76, 190, 76, 14); ctx.fill(); ctx.stroke();
              ctx.fillStyle = "#ffffff";
              ctx.font = "800 13px system-ui, sans-serif";
              ctx.textAlign = "center";
              ctx.fillText(st.label, st.x, 108);
              ctx.font = "700 11px system-ui, sans-serif";
              ctx.fillText(st.sub, st.x, 130);
            });
            drawArrow(ctx, 240, 114, 280, 114, "#fbbf24", 3);
            drawArrow(ctx, 480, 114, 520, 114, "#fbbf24", 3);
            ctx.fillStyle = "#7dd3fc";
            ctx.font = "800 13px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("מחזור סריקה מחזורי (Scan Cycle) — חוזר על עצמו כל כמה מילישניות", W / 2, 32);
          } else if (sid === "safety") {
            const rules = ["1. ניתוק ממתח", "2. מניעת חיבור", "3. וידוא היעדר מתח", "4. הארקה וקיצור", "5. גידור ושילוט"];
            const activeRule = Math.floor(t * 0.9) % rules.length;
            rules.forEach((r, i) => {
              const x = 86 + i * 147;
              const act = i === activeRule;
              ctx.fillStyle = act ? "#d97706" : "#1e293b";
              ctx.strokeStyle = act ? "#fef08a" : "#475569";
              ctx.lineWidth = 2.5;
              ctx.beginPath(); ctx.roundRect(x - 62, 82, 124, 68, 12); ctx.fill(); ctx.stroke();
              ctx.fillStyle = "#ffffff";
              ctx.font = "800 12px system-ui, sans-serif";
              ctx.textAlign = "center";
              ctx.fillText(r, x, 120);
            });
            ctx.fillStyle = "#fde047";
            ctx.font = "800 14px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("5 כללי הזהב לבטיחות בעבודה בקרבת חשמל (עיוני בלבד)", W / 2, 34);
          } else if (sid === "installation-design" || sid === "electrical-measurements" || sid === "technical-reporting") {
            // Balanced 3-phase bars / measured vs calculated chart
            const bars = [
              { label: sid === "installation-design" ? "פאזה L1" : "ערך מחושב", val: 0.72 + Math.sin(t * 1.5) * 0.08, col: "#38bdf8" },
              { label: sid === "installation-design" ? "פאזה L2" : "ערך נמדד", val: 0.69 + Math.cos(t * 1.5) * 0.07, col: "#10b981" },
              { label: sid === "installation-design" ? "פאזה L3" : "סטייה %", val: sid === "installation-design" ? 0.74 + Math.sin(t * 1.2 + 1) * 0.06 : 0.14, col: "#f59e0b" },
            ];
            bars.forEach((b, i) => {
              const bx = 175 + i * 195;
              const bh = b.val * 120;
              ctx.fillStyle = b.col;
              ctx.beginPath(); ctx.roundRect(bx - 42, 178 - bh, 84, bh, 8); ctx.fill();
              ctx.fillStyle = "#f8fafc";
              ctx.font = "800 13px system-ui, sans-serif";
              ctx.textAlign = "center";
              ctx.fillText(b.label, bx, 202);
              ctx.fillText(`${Math.round(b.val * 100)}%`, bx, 170 - bh);
            });
            ctx.fillStyle = "#7dd3fc";
            ctx.font = "800 13px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(
              sid === "installation-design" ? "איזון עומסים תלת-פאזי בלוח מתוכנן" : "השוואת תוצאה מחושבת מול נמדדת ובקרת סטייה",
              W / 2,
              26,
            );
          } else {
            // Physics / Practical Work / Solar & Smart Home energy flow
            const nodes = [
              { x: 120, label: sid === "physics" ? "מקור אנרגיה" : "פאנל / הזנה", col: "#f59e0b" },
              { x: 380, label: sid === "physics" ? "המרה / השראה" : "ממיר / בקרה", col: "#0284c7" },
              { x: 640, label: sid === "physics" ? "עבודה מועילה" : "צרכן / אגירה", col: "#10b981" },
            ];
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(120, 118); ctx.lineTo(640, 118); ctx.stroke();
            drawFlowDots(ctx, [[120, 118], [640, 118]], t, 85, 28, "#fbbf24", 4.5);
            nodes.forEach((n) => {
              drawBadgeCircle(ctx, n.x, 118, 40, n.col, n.label, 10);
            });
            ctx.fillStyle = "#fde047";
            ctx.font = "800 13px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("זרימת אנרגיה ובקרה מונפשת במערכת החשמלית", W / 2, 28);
          }
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <section className={styles.simCard} dir="rtl" aria-label={meta.title}>
      <div className={styles.simHeader} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <div>
          <h2 className={styles.simTitle} style={{ fontSize: "1.12rem" }}>{meta.title}</h2>
          <p className={styles.simSub}>{meta.subtitle}</p>
        </div>
        <div className={styles.btnRow}>
          {meta.toggleOnLabel && meta.toggleOffLabel && (
            <button
              type="button"
              className={`${styles.actionBtn} ${interactive.active ? styles.actionBtnDanger : styles.actionBtnTeal}`}
              onClick={() => setInteractive((prev) => ({ ...prev, active: !prev.active }))}
            >
              {interactive.active ? meta.toggleOnLabel : meta.toggleOffLabel}
            </button>
          )}
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.actionBtnSecondary}`}
            onClick={() => setAnimRunning((r) => !r)}
          >
            {animRunning ? "⏸️ השהה" : "▶️ הפעל"}
          </button>
        </div>
      </div>

      <div className={styles.canvasStage}>
        <div className={styles.canvasCaptionBar}>
          <span>
            <span className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`} />
            {meta.caption}
          </span>
        </div>
        <canvas
          ref={canvasRef}
          className={styles.animCanvas}
          width={760}
          height={230}
          aria-label={meta.caption}
        />
      </div>
    </section>
  );
}
