"use client";

import { useState } from "react";
import { Calculator, CheckCircle2, AlertTriangle, X } from "lucide-react";
import {
  calculateVoltageDrop,
  convertSiPrefix,
  formatEngineeringValue,
  SI_PREFIXES,
  solveOhmPower,
  solveThreePhaseCurrentFromPowerKw,
  solveThreePhaseFromCurrent,
  type CableMaterial,
  type SiPrefixKey,
} from "../lib/electrician-calc";

type CalcTab = "prefixes" | "ohm" | "three-phase" | "voltage-drop";

function parsePos(raw: string): number | null {
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function QuickElectricianCalc({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<CalcTab>("ohm");

  // 1. Prefix & exam-trap converter state
  const [prefixVal, setPrefixVal] = useState("20");
  const [fromPrefix, setFromPrefix] = useState<SiPrefixKey>("u");
  const [toPrefix, setToPrefix] = useState<SiPrefixKey>("base");
  const [trapVal, setTrapVal] = useState("20");
  const [trapKind, setTrapKind] = useState<"mm2" | "cm2" | "min" | "cm">("mm2");

  // 2. Ohm / Power state (enter any 2)
  const [ohmV, setOhmV] = useState("230");
  const [ohmI, setOhmI] = useState("");
  const [ohmR, setOhmR] = useState("23");
  const [ohmP, setOhmP] = useState("");

  // 3. 3-Phase state
  const [tpULine, setTpULine] = useState("400");
  const [tpILine, setTpILine] = useState("16");
  const [tpCosPhi, setTpCosPhi] = useState("0.85");
  const [tpPowerKw, setTpPowerKw] = useState("11");

  // 4. Cable voltage drop state
  const [vdPhases, setVdPhases] = useState<1 | 3>(1);
  const [vdMaterial, setVdMaterial] = useState<CableMaterial>("copper");
  const [vdLen, setVdLen] = useState("30");
  const [vdArea, setVdArea] = useState("2.5");
  const [vdCurrent, setVdCurrent] = useState("16");
  const [vdCosPhi, setVdCosPhi] = useState("1");

  if (!open) return null;

  const convertedVal = convertSiPrefix(Number(prefixVal.replace(",", ".")), fromPrefix, toPrefix);
  const ohmResult = solveOhmPower({
    v: parsePos(ohmV),
    i: parsePos(ohmI),
    r: parsePos(ohmR),
    p: parsePos(ohmP),
  });
  const tpRes = solveThreePhaseFromCurrent(
    Number(tpULine),
    Number(tpILine),
    Number(tpCosPhi),
  );
  const tpCurrentFromKw = solveThreePhaseCurrentFromPowerKw(
    Number(tpULine),
    Number(tpPowerKw),
    Number(tpCosPhi),
  );
  const vdRes = calculateVoltageDrop({
    phases: vdPhases,
    material: vdMaterial,
    lengthMeters: Number(vdLen),
    crossSectionMm2: Number(vdArea),
    currentAmps: Number(vdCurrent),
    supplyVoltage: vdPhases === 3 ? 400 : 230,
    cosPhi: Number(vdCosPhi),
  });

  const fromSym = SI_PREFIXES.find((p) => p.key === fromPrefix)?.symbol ?? "";
  const toSym = SI_PREFIXES.find((p) => p.key === toPrefix)?.symbol ?? "";

  return (
    <div
      className="sparkyModalOverlay"
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="מחשבון חשמלאי מהיר"
      onClick={onClose}
    >
      <div className="sparkyCalcModal" onClick={(e) => e.stopPropagation()}>
        <div className="sparkyCalcHeader">
          <div className="sparkyCalcTitle">
            <Calculator size={20} />
            <div>
              <strong>מחשבון חשמלאי מהיר</strong>
              <small>המרות יחידות, חוק אוהם, תלת-פאזי ומפל מתח בתקן</small>
            </div>
          </div>
          <button type="button" className="sparkyModalClose" onClick={onClose} aria-label="סגור מחשבון">
            <X size={18} />
          </button>
        </div>

        <div className="sparkyCalcTabs" role="tablist">
          <button type="button" className={tab === "ohm" ? "active" : ""} onClick={() => setTab("ohm")}>
            ⚡ אוהם והספק
          </button>
          <button type="button" className={tab === "prefixes" ? "active" : ""} onClick={() => setTab("prefixes")}>
            📏 המרת קידומות
          </button>
          <button type="button" className={tab === "three-phase" ? "active" : ""} onClick={() => setTab("three-phase")}>
            🔄 תלת-פאזי
          </button>
          <button type="button" className={tab === "voltage-drop" ? "active" : ""} onClick={() => setTab("voltage-drop")}>
            🔌 מפל מתח בכבל
          </button>
        </div>

        <div className="sparkyCalcBody">
          {tab === "ohm" && (
            <div className="sparkyCalcPane">
              <p className="sparkyCalcHint">הזן בדיוק <strong>2 ערכים</strong> והשאר 2 ריקים — המחשבון יפתור אוטומטית ויציג את הנוסחאות:</p>
              <div className="sparkyCalcGrid2">
                <label>
                  <span>מתח <span dir="ltr">(V)</span></span>
                  <input type="number" inputMode="decimal" dir="ltr" value={ohmV} onChange={(e) => setOhmV(e.target.value)} placeholder="למשל 230" />
                </label>
                <label>
                  <span>זרם <span dir="ltr">(I [A])</span></span>
                  <input type="number" inputMode="decimal" dir="ltr" value={ohmI} onChange={(e) => setOhmI(e.target.value)} placeholder="השאר ריק לחישוב" />
                </label>
                <label>
                  <span>התנגדות <span dir="ltr">(R [Ω])</span></span>
                  <input type="number" inputMode="decimal" dir="ltr" value={ohmR} onChange={(e) => setOhmR(e.target.value)} placeholder="למשל 23" />
                </label>
                <label>
                  <span>הספק <span dir="ltr">(P [W])</span></span>
                  <input type="number" inputMode="decimal" dir="ltr" value={ohmP} onChange={(e) => setOhmP(e.target.value)} placeholder="השאר ריק לחישוב" />
                </label>
              </div>
              <div className="sparkyCalcQuickRow">
                <button type="button" onClick={() => { setOhmV("230"); setOhmI(""); setOhmR("23"); setOhmP(""); }}>דוגמה: 230V / 23Ω</button>
                <button type="button" onClick={() => { setOhmV("230"); setOhmI(""); setOhmR(""); setOhmP("2300"); }}>דוגמה: 230V / 2300W</button>
                <button type="button" onClick={() => { setOhmV(""); setOhmI(""); setOhmR(""); setOhmP(""); }}>נקה שדות</button>
              </div>
              {ohmResult.ok ? (
                <div className="sparkyCalcResultBox">
                  <div className="sparkyCalcResGrid" dir="ltr">
                    <div><span>V</span><strong>{formatEngineeringValue(ohmResult.v)} V</strong></div>
                    <div><span>I</span><strong>{formatEngineeringValue(ohmResult.i)} A</strong></div>
                    <div><span>R</span><strong>{formatEngineeringValue(ohmResult.r)} Ω</strong></div>
                    <div><span>P</span><strong>{formatEngineeringValue(ohmResult.p)} W</strong></div>
                  </div>
                  <div className="sparkyCalcFormulaLine" dir="ltr">
                    {ohmResult.formulasUsed.join("   |   ")}
                  </div>
                </div>
              ) : (
                <div className="sparkyCalcWarn">{ohmResult.error}</div>
              )}
            </div>
          )}

          {tab === "prefixes" && (
            <div className="sparkyCalcPane">
              <p className="sparkyCalcHint">המרה מהירה בין קידומות הנדסיות (<span dir="ltr">µC → C</span>, <span dir="ltr">mA → A</span>, <span dir="ltr">kΩ → Ω</span>):</p>
              <div className="sparkyCalcGrid3">
                <label>
                  <span>ערך</span>
                  <input type="number" inputMode="decimal" dir="ltr" value={prefixVal} onChange={(e) => setPrefixVal(e.target.value)} />
                </label>
                <label>
                  <span>מקידומת</span>
                  <select value={fromPrefix} onChange={(e) => setFromPrefix(e.target.value as SiPrefixKey)}>
                    {SI_PREFIXES.map((p) => (
                      <option key={p.key} value={p.key}>{p.hebrewName} ({p.symbol || "1"} · 10^{p.exponent})</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>לקידומת</span>
                  <select value={toPrefix} onChange={(e) => setToPrefix(e.target.value as SiPrefixKey)}>
                    {SI_PREFIXES.map((p) => (
                      <option key={p.key} value={p.key}>{p.hebrewName} ({p.symbol || "1"} · 10^{p.exponent})</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="sparkyCalcResultBox">
                <div className="sparkyCalcBigAnswer" dir="ltr">
                  {prefixVal || "0"} {fromSym || "(base)"} = <strong>{formatEngineeringValue(convertedVal)}</strong> {toSym || "(base)"}
                </div>
              </div>

              <hr style={{ border: "none", borderTop: "1px solid rgba(148,163,184,0.3)", margin: "14px 0" }} />
              <p className="sparkyCalcHint">
                🎯 <strong>ממיר מלכודות המבחן (שטחים, אורך וזמן):</strong> <span dir="ltr">mm² / cm² → m²</span>, <span dir="ltr">min → s</span>
              </p>
              <div className="sparkyCalcGrid2">
                <label>
                  <span>ערך להמרה</span>
                  <input type="number" inputMode="decimal" dir="ltr" value={trapVal} onChange={(e) => setTrapVal(e.target.value)} />
                </label>
                <label>
                  <span>סוג המרה</span>
                  <select value={trapKind} onChange={(e) => setTrapKind(e.target.value as "mm2" | "cm2" | "min" | "cm")}>
                    <option value="mm2">mm² → m² (÷ 1,000,000)</option>
                    <option value="cm2">cm² → m² (÷ 10,000)</option>
                    <option value="cm">cm → m (÷ 100)</option>
                    <option value="min">דקות → שניות (× 60)</option>
                  </select>
                </label>
              </div>
              <div className="sparkyCalcResultBox">
                <div className="sparkyCalcBigAnswer" dir="ltr">
                  {(() => {
                    const num = Number(trapVal.replace(",", ".")) || 0;
                    if (trapKind === "mm2") return `${num} mm² = ${num * 1e-6} m² (${(num * 1e-6).toExponential(2)} m²)`;
                    if (trapKind === "cm2") return `${num} cm² = ${num * 1e-4} m²`;
                    if (trapKind === "cm") return `${num} cm = ${num / 100} m`;
                    return `${num} min = ${num * 60} s`;
                  })()}
                </div>
              </div>
            </div>
          )}

          {tab === "three-phase" && (
            <div className="sparkyCalcPane">
              <p className="sparkyCalcHint">חישוב מערכת תלת-פאזית מאוזנת (רשת ישראלית תקנית <span dir="ltr">400V / 230V</span>):</p>
              <div className="sparkyCalcGrid3">
                <label>
                  <span>מתח קווי <span dir="ltr">U_L [V]</span></span>
                  <input type="number" dir="ltr" value={tpULine} onChange={(e) => setTpULine(e.target.value)} />
                </label>
                <label>
                  <span>זרם קו <span dir="ltr">I_L [A]</span></span>
                  <input type="number" dir="ltr" value={tpILine} onChange={(e) => setTpILine(e.target.value)} />
                </label>
                <label>
                  <span>כופל הספק <span dir="ltr">cos φ</span></span>
                  <input type="number" step="0.05" min="0.1" max="1" dir="ltr" value={tpCosPhi} onChange={(e) => setTpCosPhi(e.target.value)} />
                </label>
              </div>
              {tpRes ? (
                <div className="sparkyCalcResultBox">
                  <div className="sparkyCalcResGrid" dir="ltr">
                    <div><span>U_ph</span><strong>{tpRes.uPhase.toFixed(1)} V</strong></div>
                    <div><span>P (פעיל)</span><strong>{(tpRes.activePowerW / 1000).toFixed(2)} kW</strong></div>
                    <div><span>S (מדומה)</span><strong>{(tpRes.apparentPowerVA / 1000).toFixed(2)} kVA</strong></div>
                    <div><span>Q (ריאקטיבי)</span><strong>{(tpRes.reactivePowerVar / 1000).toFixed(2)} kVAr</strong></div>
                  </div>
                </div>
              ) : (
                <div className="sparkyCalcWarn">הזן ערכים חיוביים ו-<span dir="ltr">0 &lt; cos φ ≤ 1</span>.</div>
              )}

              <div className="sparkyCalcDivider" />
              <label className="sparkyCalcInlineField">
                <span>חישוב הפוך — זרם קו עבור הספק פעיל <span dir="ltr">[kW]</span>:</span>
                <input type="number" dir="ltr" value={tpPowerKw} onChange={(e) => setTpPowerKw(e.target.value)} />
              </label>
              {tpCurrentFromKw !== null && (
                <div className="sparkyCalcFormulaLine" dir="ltr">
                  I_L = P / (√3 · U_L · cos φ) = <strong>{tpCurrentFromKw.toFixed(2)} A</strong>
                </div>
              )}
            </div>
          )}

          {tab === "voltage-drop" && (
            <div className="sparkyCalcPane">
              <p className="sparkyCalcHint">בדיקת מפל מתח בקו והתאמה לתקנות החשמל (3% תאורה · 5% כוח):</p>
              <div className="sparkyCalcQuickRow">
                <button type="button" className={vdPhases === 1 ? "active" : ""} onClick={() => setVdPhases(1)}>חד-פאזי (230V)</button>
                <button type="button" className={vdPhases === 3 ? "active" : ""} onClick={() => setVdPhases(3)}>תלת-פאזי (400V)</button>
                <button type="button" className={vdMaterial === "copper" ? "active" : ""} onClick={() => setVdMaterial("copper")}>נחושת (ρ=0.0175)</button>
                <button type="button" className={vdMaterial === "aluminum" ? "active" : ""} onClick={() => setVdMaterial("aluminum")}>אלומיניום (ρ=0.028)</button>
              </div>
              <div className="sparkyCalcGrid2">
                <label>
                  <span>אורך קו <span dir="ltr">L [m]</span></span>
                  <input type="number" dir="ltr" value={vdLen} onChange={(e) => setVdLen(e.target.value)} />
                </label>
                <label>
                  <span>שטח חתך <span dir="ltr">S [mm²]</span></span>
                  <select value={vdArea} onChange={(e) => setVdArea(e.target.value)} dir="ltr">
                    {["1.5", "2.5", "4", "6", "10", "16", "25", "35", "50"].map((s) => (
                      <option key={s} value={s}>{s} mm²</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>זרם עבודה <span dir="ltr">I [A]</span></span>
                  <input type="number" dir="ltr" value={vdCurrent} onChange={(e) => setVdCurrent(e.target.value)} />
                </label>
                <label>
                  <span>כופל הספק <span dir="ltr">cos φ</span></span>
                  <input type="number" step="0.05" min="0.1" max="1" dir="ltr" value={vdCosPhi} onChange={(e) => setVdCosPhi(e.target.value)} />
                </label>
              </div>
              {vdRes ? (
                <div className="sparkyCalcResultBox">
                  <div className="sparkyCalcResGrid" dir="ltr">
                    <div><span>ΔU</span><strong>{vdRes.deltaU.toFixed(2)} V</strong></div>
                    <div><span>%ΔU</span><strong>{vdRes.percentDrop.toFixed(2)}%</strong></div>
                  </div>
                  <div className="sparkyCalcStatusRow">
                    <span className={vdRes.withinLightingLimit3Pct ? "ok" : "bad"}>
                      {vdRes.withinLightingLimit3Pct ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
                      תקן תאורה (≤ 3%): {vdRes.withinLightingLimit3Pct ? "תקין" : "חורג"}
                    </span>
                    <span className={vdRes.withinPowerLimit5Pct ? "ok" : "bad"}>
                      {vdRes.withinPowerLimit5Pct ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
                      תקן כוח (≤ 5%): {vdRes.withinPowerLimit5Pct ? "תקין" : "חורג"}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="sparkyCalcWarn">הזן ערכים חיוביים תקינים לחישוב מפל המתח.</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
