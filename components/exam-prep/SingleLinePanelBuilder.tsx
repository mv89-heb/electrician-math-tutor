"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CIRCUIT_TEMPLATES,
  createDefaultPanelCircuits,
  evaluatePanelDesign,
  PANEL_SUPPLY_SPECS,
  type CircuitTemplateId,
  type EarthingSystemId,
  type PanelCircuitItem,
  type PhaseAssignment,
  type SupplyTypeId,
} from "../../lib/panel-builder";
import { prepareHiDpiCanvas } from "../electrical-theory/canvasPrimitives";
import styles from "./ExamPrepHub.module.css";

const PHASE_COLORS: Record<PhaseAssignment, string> = {
  L1: "#92400e",
  L2: "#ea580c",
  L3: "#334155",
  "3~": "#0284c7",
};

export function SingleLinePanelBuilder() {
  const [supplyId, setSupplyId] = useState<SupplyTypeId>("3x40");
  const [earthing, setEarthing] = useState<EarthingSystemId>("TN-C-S");
  const [includeSpd, setIncludeSpd] = useState(true);
  const [includeMainRcd, setIncludeMainRcd] = useState(true);
  const [demandFactor, setDemandFactor] = useState(0.75);
  const [circuits, setCircuits] = useState<PanelCircuitItem[]>(() => createDefaultPanelCircuits());
  const nextUidRef = useRef(100);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const evaluation = useMemo(
    () =>
      evaluatePanelDesign({
        supplyId,
        earthing,
        includeSpd,
        includeMainRcd,
        demandFactor,
        circuits,
      }),
    [supplyId, earthing, includeSpd, includeMainRcd, demandFactor, circuits],
  );

  // Render crisp Israeli Single-Line Schematic on HiDPI Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = 760;
    const H = 410;
    const ctx = prepareHiDpiCanvas(canvas, W, H);
    if (!ctx) return;

    // Blueprint background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(2, 132, 199, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 20; x < W; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 20; y < H; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Border & title block (Engineering Drawing look)
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, W - 16, H - 16);

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(8, 8, W - 16, 30);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(
      `שרטוט חד-קווי ללוח חשמל • הזנה ${evaluation.supply.id} • שיטת הגנה: ${earthing} • כבל הזנה ≥ ${evaluation.supply.minFeederSectionMm2}mm² Cu`,
      W - 20,
      27,
    );

    // Top Incoming Feed -> Main Breaker -> SPD -> Main RCD -> Busbar
    const cx = W / 2;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx, 48);
    ctx.lineTo(cx, 196);
    ctx.stroke();

    // Slashes on feeder (// for 1~, /// for 3~)
    const slashes = evaluation.supply.phases === 3 ? [-8, 0, 8] : [-4, 4];
    for (const dy of slashes) {
      ctx.beginPath();
      ctx.moveTo(cx - 8, 66 + dy);
      ctx.lineTo(cx + 8, 58 + dy);
      ctx.stroke();
    }

    // Label incoming supply
    ctx.fillStyle = "#0369a1";
    ctx.font = "800 11px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText(`IEC / חח״י ${evaluation.supply.phases === 3 ? "400/230V 3~" : "230V 1~"}`, cx + 16, 65);

    const drawInlineDevice = (y: number, title: string, sub: string, border: string, bg: string) => {
      ctx.fillStyle = bg;
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - 72, y, 144, 34, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(title, cx, y + 14);
      ctx.fillStyle = "#475569";
      ctx.font = "700 10px ui-monospace, monospace";
      ctx.fillText(sub, cx, y + 28);
    };

    drawInlineDevice(
      78,
      `מפסק ראשי ${evaluation.supply.id}`,
      evaluation.isWithinSupply ? `Ib=${evaluation.maxPhaseCurrentA}A ≤ In ✓` : `עומס יתר ${evaluation.maxPhaseCurrentA}A!`,
      evaluation.isWithinSupply ? "#0284c7" : "#e11d48",
      evaluation.isWithinSupply ? "#f0f9ff" : "#fff1f2",
    );

    // Optional SPD branch before RCD
    if (includeSpd) {
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx + 72, 122);
      ctx.lineTo(cx + 150, 122);
      ctx.stroke();

      ctx.fillStyle = "#fffbeb";
      ctx.strokeStyle = "#d97706";
      ctx.beginPath();
      ctx.roundRect(cx + 150, 104, 152, 36, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#92400e";
      ctx.font = "800 10.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("מגן ברקים SPD Type 1+2", cx + 226, 119);
      ctx.font = "700 9.5px ui-monospace, monospace";
      ctx.fillText("לפני פחת • L ≤ 0.5m → PE", cx + 226, 133);
    }

    // Earthing / PE bar box on left
    ctx.fillStyle = "#fefce8";
    ctx.strokeStyle = "#ca8a04";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(26, 102, 180, 44, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#713f12";
    ctx.font = "800 10.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(earthing === "TN-C-S" ? "פה״פ + איפוס (TN-C-S)" : "פס PE + אלקטרודה (TT)", 116, 120);
    ctx.font = "700 10px ui-monospace, monospace";
    ctx.fillText(earthing === "TN-C-S" ? "PEN ≥ 10mm² • R_E ≤ 20Ω" : "ללא איפוס • R_E ≤ 5Ω", 116, 136);

    // Main RCD
    drawInlineDevice(
      146,
      includeMainRcd ? "מפסק מגן (פחת 30mA)" : "⚠️ חסר פחת 30mA!",
      includeMainRcd ? `RCD ${evaluation.supply.phases === 3 ? "4P" : "2P"} Type A` : "ליקוי בטיחות חמור",
      includeMainRcd ? "#0d9488" : "#e11d48",
      includeMainRcd ? "#f0fdfa" : "#fff1f2",
    );

    // Horizontal Main Busbar
    const busY = 202;
    const count = Math.max(1, circuits.length);
    const padX = 56;
    const busLeft = padX;
    const busRight = W - padX;

    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(busLeft, busY);
    ctx.lineTo(busRight, busY);
    ctx.stroke();

    // Outgoing Circuits along Busbar
    const span = busRight - busLeft;
    circuits.forEach((c, idx) => {
      const x = count === 1 ? cx : busLeft + (span * idx) / (count - 1);
      const col = PHASE_COLORS[c.phases === 3 ? "3~" : evaluation.supply.phases === 1 ? "L1" : c.assignedPhase];

      // Vertical feeder down
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x, busY);
      ctx.lineTo(x, 326);
      ctx.stroke();

      // Circuit breaker symbol box
      const bw = Math.min(82, Math.max(54, Math.floor(span / Math.max(count, 4)) - 8));
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(x - bw / 2, 224, bw, 42, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "800 9.5px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(c.breakerLabel, x, 241);
      ctx.fillStyle = col;
      ctx.font = "800 9px ui-monospace, monospace";
      ctx.fillText(c.phases === 3 ? "3~ 400V" : evaluation.supply.phases === 1 ? "L1 230V" : `${c.assignedPhase} 230V`, x, 256);

      // Slashes (// or ///) on outgoing cable
      const cSlashes = c.phases === 3 ? [-5, 0, 5] : [-3, 3];
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6;
      for (const dy of cSlashes) {
        ctx.beginPath();
        ctx.moveTo(x - 6, 286 + dy);
        ctx.lineTo(x + 6, 280 + dy);
        ctx.stroke();
      }

      // Load circle + label
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, 336, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.font = "800 8.5px ui-monospace, monospace";
      ctx.fillText(`${c.powerKw}k`, x, 339);

      ctx.fillStyle = "#0f172a";
      ctx.font = "800 9px system-ui, sans-serif";
      const shortName = c.nameHe.length > 12 ? `${c.nameHe.slice(0, 11)}…` : c.nameHe;
      ctx.fillText(shortName, x, 362);
      ctx.fillStyle = "#64748b";
      ctx.font = "700 8.2px ui-monospace, monospace";
      ctx.fillText(c.cableSpec.replace(" Cu", ""), x, 375);
    });

    // Bottom phase current meter strip
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(10, H - 28, W - 20, 19);
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 10.5px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText(
      evaluation.supply.phases === 3
        ? `L1: ${evaluation.phaseCurrentsA.L1}A  |  L2: ${evaluation.phaseCurrentsA.L2}A  |  L3: ${evaluation.phaseCurrentsA.L3}A  |  P_demand: ${evaluation.demandKw}kW  |  חוסר איזון: ${evaluation.imbalancePct}%`
        : `L1: ${evaluation.phaseCurrentsA.L1}A  |  P_demand: ${evaluation.demandKw}kW  |  ראשי: ${evaluation.supply.mainInA}A`,
      W / 2,
      H - 14,
    );
  }, [evaluation, earthing, includeSpd, includeMainRcd, circuits]);

  const addCircuit = (templateId: CircuitTemplateId) => {
    if (circuits.length >= 10) return;
    const tpl = CIRCUIT_TEMPLATES.find((t) => t.templateId === templateId);
    if (!tpl) return;
    // Smart auto-balance: pick the least-loaded phase for 1-phase circuits
    let assignedPhase: PhaseAssignment = "3~";
    if (tpl.phases === 1) {
      const { L1, L2, L3 } = evaluation.phaseCurrentsA;
      if (evaluation.supply.phases === 1) assignedPhase = "L1";
      else if (L1 <= L2 && L1 <= L3) assignedPhase = "L1";
      else if (L2 <= L3) assignedPhase = "L2";
      else assignedPhase = "L3";
    }
    const uid = `c-${++nextUidRef.current}`;
    setCircuits((prev) => [...prev, { ...tpl, uid, assignedPhase }]);
  };

  const cycleCircuitPhase = (uid: string) => {
    setCircuits((prev) =>
      prev.map((c) => {
        if (c.uid !== uid || c.phases === 3) return c;
        const next: PhaseAssignment = c.assignedPhase === "L1" ? "L2" : c.assignedPhase === "L2" ? "L3" : "L1";
        return { ...c, assignedPhase: next };
      }),
    );
  };

  const removeCircuit = (uid: string) => {
    setCircuits((prev) => prev.filter((c) => c.uid !== uid));
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `sparky-panel-${supplyId}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <section className={styles.card} aria-label="בונה שרטוט חד-קווי של לוח חשמל שלם">
      <div className={styles.cardHead}>
        <div>
          <h2>🏗️ בונה שרטוט חד-קווי של לוח חשמל (Single-Line Panel Builder)</h2>
          <p>
            בנה לוח דירתי או תעשייתי עד 3×80A, אזן עומסים בין L1/L2/L3, בדוק עמידה בתקנות (פחת, SPD, עמדת EV ואיפוס) והורד את הסכימה כתמונה!
          </p>
        </div>
        <div className={styles.chipRow}>
          <button type="button" className={styles.tealBtn} onClick={handleDownloadPng}>
            💾 הורד שרטוט PNG
          </button>
          <button type="button" className={styles.secondaryBtn} onClick={() => window.print()}>
            🖨️ הדפס סכימה
          </button>
        </div>
      </div>

      {/* Top Configuration Strip */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "0.75rem",
          marginBottom: "1rem",
          background: "#f8fafc",
          padding: "0.85rem",
          borderRadius: 12,
          border: "1px solid #cbd5e1",
        }}
      >
        <label className={styles.fieldLabel}>
          גודל חיבור ראשי (סמכות מוסמך)
          <select value={supplyId} onChange={(e) => setSupplyId(e.target.value as SupplyTypeId)}>
            {PANEL_SUPPLY_SPECS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.labelHe}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.fieldLabel}>
          שיטת הגנה בפני חישמול
          <select value={earthing} onChange={(e) => setEarthing(e.target.value as EarthingSystemId)}>
            <option value="TN-C-S">איפוס TN-C-S (אלקטרודה ≤ 20Ω)</option>
            <option value="TT">הארקת הגנה TT (אלקטרודה ≤ 5Ω)</option>
          </select>
        </label>

        <label className={styles.fieldLabel}>
          מקדם ביקוש (בו-זמניות): <strong dir="ltr">{Math.round(demandFactor * 100)}%</strong>
          <input
            type="range"
            min={0.5}
            max={1}
            step={0.05}
            value={demandFactor}
            onChange={(e) => setDemandFactor(Number(e.target.value))}
          />
        </label>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 6, fontSize: "0.85rem", fontWeight: 800 }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
            <input type="checkbox" checked={includeMainRcd} onChange={(e) => setIncludeMainRcd(e.target.checked)} />
            מפסק מגן ראשי (פחת 30mA Type A)
          </label>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
            <input type="checkbox" checked={includeSpd} onChange={(e) => setIncludeSpd(e.target.checked)} />
            מגן ברקים SPD Type 1+2 (לפני הפחת)
          </label>
        </div>
      </div>

      {/* Live Single-Line Blueprint Canvas */}
      <div style={{ marginBottom: "1rem" }}>
        <canvas
          ref={canvasRef}
          className={styles.stageCanvas}
          style={{ background: "#ffffff", maxWidth: "100%" }}
          aria-label="שרטוט חד-קווי של לוח חשמל"
        />
      </div>

      {/* Add Circuit Templates */}
      <div style={{ marginBottom: "0.9rem" }}>
        <strong style={{ display: "block", fontSize: "0.9rem", color: "#0f172a", marginBottom: 6 }}>
          ➕ הוסף מעגל ללוח (מקסימום 10 מעגלים — איזון פאזות אוטומטי):
        </strong>
        <div className={styles.chipRow}>
          {CIRCUIT_TEMPLATES.map((tpl) => (
            <button
              key={tpl.templateId}
              type="button"
              disabled={circuits.length >= 10}
              className={styles.chipBtn}
              onClick={() => addCircuit(tpl.templateId)}
            >
              + {tpl.nameHe} ({tpl.breakerLabel})
            </button>
          ))}
        </div>
      </div>

      {/* Active Circuits List with Phase Reassignment */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(225px, 1fr))",
          gap: "0.55rem",
          marginBottom: "1rem",
        }}
      >
        {circuits.map((c, idx) => (
          <div
            key={c.uid}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
              padding: "0.55rem 0.75rem",
              borderRadius: 10,
              border: "1px solid #cbd5e1",
              background: "#f8fafc",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <strong style={{ display: "block", fontSize: "0.84rem", color: "#0f172a" }}>
                {idx + 1}. {c.nameHe}
              </strong>
              <small dir="ltr" style={{ color: "#475569", fontWeight: 700, fontSize: "0.76rem" }}>
                {c.breakerLabel} · {c.cableSpec} · {c.powerKw}kW
              </small>
            </div>
            <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
              {c.phases === 1 && evaluation.supply.phases === 3 && (
                <button
                  type="button"
                  onClick={() => cycleCircuitPhase(c.uid)}
                  title="החלף פאזה לאיזון הלוח"
                  style={{
                    padding: "3px 8px",
                    borderRadius: 7,
                    border: "none",
                    background: PHASE_COLORS[c.assignedPhase],
                    color: "#ffffff",
                    fontWeight: 900,
                    fontSize: "0.74rem",
                    cursor: "pointer",
                  }}
                >
                  {c.assignedPhase}
                </button>
              )}
              <button
                type="button"
                aria-label={`הסר מעגל ${c.nameHe}`}
                onClick={() => removeCircuit(c.uid)}
                style={{
                  padding: "3px 7px",
                  borderRadius: 7,
                  border: "1px solid #fda4af",
                  background: "#fff1f2",
                  color: "#be123c",
                  fontWeight: 800,
                  fontSize: "0.74rem",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Live Engineering Validation Verdict List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {evaluation.issues.map((issue, idx) => (
          <div
            key={idx}
            style={{
              padding: "0.6rem 0.85rem",
              borderRadius: 10,
              fontWeight: 700,
              fontSize: "0.86rem",
              background:
                issue.severity === "error"
                  ? "#fff1f2"
                  : issue.severity === "warn"
                    ? "#fffbeb"
                    : "#ecfdf5",
              color:
                issue.severity === "error"
                  ? "#9f1239"
                  : issue.severity === "warn"
                    ? "#92400e"
                    : "#065f46",
              border: `1px solid ${
                issue.severity === "error"
                  ? "#fda4af"
                  : issue.severity === "warn"
                    ? "#fcd34d"
                    : "#6ee7b7"
              }`,
            }}
          >
            {issue.severity === "error" ? "⛔ " : issue.severity === "warn" ? "⚠️ " : "✅ "}
            {issue.textHe}
          </div>
        ))}
      </div>
    </section>
  );
}
