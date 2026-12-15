import {
  calculateConductorResistance,
  solveBalancedThreePhase,
  solveCableVoltageDrop,
  solveIdealTransformer,
  solveRcTransient,
} from "./electrical-theory-engine";

export type DynamicPracticeTopic =
  | "all"
  | "ohm"
  | "wire"
  | "dc"
  | "power"
  | "ac"
  | "three-phase"
  | "transients"
  | "pf-drop"
  | "transformer";

export type DynamicPracticeProblem = {
  id: string;
  topic: Exclude<DynamicPracticeTopic, "all">;
  topicLabel: string;
  promptHe: string;
  expectedValue: number;
  unitOptions: string[];
  correctUnit: string;
  tolerancePct: number;
  hintHe: string;
  solutionStepsHe: string[];
  /** Optional targeted diagnostics for common student mistakes */
  commonMistakes: Array<{ wrongValue: number; messageHe: string }>;
};

function pick<T>(items: T[], seed: number): T {
  return items[Math.abs(Math.floor(seed)) % items.length];
}

export function generateDynamicProblem(
  topic: DynamicPracticeTopic,
  seed: number = Date.now(),
): DynamicPracticeProblem {
  const topics: Array<Exclude<DynamicPracticeTopic, "all">> = [
    "ohm",
    "wire",
    "dc",
    "power",
    "ac",
    "three-phase",
    "transients",
    "pf-drop",
    "transformer",
  ];
  const chosen = topic === "all" ? pick(topics, seed) : topic;

  if (chosen === "ohm") {
    const v = pick([12, 24, 36, 48, 120, 230], seed + 1);
    const r = pick([4, 6, 8, 10, 12, 20, 25], seed + 3);
    const i = Number((v / r).toFixed(2));
    return {
      id: `dyn-ohm-${seed}`,
      topic: "ohm",
      topicLabel: "פרק 2 • חוק אוהם",
      promptHe: `צרכן בעל התנגדות R = ${r} Ω מחובר למקור מתח V = ${v} V. חשבו את עוצמת הזרם I הזורם בצרכן.`,
      expectedValue: i,
      unitOptions: ["A", "mA", "V", "Ω"],
      correctUnit: "A",
      tolerancePct: 2,
      hintHe: "השתמשו בחוק אוהם: I = V / R.",
      solutionStepsHe: [`I = V / R = ${v} / ${r} = ${i} A`],
      commonMistakes: [
        { wrongValue: v * r, messageHe: "כפלת את המתח בהתנגדות במקום לחלק! לפי חוק אוהם I = V / R." },
        { wrongValue: Number((r / v).toFixed(2)), messageHe: "הפכת את השבר (חישבת R / V במקום V / R)." },
      ],
    };
  }

  if (chosen === "wire") {
    const len = pick([40, 50, 80, 100, 120, 160], seed + 2);
    const area = pick([1.5, 2.5, 4, 6, 10], seed + 5);
    const res = calculateConductorResistance("copper", len, area);
    const ans = Number(res.resistanceOhm.toFixed(3));
    return {
      id: `dyn-wire-${seed}`,
      topic: "wire",
      topicLabel: "פרק 2 • התנגדות מוליך",
      promptHe: `חשבו את ההתנגדות של מוליך נחושת (ρ = 0.0175 Ω·mm²/m) באורך L = ${len} m ובשטח חתך A = ${area} mm².`,
      expectedValue: ans,
      unitOptions: ["Ω", "kΩ", "m", "S"],
      correctUnit: "Ω",
      tolerancePct: 3,
      hintHe: "הציבו ישירות בנוסחה R = ρ · L / A (מטרים וממ״ר תואמים ליחידות של ρ).",
      solutionStepsHe: [`R = 0.0175 · (${len} / ${area}) = ${ans} Ω`],
      commonMistakes: [
        { wrongValue: Number((0.0175 * len * area).toFixed(3)), messageHe: "כפלת בשטח החתך במקום לחלק בו! כבל עבה יותר מקטין את ההתנגדות." },
      ],
    };
  }

  if (chosen === "dc") {
    const r1 = pick([6, 10, 12, 15, 20], seed + 2);
    const r2 = pick([3, 6, 10, 12, 20], seed + 7);
    const rPar = Number(((r1 * r2) / (r1 + r2)).toFixed(2));
    return {
      id: `dyn-dc-${seed}`,
      topic: "dc",
      topicLabel: "פרק 3 • חיבור מקבילי",
      promptHe: `שני נגדים R₁ = ${r1} Ω ו-R₂ = ${r2} Ω מחוברים במקביל. מהי ההתנגדות השקולה R_T?`,
      expectedValue: rPar,
      unitOptions: ["Ω", "A", "V", "kΩ"],
      correctUnit: "Ω",
      tolerancePct: 2,
      hintHe: "לשני נגדים במקביל: R_T = (R₁ · R₂) / (R₁ + R₂). ודאו שהתוצאה קטנה מהנגד הקטן ביותר!",
      solutionStepsHe: [`R_T = (${r1} · ${r2}) / (${r1} + ${r2}) = ${r1 * r2} / ${r1 + r2} = ${rPar} Ω`],
      commonMistakes: [
        { wrongValue: r1 + r2, messageHe: "חיברת את הנגדים כאילו הם בטור! בחיבור מקבילי ההתנגדות השקולה קטנה מכל נגד בודד." },
      ],
    };
  }

  if (chosen === "power") {
    const pKw = pick([1.5, 2, 2.5, 3, 3.5], seed + 1);
    const hrs = pick([2, 3, 4, 5, 6], seed + 4);
    const kwh = Number((pKw * hrs).toFixed(2));
    return {
      id: `dyn-power-${seed}`,
      topic: "power",
      topicLabel: "פרק 4 • אנרגיה (kWh)",
      promptHe: `מכשיר חימום בהספק ${pKw * 1000} W פועל במשך ${hrs} שעות. כמה אנרגיה צרך בקילו-וואט-שעה (kWh)?`,
      expectedValue: kwh,
      unitOptions: ["kWh", "kW", "W", "J"],
      correctUnit: "kWh",
      tolerancePct: 2,
      hintHe: "המירו קודם את ההספק מוואט לקילו-וואט (÷1000), ואז כפלו במספר השעות.",
      solutionStepsHe: [`P = ${pKw} kW`, `W = ${pKw} kW · ${hrs} h = ${kwh} kWh`],
      commonMistakes: [
        { wrongValue: pKw * 1000 * hrs, messageHe: "שכחת להמיר מוואט לקילו-וואט (חלק ב-1,000)!" },
      ],
    };
  }

  if (chosen === "ac") {
    const pairs: Array<[number, number, number]> = [
      [30, 40, 50],
      [60, 80, 100],
      [15, 20, 25],
      [12, 16, 20],
      [9, 12, 15],
    ];
    const [r, xl, z] = pick(pairs, seed + 3);
    return {
      id: `dyn-ac-${seed}`,
      topic: "ac",
      topicLabel: "פרק 5 • עכבת מעגל RL",
      promptHe: `במעגל RL טורי בזרם חילופין נתונים R = ${r} Ω והיגב השראתי X_L = ${xl} Ω. מהי העכבה הכוללת Z?`,
      expectedValue: z,
      unitOptions: ["Ω", "H", "Hz", "A"],
      correctUnit: "Ω",
      tolerancePct: 2,
      hintHe: "ב-AC מחברים התנגדות והיגב לפי משפט פיתגורס: Z = √(R² + X_L²).",
      solutionStepsHe: [`Z = √(${r}² + ${xl}²) = √(${r * r + xl * xl}) = ${z} Ω`],
      commonMistakes: [
        { wrongValue: r + xl, messageHe: "חיברת R + X_L בחיבור רגיל! ב-AC קיים הפרש פאזה של 90° ולכן חובה להשתמש בפיתגורס." },
      ],
    };
  }

  if (chosen === "three-phase") {
    const zPh = pick([10, 16, 20, 25, 40], seed + 2);
    const res = solveBalancedThreePhase("delta", 400, zPh, 0.8);
    const ans = Number(res.iLineA.toFixed(2));
    return {
      id: `dyn-3ph-${seed}`,
      topic: "three-phase",
      topicLabel: "פרק 6 • תלת-פאזי משולש (Δ)",
      promptHe: `עומס מאוזן בעל עכבת פאזה Z_ph = ${zPh} Ω מחובר במשולש (Δ) לרשת 400 V. מהו זרם הקו I_L?`,
      expectedValue: ans,
      unitOptions: ["A", "V", "kW", "Ω"],
      correctUnit: "A",
      tolerancePct: 2.5,
      hintHe: "במשולש U_ph = U_L = 400 V, לכן I_ph = 400 / Z_ph, וזרם הקו הוא I_L = √3 · I_ph.",
      solutionStepsHe: [
        `I_ph = 400 / ${zPh} = ${res.iPhaseA.toFixed(2)} A`,
        `I_L = √3 · ${res.iPhaseA.toFixed(2)} ≈ ${ans} A`,
      ],
      commonMistakes: [
        { wrongValue: Number(res.iPhaseA.toFixed(2)), messageHe: "חישבת את זרם הפאזה I_ph — שכחת לכפול ב-√3 כדי לקבל את זרם הקו I_L במשולש!" },
      ],
    };
  }

  if (chosen === "transients") {
    const rKohm = pick([2, 4, 5, 10, 20], seed + 1);
    const cUf = pick([50, 100, 200, 250, 500], seed + 4);
    const res = solveRcTransient(12, rKohm * 1000, cUf, 0, "charge");
    const tauSec = Number(res.tauSec.toFixed(2));
    return {
      id: `dyn-rc-${seed}`,
      topic: "transients",
      topicLabel: "פרק 7 • קבוע זמן RC",
      promptHe: `במעגל טעינת קבל מחוברים נגד R = ${rKohm} kΩ וקבל C = ${cUf} μF. מהו קבוע הזמן τ בשניות?`,
      expectedValue: tauSec,
      unitOptions: ["s", "ms", "Hz", "μF"],
      correctUnit: "s",
      tolerancePct: 2,
      hintHe: "קבוע הזמן הוא τ = R · C. המירו kΩ ל-Ω (×10³) ו-μF ל-F (×10⁻⁶).",
      solutionStepsHe: [`τ = (${rKohm} × 10³) · (${cUf} × 10⁻⁶) = ${tauSec} s`],
      commonMistakes: [
        { wrongValue: rKohm * cUf, messageHe: "שכחת להמיר תחיליות! kΩ × μF נותן מילישניות (×10⁻³), לכן צריך לחלק ב-1,000 כדי לקבל שניות." },
      ],
    };
  }

  if (chosen === "pf-drop") {
    const len = pick([25, 40, 50, 60], seed + 3);
    const current = pick([10, 16, 20], seed + 2);
    const area = pick([2.5, 4, 6], seed + 5);
    const drop = solveCableVoltageDrop("single-phase", "copper", len, area, current, 1);
    const pct = Number(drop.deltaUPct.toFixed(2));
    return {
      id: `dyn-drop-${seed}`,
      topic: "pf-drop",
      topicLabel: "פרק 8 • מפל מתח בכבל",
      promptHe: `כבל נחושת חד-פאזי (230 V, ρ = 0.0175) באורך L = ${len} m ובחתך A = ${area} mm² מזין עומס אוהמי בזרם I = ${current} A. מהו מפל המתח באחוזים (ΔU%)?`,
      expectedValue: pct,
      unitOptions: ["%", "V", "Ω", "A"],
      correctUnit: "%",
      tolerancePct: 3,
      hintHe: "בחד-פאזי הזרם הולך וחוזר (פקטור 2): ΔU = 2 · L · I · ρ / A, ואז מחלקים ב-230 וכופלים ב-100%.",
      solutionStepsHe: [
        `ΔU = (2 · ${len} · ${current} · 0.0175) / ${area} = ${drop.deltaUV.toFixed(2)} V`,
        `ΔU% = (${drop.deltaUV.toFixed(2)} / 230) · 100% = ${pct}%`,
      ],
      commonMistakes: [
        { wrongValue: Number((pct / 2).toFixed(2)), messageHe: "שכחת לכפול ב-2! בקו חד-פאזי יש גם מוליך פאזה וגם מוליך אפס (הלוך ושוב)." },
        { wrongValue: Number(drop.deltaUV.toFixed(2)), messageHe: "הזנת את מפל המתח בוולט (ΔU) במקום באחוזים (ΔU% = ΔU / 230 × 100)." },
      ],
    };
  }

  // transformer
  const v1 = pick([230, 400, 240], seed + 1);
  const ratio = pick([2, 4, 5, 10], seed + 6);
  const n2 = 200;
  const n1 = n2 * ratio;
  const tr = solveIdealTransformer(v1, n1, n2, 10);
  const ans = Number(tr.v2V.toFixed(2));
  return {
    id: `dyn-tr-${seed}`,
    topic: "transformer",
    topicLabel: "פרק 9 • שנאי אידיאלי",
    promptHe: `לשנאי אידיאלי יש N₁ = ${n1} ליפופים בראשוני ו-N₂ = ${n2} ליפופים במשני. מחברים את הראשוני למתח V₁ = ${v1} V. מהו המתח המשני V₂?`,
    expectedValue: ans,
    unitOptions: ["V", "A", "W", "Ω"],
    correctUnit: "V",
    tolerancePct: 2,
    hintHe: "יחס המתחים שווה ליחס הליפופים: V₂ = V₁ · (N₂ / N₁).",
    solutionStepsHe: [`V₂ = ${v1} · (${n2} / ${n1}) = ${ans} V`],
    commonMistakes: [
      { wrongValue: v1 * ratio, messageHe: "הפכת את יחס הליפופים! כש-N₂ קטן מ-N₁ זהו שנאי מוריד מתח." },
    ],
  };
}

export function evaluateDynamicAnswer(
  problem: DynamicPracticeProblem,
  rawInput: string,
  selectedUnit: string,
): { status: "correct" | "wrong-unit" | "diagnostic" | "wrong"; messageHe: string } {
  const numeric = Number(rawInput.trim().replace(",", "."));
  if (!rawInput.trim() || !Number.isFinite(numeric)) {
    return { status: "wrong", messageHe: "אנא הזינו ערך מספרי תקין." };
  }

  const tol = Math.max(0.02, Math.abs(problem.expectedValue) * (problem.tolerancePct / 100));
  const valueMatches = Math.abs(numeric - problem.expectedValue) <= tol;

  if (valueMatches && selectedUnit === problem.correctUnit) {
    return { status: "correct", messageHe: `מדויק! התשובה היא ${problem.expectedValue} ${problem.correctUnit}.` };
  }

  if (valueMatches && selectedUnit !== problem.correctUnit) {
    return {
      status: "wrong-unit",
      messageHe: `המספר (${problem.expectedValue}) נכון, אבל יחידת המידה שנבחרה (${selectedUnit}) שגויה — היחידה הנכונה היא ${problem.correctUnit}.`,
    };
  }

  for (const mistake of problem.commonMistakes) {
    const mTol = Math.max(0.05, Math.abs(mistake.wrongValue) * 0.04);
    if (Math.abs(numeric - mistake.wrongValue) <= mTol) {
      return { status: "diagnostic", messageHe: mistake.messageHe };
    }
  }

  return {
    status: "wrong",
    messageHe: `עדיין לא מדויק. בדקו את הנוסחה, היחידות וההצבה (הרמז והפתרון המלא זמינים למטה).`,
  };
}
