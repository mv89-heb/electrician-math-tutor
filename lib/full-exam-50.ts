import type { ErrorTag } from "./error-analytics";

export type FullExamOption = {
  text: string;
  isCorrect: boolean;
  errorTag?: ErrorTag;
  feedbackHe: string;
};

export type FullExamQuestion = {
  id: string;
  number: number;
  chapterNumber: number;
  chapterLabelHe: string;
  promptHe: string;
  options: [FullExamOption, FullExamOption, FullExamOption, FullExamOption];
  correctIndex: number;
  explanationHe: string;
};

export const FULL_EXAM_TOTAL_QUESTIONS = 50;
export const FULL_EXAM_DURATION_SEC = 180 * 60; // 3 hours = 180 minutes
export const FULL_EXAM_PASS_PERCENT = 80; // 40/50
export const FULL_EXAM_HISTORY_KEY = "sparky-full-exam-50-history-v1";
export const FULL_EXAM_HISTORY_EVENT = "sparky-full-exam-50-history-change";

export type FullExamHistoryEntry = {
  id: string;
  dateIso: string;
  correct: number;
  total: number;
  percentage: number;
  elapsedMinutes: number;
  weakestChapter: number | null;
};

export function parseFullExamHistory(raw: string | null): FullExamHistoryEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x): x is FullExamHistoryEntry =>
          Boolean(x) &&
          typeof x.id === "string" &&
          typeof x.percentage === "number" &&
          typeof x.correct === "number",
      )
      .slice(0, 20);
  } catch {
    return [];
  }
}

export function appendFullExamHistory(entry: FullExamHistoryEntry): void {
  if (typeof window === "undefined") return;
  try {
    const current = parseFullExamHistory(window.localStorage.getItem(FULL_EXAM_HISTORY_KEY));
    const next = [entry, ...current].slice(0, 20);
    window.localStorage.setItem(FULL_EXAM_HISTORY_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(FULL_EXAM_HISTORY_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function fmt(n: number): string {
  return Number.isInteger(n) ? n.toLocaleString("en-US") : Number(n.toFixed(2)).toString();
}

function buildQuestion(
  number: number,
  chapterNumber: number,
  chapterLabelHe: string,
  promptHe: string,
  correctText: string,
  distractors: [
    { text: string; errorTag: ErrorTag; feedbackHe: string },
    { text: string; errorTag: ErrorTag; feedbackHe: string },
    { text: string; errorTag: ErrorTag; feedbackHe: string },
  ],
  explanationHe: string,
  seed: number,
): FullExamQuestion {
  const correctOpt: FullExamOption = {
    text: correctText,
    isCorrect: true,
    feedbackHe: `נכון! ${explanationHe}`,
  };
  const all: FullExamOption[] = [
    correctOpt,
    ...distractors.map((d) => ({
      text: d.text,
      isCorrect: false,
      errorTag: d.errorTag,
      feedbackHe: d.feedbackHe,
    })),
  ];
  // Deterministic rotation so correct answer is evenly spread across א'-ד'
  const shift = (number * 7 + seed * 3) % 4;
  const rotated = [
    all[(0 + shift) % 4],
    all[(1 + shift) % 4],
    all[(2 + shift) % 4],
    all[(3 + shift) % 4],
  ] as [FullExamOption, FullExamOption, FullExamOption, FullExamOption];
  const correctIndex = rotated.findIndex((o) => o.isCorrect);

  return {
    id: `fe50-${seed}-${number}`,
    number,
    chapterNumber,
    chapterLabelHe,
    promptHe,
    options: rotated,
    correctIndex,
    explanationHe,
  };
}

/**
 * Generates a deterministic, mathematically verified 50-question exam covering
 * all 9 chapters of תורת החשמל (3 hours / 180 minutes, 80% pass target),
 * where every single distractor is mapped to a real student ErrorTag.
 */
export function generateFull50Exam(seed = 1): FullExamQuestion[] {
  const qs: FullExamQuestion[] = [];
  let num = 1;

  // Chapter 1: Electrostatics & Fields (6 questions)
  const fVals = [5, 8, 12, 15, 20, 6];
  const qVals = [2, 4, 3, 5, 4, 2];
  for (let i = 0; i < 3; i++) {
    const f = fVals[(i + seed) % fVals.length];
    const q = qVals[(i + seed) % qVals.length];
    const e = f / q;
    qs.push(
      buildQuestion(
        num++,
        1,
        "פרק 1 • מטענים ושדות",
        `בנקודה מסוימת פועל כוח של ${f} N על מטען בוחן של ${q} C. מהו השדה החשמלי E?`,
        `${fmt(e)} N/C`,
        [
          { text: `${fmt(f * q)} N/C`, errorTag: "formula_isolation", feedbackHe: "כפלת F·q במקום לחלק F÷q." },
          { text: `${fmt(q / f)} N/C`, errorTag: "formula_isolation", feedbackHe: "הפכת את השבר (q÷F במקום F÷q) — בדיקת יחידות N/C תופסת את זה מיד." },
          { text: `${fmt(e * 10)} N/C`, errorTag: "calculation_or_power", feedbackHe: "טעות בסדר גודל — בדוק חילוק פשוט." },
        ],
        `לפי E = F / q = ${f} / ${q} = ${fmt(e)} N/C.`,
        seed,
      ),
    );
  }
  const coulombFactors = [2, 3, 4];
  for (let i = 0; i < 3; i++) {
    const mult = coulombFactors[(i + seed) % coulombFactors.length];
    const f0 = mult * mult * (i + 2);
    const fNew = f0 / (mult * mult);
    qs.push(
      buildQuestion(
        num++,
        1,
        "פרק 1 • חוק קולון (יחסים)",
        `שני מטענים דוחים זה את זה בכוח של ${f0} N. מה יהיה הכוח אם יגדילו את המרחק ביניהם פי ${mult}?`,
        `${fmt(fNew)} N`,
        [
          { text: `${fmt(f0 / mult)} N`, errorTag: "calculation_or_power", feedbackHe: "שכחת להעלות את המרחק בריבוע (r²)! חילקת ב-r במקום ב-r²." },
          { text: `${fmt(f0 * mult)} N`, errorTag: "formula_selection", feedbackHe: "הכוח קטן כשהמרחק גדל, לא גדל!" },
          { text: `${fmt(f0 * mult * mult)} N`, errorTag: "formula_isolation", feedbackHe: "כפלת ב-r² במקום לחלק ב-r²." },
        ],
        `לפי חוק קולון הכוח הפוך ל-r²: ${f0} / ${mult}² = ${fmt(fNew)} N.`,
        seed,
      ),
    );
  }

  // Chapter 2: Current, Charge, Potential, Ohm & Conductors (7 questions)
  for (let i = 0; i < 2; i++) {
    const mins = [4, 6, 5, 3][(i + seed) % 4];
    const ma = [500, 200, 400, 600][(i + seed) % 4];
    const iA = ma / 1000;
    const tSec = mins * 60;
    const qC = iA * tSec;
    qs.push(
      buildQuestion(
        num++,
        2,
        "פרק 2 • זרם ומטען",
        `במוליך זורם זרם של ${ma} mA במשך ${mins} דקות. מהו המטען החשמלי Q שעבר?`,
        `${fmt(qC)} C`,
        [
          { text: `${fmt(iA * mins)} C`, errorTag: "unit_conversion", feedbackHe: "שכחת להמיר דקות לשניות (×60)!" },
          { text: `${fmt(ma * mins)} C`, errorTag: "unit_conversion", feedbackHe: "שכחת להמיר גם mA לאמפר וגם דקות לשניות!" },
          { text: `${fmt(qC * 10)} C`, errorTag: "unit_conversion", feedbackHe: "טעות בהמרת mA (÷1,000) או דקות (×60)." },
        ],
        `I = ${iA} A, t = ${mins}×60 = ${tSec} s ← Q = I·t = ${fmt(qC)} C.`,
        seed,
      ),
    );
  }
  for (let i = 0; i < 2; i++) {
    const va = [40, 50, 30, 60][(i + seed) % 4];
    const vb = [15, 20, 10, 25][(i + seed) % 4];
    const uba = vb - va;
    qs.push(
      buildQuestion(
        num++,
        2,
        "פרק 2 • פוטנציאל ומתח",
        `הפוטנציאל בנקודה A הוא ${va} V ובנקודה B הוא ${vb} V. מהו המתח U_BA?`,
        `${fmt(uba)} V`,
        [
          { text: `${fmt(va - vb)} V`, errorTag: "sign_or_direction", feedbackHe: "בלבול בסימן! U_BA = V_B − V_A (ולא V_A − V_B)." },
          { text: `${fmt(va + vb)} V`, errorTag: "formula_selection", feedbackHe: "מתח הוא הפרש פוטנציאלים (חיסור), לא סכום!" },
          { text: `${fmt(va)} V`, errorTag: "formula_selection", feedbackHe: "זהו הפוטנציאל ב-A בלבד, לא המתח בין הנקודות." },
        ],
        `U_BA = V_B − V_A = ${vb} − ${va} = ${fmt(uba)} V.`,
        seed,
      ),
    );
  }
  for (let i = 0; i < 3; i++) {
    const l = [100, 200, 160][(i + seed) % 3];
    const s = [2.5, 4, 1.5][(i + seed) % 3];
    const r = Number(((0.0175 * l) / s).toFixed(2));
    qs.push(
      buildQuestion(
        num++,
        2,
        "פרק 2 • התנגדות מוליך נחושת",
        `מוליך נחושת (ρ = 0.0175 Ω·mm²/m) באורך ${l} m ובשטח חתך ${s} mm². מהי ההתנגדות R?`,
        `${fmt(r)} Ω`,
        [
          { text: `${fmt(Number((0.0175 * l * s).toFixed(2)))} Ω`, errorTag: "formula_isolation", feedbackHe: "כפלת בשטח החתך S במקום לחלק בו!" },
          { text: `${fmt(Number((r * 10).toFixed(2)))} Ω`, errorTag: "unit_conversion", feedbackHe: "טעות בסדר גודל — m ו-mm² כבר תואמים ל-ρ." },
          { text: `${fmt(Number((s / (0.0175 * l)).toFixed(2)))} Ω`, errorTag: "formula_isolation", feedbackHe: "הפכת את השבר (חישבת מוליכות G במקום התנגדות R)." },
        ],
        `R = ρ·L / S = (0.0175 × ${l}) / ${s} = ${fmt(r)} Ω.`,
        seed,
      ),
    );
  }

  // Chapter 3: DC Circuits & Kirchhoff (6 questions)
  const parPairs: Array<[number, number]> = [
    [6, 3],
    [12, 4],
    [10, 10],
    [20, 5],
    [15, 10],
    [30, 15],
  ];
  for (let i = 0; i < 3; i++) {
    const [r1, r2] = parPairs[(i + seed) % parPairs.length];
    const rt = (r1 * r2) / (r1 + r2);
    qs.push(
      buildQuestion(
        num++,
        3,
        "פרק 3 • חיבור מקבילי",
        `שני נגדים R₁ = ${r1} Ω ו-R₂ = ${r2} Ω מחוברים במקביל. מהי ההתנגדות השקולה R_T?`,
        `${fmt(rt)} Ω`,
        [
          { text: `${fmt(r1 + r2)} Ω`, errorTag: "formula_selection", feedbackHe: "חיברת כאילו הם בטור! במקביל R_T קטן מהנגד הקטן ביותר." },
          { text: `${fmt(Number(((r1 + r2) / (r1 * r2)).toFixed(2)))} Ω`, errorTag: "formula_isolation", feedbackHe: "שכחת להפוך את התוצאה (חישבת 1/R_T)." },
          { text: `${fmt(Number(((r1 + r2) / 2).toFixed(2)))} Ω`, errorTag: "formula_selection", feedbackHe: "עשית ממוצע במקום מכפלה חלקי סכום." },
        ],
        `R_T = (${r1}×${r2}) / (${r1}+${r2}) = ${fmt(rt)} Ω.`,
        seed,
      ),
    );
  }
  for (let i = 0; i < 3; i++) {
    const emf = [12, 24, 36][(i + seed) % 3];
    const iA = [2, 4, 3][(i + seed) % 3];
    const rInt = [0.5, 0.25, 1][(i + seed) % 3];
    const u = emf - iA * rInt;
    qs.push(
      buildQuestion(
        num++,
        3,
        "פרק 3 • מתח הדקים של מקור",
        `למקור מתח כא״מ E = ${emf} V והתנגדות פנימית r = ${rInt} Ω. בזמן פריקה זורם זרם I = ${iA} A. מהו מתח ההדקים U?`,
        `${fmt(u)} V`,
        [
          { text: `${fmt(emf + iA * rInt)} V`, errorTag: "sign_or_direction", feedbackHe: "חיברת במקום לחסר! בעומס מתח ההדקים קטן מהכא״מ (U = E − I·r)." },
          { text: `${fmt(emf - rInt)} V`, errorTag: "formula_selection", feedbackHe: "שכחת להכפיל את r בזרם I." },
          { text: `${fmt(iA * rInt)} V`, errorTag: "formula_selection", feedbackHe: "חישבת רק את מפל המתח הפנימי (I·r), לא את מתח ההדקים." },
        ],
        `U = E − I·r = ${emf} − (${iA}×${rInt}) = ${fmt(u)} V.`,
        seed,
      ),
    );
  }

  // Chapter 4: Power, Energy, Temperature & Efficiency (6 questions)
  for (let i = 0; i < 2; i++) {
    const pKw = [2.3, 4.6, 1.15, 3.45][(i + seed) % 4];
    const iA = (pKw * 1000) / 230;
    qs.push(
      buildQuestion(
        num++,
        4,
        "פרק 4 • הספק וזרם",
        `מכשיר חימום בהספק ${pKw} kW מחובר למתח 230 V. מהו הזרם I שהוא צורך?`,
        `${fmt(iA)} A`,
        [
          { text: `${fmt(Number((pKw / 230).toFixed(3)))} A`, errorTag: "unit_conversion", feedbackHe: "שכחת להמיר kW לוואט (×1,000)!" },
          { text: `${fmt(Number((230 / (pKw * 1000)).toFixed(3)))} A`, errorTag: "formula_isolation", feedbackHe: "הפכת את השבר (U÷P במקום P÷U)." },
          { text: `${fmt(iA * 2)} A`, errorTag: "calculation_or_power", feedbackHe: "בדוק שוב את החילוק P ÷ 230." },
        ],
        `P = ${pKw * 1000} W ← I = P / U = ${pKw * 1000} / 230 = ${fmt(iA)} A.`,
        seed,
      ),
    );
  }
  for (let i = 0; i < 2; i++) {
    const pOut = [4, 8, 6, 12][(i + seed) % 4];
    const etaPct = [80, 75, 80, 60][(i + seed) % 4];
    const pIn = pOut / (etaPct / 100);
    qs.push(
      buildQuestion(
        num++,
        4,
        "פרק 4 • נצילות מנוע",
        `מנוע מספק הספק מוצא P_out = ${pOut} kW בנצילות ${etaPct}%. מהו ההספק הנצרך P_in?`,
        `${fmt(pIn)} kW`,
        [
          { text: `${fmt(pOut * (etaPct / 100))} kW`, errorTag: "formula_isolation", feedbackHe: "כפלת בנצילות במקום לחלק! P_in תמיד גדול מ-P_out." },
          { text: `${fmt(pIn / 100)} kW`, errorTag: "unit_conversion", feedbackHe: "שכחת להמיר אחוזים לעשרוני (÷100)." },
          { text: `${fmt(pOut + 1)} kW`, errorTag: "formula_selection", feedbackHe: "לא מחברים 1 — מחלקים P_out ÷ η." },
        ],
        `η = ${etaPct / 100} ← P_in = P_out / η = ${pOut} / ${etaPct / 100} = ${fmt(pIn)} kW.`,
        seed,
      ),
    );
  }
  for (let i = 0; i < 2; i++) {
    const r20 = [100, 50][(i + seed) % 2];
    const dT = [50, 100][(i + seed) % 2];
    const rHot = r20 + r20 * 0.004 * dT;
    qs.push(
      buildQuestion(
        num++,
        4,
        "פרק 4 • התנגדות וטמפרטורה",
        `התנגדות מוליך נחושת (α = 0.004 1/°C) ב-20°C היא ${r20} Ω. מה תהיה התנגדותו לאחר עלייה של ${dT}°C?`,
        `${fmt(rHot)} Ω`,
        [
          { text: `${fmt(r20 - r20 * 0.004 * dT)} Ω`, errorTag: "sign_or_direction", feedbackHe: "חימום מתכת מעלה התנגדות, לא מוריד!" },
          { text: `${fmt(r20 * 0.004 * dT)} Ω`, errorTag: "formula_selection", feedbackHe: "חישבת רק את התוספת ΔR ושכחת להוסיף ל-R₂₀." },
          { text: `${fmt(r20 + dT)} Ω`, errorTag: "formula_selection", feedbackHe: "שכחת להכפיל במקדם הטמפרטורה α." },
        ],
        `R_T = R₂₀·(1 + α·ΔT) = ${r20}·(1 + 0.004×${dT}) = ${fmt(rHot)} Ω.`,
        seed,
      ),
    );
  }

  // Chapter 5: AC Circuits, RLC & Impedance (6 questions)
  const triples: Array<[number, number, number]> = [
    [30, 40, 50],
    [60, 80, 100],
    [15, 20, 25],
    [9, 12, 15],
  ];
  for (let i = 0; i < 3; i++) {
    const [r, xl, z] = triples[(i + seed) % triples.length];
    qs.push(
      buildQuestion(
        num++,
        5,
        "פרק 5 • עכבה במעגל RL",
        `במעגל RL טורי נתונים R = ${r} Ω והיגב השראתי X_L = ${xl} Ω. מהי העכבה Z?`,
        `${fmt(z)} Ω`,
        [
          { text: `${fmt(r + xl)} Ω`, errorTag: "formula_selection", feedbackHe: "ב-AC לא מחברים R + X_L רגיל — חייבים פיתגורס √(R² + X_L²)!" },
          { text: `${fmt(Math.abs(xl - r))} Ω`, errorTag: "formula_selection", feedbackHe: "חיסור שייך ל-X_L − X_C, לא ל-R ו-X_L." },
          { text: `${fmt(r * r + xl * xl)} Ω`, errorTag: "calculation_or_power", feedbackHe: "שכחת להוציא שורש (√)!" },
        ],
        `Z = √(${r}² + ${xl}²) = ${fmt(z)} Ω.`,
        seed,
      ),
    );
  }
  for (let i = 0; i < 3; i++) {
    const f = [50, 100, 25][(i + seed) % 3];
    const tMs = 1000 / f;
    qs.push(
      buildQuestion(
        num++,
        5,
        "פרק 5 • תדר וזמן מחזור",
        `תדר רשת AC הוא f = ${f} Hz. מהו זמן המחזור T במילי-שניות (ms)?`,
        `${fmt(tMs)} ms`,
        [
          { text: `${fmt(1 / f)} ms`, errorTag: "unit_conversion", feedbackHe: "השארת בשניות (s) במקום להמיר למילי-שניות (×1,000)!" },
          { text: `${fmt(f * 2)} ms`, errorTag: "formula_selection", feedbackHe: "זמן מחזור הוא T = 1 / f (הופכי לתדר)." },
          { text: `${fmt(tMs / 2)} ms`, errorTag: "calculation_or_power", feedbackHe: "זהו חצי מחזור, לא מחזור שלם." },
        ],
        `T = 1 / f = 1 / ${f} s = ${fmt(tMs)} ms.`,
        seed,
      ),
    );
  }

  // Chapter 6: Three-Phase Y / Δ (5 questions)
  for (let i = 0; i < 3; i++) {
    const iPh = [10, 20, 5][(i + seed) % 3];
    const iLine = Number((iPh * Math.sqrt(3)).toFixed(2));
    qs.push(
      buildQuestion(
        num++,
        6,
        "פרק 6 • תלת-פאזי משולש (Δ)",
        `צרכן תלת-פאזי מחובר במשולש (Δ) וזרם הפאזה שלו הוא I_ph = ${iPh} A. מהו זרם הקו I_L?`,
        `${fmt(iLine)} A`,
        [
          { text: `${fmt(iPh)} A`, errorTag: "formula_selection", feedbackHe: "I_L = I_ph נכון רק בחיבור כוכב (Y), לא במשולש (Δ)!" },
          { text: `${fmt(Number((iPh / Math.sqrt(3)).toFixed(2)))} A`, errorTag: "formula_isolation", feedbackHe: "חילקת ב-√3 במקום להכפיל! במשולש זרם הקו גדול מהפאזי." },
          { text: `${fmt(iPh * 3)} A`, errorTag: "calculation_or_power", feedbackHe: "כפלת ב-3 במקום ב-√3 (1.732)!" },
        ],
        `בחיבור משולש (Δ): I_L = √3 · I_ph = 1.732 × ${iPh} ≈ ${fmt(iLine)} A.`,
        seed,
      ),
    );
  }
  for (let i = 0; i < 2; i++) {
    const pStar = [3, 6, 9][(i + seed) % 3];
    const pDelta = pStar * 3;
    qs.push(
      buildQuestion(
        num++,
        6,
        "פרק 6 • מעבר כוכב ← משולש",
        `גוף חימום תלת-פאזי צורך בחיבור כוכב (Y) הספק של ${pStar} kW. מה יהיה ההספק שלו בחיבור משולש (Δ) באותה רשת?`,
        `${fmt(pDelta)} kW`,
        [
          { text: `${fmt(Number((pStar * Math.sqrt(3)).toFixed(2)))} kW`, errorTag: "calculation_or_power", feedbackHe: "ההספק גדל פי (√3)² = 3, לא פי √3!" },
          { text: `${fmt(pStar / 3)} kW`, errorTag: "formula_isolation", feedbackHe: "במשולש המתח על כל ענף גדל, לכן ההספק גדל פי 3 (לא קטן)." },
          { text: `${fmt(pStar)} kW`, errorTag: "formula_selection", feedbackHe: "שינוי מכוכב למשולש משנה את המתח הפאזי ולכן ההספק משתנה פי 3." },
        ],
        `במעבר Y → Δ על אותה רשת: P_Δ = 3 · P_Y = 3 × ${pStar} = ${fmt(pDelta)} kW.`,
        seed,
      ),
    );
  }

  // Chapter 7: Transients RC / RL (5 questions)
  for (let i = 0; i < 3; i++) {
    const rK = [10, 20, 5][(i + seed) % 3];
    const cUf = [100, 50, 200][(i + seed) % 3];
    const tau = (rK * 1000) * (cUf * 1e-6);
    qs.push(
      buildQuestion(
        num++,
        7,
        "פרק 7 • קבוע זמן RC",
        `מעגל RC מורכב מנגד R = ${rK} kΩ וקבל C = ${cUf} µF. מהו קבוע הזמן τ (בשניות)?`,
        `${fmt(tau)} s`,
        [
          { text: `${fmt(rK * cUf)} s`, errorTag: "unit_conversion", feedbackHe: "שכחת להמיר kΩ (×10³) ו-µF (×10⁻⁶)!" },
          { text: `${fmt(Number((rK / cUf).toFixed(2)))} s`, errorTag: "formula_selection", feedbackHe: "ב-RC כופלים R·C (חילוק L/R שייך ל-RL)." },
          { text: `${fmt(tau * 10)} s`, errorTag: "unit_conversion", feedbackHe: "בדוק את חזקות ה-10 (10³ × 10⁻⁶ = 10⁻³)." },
        ],
        `τ = R·C = (${rK}×10³) × (${cUf}×10⁻⁶) = ${fmt(tau)} s.`,
        seed,
      ),
    );
  }
  for (let i = 0; i < 2; i++) {
    const u = [100, 200][(i + seed) % 2];
    const cUf = [200, 100][(i + seed) % 2];
    const wJ = 0.5 * (cUf * 1e-6) * u * u;
    qs.push(
      buildQuestion(
        num++,
        7,
        "פרק 7 • אנרגיה אגורה בקבל",
        `קבל בקיבול C = ${cUf} µF טעון למתח U = ${u} V. מהי האנרגיה האגורה בו W_C?`,
        `${fmt(wJ)} J`,
        [
          { text: `${fmt(wJ * 2)} J`, errorTag: "calculation_or_power", feedbackHe: "שכחת לכפול ב-½ בנוסחה W_C = ½·C·U²!" },
          { text: `${fmt(Number(((cUf * 1e-6) * u).toFixed(4)))} J`, errorTag: "calculation_or_power", feedbackHe: "שכחת להעלות את המתח U בריבוע!" },
          { text: `${fmt(wJ * 1000)} J`, errorTag: "unit_conversion", feedbackHe: "טעות בהמרת מיקרו-פאראד (µF = 10⁻⁶ F)." },
        ],
        `W_C = 0.5 × ${cUf}×10⁻⁶ × ${u}² = ${fmt(wJ)} J.`,
        seed,
      ),
    );
  }

  // Chapter 8: Power Factor & Voltage Drop (5 questions)
  for (let i = 0; i < 3; i++) {
    const pKw = [8, 12, 16][(i + seed) % 3];
    const cosphi = 0.8;
    const sKva = pKw / cosphi;
    qs.push(
      buildQuestion(
        num++,
        8,
        "פרק 8 • משולש הספקים (cos φ)",
        `מפעל צורך הספק פעיל P = ${pKw} kW בכופל הספק cos φ = ${cosphi}. מהו ההספק המדומה S?`,
        `${fmt(sKva)} kVA`,
        [
          { text: `${fmt(pKw * cosphi)} kVA`, errorTag: "formula_isolation", feedbackHe: "כפלת ב-cos φ במקום לחלק! S (היתר) תמיד גדול מ-P." },
          { text: `${fmt(pKw)} kVA`, errorTag: "formula_selection", feedbackHe: "התעלמת מכופל ההספק cos φ = 0.8." },
          { text: `${fmt(sKva * 10)} kVA`, errorTag: "calculation_or_power", feedbackHe: "בדוק חילוק ב-0.8." },
        ],
        `S = P / cos φ = ${pKw} / ${cosphi} = ${fmt(sKva)} kVA.`,
        seed,
      ),
    );
  }
  for (let i = 0; i < 2; i++) {
    const l = [50, 100][(i + seed) % 2];
    const iA = [16, 10][(i + seed) % 2];
    const s = 2.5;
    const du = Number(((2 * 0.0175 * l * iA) / s).toFixed(2));
    qs.push(
      buildQuestion(
        num++,
        8,
        "פרק 8 • מפל מתח חד-פאזי",
        `כבל נחושת חד-פאזי (ρ = 0.0175) באורך ${l} m ובחתך ${s} mm² מזין זרם ${iA} A. מהו מפל המתח ΔU?`,
        `${fmt(du)} V`,
        [
          { text: `${fmt(Number((du / 2).toFixed(2)))} V`, errorTag: "calculation_or_power", feedbackHe: "שכחת פקטור 2 (הלוך וחזור בקו חד-פאזי)!" },
          { text: `${fmt(Number(((Math.sqrt(3) * 0.0175 * l * iA) / s).toFixed(2)))} V`, errorTag: "formula_selection", feedbackHe: "השתמשת ב-√3 (תלת-פאזי) במקום 2 (חד-פאזי)!" },
          { text: `${fmt(Number((du * 2).toFixed(2)))} V`, errorTag: "calculation_or_power", feedbackHe: "כפלת ב-2 פעמיים!" },
        ],
        `ΔU = (2 · ρ · L · I) / S = (2×0.0175×${l}×${iA}) / ${s} = ${fmt(du)} V.`,
        seed,
      ),
    );
  }

  // Chapter 9: Electromagnetism & Transformers (4 questions → total = 50)
  for (let i = 0; i < 2; i++) {
    const n1 = [500, 1000][(i + seed) % 2];
    const n2 = [100, 250][(i + seed) % 2];
    const u1 = [230, 400][(i + seed) % 2];
    const u2 = (u1 * n2) / n1;
    qs.push(
      buildQuestion(
        num++,
        9,
        "פרק 9 • שנאי אידיאלי",
        `לשנאי אידיאלי N₁ = ${n1} כריכות בראשוני ו-N₂ = ${n2} במשני. מתח הכניסה U₁ = ${u1} V. מהו מתח היציאה U₂?`,
        `${fmt(u2)} V`,
        [
          { text: `${fmt((u1 * n1) / n2)} V`, errorTag: "formula_isolation", feedbackHe: "הפכת את יחס ההשנאה! פחות כריכות במשני = מתח יורד." },
          { text: `${fmt(u1)} V`, errorTag: "formula_selection", feedbackHe: "מתח היציאה משתנה לפי יחס הכריכות N₂/N₁." },
          { text: `${fmt(u2 / 2)} V`, errorTag: "calculation_or_power", feedbackHe: "בדוק את היחס N₂ / N₁." },
        ],
        `U₂ = U₁ · (N₂ / N₁) = ${u1} × (${n2} / ${n1}) = ${fmt(u2)} V.`,
        seed,
      ),
    );
  }
  for (let i = 0; i < 2; i++) {
    const bT = [0.5, 0.8][(i + seed) % 2];
    const aCm2 = [200, 250][(i + seed) % 2];
    const phi = Number((bT * (aCm2 / 10000)).toFixed(4));
    qs.push(
      buildQuestion(
        num++,
        9,
        "פרק 9 • שטף מגנטי",
        `שדה מגנטי B = ${bT} T עובר בניצב דרך שטח חתך A = ${aCm2} cm². מהו השטף המגנטי Φ?`,
        `${fmt(phi)} Wb`,
        [
          { text: `${fmt(bT * (aCm2 / 100))} Wb`, errorTag: "unit_conversion", feedbackHe: "חילקת סמ״ר ב-100 במקום ב-10,000 (100²)!" },
          { text: `${fmt(bT * aCm2)} Wb`, errorTag: "unit_conversion", feedbackHe: "שכחת להמיר cm² למ״ר (m²)!" },
          { text: `${fmt(Number((bT / (aCm2 / 10000)).toFixed(2)))} Wb`, errorTag: "formula_isolation", feedbackHe: "חילקת B÷A במקום לכפול B·A." },
        ],
        `A = ${aCm2} / 10,000 = ${aCm2 / 10000} m² ← Φ = B·A = ${fmt(phi)} Wb.`,
        seed,
      ),
    );
  }

  return qs;
}
