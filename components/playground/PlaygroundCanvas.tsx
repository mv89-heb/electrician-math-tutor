"use client";

import { useEffect, useRef } from "react";
import type { MissionId } from "../../lib/electric-playground";

export type PlaygroundCanvasProps = {
  missionId: MissionId;
  // Mission 1: Ohm
  ohmVoltage: number;
  ohmResistance: number;
  ohmStatus: "low" | "win" | "burnt";
  // Mission 2: Heat
  heatCurrent: number;
  heatArea: number;
  heatWatts: number;
  heatSafe: boolean;
  // Mission 3: RCD
  rcdLeakMa: number;
  rcdTripped: boolean;
  // Mission 4: Beer cosPhi
  beerCapKvar: number;
  beerCosPhi: number;
  // Mission 5: Star-Delta
  motorMode: "off" | "star" | "delta";
  motorSpeedPct: number;
  motorTripped: boolean;
  // Mission 6: BESS
  bessCRate: number;
  bessPowerKw: number;
  bessHours: number;
};

function drawCartoonCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  label: string,
  mood: "happy" | "push" | "sweat" | "alert",
  t: number,
) {
  const bob = Math.sin(t * 4 + x * 0.02) * 2.5;
  const cy = y + bob;

  // Body circle
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#0f172a";
  ctx.stroke();

  // Eyes
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(x - radius * 0.28, cy - radius * 0.16, radius * 0.22, 0, Math.PI * 2);
  ctx.arc(x + radius * 0.28, cy - radius * 0.16, radius * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#0f172a";
  const pupilShift = mood === "push" ? 2.2 : 0;
  ctx.beginPath();
  ctx.arc(x - radius * 0.28 + pupilShift, cy - radius * 0.16, radius * 0.1, 0, Math.PI * 2);
  ctx.arc(x + radius * 0.28 + pupilShift, cy - radius * 0.16, radius * 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Mouth
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  if (mood === "happy") {
    ctx.arc(x, cy + radius * 0.08, radius * 0.32, 0.15 * Math.PI, 0.85 * Math.PI);
  } else if (mood === "alert") {
    ctx.arc(x, cy + radius * 0.28, radius * 0.16, 0, Math.PI * 2);
  } else if (mood === "sweat") {
    ctx.arc(x, cy + radius * 0.42, radius * 0.28, 1.15 * Math.PI, 1.85 * Math.PI);
  } else {
    ctx.moveTo(x - radius * 0.26, cy + radius * 0.24);
    ctx.lineTo(x + radius * 0.26, cy + radius * 0.24);
  }
  ctx.stroke();

  // Sweat drop when stressed
  if (mood === "sweat") {
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(x + radius * 0.85, cy - radius * 0.45 + ((t * 18) % 10), 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Symbol badge on chest
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 13px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x, cy + radius + 14);
  ctx.restore();
}

export function PlaygroundCanvas(props: PlaygroundCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef(props);

  useEffect(() => {
    propsRef.current = props;
  }, [props]);

  useEffect(() => {
    let rafId = 0;
    let t = 0;
    let last = 0;

    const render = (ts: number) => {
      if (!last) last = ts;
      const dt = Math.min((ts - last) / 1000, 0.05);
      last = ts;
      t += dt;

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = 720;
        const h = 270;
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
          canvas.width = w * dpr;
          canvas.height = h * dpr;
        }
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);

          // Dark calm stage background
          const bg = ctx.createLinearGradient(0, 0, w, h);
          bg.addColorStop(0, "#0f172a");
          bg.addColorStop(1, "#1e293b");
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);

          // Subtle grid
          ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
          ctx.lineWidth = 1;
          for (let gx = 0; gx < w; gx += 30) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, h);
            ctx.stroke();
          }
          for (let gy = 0; gy < h; gy += 30) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(w, gy);
            ctx.stroke();
          }

          const p = propsRef.current;

          if (p.missionId === "ohm-bulb") {
            const current = p.ohmVoltage / Math.max(1, p.ohmResistance);
            const squeeze = Math.min(28, Math.max(0, (p.ohmResistance - 4) * 1.1));

            // Pipe / wire
            ctx.fillStyle = "#334155";
            ctx.fillRect(120, 110, 440, 56);
            // Squeezed middle by Ohm
            ctx.fillStyle = "#0f172a";
            ctx.beginPath();
            ctx.moveTo(310, 108);
            ctx.quadraticCurveTo(360, 110 + squeeze, 410, 108);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(310, 168);
            ctx.quadraticCurveTo(360, 166 - squeeze, 410, 168);
            ctx.fill();

            // Moving Ampere runners inside pipe
            const speed = Math.min(220, Math.max(20, current * 42));
            for (let i = 0; i < 6; i++) {
              const rx = 135 + ((t * speed + i * 74) % 415);
              ctx.fillStyle = p.ohmStatus === "burnt" ? "#fb7185" : "#38bdf8";
              ctx.beginPath();
              ctx.arc(rx, 138, 10, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "#0f172a";
              ctx.font = "900 10px Arial";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText("I", rx, 138);
            }

            // Character: Volt pushing from left
            drawCartoonCharacter(
              ctx,
              80,
              138,
              30,
              "#f59e0b",
              `וולט ${p.ohmVoltage}V`,
              p.ohmVoltage > 32 ? "push" : "happy",
              t,
            );

            // Character: Ohm squeezing from top
            drawCartoonCharacter(
              ctx,
              360,
              62 + squeeze * 0.45,
              25,
              "#e11d48",
              `אוהם ${p.ohmResistance}Ω`,
              p.ohmResistance > 16 ? "push" : "happy",
              t,
            );

            // Light bulb on right
            const bulbX = 625;
            const bulbY = 132;
            const glowAlpha =
              p.ohmStatus === "burnt"
                ? 0.25
                : p.ohmStatus === "win"
                  ? 0.9
                  : Math.min(0.45, current * 0.18);
            const grad = ctx.createRadialGradient(bulbX, bulbY, 8, bulbX, bulbY, 64);
            grad.addColorStop(0, p.ohmStatus === "burnt" ? "rgba(244,63,94,0.8)" : `rgba(250,204,21,${glowAlpha})`);
            grad.addColorStop(1, "rgba(250,204,21,0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(bulbX, bulbY, 64, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle =
              p.ohmStatus === "burnt" ? "#475569" : p.ohmStatus === "win" ? "#fde047" : "#fef08a";
            ctx.beginPath();
            ctx.arc(bulbX, bulbY, 28, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = "#f8fafc";
            ctx.stroke();

            ctx.fillStyle = "#ffffff";
            ctx.font = "900 15px Arial";
            ctx.textAlign = "center";
            ctx.fillText(
              p.ohmStatus === "burnt" ? "💥 נשרפה!" : p.ohmStatus === "win" ? "✨ מושלם!" : "🕯️ חלש",
              bulbX,
              bulbY + 52,
            );
            ctx.fillStyle = "#7dd3fc";
            ctx.font = "800 14px Arial";
            ctx.fillText(`I = ${current.toFixed(2)} A (יעד: 2.0–3.0 A)`, 360, 232);
          } else if (p.missionId === "heat-cable") {
            const thick = 14 + p.heatArea * 5.5;
            const hotRatio = Math.min(1, p.heatWatts / 65);
            const rCol = Math.round(56 + hotRatio * 195);
            const gCol = Math.round(189 - hotRatio * 140);
            const bCol = Math.round(248 - hotRatio * 200);

            // Copper cable bar
            ctx.fillStyle = `rgb(${rCol}, ${gCol}, ${bCol})`;
            ctx.beginPath();
            ctx.roundRect(130, 138 - thick / 2, 460, thick, 10);
            ctx.fill();
            ctx.strokeStyle = "#f8fafc";
            ctx.lineWidth = 2;
            ctx.stroke();

            // Heat waves if unsafe
            if (!p.heatSafe) {
              ctx.strokeStyle = "rgba(251, 146, 60, 0.85)";
              ctx.lineWidth = 3;
              for (let i = 0; i < 6; i++) {
                const wx = 180 + i * 72;
                ctx.beginPath();
                ctx.moveTo(wx, 110 - thick / 2);
                ctx.quadraticCurveTo(wx + Math.sin(t * 7 + i) * 9, 82 - thick / 2, wx, 58 - thick / 2);
                ctx.stroke();
              }
            }

            // Running Amperes
            const count = Math.max(3, Math.round(p.heatCurrent / 4));
            for (let i = 0; i < count; i++) {
              const ax = 145 + ((t * (30 + p.heatCurrent * 5) + i * (430 / count)) % 430);
              ctx.fillStyle = "#ffffff";
              ctx.beginPath();
              ctx.arc(ax, 138, 6.5, 0, Math.PI * 2);
              ctx.fill();
            }

            drawCartoonCharacter(
              ctx,
              76,
              138,
              27,
              "#0284c7",
              `אמפר ${p.heatCurrent}A`,
              p.heatSafe ? "happy" : "sweat",
              t,
            );

            ctx.fillStyle = p.heatSafe ? "#6ee7b7" : "#fda4af";
            ctx.font = "900 18px Arial";
            ctx.textAlign = "center";
            ctx.fillText(
              `חום בכבל (I²·R): ${p.heatWatts.toFixed(1)} W  |  חתך כבל: ${p.heatArea} mm²`,
              360,
              232,
            );
          } else if (p.missionId === "rcd-shower") {
            const tilt = p.rcdTripped ? 0.32 : Math.min(0.28, (p.rcdLeakMa / 35) * 0.25);

            // Seesaw balance bar held by RCD Guardian
            ctx.save();
            ctx.translate(360, 128);
            ctx.rotate(tilt);
            ctx.fillStyle = p.rcdTripped ? "#f43f5e" : "#10b981";
            ctx.fillRect(-170, -6, 340, 12);
            // Left pan: Outgoing current (10.00 A)
            ctx.fillStyle = "#38bdf8";
            ctx.beginPath();
            ctx.arc(-145, -24, 20, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#0f172a";
            ctx.font = "900 11px Arial";
            ctx.textAlign = "center";
            ctx.fillText("10.00A", -145, -21);
            // Right pan: Returning current
            const retA = Math.max(0, 10 - p.rcdLeakMa / 1000);
            ctx.fillStyle = p.rcdLeakMa >= 30 ? "#fb7185" : "#38bdf8";
            ctx.beginPath();
            ctx.arc(145, -24, 20, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#0f172a";
            ctx.fillText(`${retA.toFixed(3)}A`, 145, -21);
            ctx.restore();

            // Guardian RCD character
            drawCartoonCharacter(
              ctx,
              360,
              178,
              28,
              p.rcdTripped ? "#f43f5e" : "#059669",
              p.rcdTripped ? "🚨 הפחת קפץ!" : "🛡️ פחת שומר",
              p.rcdTripped ? "alert" : "happy",
              t,
            );

            ctx.fillStyle = p.rcdTripped ? "#fda4af" : "#7dd3fc";
            ctx.font = "900 16px Arial";
            ctx.textAlign = "center";
            ctx.fillText(
              p.rcdTripped
                ? `זליגה ${p.rcdLeakMa} mA ≥ 30 mA ← ניתוק תוך 40ms! האדם ניצל!`
                : `זליגה נוכחית: ${p.rcdLeakMa} mA (מתחת ל-30 mA — הפחת שומר על שקט)`,
              360,
              244,
            );
          } else if (p.missionId === "beer-cosphi") {
            // Giant Beer Mug!
            const mugX = 275;
            const mugY = 42;
            const mugW = 140;
            const mugH = 165;
            const beerH = 92; // P = 60 kW fixed
            const foamRatio = Math.max(0.08, 1 - p.beerCosPhi);
            const foamH = Math.min(mugH - beerH, Math.max(12, foamRatio * 200));

            // Mug handle
            ctx.strokeStyle = "#e2e8f0";
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.arc(mugX + mugW, mugY + 84, 34, -Math.PI / 2, Math.PI / 2);
            ctx.stroke();

            // Mug body glass
            ctx.fillStyle = "rgba(255,255,255,0.08)";
            ctx.fillRect(mugX, mugY, mugW, mugH);

            // Golden beer (P)
            ctx.fillStyle = "#f59e0b";
            ctx.fillRect(mugX + 4, mugY + mugH - beerH - 4, mugW - 8, beerH);

            // White foam (Q)
            ctx.fillStyle = "#f8fafc";
            ctx.fillRect(mugX + 4, mugY + mugH - beerH - foamH - 4, mugW - 8, foamH);

            // Mug border
            ctx.strokeStyle = "#e2e8f0";
            ctx.lineWidth = 4;
            ctx.strokeRect(mugX, mugY, mugW, mugH);

            // Labels inside mug
            ctx.fillStyle = "#0f172a";
            ctx.font = "900 13px Arial";
            ctx.textAlign = "center";
            ctx.fillText("בירה P = 60kW", mugX + mugW / 2, mugY + mugH - beerH / 2);
            ctx.fillStyle = "#475569";
            ctx.font = "900 12px Arial";
            ctx.fillText("קצף (Q)", mugX + mugW / 2, mugY + mugH - beerH - foamH / 2 - 2);

            // Capacitor character pushing foam down
            drawCartoonCharacter(
              ctx,
              150,
              132,
              28,
              "#0d9488",
              `קבל ${p.beerCapKvar} kVAr`,
              p.beerCosPhi >= 0.92 ? "happy" : "push",
              t,
            );

            ctx.fillStyle = p.beerCosPhi >= 0.92 ? "#6ee7b7" : "#fde68a";
            ctx.font = "900 17px Arial";
            ctx.textAlign = "center";
            ctx.fillText(`cos φ = ${p.beerCosPhi.toFixed(2)}  (יעד: 0.92 ומעלה!)`, 360, 240);
          } else if (p.missionId === "star-delta-motor") {
            const cx = 360;
            const cy = 122;
            const spinRate = p.motorTripped ? 0 : (p.motorSpeedPct / 100) * 6;
            const angle = t * spinRate;

            // Spinning rotor wheel
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(angle);
            ctx.strokeStyle = p.motorTripped ? "#f43f5e" : "#38bdf8";
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(0, 0, 58, 0, Math.PI * 2);
            ctx.stroke();

            // 3 phase spokes at 120 deg
            const phaseColors = ["#b45309", "#94a3b8", "#e2e8f0"];
            for (let i = 0; i < 3; i++) {
              const a = (i * 2 * Math.PI) / 3;
              ctx.strokeStyle = phaseColors[i];
              ctx.lineWidth = 7;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(a) * 54, Math.sin(a) * 54);
              ctx.stroke();
            }
            ctx.restore();

            drawCartoonCharacter(
              ctx,
              150,
              126,
              27,
              p.motorMode === "delta" ? "#f59e0b" : "#0284c7",
              p.motorMode === "star" ? "כוכב Y (עדין)" : p.motorMode === "delta" ? "משולש Δ (×3!)" : "כבוי",
              p.motorTripped ? "alert" : "happy",
              t,
            );

            ctx.fillStyle = p.motorTripped ? "#fda4af" : "#7dd3fc";
            ctx.font = "900 16px Arial";
            ctx.textAlign = "center";
            ctx.fillText(
              p.motorTripped
                ? "💥 זינוק ישר למשולש הקפיץ את המפסק! תתחיל בכוכב Y!"
                : `מהירות מנוע: ${p.motorSpeedPct}%  |  מצב: ${p.motorMode === "off" ? "כבוי" : p.motorMode === "star" ? "כוכב (התנעה שקטה)" : "משולש (כוח מלא ×3!)"}`,
              360,
              235,
            );
          } else {
            // Mission 6: BESS Giant Battery
            const bx = 260;
            const by = 52;
            const bw = 200;
            const bh = 132;
            // Battery terminal
            ctx.fillStyle = "#94a3b8";
            ctx.fillRect(bx + bw, by + 40, 16, 52);
            // Outer shell
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = "#e2e8f0";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, bh, 16);
            ctx.fill();
            ctx.stroke();

            // Animated charge level fill
            const fillPct = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * p.bessCRate * 1.4));
            ctx.fillStyle = p.bessCRate > 1.2 ? "#f59e0b" : "#10b981";
            ctx.beginPath();
            ctx.roundRect(bx + 8, by + 8, (bw - 16) * fillPct, bh - 16, 10);
            ctx.fill();

            // Cute face on battery
            ctx.fillStyle = "#0f172a";
            ctx.beginPath();
            ctx.arc(bx + 78, by + 56, 7, 0, Math.PI * 2);
            ctx.arc(bx + 122, by + 56, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#0f172a";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(bx + 100, by + 76, 16, 0.1 * Math.PI, 0.9 * Math.PI);
            ctx.stroke();

            ctx.fillStyle = "#6ee7b7";
            ctx.font = "900 17px Arial";
            ctx.textAlign = "center";
            ctx.fillText(
              `100 kWh @ ${p.bessCRate}C  →  הספק: ${p.bessPowerKw.toFixed(0)} kW  |  זמן: ${p.bessHours.toFixed(2)} שעות`,
              360,
              232,
            );
          }

          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height: "auto", display: "block", borderRadius: 16 }}
      aria-label="הנפשת מגרש המשחקים לחשמל"
    />
  );
}
