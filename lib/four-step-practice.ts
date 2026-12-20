import type { ElectricalTheoryChapterId } from "./electrical-theory-progress";

export type QuantityRole = "given" | "unknown";

export type LetterTarget = {
  id: string;
  role: QuantityRole;
  /** Short Hebrew phrase extracted from the story, e.g. "כוח של 5 N" or "שדה חשמלי (?)" */
  phraseHe: string;
  /** Correct physics symbol, e.g. "F", "q", "E" */
  correctSymbol: string;
  /** Short 1-line hint shown if the learner picks the wrong letter */
  hintHe: string;
};

export type FormulaCandidate = {
  id: string;
  /** Clean LTR formula text, e.g. "E = F / q" */
  formulaText: string;
  /** Symbols appearing in this formula */
  symbols: string[];
  isCorrect: boolean;
  /** Exact elimination reason when wrong, or confirmation when right */
  feedbackHe: string;
};

export type UnitTrapOption = {
  id: string;
  labelHe: string;
  isCorrect: boolean;
  feedbackHe: string;
};

export type IsolationOption = {
  id: string;
  /** Clean LTR formula text, e.g. "Q = I · t" */
  formulaText: string;
  isCorrect: boolean;
  feedbackHe: string;
};

export type CommonCalcMistake = {
  value: number;
  tolerancePct?: number;
  messageHe: string;
};

export type WhatIfCheck = {
  questionHe: string;
  answerHe: string;
};

export type FourStepExercise = {
  id: string;
  chapterId: ElectricalTheoryChapterId;
  chapterNumber: number;
  chapterShortTitle: string;
  titleHe: string;
  /** Short exam-style problem sentence */
  promptHe: string;
  /** Step 1: Identify letters */
  targets: LetterTarget[];
  /** Letter chips offered in Step 1 (includes all correctSymbol values + distractors) */
  symbolBank: Array<{ symbol: string; nameHe: string }>;
  /** Step 2: Eliminate formulas */
  formulaOptions: FormulaCandidate[];
  /** Step 3A: Unit trap check */
  unitTrapQuestionHe: string;
  unitTrapOptions: UnitTrapOption[];
  /** Short display of converted values after Step 3A, e.g. "t = 360 s, I = 3 A" */
  convertedSummaryLtr: string;
  /** Step 3B: Isolate unknown */
  unknownSymbol: string;
  isolationOptions: IsolationOption[];
  /** Step 4: Substitute & compute */
  substitutionLtr: string;
  expectedValue: number;
  tolerancePct: number;
  answerUnit: string;
  commonMistakes?: CommonCalcMistake[];
  /** Crisp 4-step recap shown upon completion */
  recapSteps: [string, string, string, string];
  /** Optional 1-line sanity check tip before finalizing */
  sanityCheckHe?: string;
  /** Optional "change one detail" intuition check after solving */
  whatIf?: WhatIfCheck;
};

export type PracticeTrackMode = "full" | "formulas-only" | "sprint";

export type ThreeColumnRow = {
  mathLtr: string;
  hebrewHe: string;
  warningHe: string;
};

export type PersonalTrapEntry = {
  id: string;
  chapterNumber: number;
  noteHe: string;
  createdAt: number;
};

export type CalcEvaluationResult =
  | { status: "empty"; messageHe: string }
  | { status: "invalid"; messageHe: string }
  | { status: "correct"; messageHe: string }
  | { status: "wrong"; messageHe: string };

export const FOUR_STEP_STORAGE_KEY = "sparky-four-step-progress-v1";
export const FOUR_STEP_TRAPS_STORAGE_KEY = "sparky-four-step-traps-v1";

export const FOUR_STEP_EXERCISES: readonly FourStepExercise[] = [
  // =========================================================================
  // CHAPTER 1: ELECTROSTATICS
  // =========================================================================
  {
    id: "fs-1-1",
    chapterId: "electrostatics",
    chapterNumber: 1,
    chapterShortTitle: "מטענים ושדות",
    titleHe: "שדה חשמלי מכוח ומטען",
    promptHe: "בנקודה מסוימת פועל כוח של 5 N על מטען של 2 C. מהו השדה החשמלי?",
    targets: [
      { id: "t1", role: "given", phraseHe: "כוח של 5 N", correctSymbol: "F", hintHe: "כוח (Force) מסומן תמיד באות F ונמדד בניוטון (N)." },
      { id: "t2", role: "given", phraseHe: "מטען של 2 C", correctSymbol: "q", hintHe: "מטען בוחן מסומן באות q (או Q) ונמדד בקולון (C)." },
      { id: "t3", role: "unknown", phraseHe: "שדה חשמלי (?)", correctSymbol: "E", hintHe: "שדה חשמלי (Electric field) מסומן באות E." },
    ],
    symbolBank: [
      { symbol: "F", nameHe: "כוח" },
      { symbol: "q", nameHe: "מטען" },
      { symbol: "E", nameHe: "שדה חשמלי" },
      { symbol: "r", nameHe: "מרחק" },
      { symbol: "I", nameHe: "זרם" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "F = k · (q₁ · q₂) / r²",
        symbols: ["F", "q₁", "q₂", "r"],
        isCorrect: false,
        feedbackHe: "יש בה r (מרחק) ושני מטענים? אין לנו מרחק! פוסלים.",
      },
      {
        id: "f2",
        formulaText: "E = k · Q / r²",
        symbols: ["E", "Q", "r"],
        isCorrect: false,
        feedbackHe: "יש בה r (מרחק)? אין לנו מרחק! פוסלים.",
      },
      {
        id: "f3",
        formulaText: "E = F / q",
        symbols: ["E", "F", "q"],
        isCorrect: true,
        feedbackHe: "בול! יש בה בדיוק את שלוש האותיות E, F, q.",
      },
    ],
    unitTrapQuestionHe: "בודקים את המלכודת של היחידות: F = 5 N ו-q = 2 C. צריך להמיר משהו?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "אין מלכודת — N ו-C הן כבר יחידות תקניות (SI)",
        isCorrect: true,
        feedbackHe: "מדויק! ניוטון (N) וקולון (C) כבר מוכנים להצבה ישירה.",
      },
      {
        id: "u2",
        labelHe: "צריך להכפיל את המטען ב-1,000",
        isCorrect: false,
        feedbackHe: "לא — המטען כבר בקולון (C), לא במילי-קולון (mC).",
      },
      {
        id: "u3",
        labelHe: "צריך לחלק את הכוח ב-100",
        isCorrect: false,
        feedbackHe: "לא — ניוטון (N) היא כבר היחידה הבסיסית של כוח.",
      },
    ],
    convertedSummaryLtr: "F = 5 N,  q = 2 C",
    unknownSymbol: "E",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "E = F / q",
        isCorrect: true,
        feedbackHe: "מעולה! הנעלם E כבר לבד בצד שמאל — לא צריך לשנות כלום.",
      },
      {
        id: "i2",
        formulaText: "E = F · q",
        isCorrect: false,
        feedbackHe: "שים לב: הנוסחה היא חילוק F חלקי q, לא כפל.",
      },
      {
        id: "i3",
        formulaText: "E = q / F",
        isCorrect: false,
        feedbackHe: "הפוך! השדה הוא הכוח ליחידת מטען: F למעלה ו-q למטה.",
      },
    ],
    substitutionLtr: "E = 5 / 2",
    expectedValue: 2.5,
    tolerancePct: 2,
    answerUnit: "N/C",
    commonMistakes: [
      { value: 10, messageHe: "כפלת 5 × 2 במקום לחלק 5 ÷ 2." },
      { value: 0.4, messageHe: "חילקת הפוך (2 ÷ 5). צריך F ÷ q = 5 ÷ 2." },
    ],
    recapSteps: [
      "אותיות: F = 5 N, q = 2 C, E = ?",
      "נוסחה: E = F / q",
      "יחידות ובידוד: הכל תקני, E כבר לבד",
      "הצבה: E = 5 / 2 = 2.5 N/C",
    ],
  },
  {
    id: "fs-1-2",
    chapterId: "electrostatics",
    chapterNumber: 1,
    chapterShortTitle: "מטענים ושדות",
    titleHe: "כוח הפועל על מטען בתוך שדה",
    promptHe: "מטען של 4 mC מונח בתוך שדה חשמלי בעוצמה 500 N/C. מהו הכוח הפועל עליו?",
    targets: [
      { id: "t1", role: "given", phraseHe: "מטען של 4 mC", correctSymbol: "q", hintHe: "מטען מסומן באות q." },
      { id: "t2", role: "given", phraseHe: "שדה של 500 N/C", correctSymbol: "E", hintHe: "שדה חשמלי מסומן באות E." },
      { id: "t3", role: "unknown", phraseHe: "כוח (?)", correctSymbol: "F", hintHe: "כוח מסומן באות F." },
    ],
    symbolBank: [
      { symbol: "q", nameHe: "מטען" },
      { symbol: "E", nameHe: "שדה חשמלי" },
      { symbol: "F", nameHe: "כוח" },
      { symbol: "r", nameHe: "מרחק" },
      { symbol: "U", nameHe: "מתח" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "E = k · Q / r²",
        symbols: ["E", "Q", "r"],
        isCorrect: false,
        feedbackHe: "יש בה r (מרחק) ואין בה F (כוח)! פוסלים.",
      },
      {
        id: "f2",
        formulaText: "E = F / q",
        symbols: ["E", "F", "q"],
        isCorrect: true,
        feedbackHe: "בול! בדיוק האותיות E, F, q.",
      },
      {
        id: "f3",
        formulaText: "Q = ΔN · e",
        symbols: ["Q", "ΔN", "e"],
        isCorrect: false,
        feedbackHe: "יש בה ΔN (מספר אלקטרונים)? לא דיברו על אלקטרונים! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "מלכודת יחידות! המטען נתון במילי-קולון (4 mC). כמה זה בקולון (C)?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "q = 4 ÷ 1,000 = 0.004 C (מילי = לחלק ב-1,000)",
        isCorrect: true,
        feedbackHe: "נכון! כל מילי (m) מחלקים ב-1,000.",
      },
      {
        id: "u2",
        labelHe: "אין מלכודת — מציבים 4 כמו שזה",
        isCorrect: false,
        feedbackHe: "זהירות! mC זה מילי-קולון, לא קולון. חייבים לחלק ב-1,000.",
      },
      {
        id: "u3",
        labelHe: "q = 4 × 1,000 = 4,000 C",
        isCorrect: false,
        feedbackHe: "הפוך — מילי הוא קטן פי 1,000, לכן מחלקים ב-1,000.",
      },
    ],
    convertedSummaryLtr: "q = 0.004 C,  E = 500 N/C",
    unknownSymbol: "F",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "F = E · q",
        isCorrect: true,
        feedbackHe: "בול! F נמצא למעלה בשבר E = F / q, לכן כופלים E ב-q.",
      },
      {
        id: "i2",
        formulaText: "F = E / q",
        isCorrect: false,
        feedbackHe: "לא — כדי להוציא את F מהמונה, כופלים את שני הצדדים ב-q.",
      },
      {
        id: "i3",
        formulaText: "F = q / E",
        isCorrect: false,
        feedbackHe: "לא — F למעלה בשבר, לכן F = E · q.",
      },
    ],
    substitutionLtr: "F = 500 × 0.004",
    expectedValue: 2,
    tolerancePct: 2,
    answerUnit: "N",
    commonMistakes: [
      { value: 2000, messageHe: "שכחת להמיר 4 mC ל-0.004 C! לכן יצא גדול פי 1,000." },
    ],
    recapSteps: [
      "אותיות: q = 4 mC, E = 500 N/C, F = ?",
      "נוסחה: E = F / q",
      "יחידות ובידוד: q = 0.004 C ← F = E · q",
      "הצבה: F = 500 × 0.004 = 2 N",
    ],
  },
  {
    id: "fs-1-3",
    chapterId: "electrostatics",
    chapterNumber: 1,
    chapterShortTitle: "מטענים ושדות",
    titleHe: "כוח קולון בין שני מטענים",
    promptHe: "שני מטענים של 2 µC ו-3 µC נמצאים במרחק 30 cm זה מזה. מהו הכוח החשמלי ביניהם?",
    targets: [
      { id: "t1", role: "given", phraseHe: "שני מטענים (2 µC ו-3 µC)", correctSymbol: "q₁, q₂", hintHe: "שני מטענים מסומנים q₁ ו-q₂." },
      { id: "t2", role: "given", phraseHe: "מרחק של 30 cm", correctSymbol: "r", hintHe: "מרחק בין מטענים מסומן באות r." },
      { id: "t3", role: "unknown", phraseHe: "כוח חשמלי (?)", correctSymbol: "F", hintHe: "כוח מסומן באות F." },
    ],
    symbolBank: [
      { symbol: "q₁, q₂", nameHe: "שני מטענים" },
      { symbol: "r", nameHe: "מרחק" },
      { symbol: "F", nameHe: "כוח" },
      { symbol: "E", nameHe: "שדה" },
      { symbol: "t", nameHe: "זמן" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "E = F / q",
        symbols: ["E", "F", "q"],
        isCorrect: false,
        feedbackHe: "יש בה E (שדה) ואין בה r (מרחק)? פוסלים!",
      },
      {
        id: "f2",
        formulaText: "F = k · (q₁ · q₂) / r²",
        symbols: ["F", "q₁, q₂", "r"],
        isCorrect: true,
        feedbackHe: "בול! חוק קולון — יש בה F, q₁, q₂ ו-r (וכמובן הקבוע k = 9×10⁹).",
      },
      {
        id: "f3",
        formulaText: "E = k · Q / r²",
        symbols: ["E", "Q", "r"],
        isCorrect: false,
        feedbackHe: "היא מחשבת שדה E ולא כוח F בין שני מטענים! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "מלכודת כפולה! יש לנו µC (מיקרו-קולון) ו-cm (סנטימטר). איך ממירים?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "r = 0.3 m (חלקי 100), וכל µC כופלים ב-10⁻⁶",
        isCorrect: true,
        feedbackHe: "אלוף! ס״מ ← מטר (÷100), ומיקרו (µ) ← ×10⁻⁶.",
      },
      {
        id: "u2",
        labelHe: "ממירים רק את הס״מ למטרים (r = 0.3 m), המטענים בסדר",
        isCorrect: false,
        feedbackHe: "זהירות! µC זה מיקרו-קולון (מיליונית קולון) — חובה להמיר ל-10⁻⁶ C.",
      },
      {
        id: "u3",
        labelHe: "אין צורך בהמרה — מציבים 30, 2 ו-3",
        isCorrect: false,
        feedbackHe: "לא! בנוסחת קולון r חייב להיות במטרים ו-q בקולון.",
      },
    ],
    convertedSummaryLtr: "k = 9×10⁹,  q₁ = 2×10⁻⁶ C,  q₂ = 3×10⁻⁶ C,  r = 0.3 m",
    unknownSymbol: "F",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "F = k · (q₁ · q₂) / r²",
        isCorrect: true,
        feedbackHe: "מעולה! F כבר מבודד בצד שמאל.",
      },
      {
        id: "i2",
        formulaText: "F = k · (q₁ · q₂) / r",
        isCorrect: false,
        feedbackHe: "זהירות! שכחת להעלות את המרחק r בריבוע (r²).",
      },
      {
        id: "i3",
        formulaText: "F = r² / (k · q₁ · q₂)",
        isCorrect: false,
        feedbackHe: "הפוך! k·q₁·q₂ במונה ו-r² במכנה.",
      },
    ],
    substitutionLtr: "F = (9×10⁹ × 2×10⁻⁶ × 3×10⁻⁶) / 0.3² = 0.054 / 0.09",
    expectedValue: 0.6,
    tolerancePct: 2,
    answerUnit: "N",
    commonMistakes: [
      { value: 0.18, messageHe: "שכחת להעלות את 0.3 בריבוע! 0.3² = 0.09 (לא 0.3)." },
    ],
    recapSteps: [
      "אותיות: q₁ = 2 µC, q₂ = 3 µC, r = 30 cm, F = ?",
      "נוסחה: F = k · (q₁ · q₂) / r²",
      "יחידות: r = 0.3 m, µC = 10⁻⁶ C, F כבר לבד",
      "הצבה: F = 0.054 / 0.09 = 0.6 N",
    ],
  },

  // =========================================================================
  // CHAPTER 2: OHM'S LAW, CURRENT & CONDUCTORS
  // =========================================================================
  {
    id: "fs-2-1",
    chapterId: "ohms-law",
    chapterNumber: 2,
    chapterShortTitle: "חוק אוהם והתנגדות",
    titleHe: "מטען חשמלי מזרם וזמן",
    promptHe: "במשך 6 דקות עבר במוליך זרם של 3 A. חשב את המטען החשמלי שעבר.",
    targets: [
      { id: "t1", role: "given", phraseHe: "זמן של 6 דקות", correctSymbol: "t", hintHe: "זמן (time) מסומן באות t." },
      { id: "t2", role: "given", phraseHe: "זרם של 3 A", correctSymbol: "I", hintHe: "זרם חשמלי מסומן באות I ונמדד באמפר (A)." },
      { id: "t3", role: "unknown", phraseHe: "מטען חשמלי (?)", correctSymbol: "Q", hintHe: "מטען חשמלי מסומן באות Q ונמדד בקולון (C)." },
    ],
    symbolBank: [
      { symbol: "t", nameHe: "זמן" },
      { symbol: "I", nameHe: "זרם" },
      { symbol: "Q", nameHe: "מטען" },
      { symbol: "U", nameHe: "מתח" },
      { symbol: "R", nameHe: "התנגדות" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "I = U / R",
        symbols: ["I", "U", "R"],
        isCorrect: false,
        feedbackHe: "יש בה U (מתח) ו-R (התנגדות)? אין לנו מתח והתנגדות! פוסלים.",
      },
      {
        id: "f2",
        formulaText: "I = Q / t",
        symbols: ["I", "Q", "t"],
        isCorrect: true,
        feedbackHe: "בול! בדף הנוסחאות יש רק נוסחה אחת עם I, Q, t.",
      },
      {
        id: "f3",
        formulaText: "R = ρ · L / S",
        symbols: ["R", "ρ", "L", "S"],
        isCorrect: false,
        feedbackHe: "יש בה אורך L ושטח חתך S? אין לנו! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "בודקים את המלכודת של היחידות: הזמן נתון בדקות (6 דקות). מה עושים?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "ממירים לשניות: t = 6 × 60 = 360 s",
        isCorrect: true,
        feedbackHe: "בול! בנוסחת הזרם הזמן חייב להיות בשניות (s).",
      },
      {
        id: "u2",
        labelHe: "אין מלכודת — מציבים t = 6",
        isCorrect: false,
        feedbackHe: "מלכודת! אמפר (A) הוא קולון לשנייה (C/s), לכן חייבים להמיר דקות לשניות.",
      },
      {
        id: "u3",
        labelHe: "מחלקים ב-60: t = 6 ÷ 60 = 0.1",
        isCorrect: false,
        feedbackHe: "הפוך! בכל דקה יש 60 שניות, לכן כופלים ב-60.",
      },
    ],
    convertedSummaryLtr: "t = 360 s,  I = 3 A",
    unknownSymbol: "Q",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "Q = I · t",
        isCorrect: true,
        feedbackHe: "נכון! Q נמצא למעלה בשבר I = Q / t, לכן כופלים I ב-t.",
      },
      {
        id: "i2",
        formulaText: "Q = I / t",
        isCorrect: false,
        feedbackHe: "לא — Q נמצא במונה, לכן מעבירים את t בכפל.",
      },
      {
        id: "i3",
        formulaText: "Q = t / I",
        isCorrect: false,
        feedbackHe: "לא — Q למעלה בשבר, לכן Q = I · t.",
      },
    ],
    substitutionLtr: "Q = 3 × 360",
    expectedValue: 1080,
    tolerancePct: 1,
    answerUnit: "C",
    commonMistakes: [
      { value: 18, messageHe: "נפלת במלכודת הדקות! חישבת 3 × 6 במקום להמיר 6 דקות ל-360 שניות." },
    ],
    recapSteps: [
      "אותיות: t = 6 דקות, I = 3 A, Q = ?",
      "נוסחה: I = Q / t",
      "יחידות ובידוד: t = 360 s ← Q = I · t",
      "הצבה: Q = 3 × 360 = 1,080 C",
    ],
  },
  {
    id: "fs-2-2",
    chapterId: "ohms-law",
    chapterNumber: 2,
    chapterShortTitle: "חוק אוהם והתנגדות",
    titleHe: "מציאת התנגדות בעזרת חוק אוהם",
    promptHe: "צרכן מחובר למתח של 230 V וזורם בו זרם של 500 mA. מהי ההתנגדות שלו?",
    targets: [
      { id: "t1", role: "given", phraseHe: "מתח של 230 V", correctSymbol: "U", hintHe: "מתח חשמלי מסומן באות U (או V) ונמדד בוולט (V)." },
      { id: "t2", role: "given", phraseHe: "זרם של 500 mA", correctSymbol: "I", hintHe: "זרם מסומן באות I." },
      { id: "t3", role: "unknown", phraseHe: "התנגדות (?)", correctSymbol: "R", hintHe: "התנגדות (Resistance) מסומנת באות R ונמדדת באוהם (Ω)." },
    ],
    symbolBank: [
      { symbol: "U", nameHe: "מתח" },
      { symbol: "I", nameHe: "זרם" },
      { symbol: "R", nameHe: "התנגדות" },
      { symbol: "P", nameHe: "הספק" },
      { symbol: "L", nameHe: "אורך" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "P = U · I",
        symbols: ["P", "U", "I"],
        isCorrect: false,
        feedbackHe: "יש בה P (הספק) ואין בה R (התנגדות)! פוסלים.",
      },
      {
        id: "f2",
        formulaText: "I = U / R",
        symbols: ["I", "U", "R"],
        isCorrect: true,
        feedbackHe: "בול! חוק אוהם — בדיוק האותיות U, I, R.",
      },
      {
        id: "f3",
        formulaText: "R = ρ · L / S",
        symbols: ["R", "ρ", "L", "S"],
        isCorrect: false,
        feedbackHe: "יש בה אורך L ושטח חתך S? אין לנו! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "מלכודת יחידות! הזרם נתון במילי-אמפר (500 mA). כמה זה באמפר (A)?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "I = 500 ÷ 1,000 = 0.5 A",
        isCorrect: true,
        feedbackHe: "מדויק! מילי-אמפר מחלקים ב-1,000 כדי לקבל אמפר.",
      },
      {
        id: "u2",
        labelHe: "אין מלכודת — מציבים I = 500",
        isCorrect: false,
        feedbackHe: "זהירות! mA זה מילי-אמפר. בחוק אוהם חייבים אמפר (A).",
      },
      {
        id: "u3",
        labelHe: "I = 500 ÷ 100 = 5 A",
        isCorrect: false,
        feedbackHe: "מילי הוא אלפית (÷1,000), לא מאית (÷100).",
      },
    ],
    convertedSummaryLtr: "U = 230 V,  I = 0.5 A",
    unknownSymbol: "R",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "R = U / I",
        isCorrect: true,
        feedbackHe: "מעולה! R ו-I מחליפים מקומות: R = U / I.",
      },
      {
        id: "i2",
        formulaText: "R = U · I",
        isCorrect: false,
        feedbackHe: "לא — U · I זה הספק P, לא התנגדות.",
      },
      {
        id: "i3",
        formulaText: "R = I / U",
        isCorrect: false,
        feedbackHe: "הפוך! מתח U תמיד למעלה בחוק אוהם: R = U / I.",
      },
    ],
    substitutionLtr: "R = 230 / 0.5",
    expectedValue: 460,
    tolerancePct: 1,
    answerUnit: "Ω",
    commonMistakes: [
      { value: 0.46, messageHe: "שכחת להמיר 500 mA ל-0.5 A! חישבת 230 ÷ 500." },
      { value: 115, messageHe: "כפלת 230 × 0.5 במקום לחלק 230 ÷ 0.5." },
    ],
    recapSteps: [
      "אותיות: U = 230 V, I = 500 mA, R = ?",
      "נוסחה: I = U / R",
      "יחידות ובידוד: I = 0.5 A ← R = U / I",
      "הצבה: R = 230 / 0.5 = 460 Ω",
    ],
  },
  {
    id: "fs-2-3",
    chapterId: "ohms-law",
    chapterNumber: 2,
    chapterShortTitle: "חוק אוהם והתנגדות",
    titleHe: "התנגדות מוליך נחושת",
    promptHe: "מוליך נחושת (ρ = 0.0175 Ω·mm²/m) באורך 200 m ושטח חתך 2.5 mm². מהי ההתנגדות שלו?",
    targets: [
      { id: "t1", role: "given", phraseHe: "אורך 200 m", correctSymbol: "L", hintHe: "אורך מוליך (Length) מסומן באות L." },
      { id: "t2", role: "given", phraseHe: "שטח חתך 2.5 mm²", correctSymbol: "S", hintHe: "שטח חתך של מוליך מסומן באות S." },
      { id: "t3", role: "unknown", phraseHe: "התנגדות (?)", correctSymbol: "R", hintHe: "התנגדות מסומנת באות R." },
    ],
    symbolBank: [
      { symbol: "L", nameHe: "אורך" },
      { symbol: "S", nameHe: "שטח חתך" },
      { symbol: "R", nameHe: "התנגדות" },
      { symbol: "U", nameHe: "מתח" },
      { symbol: "I", nameHe: "זרם" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "I = U / R",
        symbols: ["I", "U", "R"],
        isCorrect: false,
        feedbackHe: "יש בה U ו-I? אין לנו מתח וזרם! פוסלים.",
      },
      {
        id: "f2",
        formulaText: "R = ρ · L / S",
        symbols: ["R", "ρ", "L", "S"],
        isCorrect: true,
        feedbackHe: "בול! בדיוק האותיות R, L, S והתנגדות סגולית ρ.",
      },
      {
        id: "f3",
        formulaText: "I = Q / t",
        symbols: ["I", "Q", "t"],
        isCorrect: false,
        feedbackHe: "יש בה Q ו-t? בכלל לא קשור למוליך! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "בודקים יחידות: L במטרים (200 m), S בממ״ר (2.5 mm²), ו-ρ ביחידות Ω·mm²/m. צריך המרה?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "אין מלכודת — היחידות תואמות בדיוק את ρ (מטרים וממ״ר)",
        isCorrect: true,
        feedbackHe: "מעולה! m מצטמצם עם m ו-mm² מצטמצם עם mm².",
      },
      {
        id: "u2",
        labelHe: "צריך להמיר 2.5 mm² למטרים רבועים",
        isCorrect: false,
        feedbackHe: "לא! כש-ρ נתון ב-Ω·mm²/m, משאירים את שטח החתך S בממ״ר (mm²).",
      },
    ],
    convertedSummaryLtr: "ρ = 0.0175,  L = 200 m,  S = 2.5 mm²",
    unknownSymbol: "R",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "R = (ρ · L) / S",
        isCorrect: true,
        feedbackHe: "בול! R כבר מבודד בצד שמאל.",
      },
      {
        id: "i2",
        formulaText: "R = (ρ · S) / L",
        isCorrect: false,
        feedbackHe: "הפוך! ככל שהמוליך ארוך יותר ההתנגדות גדלה, לכן L למעלה ו-S למטה.",
      },
    ],
    substitutionLtr: "R = (0.0175 × 200) / 2.5 = 3.5 / 2.5",
    expectedValue: 1.4,
    tolerancePct: 2,
    answerUnit: "Ω",
    recapSteps: [
      "אותיות: ρ = 0.0175, L = 200 m, S = 2.5 mm², R = ?",
      "נוסחה: R = ρ · L / S",
      "יחידות ובידוד: היחידות תואמות, R כבר לבד",
      "הצבה: R = (0.0175 × 200) / 2.5 = 1.4 Ω",
    ],
  },

  // =========================================================================
  // CHAPTER 3: DC CIRCUITS & KIRCHHOFF
  // =========================================================================
  {
    id: "fs-3-1",
    chapterId: "dc-circuits",
    chapterNumber: 3,
    chapterShortTitle: "מעגלי DC וקירכהוף",
    titleHe: "שני נגדים בחיבור מקבילי",
    promptHe: "שני נגדים R₁ = 6 Ω ו-R₂ = 3 Ω מחוברים במקביל. מהי ההתנגדות השקולה R_T?",
    targets: [
      { id: "t1", role: "given", phraseHe: "נגד ראשון 6 Ω", correctSymbol: "R₁", hintHe: "הנגד הראשון מסומן R₁." },
      { id: "t2", role: "given", phraseHe: "נגד שני 3 Ω", correctSymbol: "R₂", hintHe: "הנגד השני מסומן R₂." },
      { id: "t3", role: "unknown", phraseHe: "התנגדות שקולה (?)", correctSymbol: "R_T", hintHe: "התנגדות כוללת/שקולה מסומנת R_T." },
    ],
    symbolBank: [
      { symbol: "R₁", nameHe: "נגד 1" },
      { symbol: "R₂", nameHe: "נגד 2" },
      { symbol: "R_T", nameHe: "התנגדות שקולה" },
      { symbol: "U", nameHe: "מתח" },
      { symbol: "E", nameHe: "כא״מ" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "R_T = R₁ + R₂",
        symbols: ["R_T", "R₁", "R₂"],
        isCorrect: false,
        feedbackHe: "זה לחיבור טורי! בשאלה כתוב 'במקביל' — פוסלים.",
      },
      {
        id: "f2",
        formulaText: "R_T = (R₁ · R₂) / (R₁ + R₂)",
        symbols: ["R_T", "R₁", "R₂"],
        isCorrect: true,
        feedbackHe: "בול! נוסחת המכפלה חלקי הסכום לשני נגדים במקביל.",
      },
      {
        id: "f3",
        formulaText: "U = E − I · r",
        symbols: ["U", "E", "I", "r"],
        isCorrect: false,
        feedbackHe: "יש בה מתח U וזרם I? אין לנו! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "בודקים יחידות: R₁ = 6 Ω ו-R₂ = 3 Ω. צריך להמיר?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "אין מלכודת — שניהם באוהם (Ω)",
        isCorrect: true,
        feedbackHe: "מעולה! שניהם באותה יחידה (Ω).",
      },
      {
        id: "u2",
        labelHe: "צריך להמיר לקילו-אוהם (kΩ)",
        isCorrect: false,
        feedbackHe: "לא צריך — אוהם היא כבר היחידה התקנית.",
      },
    ],
    convertedSummaryLtr: "R₁ = 6 Ω,  R₂ = 3 Ω",
    unknownSymbol: "R_T",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "R_T = (R₁ · R₂) / (R₁ + R₂)",
        isCorrect: true,
        feedbackHe: "נכון! R_T כבר לבד. טיפ: בחיבור מקבילי התוצאה תמיד קטנה מהנגד הקטן ביותר (3 Ω).",
      },
      {
        id: "i2",
        formulaText: "R_T = (R₁ + R₂) / (R₁ · R₂)",
        isCorrect: false,
        feedbackHe: "הפוך! למעלה כפל (R₁·R₂), למטה חיבור (R₁+R₂).",
      },
    ],
    substitutionLtr: "R_T = (6 × 3) / (6 + 3) = 18 / 9",
    expectedValue: 2,
    tolerancePct: 1,
    answerUnit: "Ω",
    commonMistakes: [
      { value: 9, messageHe: "חיברת 6 + 3 כאילו הם בטור! במקביל זה (6×3)÷(6+3) = 2 Ω." },
      { value: 0.5, messageHe: "חישבת הפוך: 9 ÷ 18 במקום 18 ÷ 9." },
    ],
    recapSteps: [
      "אותיות: R₁ = 6 Ω, R₂ = 3 Ω (מקבילי), R_T = ?",
      "נוסחה: R_T = (R₁ · R₂) / (R₁ + R₂)",
      "יחידות ובידוד: שניהם ב-Ω, R_T כבר לבד",
      "הצבה: R_T = 18 / 9 = 2 Ω",
    ],
  },
  {
    id: "fs-3-2",
    chapterId: "dc-circuits",
    chapterNumber: 3,
    chapterShortTitle: "מעגלי DC וקירכהוף",
    titleHe: "מחלק מתח בחיבור טורי",
    promptHe: "מקור מתח של 24 V מזין שני נגדים בטור: R₁ = 4 Ω ו-R₂ = 8 Ω. מהו המתח U₂ על הנגד R₂?",
    targets: [
      { id: "t1", role: "given", phraseHe: "מקור מתח 24 V", correctSymbol: "U", hintHe: "מתח המקור הכולל מסומן U." },
      { id: "t2", role: "given", phraseHe: "נגדים בטור 4 Ω ו-8 Ω", correctSymbol: "R₁, R₂", hintHe: "שני הנגדים בטור מסומנים R₁ ו-R₂." },
      { id: "t3", role: "unknown", phraseHe: "מתח על הנגד השני (?)", correctSymbol: "U₂", hintHe: "המתח על R₂ מסומן U₂." },
    ],
    symbolBank: [
      { symbol: "U", nameHe: "מתח מקור" },
      { symbol: "R₁, R₂", nameHe: "שני נגדים" },
      { symbol: "U₂", nameHe: "מתח על R₂" },
      { symbol: "I", nameHe: "זרם" },
      { symbol: "P", nameHe: "הספק" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "U₂ = U · R₂ / (R₁ + R₂)",
        symbols: ["U₂", "U", "R₁, R₂"],
        isCorrect: true,
        feedbackHe: "בול! נוסחת מחלק המתח — בדיוק האותיות U, R₁, R₂ ו-U₂.",
      },
      {
        id: "f2",
        formulaText: "R_T = (R₁ · R₂) / (R₁ + R₂)",
        symbols: ["R_T", "R₁, R₂"],
        isCorrect: false,
        feedbackHe: "זה לחיבור מקבילי ואין בה מתח U₂! פוסלים.",
      },
      {
        id: "f3",
        formulaText: "P = U² / R",
        symbols: ["P", "U", "R"],
        isCorrect: false,
        feedbackHe: "יש בה P (הספק)? לא שאלו על הספק! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "בודקים יחידות: U = 24 V, R₁ = 4 Ω, R₂ = 8 Ω. צריך להמיר?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "אין מלכודת — כל היחידות תקניות (V ו-Ω)",
        isCorrect: true,
        feedbackHe: "נכון! מציבים ישירות.",
      },
      {
        id: "u2",
        labelHe: "צריך לחלק את המתח ב-2",
        isCorrect: false,
        feedbackHe: "לא — הנגדים לא שווים (4 Ω מול 8 Ω), מחלק המתח עושה את החלוקה.",
      },
    ],
    convertedSummaryLtr: "U = 24 V,  R₁ = 4 Ω,  R₂ = 8 Ω",
    unknownSymbol: "U₂",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "U₂ = U · R₂ / (R₁ + R₂)",
        isCorrect: true,
        feedbackHe: "מדויק! U₂ כבר מבודד — במונה תמיד הנגד שעליו שואלים (R₂).",
      },
      {
        id: "i2",
        formulaText: "U₂ = U · R₁ / (R₁ + R₂)",
        isCorrect: false,
        feedbackHe: "זה נותן את U₁ (על R₁). שאלו על R₂ ולכן R₂ במונה!",
      },
    ],
    substitutionLtr: "U₂ = 24 × 8 / (4 + 8) = 192 / 12",
    expectedValue: 16,
    tolerancePct: 1,
    answerUnit: "V",
    commonMistakes: [
      { value: 8, messageHe: "חישבת את המתח על R₁ (שהוא 8 V) במקום על R₂ (שהוא 16 V)." },
    ],
    recapSteps: [
      "אותיות: U = 24 V, R₁ = 4 Ω, R₂ = 8 Ω, U₂ = ?",
      "נוסחה: U₂ = U · R₂ / (R₁ + R₂)",
      "יחידות ובידוד: הכל תקני, U₂ כבר לבד",
      "הצבה: U₂ = 24 × 8 / 12 = 16 V",
    ],
  },
  {
    id: "fs-3-3",
    chapterId: "dc-circuits",
    chapterNumber: 3,
    chapterShortTitle: "מעגלי DC וקירכהוף",
    titleHe: "מתח הדקים של סוללה בעומס",
    promptHe: "למצבר כא״מ E = 12 V והתנגדות פנימית r = 0.5 Ω. בזמן התנעה זורם דרכו זרם I = 2 A. מהו מתח ההדקים U?",
    targets: [
      { id: "t1", role: "given", phraseHe: "כא״מ 12 V", correctSymbol: "E", hintHe: "כוח אלקטרו-מניע (כא״מ) מסומן באות E." },
      { id: "t2", role: "given", phraseHe: "התנגדות פנימית 0.5 Ω", correctSymbol: "r", hintHe: "התנגדות פנימית של מקור מסומנת באות r קטנה." },
      { id: "t3", role: "given", phraseHe: "זרם 2 A", correctSymbol: "I", hintHe: "זרם מסומן באות I." },
      { id: "t4", role: "unknown", phraseHe: "מתח הדקים (?)", correctSymbol: "U", hintHe: "מתח ההדקים ביציאת המקור מסומן U." },
    ],
    symbolBank: [
      { symbol: "E", nameHe: "כא״מ" },
      { symbol: "r", nameHe: "התנגדות פנימית" },
      { symbol: "I", nameHe: "זרם" },
      { symbol: "U", nameHe: "מתח הדקים" },
      { symbol: "P", nameHe: "הספק" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "U = E − I · r",
        symbols: ["U", "E", "I", "r"],
        isCorrect: true,
        feedbackHe: "בול! נוסחת מתח ההדקים — בדיוק האותיות U, E, I, r.",
      },
      {
        id: "f2",
        formulaText: "R_T = R₁ + R₂",
        symbols: ["R_T", "R₁", "R₂"],
        isCorrect: false,
        feedbackHe: "אין בה כא״מ E ואין בה זרם I! פוסלים.",
      },
      {
        id: "f3",
        formulaText: "I = Q / t",
        symbols: ["I", "Q", "t"],
        isCorrect: false,
        feedbackHe: "אין לנו זמן t ומטען Q! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "בודקים יחידות: E = 12 V, r = 0.5 Ω, I = 2 A. צריך המרה?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "אין מלכודת — V, Ω ו-A כבר תקניים",
        isCorrect: true,
        feedbackHe: "נכון! מציבים ישירות.",
      },
      {
        id: "u2",
        labelHe: "צריך להכפיל את r ב-100",
        isCorrect: false,
        feedbackHe: "לא — 0.5 Ω הוא כבר באוהם.",
      },
    ],
    convertedSummaryLtr: "E = 12 V,  I = 2 A,  r = 0.5 Ω",
    unknownSymbol: "U",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "U = E − I · r",
        isCorrect: true,
        feedbackHe: "נכון! מפל המתח הפנימי (I·r) יורד מהכא״מ E.",
      },
      {
        id: "i2",
        formulaText: "U = E + I · r",
        isCorrect: false,
        feedbackHe: "בפריקה/עומס מתח ההדקים קטן מהכא״מ, לכן זה מינוס (−).",
      },
    ],
    substitutionLtr: "U = 12 − (2 × 0.5) = 12 − 1",
    expectedValue: 11,
    tolerancePct: 1,
    answerUnit: "V",
    commonMistakes: [
      { value: 13, messageHe: "חיברת במקום לחסר! בעומס מתח ההדקים תמיד נמוך מהכא״מ (12 − 1 = 11 V)." },
    ],
    recapSteps: [
      "אותיות: E = 12 V, r = 0.5 Ω, I = 2 A, U = ?",
      "נוסחה: U = E − I · r",
      "יחידות ובידוד: הכל תקני, U כבר לבד",
      "הצבה: U = 12 − (2 × 0.5) = 11 V",
    ],
  },

  // =========================================================================
  // CHAPTER 4: POWER, ENERGY & EFFICIENCY
  // =========================================================================
  {
    id: "fs-4-1",
    chapterId: "power-energy",
    chapterNumber: 4,
    chapterShortTitle: "הספק, אנרגיה ונצילות",
    titleHe: "זרם של מכשיר חשמלי מההספק",
    promptHe: "קומקום חשמלי בהספק 2.3 kW מחובר לרשת של 230 V. מהו הזרם שהוא צורך?",
    targets: [
      { id: "t1", role: "given", phraseHe: "הספק של 2.3 kW", correctSymbol: "P", hintHe: "הספק (Power) מסומן באות P." },
      { id: "t2", role: "given", phraseHe: "מתח של 230 V", correctSymbol: "U", hintHe: "מתח מסומן באות U." },
      { id: "t3", role: "unknown", phraseHe: "זרם (?)", correctSymbol: "I", hintHe: "זרם מסומן באות I." },
    ],
    symbolBank: [
      { symbol: "P", nameHe: "הספק" },
      { symbol: "U", nameHe: "מתח" },
      { symbol: "I", nameHe: "זרם" },
      { symbol: "R", nameHe: "התנגדות" },
      { symbol: "t", nameHe: "זמן" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "P = I² · R",
        symbols: ["P", "I", "R"],
        isCorrect: false,
        feedbackHe: "יש בה R (התנגדות)? אין לנו התנגדות! פוסלים.",
      },
      {
        id: "f2",
        formulaText: "P = U · I",
        symbols: ["P", "U", "I"],
        isCorrect: true,
        feedbackHe: "בול! בדיוק האותיות P, U, I.",
      },
      {
        id: "f3",
        formulaText: "W = P · t",
        symbols: ["W", "P", "t"],
        isCorrect: false,
        feedbackHe: "יש בה t (זמן)? לא נתנו זמן! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "מלכודת יחידות! ההספק נתון בקילוואט (2.3 kW). מה עושים לפני הצבה עם וולט ואמפר?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "ממירים לוואט: P = 2.3 × 1,000 = 2,300 W",
        isCorrect: true,
        feedbackHe: "מדויק! קילו (k) = כפול 1,000.",
      },
      {
        id: "u2",
        labelHe: "אין מלכודת — מציבים P = 2.3",
        isCorrect: false,
        feedbackHe: "זהירות! וולט × אמפר נותן וואט (W), לא קילוואט (kW).",
      },
    ],
    convertedSummaryLtr: "P = 2,300 W,  U = 230 V",
    unknownSymbol: "I",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "I = P / U",
        isCorrect: true,
        feedbackHe: "בול! מחלקים את שני הצדדים ב-U ומקבלים I = P / U.",
      },
      {
        id: "i2",
        formulaText: "I = U / P",
        isCorrect: false,
        feedbackHe: "הפוך! ההספק P תמיד למעלה: I = P / U.",
      },
      {
        id: "i3",
        formulaText: "I = P · U",
        isCorrect: false,
        feedbackHe: "לא — ב-P = U · I הם מוכפלים, לכן כדי לבודד I מחלקים ב-U.",
      },
    ],
    substitutionLtr: "I = 2,300 / 230",
    expectedValue: 10,
    tolerancePct: 1,
    answerUnit: "A",
    commonMistakes: [
      { value: 0.01, messageHe: "שכחת להמיר 2.3 kW ל-2,300 W!" },
    ],
    recapSteps: [
      "אותיות: P = 2.3 kW, U = 230 V, I = ?",
      "נוסחה: P = U · I",
      "יחידות ובידוד: P = 2,300 W ← I = P / U",
      "הצבה: I = 2,300 / 230 = 10 A",
    ],
  },
  {
    id: "fs-4-2",
    chapterId: "power-energy",
    chapterNumber: 4,
    chapterShortTitle: "הספק, אנרגיה ונצילות",
    titleHe: "צריכת אנרגיה בקילוואט-שעה (kWh)",
    promptHe: "מזגן בהספק 1,500 W עובד במשך 4 שעות. כמה אנרגיה (ב-kWh) הוא צרך?",
    targets: [
      { id: "t1", role: "given", phraseHe: "הספק 1,500 W", correctSymbol: "P", hintHe: "הספק מסומן באות P." },
      { id: "t2", role: "given", phraseHe: "זמן 4 שעות", correctSymbol: "t", hintHe: "זמן עבודה מסומן באות t." },
      { id: "t3", role: "unknown", phraseHe: "אנרגיה ב-kWh (?)", correctSymbol: "W", hintHe: "אנרגיה / עבודה חשמלית מסומנת באות W." },
    ],
    symbolBank: [
      { symbol: "P", nameHe: "הספק" },
      { symbol: "t", nameHe: "זמן" },
      { symbol: "W", nameHe: "אנרגיה" },
      { symbol: "η", nameHe: "נצילות" },
      { symbol: "U", nameHe: "מתח" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "W = P · t",
        symbols: ["W", "P", "t"],
        isCorrect: true,
        feedbackHe: "בול! אנרגיה = הספק × זמן (W, P, t).",
      },
      {
        id: "f2",
        formulaText: "P = U · I",
        symbols: ["P", "U", "I"],
        isCorrect: false,
        feedbackHe: "אין בה זמן t ואין בה אנרגיה W! פוסלים.",
      },
      {
        id: "f3",
        formulaText: "η = P_out / P_in",
        symbols: ["η", "P_out", "P_in"],
        isCorrect: false,
        feedbackHe: "זו נוסחת נצילות — לא הזכירו נצילות! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "מבקשים תשובה ב-kWh (קילוואט-שעה). ההספק נתון ב-1,500 W. מה ממירים?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "ממירים את ההספק לקילוואט: P = 1,500 ÷ 1,000 = 1.5 kW (הזמן כבר בשעות!)",
        isCorrect: true,
        feedbackHe: "מעולה! kW × שעות = kWh.",
      },
      {
        id: "u2",
        labelHe: "ממירים 4 שעות לשניות",
        isCorrect: false,
        feedbackHe: "לא — ביקשו kWh (שעות), לא ג׳אול (שניות).",
      },
    ],
    convertedSummaryLtr: "P = 1.5 kW,  t = 4 h",
    unknownSymbol: "W",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "W = P · t",
        isCorrect: true,
        feedbackHe: "נכון! W כבר מבודד בצד שמאל.",
      },
      {
        id: "i2",
        formulaText: "W = P / t",
        isCorrect: false,
        feedbackHe: "לא — ככל שעובדים יותר שעות, צורכים יותר אנרגיה (כפל!).",
      },
    ],
    substitutionLtr: "W = 1.5 × 4",
    expectedValue: 6,
    tolerancePct: 1,
    answerUnit: "kWh",
    commonMistakes: [
      { value: 6000, messageHe: "השארת בוואט-שעה (Wh) במקום להמיר לקילוואט-שעה (kWh = ÷1,000)." },
    ],
    recapSteps: [
      "אותיות: P = 1,500 W, t = 4 h, W = ?",
      "נוסחה: W = P · t",
      "יחידות ובידוד: P = 1.5 kW, W כבר לבד",
      "הצבה: W = 1.5 × 4 = 6 kWh",
    ],
  },
  {
    id: "fs-4-3",
    chapterId: "power-energy",
    chapterNumber: 4,
    chapterShortTitle: "הספק, אנרגיה ונצילות",
    titleHe: "נצילות מנוע חשמלי",
    promptHe: "מנוע מספק הספק מכני מוצא P_out = 4 kW בנצילות η = 80%. מהו ההספק החשמלי הנצרך P_in?",
    targets: [
      { id: "t1", role: "given", phraseHe: "הספק מוצא 4 kW", correctSymbol: "P_out", hintHe: "הספק מוצא (מכני) מסומן P_out." },
      { id: "t2", role: "given", phraseHe: "נצילות 80%", correctSymbol: "η", hintHe: "נצילות מסומנת באות היוונית η (אטא)." },
      { id: "t3", role: "unknown", phraseHe: "הספק נצרך מהרשת (?)", correctSymbol: "P_in", hintHe: "הספק כניסה/נצרך מסומן P_in." },
    ],
    symbolBank: [
      { symbol: "P_out", nameHe: "הספק מוצא" },
      { symbol: "η", nameHe: "נצילות" },
      { symbol: "P_in", nameHe: "הספק כניסה" },
      { symbol: "U", nameHe: "מתח" },
      { symbol: "R", nameHe: "התנגדות" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "η = P_out / P_in",
        symbols: ["η", "P_out", "P_in"],
        isCorrect: true,
        feedbackHe: "בול! נוסחת הנצילות — בדיוק η, P_out ו-P_in.",
      },
      {
        id: "f2",
        formulaText: "P = I² · R",
        symbols: ["P", "I", "R"],
        isCorrect: false,
        feedbackHe: "אין לנו זרם I והתנגדות R! פוסלים.",
      },
      {
        id: "f3",
        formulaText: "W = P · t",
        symbols: ["W", "P", "t"],
        isCorrect: false,
        feedbackHe: "אין לנו זמן t! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "מלכודת האחוזים! הנצילות נתונה כ-80%. איך מציבים אותה בנוסחה?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "ממירים לעשרוני: η = 80 ÷ 100 = 0.8",
        isCorrect: true,
        feedbackHe: "מדויק! אחוזים תמיד מחלקים ב-100 לפני הצבה.",
      },
      {
        id: "u2",
        labelHe: "מציבים η = 80 כמו שזה",
        isCorrect: false,
        feedbackHe: "לא! נצילות היא תמיד מספר בין 0 ל-1 (80% = 0.8).",
      },
    ],
    convertedSummaryLtr: "P_out = 4 kW,  η = 0.8",
    unknownSymbol: "P_in",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "P_in = P_out / η",
        isCorrect: true,
        feedbackHe: "בול! P_in ו-η מחליפים מקומות. ההספק הנצרך תמיד גדול מההספק המופק!",
      },
      {
        id: "i2",
        formulaText: "P_in = P_out · η",
        isCorrect: false,
        feedbackHe: "לא — אם תכפיל ב-0.8 תקבל 3.2 kW (קטן מהמוצא!), וזה בלתי אפשרי פיזיקלית.",
      },
    ],
    substitutionLtr: "P_in = 4 / 0.8",
    expectedValue: 5,
    tolerancePct: 1,
    answerUnit: "kW",
    commonMistakes: [
      { value: 3.2, messageHe: "כפלת 4 × 0.8 במקום לחלק 4 ÷ 0.8. המנוע תמיד צורך יותר ממה שהוא מוציא!" },
    ],
    recapSteps: [
      "אותיות: P_out = 4 kW, η = 80%, P_in = ?",
      "נוסחה: η = P_out / P_in",
      "יחידות ובידוד: η = 0.8 ← P_in = P_out / η",
      "הצבה: P_in = 4 / 0.8 = 5 kW",
    ],
  },

  // =========================================================================
  // CHAPTER 5: AC CIRCUITS, RLC & IMPEDANCE
  // =========================================================================
  {
    id: "fs-5-1",
    chapterId: "ac-circuits",
    chapterNumber: 5,
    chapterShortTitle: "AC חד-פאזי ועכבה",
    titleHe: "היגב השראתי של סליל ב-50 Hz",
    promptHe: "סליל בעל השראות L = 100 mH מחובר לרשת בתדר f = 50 Hz. מהו ההיגב ההשראתי X_L?",
    targets: [
      { id: "t1", role: "given", phraseHe: "השראות 100 mH", correctSymbol: "L", hintHe: "השראות של סליל מסומנת באות L (בהנרי, H)." },
      { id: "t2", role: "given", phraseHe: "תדר 50 Hz", correctSymbol: "f", hintHe: "תדר (frequency) מסומן באות f." },
      { id: "t3", role: "unknown", phraseHe: "היגב השראתי (?)", correctSymbol: "X_L", hintHe: "היגב השראתי מסומן X_L (באוהם, Ω)." },
    ],
    symbolBank: [
      { symbol: "L", nameHe: "השראות" },
      { symbol: "f", nameHe: "תדר" },
      { symbol: "X_L", nameHe: "היגב השראתי" },
      { symbol: "C", nameHe: "קיבול" },
      { symbol: "Z", nameHe: "עכבה" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "X_C = 1 / (2π · f · C)",
        symbols: ["X_C", "f", "C"],
        isCorrect: false,
        feedbackHe: "יש בה C (קיבול של קבל)? יש לנו סליל L! פוסלים.",
      },
      {
        id: "f2",
        formulaText: "X_L = 2π · f · L",
        symbols: ["X_L", "f", "L"],
        isCorrect: true,
        feedbackHe: "בול! בדיוק האותיות X_L, f ו-L.",
      },
      {
        id: "f3",
        formulaText: "Z = √(R² + X_L²)",
        symbols: ["Z", "R", "X_L"],
        isCorrect: false,
        feedbackHe: "יש בה R (התנגדות) ו-Z? אין לנו! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "מלכודת יחידות! ההשראות נתונה ב-100 mH (מילי-הנרי). כמה זה בהנרי (H)?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "L = 100 ÷ 1,000 = 0.1 H",
        isCorrect: true,
        feedbackHe: "מדויק! מילי-הנרי מחלקים ב-1,000 כדי לקבל הנרי.",
      },
      {
        id: "u2",
        labelHe: "אין מלכודת — מציבים L = 100",
        isCorrect: false,
        feedbackHe: "זהירות! mH זה מילי-הנרי, חובה להמיר להנרי (÷1,000).",
      },
    ],
    convertedSummaryLtr: "f = 50 Hz,  L = 0.1 H,  2π ≈ 6.283",
    unknownSymbol: "X_L",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "X_L = 2π · f · L",
        isCorrect: true,
        feedbackHe: "מעולה! X_L כבר מבודד בצד שמאל.",
      },
      {
        id: "i2",
        formulaText: "X_L = 1 / (2π · f · L)",
        isCorrect: false,
        feedbackHe: "לא — השבר 1 חלקי שייך לקבל (X_C), בסליל זה כפל ישיר.",
      },
    ],
    substitutionLtr: "X_L = 2 × 3.1416 × 50 × 0.1",
    expectedValue: 31.42,
    tolerancePct: 2,
    answerUnit: "Ω",
    commonMistakes: [
      { value: 31416, messageHe: "שכחת להמיר 100 mH ל-0.1 H!" },
      { value: 15.7, messageHe: "שכחת את ה-2 בנוסחה 2π·f·L." },
    ],
    recapSteps: [
      "אותיות: f = 50 Hz, L = 100 mH, X_L = ?",
      "נוסחה: X_L = 2π · f · L",
      "יחידות ובידוד: L = 0.1 H, X_L כבר לבד",
      "הצבה: X_L = 2π × 50 × 0.1 ≈ 31.4 Ω",
    ],
  },
  {
    id: "fs-5-2",
    chapterId: "ac-circuits",
    chapterNumber: 5,
    chapterShortTitle: "AC חד-פאזי ועכבה",
    titleHe: "עכבה כוללת במעגל RL טורי",
    promptHe: "במעגל RL טורי ההתנגדות היא R = 30 Ω וההיגב ההשראתי הוא X_L = 40 Ω. מהי העכבה Z?",
    targets: [
      { id: "t1", role: "given", phraseHe: "התנגדות 30 Ω", correctSymbol: "R", hintHe: "התנגדות אוהמית מסומנת R." },
      { id: "t2", role: "given", phraseHe: "היגב השראתי 40 Ω", correctSymbol: "X_L", hintHe: "היגב השראתי מסומן X_L." },
      { id: "t3", role: "unknown", phraseHe: "עכבה (?)", correctSymbol: "Z", hintHe: "עכבה כוללת ב-AC מסומנת באות Z." },
    ],
    symbolBank: [
      { symbol: "R", nameHe: "התנגדות" },
      { symbol: "X_L", nameHe: "היגב השראתי" },
      { symbol: "Z", nameHe: "עכבה" },
      { symbol: "f", nameHe: "תדר" },
      { symbol: "U", nameHe: "מתח" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "Z = R + X_L",
        symbols: ["Z", "R", "X_L"],
        isCorrect: false,
        feedbackHe: "מלכודת קלאסית! ב-AC לא מחברים R ו-X_L רגיל (יש ביניהם 90°). פוסלים!",
      },
      {
        id: "f2",
        formulaText: "Z = √(R² + X_L²)",
        symbols: ["Z", "R", "X_L"],
        isCorrect: true,
        feedbackHe: "בול! משולש העכבות (פיתגורס) — בדיוק Z, R ו-X_L.",
      },
      {
        id: "f3",
        formulaText: "X_L = 2π · f · L",
        symbols: ["X_L", "f", "L"],
        isCorrect: false,
        feedbackHe: "אין לנו תדר f והשראות L! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "בודקים יחידות: R = 30 Ω ו-X_L = 40 Ω. צריך להמיר?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "אין מלכודת — שניהם כבר באוהם (Ω)",
        isCorrect: true,
        feedbackHe: "מעולה! שניהם מוכנים להצבה.",
      },
      {
        id: "u2",
        labelHe: "צריך להכפיל ב-50 Hz",
        isCorrect: false,
        feedbackHe: "לא — X_L כבר נתון באוהם!",
      },
    ],
    convertedSummaryLtr: "R = 30 Ω,  X_L = 40 Ω",
    unknownSymbol: "Z",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "Z = √(R² + X_L²)",
        isCorrect: true,
        feedbackHe: "נכון! Z כבר מבודד (וגם זכור את משולש 3-4-5!).",
      },
      {
        id: "i2",
        formulaText: "Z = R² + X_L²",
        isCorrect: false,
        feedbackHe: "שכחת את השורש (√)!",
      },
    ],
    substitutionLtr: "Z = √(30² + 40²) = √(900 + 1600) = √2500",
    expectedValue: 50,
    tolerancePct: 1,
    answerUnit: "Ω",
    commonMistakes: [
      { value: 70, messageHe: "חיברת 30 + 40 רגיל במקום פיתגורס! √(30² + 40²) = 50 Ω." },
      { value: 2500, messageHe: "שכחת להוציא שורש מ-2,500! √2500 = 50 Ω." },
    ],
    recapSteps: [
      "אותיות: R = 30 Ω, X_L = 40 Ω, Z = ?",
      "נוסחה: Z = √(R² + X_L²)",
      "יחידות ובידוד: שניהם ב-Ω, Z כבר לבד",
      "הצבה: Z = √(900 + 1600) = 50 Ω",
    ],
  },
  {
    id: "fs-5-3",
    chapterId: "ac-circuits",
    chapterNumber: 5,
    chapterShortTitle: "AC חד-פאזי ועכבה",
    titleHe: "מתח אפקטיבי (RMS) ממתח שיא",
    promptHe: "מתח השיא (אמפליטודה) של גל סינוס הוא U_max = 325 V. מהו המתח האפקטיבי U_rms?",
    targets: [
      { id: "t1", role: "given", phraseHe: "מתח שיא 325 V", correctSymbol: "U_max", hintHe: "מתח שיא מסומן U_max." },
      { id: "t2", role: "unknown", phraseHe: "מתח אפקטיבי (?)", correctSymbol: "U_rms", hintHe: "מתח אפקטיבי מסומן U_rms." },
    ],
    symbolBank: [
      { symbol: "U_max", nameHe: "מתח שיא" },
      { symbol: "U_rms", nameHe: "מתח אפקטיבי" },
      { symbol: "f", nameHe: "תדר" },
      { symbol: "Z", nameHe: "עכבה" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "U_rms = U_max / √2",
        symbols: ["U_rms", "U_max"],
        isCorrect: true,
        feedbackHe: "בול! הקשר הקבוע בין מתח שיא למתח אפקטיבי בסינוס (√2 ≈ 1.414).",
      },
      {
        id: "f2",
        formulaText: "T = 1 / f",
        symbols: ["T", "f"],
        isCorrect: false,
        feedbackHe: "אין לנו תדר f וזמן מחזור T! פוסלים.",
      },
      {
        id: "f3",
        formulaText: "U_L = √3 · U_ph",
        symbols: ["U_L", "U_ph"],
        isCorrect: false,
        feedbackHe: "√3 שייך לתלת-פאזי! בגל סינוס חד-פאזי עובדים עם √2.",
      },
    ],
    unitTrapQuestionHe: "בודקים יחידות: U_max = 325 V. צריך המרה?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "אין מלכודת — המתח כבר בוולט (V)",
        isCorrect: true,
        feedbackHe: "נכון! מציבים ישירות.",
      },
      {
        id: "u2",
        labelHe: "צריך לחלק ב-1,000",
        isCorrect: false,
        feedbackHe: "לא — כבר בוולט (V).",
      },
    ],
    convertedSummaryLtr: "U_max = 325 V,  √2 ≈ 1.414",
    unknownSymbol: "U_rms",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "U_rms = U_max / √2",
        isCorrect: true,
        feedbackHe: "מדויק! המתח האפקטיבי תמיד קטן ממתח השיא, לכן מחלקים ב-√2.",
      },
      {
        id: "i2",
        formulaText: "U_rms = U_max · √2",
        isCorrect: false,
        feedbackHe: "הפוך! מתח שיא גדול מהאפקטיבי, לכן כדי לרדת ל-U_rms מחלקים ב-√2.",
      },
    ],
    substitutionLtr: "U_rms = 325 / 1.414",
    expectedValue: 230,
    tolerancePct: 2,
    answerUnit: "V",
    commonMistakes: [
      { value: 459.6, messageHe: "כפלת ב-√2 במקום לחלק! המתח האפקטיבי קטן ממתח השיא." },
    ],
    recapSteps: [
      "אותיות: U_max = 325 V, U_rms = ?",
      "נוסחה: U_rms = U_max / √2",
      "יחידות ובידוד: בוולט, U_rms כבר לבד",
      "הצבה: U_rms = 325 / 1.414 ≈ 230 V",
    ],
  },

  // =========================================================================
  // CHAPTER 6: THREE-PHASE (Y / Δ)
  // =========================================================================
  {
    id: "fs-6-1",
    chapterId: "three-phase",
    chapterNumber: 6,
    chapterShortTitle: "מערכות תלת-פאזיות",
    titleHe: "מתח פאזי בחיבור כוכב (Y)",
    promptHe: "צרכן תלת-פאזי מחובר בכוכב (Y) לרשת בעלת מתח קו U_L = 400 V. מהו המתח הפאזי U_ph?",
    targets: [
      { id: "t1", role: "given", phraseHe: "מתח קו 400 V (בכוכב)", correctSymbol: "U_L", hintHe: "מתח קו (בין פאזות) מסומן U_L." },
      { id: "t2", role: "unknown", phraseHe: "מתח פאזי (?)", correctSymbol: "U_ph", hintHe: "מתח פאזי (על כל ענף) מסומן U_ph." },
    ],
    symbolBank: [
      { symbol: "U_L", nameHe: "מתח קו" },
      { symbol: "U_ph", nameHe: "מתח פאזי" },
      { symbol: "I_L", nameHe: "זרם קו" },
      { symbol: "P", nameHe: "הספק" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "U_L = √3 · U_ph",
        symbols: ["U_L", "U_ph"],
        isCorrect: true,
        feedbackHe: "בול! בחיבור כוכב (Y) מתח הקו גדול פי √3 מהמתח הפאזי.",
      },
      {
        id: "f2",
        formulaText: "I_L = √3 · I_ph",
        symbols: ["I_L", "I_ph"],
        isCorrect: false,
        feedbackHe: "זה לזרמים בחיבור משולש (Δ)! פה שואלים על מתח בכוכב — פוסלים.",
      },
      {
        id: "f3",
        formulaText: "P = √3 · U_L · I_L · cos φ",
        symbols: ["P", "U_L", "I_L", "cos φ"],
        isCorrect: false,
        feedbackHe: "אין לנו הספק P וזרם I_L! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "בודקים יחידות: U_L = 400 V. צריך המרה?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "אין מלכודת — כבר בוולט (V), ו-√3 ≈ 1.732",
        isCorrect: true,
        feedbackHe: "נכון! מציבים ישירות.",
      },
      {
        id: "u2",
        labelHe: "ממירים לקילו-וולט",
        isCorrect: false,
        feedbackHe: "לא צריך — נשארים בוולט.",
      },
    ],
    convertedSummaryLtr: "U_L = 400 V,  √3 ≈ 1.732",
    unknownSymbol: "U_ph",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "U_ph = U_L / √3",
        isCorrect: true,
        feedbackHe: "בול! מחלקים את שני הצדדים ב-√3 כדי לבודד את U_ph.",
      },
      {
        id: "i2",
        formulaText: "U_ph = U_L · √3",
        isCorrect: false,
        feedbackHe: "הפוך! מתח פאזי בכוכב קטן ממתח הקו (230 V מול 400 V).",
      },
    ],
    substitutionLtr: "U_ph = 400 / 1.732",
    expectedValue: 231,
    tolerancePct: 2,
    answerUnit: "V",
    commonMistakes: [
      { value: 692.8, messageHe: "כפלת ב-√3 במקום לחלק! מתח פאזי בכוכב הוא 400 ÷ √3 ≈ 231 V." },
    ],
    recapSteps: [
      "אותיות: U_L = 400 V (כוכב Y), U_ph = ?",
      "נוסחה: U_L = √3 · U_ph",
      "יחידות ובידוד: הכל בוולט ← U_ph = U_L / √3",
      "הצבה: U_ph = 400 / 1.732 ≈ 231 V",
    ],
  },
  {
    id: "fs-6-2",
    chapterId: "three-phase",
    chapterNumber: 6,
    chapterShortTitle: "מערכות תלת-פאזיות",
    titleHe: "הספק פעיל במערכת תלת-פאזית",
    promptHe: "מנוע תלת-פאזי מחובר לרשת 400 V, צורך זרם קו I_L = 10 A וכופל ההספק שלו cos φ = 0.8. מהו ההספק הפעיל P (בוואט)?",
    targets: [
      { id: "t1", role: "given", phraseHe: "מתח קו 400 V", correctSymbol: "U_L", hintHe: "מתח רשת תלת-פאזית הוא מתח קו U_L." },
      { id: "t2", role: "given", phraseHe: "זרם קו 10 A", correctSymbol: "I_L", hintHe: "זרם קו מסומן I_L." },
      { id: "t3", role: "given", phraseHe: "כופל הספק 0.8", correctSymbol: "cos φ", hintHe: "כופל הספק מסומן cos φ." },
      { id: "t4", role: "unknown", phraseHe: "הספק פעיל (?)", correctSymbol: "P", hintHe: "הספק פעיל מסומן P." },
    ],
    symbolBank: [
      { symbol: "U_L", nameHe: "מתח קו" },
      { symbol: "I_L", nameHe: "זרם קו" },
      { symbol: "cos φ", nameHe: "כופל הספק" },
      { symbol: "P", nameHe: "הספק פעיל" },
      { symbol: "R", nameHe: "התנגדות" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "P = U · I · cos φ",
        symbols: ["P", "U", "I", "cos φ"],
        isCorrect: false,
        feedbackHe: "זה לחד-פאזי! בתלת-פאזי חסר מקדם √3 — פוסלים.",
      },
      {
        id: "f2",
        formulaText: "P = √3 · U_L · I_L · cos φ",
        symbols: ["P", "U_L", "I_L", "cos φ"],
        isCorrect: true,
        feedbackHe: "בול! נוסחת ההספק הפעיל התלת-פאזי — בדיוק P, U_L, I_L, cos φ.",
      },
      {
        id: "f3",
        formulaText: "U_L = √3 · U_ph",
        symbols: ["U_L", "U_ph"],
        isCorrect: false,
        feedbackHe: "אין בה הספק P וזרם I_L! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "בודקים יחידות: U_L = 400 V, I_L = 10 A, cos φ = 0.8. מבקשים בוואט (W). צריך המרה?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "אין מלכודת — V × A נותן ישר וואט (W)",
        isCorrect: true,
        feedbackHe: "נכון! מציבים ישירות.",
      },
      {
        id: "u2",
        labelHe: "צריך לחלק ב-1,000",
        isCorrect: false,
        feedbackHe: "רק אם היו מבקשים kW. כאן ביקשו בוואט (W).",
      },
    ],
    convertedSummaryLtr: "√3 ≈ 1.732,  U_L = 400 V,  I_L = 10 A,  cos φ = 0.8",
    unknownSymbol: "P",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "P = √3 · U_L · I_L · cos φ",
        isCorrect: true,
        feedbackHe: "מעולה! P כבר מבודד בצד שמאל.",
      },
      {
        id: "i2",
        formulaText: "P = 3 · U_L · I_L · cos φ",
        isCorrect: false,
        feedbackHe: "זהירות! עם ערכי קו (U_L, I_L) המקדם הוא √3, לא 3!",
      },
    ],
    substitutionLtr: "P = 1.732 × 400 × 10 × 0.8",
    expectedValue: 5542.5,
    tolerancePct: 2,
    answerUnit: "W",
    commonMistakes: [
      { value: 3200, messageHe: "שכחת להכפיל ב-√3 (1.732)! זה מנוע תלת-פאזי." },
      { value: 9600, messageHe: "כפלת ב-3 במקום ב-√3!" },
    ],
    recapSteps: [
      "אותיות: U_L = 400 V, I_L = 10 A, cos φ = 0.8, P = ?",
      "נוסחה: P = √3 · U_L · I_L · cos φ",
      "יחידות ובידוד: הכל תקני, P כבר לבד",
      "הצבה: P = 1.732 × 400 × 10 × 0.8 ≈ 5,543 W",
    ],
  },
  {
    id: "fs-6-3",
    chapterId: "three-phase",
    chapterNumber: 6,
    chapterShortTitle: "מערכות תלת-פאזיות",
    titleHe: "זרם קו בחיבור משולש (Δ)",
    promptHe: "בגוף חימום תלת-פאזי המחובר במשולש (Δ) זורם בכל פאזה זרם I_ph = 10 A. מהו זרם הקו I_L?",
    targets: [
      { id: "t1", role: "given", phraseHe: "זרם פאזי 10 A (במשולש)", correctSymbol: "I_ph", hintHe: "זרם בתוך פאזה מסומן I_ph." },
      { id: "t2", role: "unknown", phraseHe: "זרם קו (?)", correctSymbol: "I_L", hintHe: "זרם בקו ההזנה מסומן I_L." },
    ],
    symbolBank: [
      { symbol: "I_ph", nameHe: "זרם פאזי" },
      { symbol: "I_L", nameHe: "זרם קו" },
      { symbol: "U_L", nameHe: "מתח קו" },
      { symbol: "P", nameHe: "הספק" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "I_L = √3 · I_ph",
        symbols: ["I_L", "I_ph"],
        isCorrect: true,
        feedbackHe: "בול! בחיבור משולש (Δ) זרם הקו גדול פי √3 מהזרם הפאזי.",
      },
      {
        id: "f2",
        formulaText: "I_L = I_ph",
        symbols: ["I_L", "I_ph"],
        isCorrect: false,
        feedbackHe: "זה נכון לחיבור כוכב (Y), לא למשולש (Δ)! פוסלים.",
      },
      {
        id: "f3",
        formulaText: "U_L = √3 · U_ph",
        symbols: ["U_L", "U_ph"],
        isCorrect: false,
        feedbackHe: "זה למתחים בכוכב — כאן שואלים על זרמים! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "בודקים יחידות: I_ph = 10 A. צריך המרה?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "אין מלכודת — כבר באמפר (A)",
        isCorrect: true,
        feedbackHe: "נכון! מציבים ישירות.",
      },
      {
        id: "u2",
        labelHe: "צריך להכפיל ב-1,000",
        isCorrect: false,
        feedbackHe: "לא — כבר באמפר.",
      },
    ],
    convertedSummaryLtr: "I_ph = 10 A,  √3 ≈ 1.732",
    unknownSymbol: "I_L",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "I_L = √3 · I_ph",
        isCorrect: true,
        feedbackHe: "נכון! I_L כבר לבד בצד שמאל.",
      },
      {
        id: "i2",
        formulaText: "I_L = I_ph / √3",
        isCorrect: false,
        feedbackHe: "הפוך! זרם הקו במשולש תמיד גדול מהזרם הפאזי.",
      },
    ],
    substitutionLtr: "I_L = 1.732 × 10",
    expectedValue: 17.32,
    tolerancePct: 2,
    answerUnit: "A",
    recapSteps: [
      "אותיות: I_ph = 10 A (משולש Δ), I_L = ?",
      "נוסחה: I_L = √3 · I_ph",
      "יחידות ובידוד: כבר באמפר, I_L כבר לבד",
      "הצבה: I_L = 1.732 × 10 = 17.32 A",
    ],
  },

  // =========================================================================
  // CHAPTER 7: TRANSIENTS (RC / RL)
  // =========================================================================
  {
    id: "fs-7-1",
    chapterId: "transients",
    chapterNumber: 7,
    chapterShortTitle: "תופעות מעבר RC/RL",
    titleHe: "קבוע זמן במעגל RC",
    promptHe: "קבל של 100 µF נטען דרך נגד של 10 kΩ. מהו קבוע הזמן τ של המעגל (בשניות)?",
    targets: [
      { id: "t1", role: "given", phraseHe: "קיבול 100 µF", correctSymbol: "C", hintHe: "קיבול קבל מסומן באות C (בפאראד, F)." },
      { id: "t2", role: "given", phraseHe: "נגד 10 kΩ", correctSymbol: "R", hintHe: "התנגדות מסומנת באות R." },
      { id: "t3", role: "unknown", phraseHe: "קבוע זמן (?)", correctSymbol: "τ", hintHe: "קבוע זמן מסומן באות היוונית τ (טאו)." },
    ],
    symbolBank: [
      { symbol: "C", nameHe: "קיבול" },
      { symbol: "R", nameHe: "התנגדות" },
      { symbol: "τ", nameHe: "קבוע זמן" },
      { symbol: "L", nameHe: "השראות" },
      { symbol: "U", nameHe: "מתח" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "τ = L / R",
        symbols: ["τ", "L", "R"],
        isCorrect: false,
        feedbackHe: "יש בה L (סליל)? יש לנו קבל C! פוסלים.",
      },
      {
        id: "f2",
        formulaText: "τ = R · C",
        symbols: ["τ", "R", "C"],
        isCorrect: true,
        feedbackHe: "בול! קבוע הזמן במעגל RC — בדיוק τ, R ו-C.",
      },
      {
        id: "f3",
        formulaText: "W_C = ½ · C · U²",
        symbols: ["W_C", "C", "U"],
        isCorrect: false,
        feedbackHe: "יש בה U (מתח) ואין בה τ! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "מלכודת כפולה! R = 10 kΩ ו-C = 100 µF. איך ממירים ליחידות בסיס (Ω ו-F)?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "R = 10,000 Ω (×10³) ו-C = 0.0001 F (×10⁻⁶)",
        isCorrect: true,
        feedbackHe: "אלוף! קילו = ×10³, מיקרו = ×10⁻⁶.",
      },
      {
        id: "u2",
        labelHe: "אין מלכודת — מציבים 10 × 100",
        isCorrect: false,
        feedbackHe: "אם לא ממירים יוצא 1,000 שניות במקום שנייה אחת! חייבים להמיר.",
      },
    ],
    convertedSummaryLtr: "R = 10,000 Ω,  C = 0.0001 F",
    unknownSymbol: "τ",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "τ = R · C",
        isCorrect: true,
        feedbackHe: "נכון! τ כבר לבד בצד שמאל.",
      },
      {
        id: "i2",
        formulaText: "τ = R / C",
        isCorrect: false,
        feedbackHe: "לא — ב-RC כופלים R · C (רק ב-RL מחלקים L / R).",
      },
    ],
    substitutionLtr: "τ = 10,000 × 0.0001",
    expectedValue: 1,
    tolerancePct: 1,
    answerUnit: "s",
    commonMistakes: [
      { value: 1000, messageHe: "שכחת להמיר kΩ ו-µF ליחידות בסיס!" },
    ],
    recapSteps: [
      "אותיות: R = 10 kΩ, C = 100 µF, τ = ?",
      "נוסחה: τ = R · C",
      "יחידות ובידוד: R = 10,000 Ω, C = 0.0001 F, τ כבר לבד",
      "הצבה: τ = 10,000 × 0.0001 = 1 s",
    ],
  },
  {
    id: "fs-7-2",
    chapterId: "transients",
    chapterNumber: 7,
    chapterShortTitle: "תופעות מעבר RC/RL",
    titleHe: "קבוע זמן במעגל RL",
    promptHe: "סליל בהשראות L = 500 mH מחובר בטור לנגד R = 2.5 Ω. מהו קבוע הזמן τ (בשניות)?",
    targets: [
      { id: "t1", role: "given", phraseHe: "השראות 500 mH", correctSymbol: "L", hintHe: "השראות סליל מסומנת באות L." },
      { id: "t2", role: "given", phraseHe: "נגד 2.5 Ω", correctSymbol: "R", hintHe: "התנגדות מסומנת R." },
      { id: "t3", role: "unknown", phraseHe: "קבוע זמן (?)", correctSymbol: "τ", hintHe: "קבוע זמן מסומן τ." },
    ],
    symbolBank: [
      { symbol: "L", nameHe: "השראות" },
      { symbol: "R", nameHe: "התנגדות" },
      { symbol: "τ", nameHe: "קבוע זמן" },
      { symbol: "C", nameHe: "קיבול" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "τ = R · C",
        symbols: ["τ", "R", "C"],
        isCorrect: false,
        feedbackHe: "יש בה C (קבל)? אין לנו קבל, יש סליל L! פוסלים.",
      },
      {
        id: "f2",
        formulaText: "τ = L / R",
        symbols: ["τ", "L", "R"],
        isCorrect: true,
        feedbackHe: "בול! קבוע הזמן במעגל RL — בדיוק τ, L ו-R.",
      },
      {
        id: "f3",
        formulaText: "W_L = ½ · L · I²",
        symbols: ["W_L", "L", "I"],
        isCorrect: false,
        feedbackHe: "יש בה I (זרם) ואין בה τ! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "מלכודת יחידות! ההשראות נתונה ב-500 mH. כמה זה בהנרי (H)?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "L = 500 ÷ 1,000 = 0.5 H",
        isCorrect: true,
        feedbackHe: "מדויק! mH מחלקים ב-1,000 כדי לקבל הנרי (H).",
      },
      {
        id: "u2",
        labelHe: "מציבים L = 500 כמו שזה",
        isCorrect: false,
        feedbackHe: "זהירות! חייבים להמיר מילי-הנרי (mH) להנרי (H).",
      },
    ],
    convertedSummaryLtr: "L = 0.5 H,  R = 2.5 Ω",
    unknownSymbol: "τ",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "τ = L / R",
        isCorrect: true,
        feedbackHe: "נכון! τ כבר מבודד.",
      },
      {
        id: "i2",
        formulaText: "τ = R / L",
        isCorrect: false,
        feedbackHe: "הפוך! L למעלה ו-R למטה (τ = L / R).",
      },
    ],
    substitutionLtr: "τ = 0.5 / 2.5",
    expectedValue: 0.2,
    tolerancePct: 2,
    answerUnit: "s",
    commonMistakes: [
      { value: 200, messageHe: "שכחת להמיר 500 mH ל-0.5 H!" },
    ],
    recapSteps: [
      "אותיות: L = 500 mH, R = 2.5 Ω, τ = ?",
      "נוסחה: τ = L / R",
      "יחידות ובידוד: L = 0.5 H, τ כבר לבד",
      "הצבה: τ = 0.5 / 2.5 = 0.2 s",
    ],
  },
  {
    id: "fs-7-3",
    chapterId: "transients",
    chapterNumber: 7,
    chapterShortTitle: "תופעות מעבר RC/RL",
    titleHe: "אנרגיה אגורה בקבל",
    promptHe: "קבל בקיבול C = 200 µF נטען למתח U = 100 V. כמה אנרגיה W_C אגורה בו (בג׳אול)?",
    targets: [
      { id: "t1", role: "given", phraseHe: "קיבול 200 µF", correctSymbol: "C", hintHe: "קיבול מסומן C." },
      { id: "t2", role: "given", phraseHe: "מתח 100 V", correctSymbol: "U", hintHe: "מתח מסומן U." },
      { id: "t3", role: "unknown", phraseHe: "אנרגיה בקבל (?)", correctSymbol: "W_C", hintHe: "אנרגיה אגורה בקבל מסומנת W_C." },
    ],
    symbolBank: [
      { symbol: "C", nameHe: "קיבול" },
      { symbol: "U", nameHe: "מתח" },
      { symbol: "W_C", nameHe: "אנרגיה בקבל" },
      { symbol: "R", nameHe: "התנגדות" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "W_C = ½ · C · U²",
        symbols: ["W_C", "C", "U"],
        isCorrect: true,
        feedbackHe: "בול! בדיוק האותיות W_C, C ו-U.",
      },
      {
        id: "f2",
        formulaText: "τ = R · C",
        symbols: ["τ", "R", "C"],
        isCorrect: false,
        feedbackHe: "יש בה R (התנגדות) ואין בה U (מתח)! פוסלים.",
      },
      {
        id: "f3",
        formulaText: "W_L = ½ · L · I²",
        symbols: ["W_L", "L", "I"],
        isCorrect: false,
        feedbackHe: "זה לאנרגיה בסליל (L, I) — יש לנו קבל! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "מלכודת יחידות! הקיבול נתון במיקרו-פאראד (200 µF). כמה זה בפאראד (F)?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "C = 200 × 10⁻⁶ = 0.0002 F",
        isCorrect: true,
        feedbackHe: "נכון! מיקרו (µ) = כפול 10⁻⁶ (מיליונית).",
      },
      {
        id: "u2",
        labelHe: "C = 200 ÷ 1,000 = 0.2 F",
        isCorrect: false,
        feedbackHe: "זה מילי (m). מיקרו (µ) הוא מיליונית (÷1,000,000).",
      },
    ],
    convertedSummaryLtr: "C = 0.0002 F,  U = 100 V",
    unknownSymbol: "W_C",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "W_C = ½ · C · U²",
        isCorrect: true,
        feedbackHe: "מעולה! אל תשכח את ה-½ ואת הריבוע על המתח (U²).",
      },
      {
        id: "i2",
        formulaText: "W_C = C · U",
        isCorrect: false,
        feedbackHe: "C · U נותן מטען Q, לא אנרגיה! אנרגיה היא ½·C·U².",
      },
    ],
    substitutionLtr: "W_C = 0.5 × 0.0002 × 100² = 0.0001 × 10,000",
    expectedValue: 1,
    tolerancePct: 1,
    answerUnit: "J",
    commonMistakes: [
      { value: 2, messageHe: "שכחת לכפול ב-½ (0.5)!" },
    ],
    recapSteps: [
      "אותיות: C = 200 µF, U = 100 V, W_C = ?",
      "נוסחה: W_C = ½ · C · U²",
      "יחידות ובידוד: C = 0.0002 F, W_C כבר לבד",
      "הצבה: W_C = 0.5 × 0.0002 × 10,000 = 1 J",
    ],
  },

  // =========================================================================
  // CHAPTER 8: POWER FACTOR & VOLTAGE DROP
  // =========================================================================
  {
    id: "fs-8-1",
    chapterId: "power-factor-drop",
    chapterNumber: 8,
    chapterShortTitle: "כופל הספק ומפל מתח",
    titleHe: "הספק מדומה מהספק פעיל וכופל הספק",
    promptHe: "מפעל צורך הספק פעיל P = 8 kW בכופל הספק cos φ = 0.8. מהו ההספק המדומה S (ב-kVA)?",
    targets: [
      { id: "t1", role: "given", phraseHe: "הספק פעיל 8 kW", correctSymbol: "P", hintHe: "הספק פעיל (ב-kW) מסומן P." },
      { id: "t2", role: "given", phraseHe: "כופל הספק 0.8", correctSymbol: "cos φ", hintHe: "כופל הספק מסומן cos φ." },
      { id: "t3", role: "unknown", phraseHe: "הספק מדומה (?)", correctSymbol: "S", hintHe: "הספק מדומה (ב-kVA) מסומן S." },
    ],
    symbolBank: [
      { symbol: "P", nameHe: "הספק פעיל" },
      { symbol: "cos φ", nameHe: "כופל הספק" },
      { symbol: "S", nameHe: "הספק מדומה" },
      { symbol: "Q", nameHe: "הספק היגבי" },
      { symbol: "ΔU", nameHe: "מפל מתח" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "P = S · cos φ",
        symbols: ["P", "S", "cos φ"],
        isCorrect: true,
        feedbackHe: "בול! ממשולש ההספקים — בדיוק P, S ו-cos φ.",
      },
      {
        id: "f2",
        formulaText: "S = √(P² + Q²)",
        symbols: ["S", "P", "Q"],
        isCorrect: false,
        feedbackHe: "יש בה Q (הספק היגבי)? לא נתנו Q! פוסלים.",
      },
      {
        id: "f3",
        formulaText: "ΔU = (2 · ρ · L · I) / S",
        symbols: ["ΔU", "ρ", "L", "I", "S"],
        isCorrect: false,
        feedbackHe: "זו נוסחת מפל מתח בכבל — לא קשור למשולש הספקים! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "P נתון ב-kW ומבקשים S ב-kVA. צריך להמיר?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "אין מלכודת — שניהם בקילו (kW ← kVA)",
        isCorrect: true,
        feedbackHe: "מעולה! kW חלקי cos φ נותן ישר kVA.",
      },
      {
        id: "u2",
        labelHe: "צריך להמיר לוואט",
        isCorrect: false,
        feedbackHe: "אין צורך — ביקשו kVA והנתון כבר ב-kW.",
      },
    ],
    convertedSummaryLtr: "P = 8 kW,  cos φ = 0.8",
    unknownSymbol: "S",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "S = P / cos φ",
        isCorrect: true,
        feedbackHe: "בול! ההספק המדומה S (היתר במשולש) תמיד גדול או שווה ל-P.",
      },
      {
        id: "i2",
        formulaText: "S = P · cos φ",
        isCorrect: false,
        feedbackHe: "הפוך! S הוא היתר במשולש, לכן מחלקים P ב-cos φ.",
      },
    ],
    substitutionLtr: "S = 8 / 0.8",
    expectedValue: 10,
    tolerancePct: 1,
    answerUnit: "kVA",
    commonMistakes: [
      { value: 6.4, messageHe: "כפלת 8 × 0.8 במקום לחלק! S תמיד גדול מ-P." },
    ],
    recapSteps: [
      "אותיות: P = 8 kW, cos φ = 0.8, S = ?",
      "נוסחה: P = S · cos φ",
      "יחידות ובידוד: kW→kVA ← S = P / cos φ",
      "הצבה: S = 8 / 0.8 = 10 kVA",
    ],
  },
  {
    id: "fs-8-2",
    chapterId: "power-factor-drop",
    chapterNumber: 8,
    chapterShortTitle: "כופל הספק ומפל מתח",
    titleHe: "מפל מתח בקו חד-פאזי",
    promptHe: "כבל נחושת חד-פאזי (ρ = 0.0175) באורך L = 50 m ובחתך S = 2.5 mm² מזין זרם I = 16 A. מהו מפל המתח ΔU?",
    targets: [
      { id: "t1", role: "given", phraseHe: "אורך קו 50 m", correctSymbol: "L", hintHe: "אורך הקו (כיוון אחד) מסומן L." },
      { id: "t2", role: "given", phraseHe: "שטח חתך 2.5 mm²", correctSymbol: "S", hintHe: "שטח חתך המוליך מסומן S." },
      { id: "t3", role: "given", phraseHe: "זרם 16 A", correctSymbol: "I", hintHe: "זרם העבודה מסומן I." },
      { id: "t4", role: "unknown", phraseHe: "מפל מתח (?)", correctSymbol: "ΔU", hintHe: "מפל מתח מסומן ΔU." },
    ],
    symbolBank: [
      { symbol: "L", nameHe: "אורך" },
      { symbol: "S", nameHe: "שטח חתך" },
      { symbol: "I", nameHe: "זרם" },
      { symbol: "ΔU", nameHe: "מפל מתח" },
      { symbol: "cos φ", nameHe: "כופל הספק" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "ΔU = (2 · ρ · L · I) / S",
        symbols: ["ΔU", "ρ", "L", "I", "S"],
        isCorrect: true,
        feedbackHe: "בול! קו חד-פאזי = הלוך וחזור (פקטור 2), עם L, I, S ו-ρ.",
      },
      {
        id: "f2",
        formulaText: "ΔU = (√3 · ρ · L · I) / S",
        symbols: ["ΔU", "ρ", "L", "I", "S"],
        isCorrect: false,
        feedbackHe: "פקטור √3 הוא לתלת-פאזי! כאן הקו חד-פאזי (פקטור 2) — פוסלים.",
      },
      {
        id: "f3",
        formulaText: "P = S · cos φ",
        symbols: ["P", "S", "cos φ"],
        isCorrect: false,
        feedbackHe: "אין לנו הספק P! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "בודקים יחידות: L במטרים, S בממ״ר, I באמפר, ρ ב-Ω·mm²/m. צריך המרה?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "אין מלכודת — כל היחידות תואמות ישירות",
        isCorrect: true,
        feedbackHe: "נכון! מציבים ישירות.",
      },
      {
        id: "u2",
        labelHe: "צריך להכפיל את L ב-2 ואז שוב להכפיל ב-2 בנוסחה",
        isCorrect: false,
        feedbackHe: "זהירות! ה-2 בנוסחה כבר סופר הלוך וחזור — אל תכפיל פעמיים!",
      },
    ],
    convertedSummaryLtr: "2,  ρ = 0.0175,  L = 50 m,  I = 16 A,  S = 2.5 mm²",
    unknownSymbol: "ΔU",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "ΔU = (2 · ρ · L · I) / S",
        isCorrect: true,
        feedbackHe: "מעולה! ΔU כבר מבודד בצד שמאל.",
      },
      {
        id: "i2",
        formulaText: "ΔU = (ρ · L · I) / S",
        isCorrect: false,
        feedbackHe: "חסר פקטור 2 (מוליך פאזה + מוליך אפס)!",
      },
    ],
    substitutionLtr: "ΔU = (2 × 0.0175 × 50 × 16) / 2.5 = 28 / 2.5",
    expectedValue: 11.2,
    tolerancePct: 2,
    answerUnit: "V",
    commonMistakes: [
      { value: 5.6, messageHe: "שכחת את פקטור 2 (הלוך וחזור בקו חד-פאזי)!" },
    ],
    recapSteps: [
      "אותיות: L = 50 m, S = 2.5 mm², I = 16 A, ΔU = ?",
      "נוסחה: ΔU = (2 · ρ · L · I) / S",
      "יחידות ובידוד: היחידות תואמות, ΔU כבר לבד",
      "הצבה: ΔU = 28 / 2.5 = 11.2 V",
    ],
  },
  {
    id: "fs-8-3",
    chapterId: "power-factor-drop",
    chapterNumber: 8,
    chapterShortTitle: "כופל הספק ומפל מתח",
    titleHe: "זרם בעומס חד-פאזי עם כופל הספק",
    promptHe: "מנוע חד-פאזי בהספק P = 3.68 kW מחובר ל-230 V עם כופל הספק cos φ = 0.8. מהו הזרם I?",
    targets: [
      { id: "t1", role: "given", phraseHe: "הספק 3.68 kW", correctSymbol: "P", hintHe: "הספק פעיל מסומן P." },
      { id: "t2", role: "given", phraseHe: "מתח 230 V", correctSymbol: "U", hintHe: "מתח מסומן U." },
      { id: "t3", role: "given", phraseHe: "כופל הספק 0.8", correctSymbol: "cos φ", hintHe: "כופל הספק מסומן cos φ." },
      { id: "t4", role: "unknown", phraseHe: "זרם (?)", correctSymbol: "I", hintHe: "זרם מסומן I." },
    ],
    symbolBank: [
      { symbol: "P", nameHe: "הספק" },
      { symbol: "U", nameHe: "מתח" },
      { symbol: "cos φ", nameHe: "כופל הספק" },
      { symbol: "I", nameHe: "זרם" },
      { symbol: "L", nameHe: "אורך" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "P = U · I · cos φ",
        symbols: ["P", "U", "I", "cos φ"],
        isCorrect: true,
        feedbackHe: "בול! הספק פעיל בחד-פאזי — בדיוק P, U, I, cos φ.",
      },
      {
        id: "f2",
        formulaText: "P = √3 · U_L · I_L · cos φ",
        symbols: ["P", "U_L", "I_L", "cos φ"],
        isCorrect: false,
        feedbackHe: "זה לתלת-פאזי! כאן כתוב מנוע חד-פאזי — פוסלים.",
      },
      {
        id: "f3",
        formulaText: "P = U · I",
        symbols: ["P", "U", "I"],
        isCorrect: false,
        feedbackHe: "איפה cos φ? אם נתנו cos φ אסור להתעלם ממנו — פוסלים.",
      },
    ],
    unitTrapQuestionHe: "מלכודת יחידות! ההספק נתון ב-3.68 kW. מה עושים לפני הצבה עם וולט?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "ממירים לוואט: P = 3.68 × 1,000 = 3,680 W",
        isCorrect: true,
        feedbackHe: "נכון! kW ← W כופלים ב-1,000.",
      },
      {
        id: "u2",
        labelHe: "משאירים 3.68",
        isCorrect: false,
        feedbackHe: "לא! וולט × אמפר = וואט, לכן חובה להמיר ל-3,680 W.",
      },
    ],
    convertedSummaryLtr: "P = 3,680 W,  U = 230 V,  cos φ = 0.8",
    unknownSymbol: "I",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "I = P / (U · cos φ)",
        isCorrect: true,
        feedbackHe: "בול! מחלקים ב-(U · cos φ).",
      },
      {
        id: "i2",
        formulaText: "I = (P · cos φ) / U",
        isCorrect: false,
        feedbackHe: "זהירות! cos φ היה מוכפל ב-I, לכן הוא יורד למכנה!",
      },
    ],
    substitutionLtr: "I = 3,680 / (230 × 0.8) = 3,680 / 184",
    expectedValue: 20,
    tolerancePct: 1,
    answerUnit: "A",
    commonMistakes: [
      { value: 16, messageHe: "שכחת לחלק ב-cos φ (0.8)!" },
      { value: 12.8, messageHe: "כפלת ב-0.8 במקום לחלק ב-0.8!" },
    ],
    recapSteps: [
      "אותיות: P = 3.68 kW, U = 230 V, cos φ = 0.8, I = ?",
      "נוסחה: P = U · I · cos φ",
      "יחידות ובידוד: P = 3,680 W ← I = P / (U · cos φ)",
      "הצבה: I = 3,680 / 184 = 20 A",
    ],
  },

  // =========================================================================
  // CHAPTER 9: ELECTROMAGNETISM & TRANSFORMERS
  // =========================================================================
  {
    id: "fs-9-1",
    chapterId: "electromagnetism",
    chapterNumber: 9,
    chapterShortTitle: "מגנטיות ושנאים",
    titleHe: "שטף מגנטי דרך ליבת שנאי",
    promptHe: "שדה מגנטי בצפיפות B = 0.5 T עובר בניצב דרך שטח חתך A = 200 cm². מהו השטף המגנטי Φ?",
    targets: [
      { id: "t1", role: "given", phraseHe: "צפיפות שדה מגנטי 0.5 T", correctSymbol: "B", hintHe: "צפיפות שטף / שדה מגנטי (בטסלה, T) מסומנת B." },
      { id: "t2", role: "given", phraseHe: "שטח חתך 200 cm²", correctSymbol: "A", hintHe: "שטח חתך (Area) מסומן A (או S)." },
      { id: "t3", role: "unknown", phraseHe: "שטף מגנטי (?)", correctSymbol: "Φ", hintHe: "שטף מגנטי (בוובר, Wb) מסומן Φ (פי)." },
    ],
    symbolBank: [
      { symbol: "B", nameHe: "שדה מגנטי" },
      { symbol: "A", nameHe: "שטח חתך" },
      { symbol: "Φ", nameHe: "שטף מגנטי" },
      { symbol: "I", nameHe: "זרם" },
      { symbol: "N", nameHe: "כריכות" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "Φ = B · A",
        symbols: ["Φ", "B", "A"],
        isCorrect: true,
        feedbackHe: "בול! שטף מגנטי = שדה × שטח — בדיוק Φ, B ו-A.",
      },
      {
        id: "f2",
        formulaText: "F = B · I · L",
        symbols: ["F", "B", "I", "L"],
        isCorrect: false,
        feedbackHe: "יש בה זרם I ואורך L? אין לנו! פוסלים.",
      },
      {
        id: "f3",
        formulaText: "U₁ / U₂ = N₁ / N₂",
        symbols: ["U₁", "U₂", "N₁", "N₂"],
        isCorrect: false,
        feedbackHe: "זה לשנאי עם כריכות N₁, N₂ — פוסלים.",
      },
    ],
    unitTrapQuestionHe: "מלכודת שטח! השטח נתון בסמ״ר (200 cm²). איך ממירים למ״ר (m²)?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "מחלקים ב-10,000 (100²): A = 200 ÷ 10,000 = 0.02 m²",
        isCorrect: true,
        feedbackHe: "אלוף! בס״מ רגיל מחלקים ב-100, ובסמ״ר (בריבוע!) מחלקים ב-10,000.",
      },
      {
        id: "u2",
        labelHe: "מחלקים ב-100: A = 2 m²",
        isCorrect: false,
        feedbackHe: "זהירות! זה ס״מ בריבוע (cm²), לכן מחלקים ב-100² = 10,000.",
      },
    ],
    convertedSummaryLtr: "B = 0.5 T,  A = 0.02 m²",
    unknownSymbol: "Φ",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "Φ = B · A",
        isCorrect: true,
        feedbackHe: "נכון! Φ כבר מבודד בצד שמאל.",
      },
      {
        id: "i2",
        formulaText: "Φ = B / A",
        isCorrect: false,
        feedbackHe: "לא — B = Φ / A, לכן Φ = B · A.",
      },
    ],
    substitutionLtr: "Φ = 0.5 × 0.02",
    expectedValue: 0.01,
    tolerancePct: 2,
    answerUnit: "Wb",
    commonMistakes: [
      { value: 1, messageHe: "חילקת את הסמ״ר ב-100 במקום ב-10,000!" },
      { value: 100, messageHe: "שכחת להמיר 200 cm² ל-0.02 m²!" },
    ],
    recapSteps: [
      "אותיות: B = 0.5 T, A = 200 cm², Φ = ?",
      "נוסחה: Φ = B · A",
      "יחידות ובידוד: A = 0.02 m², Φ כבר לבד",
      "הצבה: Φ = 0.5 × 0.02 = 0.01 Wb",
    ],
  },
  {
    id: "fs-9-2",
    chapterId: "electromagnetism",
    chapterNumber: 9,
    chapterShortTitle: "מגנטיות ושנאים",
    titleHe: "כוח לורנץ על מוליך בשדה מגנטי",
    promptHe: "מוליך באורך L = 50 cm הנושא זרם I = 5 A נמצא בניצב לשדה מגנטי B = 0.4 T. מהו הכוח F הפועל עליו?",
    targets: [
      { id: "t1", role: "given", phraseHe: "אורך מוליך 50 cm", correctSymbol: "L", hintHe: "אורך המוליך בשדה מסומן L." },
      { id: "t2", role: "given", phraseHe: "זרם 5 A", correctSymbol: "I", hintHe: "זרם במוליך מסומן I." },
      { id: "t3", role: "given", phraseHe: "שדה מגנטי 0.4 T", correctSymbol: "B", hintHe: "שדה מגנטי מסומן B." },
      { id: "t4", role: "unknown", phraseHe: "כוח מגנטי (?)", correctSymbol: "F", hintHe: "כוח מסומן F." },
    ],
    symbolBank: [
      { symbol: "L", nameHe: "אורך" },
      { symbol: "I", nameHe: "זרם" },
      { symbol: "B", nameHe: "שדה מגנטי" },
      { symbol: "F", nameHe: "כוח" },
      { symbol: "Φ", nameHe: "שטף" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "F = B · I · L",
        symbols: ["F", "B", "I", "L"],
        isCorrect: true,
        feedbackHe: "בול! כוח לורנץ (B·I·L) — בדיוק האותיות F, B, I, L.",
      },
      {
        id: "f2",
        formulaText: "Φ = B · A",
        symbols: ["Φ", "B", "A"],
        isCorrect: false,
        feedbackHe: "אין בה כוח F וזרם I! פוסלים.",
      },
      {
        id: "f3",
        formulaText: "E = F / q",
        symbols: ["E", "F", "q"],
        isCorrect: false,
        feedbackHe: "זה לשדה חשמלי ומטען q, כאן יש שדה מגנטי B! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "מלכודת יחידות! האורך נתון ב-50 cm. כמה זה במטרים (m)?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "L = 50 ÷ 100 = 0.5 m",
        isCorrect: true,
        feedbackHe: "מדויק! ס״מ למטרים מחלקים ב-100.",
      },
      {
        id: "u2",
        labelHe: "משאירים 50 cm",
        isCorrect: false,
        feedbackHe: "לא! בנוסחת F = B·I·L האורך חייב להיות במטרים.",
      },
    ],
    convertedSummaryLtr: "B = 0.4 T,  I = 5 A,  L = 0.5 m",
    unknownSymbol: "F",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "F = B · I · L",
        isCorrect: true,
        feedbackHe: "נכון! F כבר מבודד בצד שמאל.",
      },
      {
        id: "i2",
        formulaText: "F = (B · I) / L",
        isCorrect: false,
        feedbackHe: "לא — כל שלושת הגדלים מוכפלים: B · I · L.",
      },
    ],
    substitutionLtr: "F = 0.4 × 5 × 0.5",
    expectedValue: 1,
    tolerancePct: 1,
    answerUnit: "N",
    commonMistakes: [
      { value: 100, messageHe: "שכחת להמיר 50 cm ל-0.5 m!" },
    ],
    recapSteps: [
      "אותיות: B = 0.4 T, I = 5 A, L = 50 cm, F = ?",
      "נוסחה: F = B · I · L",
      "יחידות ובידוד: L = 0.5 m, F כבר לבד",
      "הצבה: F = 0.4 × 5 × 0.5 = 1 N",
    ],
  },
  {
    id: "fs-9-3",
    chapterId: "electromagnetism",
    chapterNumber: 9,
    chapterShortTitle: "מגנטיות ושנאים",
    titleHe: "מתח משני בשנאי אידיאלי",
    promptHe: "לשנאי אידיאלי N₁ = 500 כריכות בראשוני ו-N₂ = 100 כריכות במשני. מתח הכניסה U₁ = 230 V. מהו מתח היציאה U₂?",
    targets: [
      { id: "t1", role: "given", phraseHe: "כריכות ראשוני 500", correctSymbol: "N₁", hintHe: "מספר כריכות בצד הראשוני מסומן N₁." },
      { id: "t2", role: "given", phraseHe: "כריכות משני 100", correctSymbol: "N₂", hintHe: "מספר כריכות בצד המשני מסומן N₂." },
      { id: "t3", role: "given", phraseHe: "מתח ראשוני 230 V", correctSymbol: "U₁", hintHe: "מתח כניסה (ראשוני) מסומן U₁." },
      { id: "t4", role: "unknown", phraseHe: "מתח משני (?)", correctSymbol: "U₂", hintHe: "מתח יציאה (משני) מסומן U₂." },
    ],
    symbolBank: [
      { symbol: "N₁", nameHe: "כריכות ראשוני" },
      { symbol: "N₂", nameHe: "כריכות משני" },
      { symbol: "U₁", nameHe: "מתח ראשוני" },
      { symbol: "U₂", nameHe: "מתח משני" },
      { symbol: "I₁", nameHe: "זרם ראשוני" },
    ],
    formulaOptions: [
      {
        id: "f1",
        formulaText: "U₁ / U₂ = N₁ / N₂",
        symbols: ["U₁", "U₂", "N₁", "N₂"],
        isCorrect: true,
        feedbackHe: "בול! יחס ההשנאה של שנאי אידיאלי — בדיוק U₁, U₂, N₁, N₂.",
      },
      {
        id: "f2",
        formulaText: "I₁ / I₂ = N₂ / N₁",
        symbols: ["I₁", "I₂", "N₁", "N₂"],
        isCorrect: false,
        feedbackHe: "יש בה זרמים I₁, I₂ ואין בה מתחים! פוסלים.",
      },
      {
        id: "f3",
        formulaText: "Φ = B · A",
        symbols: ["Φ", "B", "A"],
        isCorrect: false,
        feedbackHe: "אין בה כריכות ומתחים! פוסלים.",
      },
    ],
    unitTrapQuestionHe: "בודקים יחידות: U₁ = 230 V, N₁ = 500, N₂ = 100. צריך להמיר?",
    unitTrapOptions: [
      {
        id: "u1",
        labelHe: "אין מלכודת — כריכות הן מספר טהור והמתח כבר בוולט",
        isCorrect: true,
        feedbackHe: "נכון! מציבים ישירות.",
      },
      {
        id: "u2",
        labelHe: "צריך לחלק את הכריכות ב-100",
        isCorrect: false,
        feedbackHe: "אין צורך — היחס 100/500 מצטמצם בעצמו.",
      },
    ],
    convertedSummaryLtr: "U₁ = 230 V,  N₁ = 500,  N₂ = 100",
    unknownSymbol: "U₂",
    isolationOptions: [
      {
        id: "i1",
        formulaText: "U₂ = U₁ · (N₂ / N₁)",
        isCorrect: true,
        feedbackHe: "בול! פחות כריכות במשני (100 < 500) = שנאי מוריד מתח!",
      },
      {
        id: "i2",
        formulaText: "U₂ = U₁ · (N₁ / N₂)",
        isCorrect: false,
        feedbackHe: "הפוך! אם N₂ קטן מ-N₁, המתח חייב לרדת, לא לעלות.",
      },
    ],
    substitutionLtr: "U₂ = 230 × (100 / 500) = 230 × 0.2",
    expectedValue: 46,
    tolerancePct: 1,
    answerUnit: "V",
    commonMistakes: [
      { value: 1150, messageHe: "הפכת את היחס (N₁/N₂ במקום N₂/N₁)! כאן יש פחות כריכות במשני ולכן המתח יורד." },
    ],
    recapSteps: [
      "אותיות: U₁ = 230 V, N₁ = 500, N₂ = 100, U₂ = ?",
      "נוסחה: U₁ / U₂ = N₁ / N₂",
      "יחידות ובידוד: הכל תקני ← U₂ = U₁ · (N₂ / N₁)",
      "הצבה: U₂ = 230 × (100 / 500) = 46 V",
    ],
  },
  // =========================================================================
  // REVERSE / INVERSE EXERCISES (1 extra per chapter → 36 total, 4 per chapter)
  // =========================================================================
  {
    id: "fs-1-4",
    chapterId: "electrostatics",
    chapterNumber: 1,
    chapterShortTitle: "מטענים ושדות",
    titleHe: "שאלה הפוכה: מציאת מרחק r מחוק קולון",
    promptHe: "שני מטענים של 2 µC ו-5 µC דוחים זה את זה בכוח של 0.9 N. מהו המרחק r ביניהם (במטרים)?",
    targets: [
      { id: "t1", role: "given", phraseHe: "שני מטענים (2 µC ו-5 µC)", correctSymbol: "q₁, q₂", hintHe: "שני מטענים מסומנים q₁, q₂." },
      { id: "t2", role: "given", phraseHe: "כוח 0.9 N", correctSymbol: "F", hintHe: "כוח מסומן F." },
      { id: "t3", role: "unknown", phraseHe: "מרחק (?)", correctSymbol: "r", hintHe: "מרחק מסומן r." },
    ],
    symbolBank: [
      { symbol: "q₁, q₂", nameHe: "שני מטענים" },
      { symbol: "F", nameHe: "כוח" },
      { symbol: "r", nameHe: "מרחק" },
      { symbol: "E", nameHe: "שדה" },
    ],
    formulaOptions: [
      { id: "f1", formulaText: "F = k · (q₁ · q₂) / r²", symbols: ["F", "q₁, q₂", "r"], isCorrect: true, feedbackHe: "בול! חוק קולון — מכיל F, q₁, q₂ ו-r." },
      { id: "f2", formulaText: "E = F / q", symbols: ["E", "F", "q"], isCorrect: false, feedbackHe: "אין בה מרחק r! פוסלים." },
    ],
    unitTrapQuestionHe: "המטענים במיקרו-קולון (µC). מה ממירים?",
    unitTrapOptions: [
      { id: "u1", labelHe: "q₁ = 2×10⁻⁶ C, q₂ = 5×10⁻⁶ C (מיקרו = 10⁻⁶)", isCorrect: true, feedbackHe: "מדויק! מיקרו תמיד ×10⁻⁶." },
      { id: "u2", labelHe: "מציבים 2 ו-5 כמו שהם", isCorrect: false, feedbackHe: "חובה להמיר מיקרו-קולון לקולון (×10⁻⁶)." },
    ],
    convertedSummaryLtr: "k = 9×10⁹, q₁ = 2×10⁻⁶ C, q₂ = 5×10⁻⁶ C, F = 0.9 N",
    unknownSymbol: "r",
    isolationOptions: [
      { id: "i1", formulaText: "r = √((k · q₁ · q₂) / F)", isCorrect: true, feedbackHe: "בול! מחליפים מקומות בין F ל-r² ואז מוציאים שורש (√)." },
      { id: "i2", formulaText: "r = (k · q₁ · q₂) / F", isCorrect: false, feedbackHe: "זה נותן r²! שכחת להוציא שורש." },
    ],
    substitutionLtr: "r = √((9×10⁹ × 2×10⁻⁶ × 5×10⁻⁶) / 0.9) = √(0.09 / 0.9) = √0.1",
    expectedValue: 0.316,
    tolerancePct: 3,
    answerUnit: "m",
    commonMistakes: [
      { value: 0.1, messageHe: "שכחת להוציא שורש מ-0.1! √0.1 ≈ 0.316 m." },
    ],
    recapSteps: [
      "אותיות: q₁ = 2 µC, q₂ = 5 µC, F = 0.9 N, r = ?",
      "נוסחה: F = k · (q₁ · q₂) / r²",
      "יחידות ובידוד: µC→10⁻⁶ C ← r = √((k·q₁·q₂) / F)",
      "הצבה: r = √0.1 ≈ 0.316 m",
    ],
  },
  {
    id: "fs-2-4",
    chapterId: "ohms-law",
    chapterNumber: 2,
    chapterShortTitle: "חוק אוהם והתנגדות",
    titleHe: "שאלה הפוכה: מציאת אורך מוליך L",
    promptHe: "למוליך נחושת (ρ = 0.0175) בשטח חתך S = 2.5 mm² יש התנגדות R = 0.7 Ω. מהו אורך המוליך L?",
    targets: [
      { id: "t1", role: "given", phraseHe: "שטח חתך 2.5 mm²", correctSymbol: "S", hintHe: "שטח חתך מסומן S." },
      { id: "t2", role: "given", phraseHe: "התנגדות 0.7 Ω", correctSymbol: "R", hintHe: "התנגדות מסומנת R." },
      { id: "t3", role: "unknown", phraseHe: "אורך מוליך (?)", correctSymbol: "L", hintHe: "אורך מוליך מסומן L." },
    ],
    symbolBank: [
      { symbol: "S", nameHe: "שטח חתך" },
      { symbol: "R", nameHe: "התנגדות" },
      { symbol: "L", nameHe: "אורך" },
      { symbol: "I", nameHe: "זרם" },
    ],
    formulaOptions: [
      { id: "f1", formulaText: "R = ρ · L / S", symbols: ["R", "ρ", "L", "S"], isCorrect: true, feedbackHe: "בול! בדיוק האותיות R, ρ, L, S." },
      { id: "f2", formulaText: "I = U / R", symbols: ["I", "U", "R"], isCorrect: false, feedbackHe: "אין לנו מתח U וזרם I! פוסלים." },
    ],
    unitTrapQuestionHe: "S בממ״ר, R באוהם, ρ ב-Ω·mm²/m. צריך המרה?",
    unitTrapOptions: [
      { id: "u1", labelHe: "אין מלכודת — כל היחידות תואמות ישירות והאורך ייצא במטרים", isCorrect: true, feedbackHe: "נכון! מציבים ישירות." },
      { id: "u2", labelHe: "צריך להמיר 2.5 mm² למ״ר", isCorrect: false, feedbackHe: "לא — ρ כבר מוגדר בממ״ר למטר." },
    ],
    convertedSummaryLtr: "R = 0.7 Ω, S = 2.5 mm², ρ = 0.0175",
    unknownSymbol: "L",
    isolationOptions: [
      { id: "i1", formulaText: "L = (R · S) / ρ", isCorrect: true, feedbackHe: "בול! כופלים ב-S ומחלקים ב-ρ." },
      { id: "i2", formulaText: "L = (R · ρ) / S", isCorrect: false, feedbackHe: "הפוך! S היה במכנה ולכן עובר למעלה בכפל." },
    ],
    substitutionLtr: "L = (0.7 × 2.5) / 0.0175 = 1.75 / 0.0175",
    expectedValue: 100,
    tolerancePct: 1,
    answerUnit: "m",
    recapSteps: [
      "אותיות: R = 0.7 Ω, S = 2.5 mm², ρ = 0.0175, L = ?",
      "נוסחה: R = ρ · L / S",
      "בידוד: L = (R · S) / ρ",
      "הצבה: L = 1.75 / 0.0175 = 100 m",
    ],
  },
  {
    id: "fs-3-4",
    chapterId: "dc-circuits",
    chapterNumber: 3,
    chapterShortTitle: "מעגלי DC וקירכהוף",
    titleHe: "שאלה הפוכה: מציאת נגד חסר בחיבור טורי",
    promptHe: "במעגל טורי ההתנגדות הכוללת היא R_T = 18 Ω והנגד הראשון הוא R₁ = 7 Ω. מה ערך הנגד השני R₂?",
    targets: [
      { id: "t1", role: "given", phraseHe: "התנגדות כוללת 18 Ω", correctSymbol: "R_T", hintHe: "התנגדות כוללת מסומנת R_T." },
      { id: "t2", role: "given", phraseHe: "נגד ראשון 7 Ω", correctSymbol: "R₁", hintHe: "נגד ראשון מסומן R₁." },
      { id: "t3", role: "unknown", phraseHe: "נגד שני (?)", correctSymbol: "R₂", hintHe: "נגד שני מסומן R₂." },
    ],
    symbolBank: [
      { symbol: "R_T", nameHe: "התנגדות כוללת" },
      { symbol: "R₁", nameHe: "נגד 1" },
      { symbol: "R₂", nameHe: "נגד 2" },
      { symbol: "U", nameHe: "מתח" },
    ],
    formulaOptions: [
      { id: "f1", formulaText: "R_T = R₁ + R₂", symbols: ["R_T", "R₁", "R₂"], isCorrect: true, feedbackHe: "בול! חיבור טורי — סכום הנגדים." },
      { id: "f2", formulaText: "R_T = (R₁ · R₂) / (R₁ + R₂)", symbols: ["R_T", "R₁", "R₂"], isCorrect: false, feedbackHe: "זה לחיבור מקבילי, בשאלה כתוב 'טורי'! פוסלים." },
    ],
    unitTrapQuestionHe: "שניהם באוהם (Ω). צריך המרה?",
    unitTrapOptions: [
      { id: "u1", labelHe: "אין מלכודת — שניהם ב-Ω", isCorrect: true, feedbackHe: "נכון!" },
      { id: "u2", labelHe: "צריך להמיר לקילו-אוהם", isCorrect: false, feedbackHe: "אין צורך." },
    ],
    convertedSummaryLtr: "R_T = 18 Ω, R₁ = 7 Ω",
    unknownSymbol: "R₂",
    isolationOptions: [
      { id: "i1", formulaText: "R₂ = R_T − R₁", isCorrect: true, feedbackHe: "בול! מעבירים את R₁ אגף בסימן מינוס." },
      { id: "i2", formulaText: "R₂ = R_T + R₁", isCorrect: false, feedbackHe: "לא — נגד בודד בטור לא יכול להיות גדול מהסכום הכולל!" },
    ],
    substitutionLtr: "R₂ = 18 − 7",
    expectedValue: 11,
    tolerancePct: 1,
    answerUnit: "Ω",
    recapSteps: [
      "אותיות: R_T = 18 Ω, R₁ = 7 Ω, R₂ = ?",
      "נוסחה: R_T = R₁ + R₂",
      "בידוד: R₂ = R_T − R₁",
      "הצבה: R₂ = 18 − 7 = 11 Ω",
    ],
  },
  {
    id: "fs-4-4",
    chapterId: "power-energy",
    chapterNumber: 4,
    chapterShortTitle: "הספק, אנרגיה ונצילות",
    titleHe: "שאלה הפוכה: כמה שעות עבד המכשיר?",
    promptHe: "תנור בהספק P = 2,000 W צרך אנרגיה W = 10 kWh. כמה שעות t הוא פעל?",
    targets: [
      { id: "t1", role: "given", phraseHe: "הספק 2,000 W", correctSymbol: "P", hintHe: "הספק מסומן P." },
      { id: "t2", role: "given", phraseHe: "אנרגיה 10 kWh", correctSymbol: "W", hintHe: "אנרגיה מסומנת W." },
      { id: "t3", role: "unknown", phraseHe: "זמן בשעות (?)", correctSymbol: "t", hintHe: "זמן מסומן t." },
    ],
    symbolBank: [
      { symbol: "P", nameHe: "הספק" },
      { symbol: "W", nameHe: "אנרגיה" },
      { symbol: "t", nameHe: "זמן" },
      { symbol: "U", nameHe: "מתח" },
    ],
    formulaOptions: [
      { id: "f1", formulaText: "W = P · t", symbols: ["W", "P", "t"], isCorrect: true, feedbackHe: "בול! בדיוק W, P, t." },
      { id: "f2", formulaText: "P = U · I", symbols: ["P", "U", "I"], isCorrect: false, feedbackHe: "אין לנו מתח וזרם! פוסלים." },
    ],
    unitTrapQuestionHe: "W ב-kWh ו-P ב-2,000 W. מה ממירים?",
    unitTrapOptions: [
      { id: "u1", labelHe: "P = 2,000 ÷ 1,000 = 2 kW", isCorrect: true, feedbackHe: "מעולה! kWh חלקי kW נותן שעות." },
      { id: "u2", labelHe: "מציבים 2,000 כמו שהוא", isCorrect: false, feedbackHe: "חובה להמיר וואט ל-kW כדי להתאים ל-kWh." },
    ],
    convertedSummaryLtr: "W = 10 kWh, P = 2 kW",
    unknownSymbol: "t",
    isolationOptions: [
      { id: "i1", formulaText: "t = W / P", isCorrect: true, feedbackHe: "בול! מחלקים ב-P." },
      { id: "i2", formulaText: "t = W · P", isCorrect: false, feedbackHe: "לא — ב-W = P·t מחלקים W ב-P כדי לבודד t." },
    ],
    substitutionLtr: "t = 10 / 2",
    expectedValue: 5,
    tolerancePct: 1,
    answerUnit: "h",
    recapSteps: [
      "אותיות: P = 2,000 W, W = 10 kWh, t = ?",
      "נוסחה: W = P · t",
      "יחידות ובידוד: P = 2 kW ← t = W / P",
      "הצבה: t = 10 / 2 = 5 שעות",
    ],
  },
  {
    id: "fs-5-4",
    chapterId: "ac-circuits",
    chapterNumber: 5,
    chapterShortTitle: "AC חד-פאזי ועכבה",
    titleHe: "שאלה הפוכה: תדר f מזמן מחזור T",
    promptHe: "זמן המחזור של גל AC הוא T = 20 ms. מהו התדר f של הרשת (בהרץ)?",
    targets: [
      { id: "t1", role: "given", phraseHe: "זמן מחזור 20 ms", correctSymbol: "t", hintHe: "כאן משתמשים בסימון זמן/מחזור." },
      { id: "t2", role: "unknown", phraseHe: "תדר (?)", correctSymbol: "f", hintHe: "תדר מסומן f." },
    ],
    symbolBank: [
      { symbol: "t", nameHe: "זמן מחזור (T)" },
      { symbol: "f", nameHe: "תדר" },
      { symbol: "Z", nameHe: "עכבה" },
      { symbol: "L", nameHe: "השראות" },
    ],
    formulaOptions: [
      { id: "f1", formulaText: "f = 1 / t", symbols: ["f", "t"], isCorrect: true, feedbackHe: "בול! תדר הוא הופכי לזמן המחזור (f = 1 / T)." },
      { id: "f2", formulaText: "X_L = 2π · f · L", symbols: ["X_L", "f", "L"], isCorrect: false, feedbackHe: "אין לנו סליל L והיגב X_L! פוסלים." },
    ],
    unitTrapQuestionHe: "זמן המחזור נתון במילי-שניות (20 ms). כמה זה בשניות?",
    unitTrapOptions: [
      { id: "u1", labelHe: "T = 20 ÷ 1,000 = 0.02 s", isCorrect: true, feedbackHe: "מדויק! הרץ הוא 1 לשנייה." },
      { id: "u2", labelHe: "מציבים 20", isCorrect: false, feedbackHe: "חובה להמיר ms לשניות (÷1,000)." },
    ],
    convertedSummaryLtr: "T = 0.02 s",
    unknownSymbol: "f",
    isolationOptions: [
      { id: "i1", formulaText: "f = 1 / t", isCorrect: true, feedbackHe: "נכון! f כבר מבודד." },
      { id: "i2", formulaText: "f = 1 · t", isCorrect: false, feedbackHe: "לא — תדר הוא 1 חלקי זמן מחזור." },
    ],
    substitutionLtr: "f = 1 / 0.02",
    expectedValue: 50,
    tolerancePct: 1,
    answerUnit: "Hz",
    recapSteps: [
      "אותיות: T = 20 ms, f = ?",
      "נוסחה: f = 1 / T",
      "יחידות: T = 0.02 s",
      "הצבה: f = 1 / 0.02 = 50 Hz",
    ],
  },
  {
    id: "fs-6-4",
    chapterId: "three-phase",
    chapterNumber: 6,
    chapterShortTitle: "מערכות תלת-פאזיות",
    titleHe: "שאלה הפוכה: מציאת זרם קו I_L מהספק תלת-פאזי",
    promptHe: "מנוע תלת-פאזי בהספק P = 11.08 kW מחובר ל-400 V עם cos φ = 0.8. מהו זרם הקו I_L?",
    targets: [
      { id: "t1", role: "given", phraseHe: "הספק 11.08 kW", correctSymbol: "P", hintHe: "הספק פעיל מסומן P." },
      { id: "t2", role: "given", phraseHe: "מתח קו 400 V", correctSymbol: "U_L", hintHe: "מתח קו מסומן U_L." },
      { id: "t3", role: "given", phraseHe: "כופל הספק 0.8", correctSymbol: "cos φ", hintHe: "כופל הספק מסומן cos φ." },
      { id: "t4", role: "unknown", phraseHe: "זרם קו (?)", correctSymbol: "I_L", hintHe: "זרם קו מסומן I_L." },
    ],
    symbolBank: [
      { symbol: "P", nameHe: "הספק" },
      { symbol: "U_L", nameHe: "מתח קו" },
      { symbol: "cos φ", nameHe: "כופל הספק" },
      { symbol: "I_L", nameHe: "זרם קו" },
    ],
    formulaOptions: [
      { id: "f1", formulaText: "P = √3 · U_L · I_L · cos φ", symbols: ["P", "U_L", "I_L", "cos φ"], isCorrect: true, feedbackHe: "בול! נוסחת הספק תלת-פאזי." },
      { id: "f2", formulaText: "P = U · I · cos φ", symbols: ["P", "U", "I", "cos φ"], isCorrect: false, feedbackHe: "זה לחד-פאזי — חסר √3! פוסלים." },
    ],
    unitTrapQuestionHe: "ההספק נתון ב-11.08 kW. מה ממירים?",
    unitTrapOptions: [
      { id: "u1", labelHe: "P = 11.08 × 1,000 = 11,080 W", isCorrect: true, feedbackHe: "נכון! kW ← W." },
      { id: "u2", labelHe: "משאירים 11.08", isCorrect: false, feedbackHe: "חובה להמיר לוואט." },
    ],
    convertedSummaryLtr: "P = 11,080 W, U_L = 400 V, cos φ = 0.8, √3 ≈ 1.732",
    unknownSymbol: "I_L",
    isolationOptions: [
      { id: "i1", formulaText: "I_L = P / (√3 · U_L · cos φ)", isCorrect: true, feedbackHe: "בול! שים סוגריים במכנה (או השתמש בטריק Ans)!" },
      { id: "i2", formulaText: "I_L = P / (U_L · cos φ)", isCorrect: false, feedbackHe: "שכחת את √3 במכנה!" },
    ],
    substitutionLtr: "I_L = 11,080 / (1.732 × 400 × 0.8) = 11,080 / 554.2",
    expectedValue: 20,
    tolerancePct: 2,
    answerUnit: "A",
    recapSteps: [
      "אותיות: P = 11.08 kW, U_L = 400 V, cos φ = 0.8, I_L = ?",
      "נוסחה: P = √3 · U_L · I_L · cos φ",
      "יחידות ובידוד: P = 11,080 W ← I_L = P / (√3·U_L·cos φ)",
      "הצבה: I_L = 11,080 / 554.2 ≈ 20 A",
    ],
  },
  {
    id: "fs-7-4",
    chapterId: "transients",
    chapterNumber: 7,
    chapterShortTitle: "תופעות מעבר RC/RL",
    titleHe: "שאלה הפוכה: מציאת קיבול C מקבוע זמן τ",
    promptHe: "במעגל RC עם נגד R = 5 kΩ נמדד קבוע זמן τ = 0.5 s. מהו קיבול הקבל C (במיקרו-פאראד, µF)?",
    targets: [
      { id: "t1", role: "given", phraseHe: "נגד 5 kΩ", correctSymbol: "R", hintHe: "התנגדות מסומנת R." },
      { id: "t2", role: "given", phraseHe: "קבוע זמן 0.5 s", correctSymbol: "τ", hintHe: "קבוע זמן מסומן τ." },
      { id: "t3", role: "unknown", phraseHe: "קיבול קבל (?)", correctSymbol: "C", hintHe: "קיבול מסומן C." },
    ],
    symbolBank: [
      { symbol: "R", nameHe: "התנגדות" },
      { symbol: "τ", nameHe: "קבוע זמן" },
      { symbol: "C", nameHe: "קיבול" },
      { symbol: "L", nameHe: "השראות" },
    ],
    formulaOptions: [
      { id: "f1", formulaText: "τ = R · C", symbols: ["τ", "R", "C"], isCorrect: true, feedbackHe: "בול! קבוע הזמן במעגל RC." },
      { id: "f2", formulaText: "τ = L / R", symbols: ["τ", "L", "R"], isCorrect: false, feedbackHe: "זה למעגל RL (סליל)! פוסלים." },
    ],
    unitTrapQuestionHe: "R נתון ב-5 kΩ. מה ממירים?",
    unitTrapOptions: [
      { id: "u1", labelHe: "R = 5 × 1,000 = 5,000 Ω (ובסוף ממירים F ל-µF ע״י ×10⁶)", isCorrect: true, feedbackHe: "אלוף!" },
      { id: "u2", labelHe: "מציבים R = 5", isCorrect: false, feedbackHe: "חובה להמיר kΩ לאוהם." },
    ],
    convertedSummaryLtr: "τ = 0.5 s, R = 5,000 Ω",
    unknownSymbol: "C",
    isolationOptions: [
      { id: "i1", formulaText: "C = τ / R", isCorrect: true, feedbackHe: "בול! מחלקים τ ב-R." },
      { id: "i2", formulaText: "C = τ · R", isCorrect: false, feedbackHe: "לא — ב-τ = R·C מחלקים ב-R." },
    ],
    substitutionLtr: "C = 0.5 / 5,000 = 0.0001 F = 100 µF",
    expectedValue: 100,
    tolerancePct: 2,
    answerUnit: "µF",
    recapSteps: [
      "אותיות: R = 5 kΩ, τ = 0.5 s, C = ?",
      "נוסחה: τ = R · C",
      "יחידות ובידוד: R = 5,000 Ω ← C = τ / R",
      "הצבה: C = 0.0001 F = 100 µF",
    ],
  },
  {
    id: "fs-8-4",
    chapterId: "power-factor-drop",
    chapterNumber: 8,
    chapterShortTitle: "כופל הספק ומפל מתח",
    titleHe: "שאלה הפוכה: חתך כבל מינימלי S ממפל מתח מותר",
    promptHe: "כבל נחושת חד-פאזי (ρ = 0.0175) באורך L = 40 m מזין זרם I = 10 A. מפל המתח המותר הוא ΔU = 7 V. מהו שטח החתך המינימלי S?",
    targets: [
      { id: "t1", role: "given", phraseHe: "אורך 40 m", correctSymbol: "L", hintHe: "אורך קו מסומן L." },
      { id: "t2", role: "given", phraseHe: "זרם 10 A", correctSymbol: "I", hintHe: "זרם מסומן I." },
      { id: "t3", role: "given", phraseHe: "מפל מתח מותר 7 V", correctSymbol: "ΔU", hintHe: "מפל מתח מסומן ΔU." },
      { id: "t4", role: "unknown", phraseHe: "שטח חתך (?)", correctSymbol: "S", hintHe: "שטח חתך מסומן S." },
    ],
    symbolBank: [
      { symbol: "L", nameHe: "אורך" },
      { symbol: "I", nameHe: "זרם" },
      { symbol: "ΔU", nameHe: "מפל מתח" },
      { symbol: "S", nameHe: "שטח חתך" },
    ],
    formulaOptions: [
      { id: "f1", formulaText: "ΔU = (2 · ρ · L · I) / S", symbols: ["ΔU", "ρ", "L", "I", "S"], isCorrect: true, feedbackHe: "בול! קו חד-פאזי עם פקטור 2." },
      { id: "f2", formulaText: "P = S · cos φ", symbols: ["P", "S", "cos φ"], isCorrect: false, feedbackHe: "אין לנו הספק P! פוסלים." },
    ],
    unitTrapQuestionHe: "L במטרים, I באמפר, ΔU בוולט, ρ ב-Ω·mm²/m. צריך המרה?",
    unitTrapOptions: [
      { id: "u1", labelHe: "אין מלכודת — S ייצא ישר בממ״ר (mm²)", isCorrect: true, feedbackHe: "מעולה!" },
      { id: "u2", labelHe: "צריך להמיר למ״ר", isCorrect: false, feedbackHe: "לא — ρ כבר מוגדר בממ״ר." },
    ],
    convertedSummaryLtr: "2, ρ = 0.0175, L = 40 m, I = 10 A, ΔU = 7 V",
    unknownSymbol: "S",
    isolationOptions: [
      { id: "i1", formulaText: "S = (2 · ρ · L · I) / ΔU", isCorrect: true, feedbackHe: "בול! S ו-ΔU מחליפים מקומות באלכסון." },
      { id: "i2", formulaText: "S = ΔU / (2 · ρ · L · I)", isCorrect: false, feedbackHe: "הפוך! ΔU יורד למכנה." },
    ],
    substitutionLtr: "S = (2 × 0.0175 × 40 × 10) / 7 = 14 / 7",
    expectedValue: 2,
    tolerancePct: 2,
    answerUnit: "mm²",
    recapSteps: [
      "אותיות: L = 40 m, I = 10 A, ΔU = 7 V, S = ?",
      "נוסחה: ΔU = (2 · ρ · L · I) / S",
      "בידוד: S = (2 · ρ · L · I) / ΔU",
      "הצבה: S = 14 / 7 = 2 mm² (ולכן בוחרים כבל תקני 2.5 mm²!)",
    ],
  },
  {
    id: "fs-9-4",
    chapterId: "electromagnetism",
    chapterNumber: 9,
    chapterShortTitle: "מגנטיות ושנאים",
    titleHe: "שאלה הפוכה: זרם משני בשנאי אידיאלי",
    promptHe: "בשנאי אידיאלי N₁ = 400 כריכות בראשוני ו-N₂ = 100 במשני. זרם הכניסה I₁ = 2 A. מהו זרם היציאה I₂?",
    targets: [
      { id: "t1", role: "given", phraseHe: "כריכות ראשוני 400", correctSymbol: "N₁", hintHe: "כריכות ראשוני N₁." },
      { id: "t2", role: "given", phraseHe: "כריכות משני 100", correctSymbol: "N₂", hintHe: "כריכות משני N₂." },
      { id: "t3", role: "given", phraseHe: "זרם ראשוני 2 A", correctSymbol: "I", hintHe: "זרם ראשוני I₁." },
      { id: "t4", role: "unknown", phraseHe: "זרם משני (?)", correctSymbol: "I_L", hintHe: "כאן נסמן זרם יציאה." },
    ],
    symbolBank: [
      { symbol: "N₁", nameHe: "כריכות ראשוני" },
      { symbol: "N₂", nameHe: "כריכות משני" },
      { symbol: "I", nameHe: "זרם ראשוני (I₁)" },
      { symbol: "I_L", nameHe: "זרם משני (I₂)" },
    ],
    formulaOptions: [
      { id: "f1", formulaText: "I₁ / I₂ = N₂ / N₁", symbols: ["I", "I_L", "N₁", "N₂"], isCorrect: true, feedbackHe: "בול! בזרמים היחס הפוך ליחס הכריכות (שנאי מוריד מתח ← מעלה זרם)." },
      { id: "f2", formulaText: "U₁ / U₂ = N₁ / N₂", symbols: ["U₁", "U₂", "N₁", "N₂"], isCorrect: false, feedbackHe: "זה למתחים, כאן נתונים זרמים! פוסלים." },
    ],
    unitTrapQuestionHe: "I₁ באמפר וכריכות הן מספר טהור. צריך המרה?",
    unitTrapOptions: [
      { id: "u1", labelHe: "אין מלכודת — מציבים ישירות", isCorrect: true, feedbackHe: "נכון!" },
      { id: "u2", labelHe: "צריך לחלק ב-1,000", isCorrect: false, feedbackHe: "אין צורך." },
    ],
    convertedSummaryLtr: "I₁ = 2 A, N₁ = 400, N₂ = 100",
    unknownSymbol: "I₂",
    isolationOptions: [
      { id: "i1", formulaText: "I₂ = I₁ · (N₁ / N₂)", isCorrect: true, feedbackHe: "בול! המתח ירד פי 4 ← הזרם עולה פי 4." },
      { id: "i2", formulaText: "I₂ = I₁ · (N₂ / N₁)", isCorrect: false, feedbackHe: "הפוך! שנאי מוריד מתח מעלה זרם." },
    ],
    substitutionLtr: "I₂ = 2 × (400 / 100) = 2 × 4",
    expectedValue: 8,
    tolerancePct: 1,
    answerUnit: "A",
    recapSteps: [
      "אותיות: N₁ = 400, N₂ = 100, I₁ = 2 A, I₂ = ?",
      "נוסחה: I₁ / I₂ = N₂ / N₁",
      "בידוד: I₂ = I₁ · (N₁ / N₂)",
      "הצבה: I₂ = 2 × 4 = 8 A",
    ],
  },
];

export function getFourStepExercisesByChapter(
  chapterId: ElectricalTheoryChapterId | "all",
): FourStepExercise[] {
  if (chapterId === "all") return [...FOUR_STEP_EXERCISES];
  return FOUR_STEP_EXERCISES.filter((ex) => ex.chapterId === chapterId);
}

export function evaluateFourStepCalculation(
  exercise: FourStepExercise,
  rawInput: string,
): CalcEvaluationResult {
  const cleaned = rawInput.trim().replace(/,/g, "");
  if (!cleaned) {
    return { status: "empty", messageHe: "הקלד מספר כדי לבדוק את ההצבה." };
  }
  const value = Number(cleaned);
  if (!Number.isFinite(value)) {
    return { status: "invalid", messageHe: "יש להזין מספר תקין (למשל 2.5 או 1080)." };
  }

  const allowedDelta = Math.max(
    Math.abs(exercise.expectedValue) * (exercise.tolerancePct / 100),
    1e-6,
  );
  if (Math.abs(value - exercise.expectedValue) <= allowedDelta) {
    return {
      status: "correct",
      messageHe: `בול! התוצאה היא ${exercise.expectedValue} ${exercise.answerUnit}. סיימת את כל 4 הצעדים!`,
    };
  }

  if (exercise.commonMistakes) {
    for (const mistake of exercise.commonMistakes) {
      const mTol = Math.max(
        Math.abs(mistake.value) * ((mistake.tolerancePct ?? 2) / 100),
        1e-6,
      );
      if (Math.abs(value - mistake.value) <= mTol) {
        return { status: "wrong", messageHe: mistake.messageHe };
      }
    }
  }

  return {
    status: "wrong",
    messageHe: `כמעט — בדוק שוב את החישוב: ${exercise.substitutionLtr}`,
  };
}

export function parseCompletedFourStepIds(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(FOUR_STEP_EXERCISES.map((ex) => ex.id));
    return Array.from(
      new Set(parsed.filter((id): id is string => typeof id === "string" && validIds.has(id))),
    );
  } catch {
    return [];
  }
}

export function parsePersonalTraps(raw: string | null): PersonalTrapEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is PersonalTrapEntry =>
          Boolean(item) &&
          typeof item.id === "string" &&
          typeof item.chapterNumber === "number" &&
          typeof item.noteHe === "string" &&
          item.noteHe.trim().length > 0,
      )
      .slice(0, 30);
  } catch {
    return [];
  }
}

export function getExerciseSanityCheck(exercise: FourStepExercise): string {
  if (exercise.sanityCheckHe) return exercise.sanityCheckHe;
  switch (exercise.chapterId) {
    case "electrostatics":
      return "בדוק שהמרחק הומר למטרים (והועלה בריבוע ב-r²), ושמיקרו (µC) הומר ל-10⁻⁶.";
    case "ohms-law":
      return "בדוק שהזמן בשניות (לא דקות) ושהזרם באמפר (לא mA) לפני שמסמנים תשובה.";
    case "dc-circuits":
      return "בחיבור מקבילי התוצאה תמיד קטנה מהנגד הקטן ביותר; בעומס מתח ההדקים תמיד קטן מהכא״מ.";
    case "power-energy":
      return "בהספק מנוע: ההספק הנצרך (P_in) תמיד גדול מההספק המופק (P_out).";
    case "ac-circuits":
      return "ב-AC העכבה Z תמיד גדולה מ-R ומ-X_L בנפרד, אבל קטנה מהסכום הפשוט R + X_L.";
    case "three-phase":
      return "בכוכב (Y): U_ph ≈ 230 V קטן מ-U_L = 400 V. במשולש (Δ): I_L גדול מ-I_ph פי √3.";
    case "transients":
      return "בדוק את סדר הגודל: קילו-אוהם (10³) כפול מיקרו-פאראד (10⁻⁶) נותן אלפיות שנייה (ms).";
    case "power-factor-drop":
      return "ההספק המדומה S תמיד גדול או שווה להספק הפעיל P; בקו חד-פאזי אל תשכח פקטור 2.";
    case "electromagnetism":
      return "בשנאי עם פחות כריכות במשני (N₂ < N₁) המתח חייב לרדת; בסמ״ר מחלקים ב-10,000.";
  }
}

export function getExerciseWhatIf(exercise: FourStepExercise): WhatIfCheck {
  if (exercise.whatIf) return exercise.whatIf;
  switch (exercise.chapterId) {
    case "electrostatics":
      return {
        questionHe: "מה היה קורה לכוח החשמלי בין שני מטענים אם המרחק ביניהם היה מוכפל פי 2?",
        answerHe: "הכוח היה קטן פי 4 (כי r נמצא בריבוע במכנה: 2² = 4).",
      };
    case "ohms-law":
      return {
        questionHe: "מה היה קורה להתנגדות מוליך נחושת אם היינו מחממים אותו או מכפילים את האורך שלו?",
        answerHe: "ההתנגדות הייתה עולה! (במתכת חום מעלה התנגדות, והכפלת אורך מכפילה התנגדות פי 2).",
      };
    case "dc-circuits":
      return {
        questionHe: "אם נוסיף עוד נגד במקביל למעגל, האם ההתנגדות השקולה תעלה או תרד?",
        answerHe: "תרד! כל מסלול מקבילי נוסף מקל על הזרם לזרום ומקטין את R_T.",
      };
    case "power-energy":
      return {
        questionHe: "אם הזרם דרך כבל מוכפל פי 2, פי כמה גדלים הפסדי החום (P = I²·R)?",
        answerHe: "פי 4! כי הזרם מופיע בריבוע (2² = 4).",
      };
    case "ac-circuits":
      return {
        questionHe: "אם תדר הרשת היה עולה מ-50 Hz ל-100 Hz, מה היה קורה להיגב הסליל X_L?",
        answerHe: "היה מוכפל פי 2 (X_L = 2π·f·L ישר לתדר).",
      };
    case "three-phase":
      return {
        questionHe: "אם מעבירים אותו גוף חימום מחיבור כוכב (Y) לחיבור משולש (Δ) באותה רשת, מה קורה להספק?",
        answerHe: "ההספק גדל פי 3!",
      };
    case "transients":
      return {
        questionHe: "אם נכפיל את ההתנגדות R במעגל טעינת קבל (RC), האם הקבל ייטען מהר יותר או לאט יותר?",
        answerHe: "לאט יותר פי 2! כי קבוע הזמן τ = R·C גדל פי 2.",
      };
    case "power-factor-drop":
      return {
        questionHe: "אם נגדיל את שטח החתך S של הכבל פי 2, מה יקרה למפל המתח ΔU?",
        answerHe: "מפל המתח יקטן בחצי (S נמצא במכנה).",
      };
    case "electromagnetism":
      return {
        questionHe: "בשנאי אידיאלי שמוריד מתח פי 5, מה קורה לזרם ביציאה (I₂) לעומת הכניסה (I₁)?",
        answerHe: "הזרם עולה פי 5! כי ההספק נשמר (U₁·I₁ = U₂·I₂).",
      };
  }
}

export function getExerciseUnitProof(exercise: FourStepExercise): string {
  switch (exercise.chapterId) {
    case "electrostatics":
      return "בדיקת יחידות: שדה E חייב לצאת N/C (ניוטון חלקי קולון). אם חילקת קולון בניוטון — הפכת את השבר!";
    case "ohms-law":
      return "בדיקת יחידות: זרם I הוא C/s (קולון לשנייה), ומטען Q הוא A·s (אמפר כפול שניות). אם הכפלת קולון בשנייה — זו לא יחידת זרם!";
    case "dc-circuits":
      return "בדיקת יחידות: התנגדות שקולה ב-Ω (במקביל: Ω² / Ω = Ω), ומתח ב-V (אמפר × אוהם = וולט).";
    case "power-energy":
      return "בדיקת יחידות: וואט W = V·A, אנרגיה kWh = kW × שעות, ונצילות η היא מספר טהור בין 0 ל-1 (בלי יחידות).";
    case "ac-circuits":
      return "בדיקת יחידות: היגב X_L ועכבה Z נמדדים באוהם (Ω), ו-Hz × H = Ω.";
    case "three-phase":
      return "בדיקת יחידות: √3 הוא מספר טהור, לכן V / √3 נשאר בוולט (V) ו-V · A נותן וואט (W).";
    case "transients":
      return "בדיקת יחידות: קבוע זמן τ יוצא בשניות (Ω × F = s וגם H / Ω = s), ואנרגיה יוצאת בג׳אול (J).";
    case "power-factor-drop":
      return "בדיקת יחידות: cos φ חסר יחידות, לכן kW / cos φ נשאר kVA; במפל מתח mm² מצטמצם עם mm² ו-m עם m ונשאר V.";
    case "electromagnetism":
      return "בדיקת יחידות: שטף Φ = T · m² = Wb (וובר), כוח לורנץ T · A · m = N, ויחס כריכות N₂/N₁ חסר יחידות.";
  }
}

export function getExerciseLecturerTwist(exercise: FourStepExercise): {
  promptHe: string;
  answerHe: string;
} {
  switch (exercise.chapterId) {
    case "electrostatics":
      return {
        promptHe: "מה המרצה היה משנה בשאלה כדי שתעבור לנוסחה אחרת בפרק?",
        answerHe: "אם המרצה היה מוחק את הכוח F ונותן במקום זה מרחק r במטרים ומטען יוצר Q — היינו עוברים לנוסחה E = k·Q / r².",
      };
    case "ohms-law":
      return {
        promptHe: "מה המרצה היה משנה בשאלה כדי שתעבור לנוסחה אחרת בפרק?",
        answerHe: "אם המרצה היה נותן אורך מוליך L ושטח חתך S במקום מתח U וזרם I — היינו עוברים ל-R = ρ·L / S.",
      };
    case "dc-circuits":
      return {
        promptHe: "מה המרצה היה משנה בשאלה כדי שתעבור לנוסחה אחרת בפרק?",
        answerHe: "אם המרצה היה מחליף את המילה 'במקביל' ל'בטור' — היינו עוברים מ-(R₁·R₂)/(R₁+R₂) לחיבור פשוט R_T = R₁ + R₂.",
      };
    case "power-energy":
      return {
        promptHe: "מה המרצה היה משנה בשאלה כדי שתעבור לנוסחה אחרת בפרק?",
        answerHe: "אם המרצה היה נותן התנגדות R במקום מתח U — היינו עוברים מ-P = U·I לנוסחה P = I²·R.",
      };
    case "ac-circuits":
      return {
        promptHe: "מה המרצה היה משנה בשאלה כדי שתעבור לנוסחה אחרת בפרק?",
        answerHe: "אם המרצה היה מחליף את הסליל (L) בקבל (C) — היינו עוברים מ-X_L = 2π·f·L ל-X_C = 1 / (2π·f·C).",
      };
    case "three-phase":
      return {
        promptHe: "מה המרצה היה משנה בשאלה כדי שתעבור לנוסחה אחרת בפרק?",
        answerHe: "אם המרצה היה מחליף את החיבור מכוכב (Y) למשולש (Δ) — אז U_ph = U_L, ודווקא הזרם היה מתחלק ב-√3 (I_L = √3·I_ph).",
      };
    case "transients":
      return {
        promptHe: "מה המרצה היה משנה בשאלה כדי שתעבור לנוסחה אחרת בפרק?",
        answerHe: "אם המרצה היה מחליף את הקבל C בסליל L — קבוע הזמן היה הופך מכפל (τ = R·C) לחילוק (τ = L / R).",
      };
    case "power-factor-drop":
      return {
        promptHe: "מה המרצה היה משנה בשאלה כדי שתעבור לנוסחה אחרת בפרק?",
        answerHe: "אם המרצה היה משנה קו 'חד-פאזי' ל'תלת-פאזי' — פקטור 2 בנוסחת מפל המתח היה הופך ל-√3.",
      };
    case "electromagnetism":
      return {
        promptHe: "מה המרצה היה משנה בשאלה כדי שתעבור לנוסחה אחרת בפרק?",
        answerHe: "אם המרצה היה שואל על זרם המשני I₂ במקום מתח המשני U₂ — היחס היה מתהפך: I₁ / I₂ = N₂ / N₁.",
      };
  }
}

export function getExerciseThreeColumns(exercise: FourStepExercise): ThreeColumnRow[] {
  const correctFormula = exercise.formulaOptions.find((f) => f.isCorrect)?.formulaText ?? "";
  const correctIsolation = exercise.isolationOptions.find((i) => i.isCorrect)?.formulaText ?? correctFormula;
  const correctUnit = exercise.unitTrapOptions.find((u) => u.isCorrect)?.labelHe ?? "בדיקת יחידות תקניות";
  const topWarning =
    exercise.commonMistakes?.[0]?.messageHe ??
    "שים לב לסוגריים במכנה והמרות יחידות לפני הקלדה במחשבון.";

  return [
    {
      mathLtr: exercise.targets.map((t) => t.correctSymbol).join(", "),
      hebrewHe: "מחיקת הסיפור והשארת הנתונים והנעלם בלבד",
      warningHe: "לא להתחיל לחשב לפני שמסמנים בצהוב (יש לי) ובוורוד (שואלים על).",
    },
    {
      mathLtr: correctFormula,
      hebrewHe: "בחירת הנוסחה היחידה שיש בה בדיוק את האותיות שמצאנו",
      warningHe: "אם יש בנוסחה אות שלא מופיעה בשאלה — פוסלים אותה מיד.",
    },
    {
      mathLtr: exercise.convertedSummaryLtr,
      hebrewHe: `המרת יחידות מראש (צעד אחורה): ${correctUnit}`,
      warningHe: "המרה מראש על הנייר מונעת בלבול בהקלדה למחשבון.",
    },
    {
      mathLtr: `${correctIsolation}  →  ${exercise.substitutionLtr} = ${exercise.expectedValue} ${exercise.answerUnit}`,
      hebrewHe: `בידוד הנעלם ${exercise.unknownSymbol} לבד והצבה ישירה`,
      warningHe: topWarning,
    },
  ];
}

export function buildSprintDeck(
  chapterId: ElectricalTheoryChapterId | "all",
  count = 5,
): FourStepExercise[] {
  if (chapterId !== "all") {
    return getFourStepExercisesByChapter(chapterId).slice(0, count);
  }
  // Pick 1 exercise from 5 distinct chapters for a rich cross-chapter 10-minute sprint
  const seenChapters = new Set<ElectricalTheoryChapterId>();
  const picked: FourStepExercise[] = [];
  for (const ex of FOUR_STEP_EXERCISES) {
    if (!seenChapters.has(ex.chapterId)) {
      seenChapters.add(ex.chapterId);
      picked.push(ex);
      if (picked.length >= count) break;
    }
  }
  return picked;
}

export type SymbolGlossaryEntry = {
  symbol: string;
  nameHe: string;
  unitHe: string;
  simpleMeaningHe: string;
};

export const SYMBOL_GLOSSARY: Record<string, SymbolGlossaryEntry> = {
  F: { symbol: "F", nameHe: "כוח חשמלי / מגנטי", unitHe: "ניוטון (N)", simpleMeaningHe: "עוצמת הדחיפה או המשיכה שפועלת על מטען או מוליך." },
  q: { symbol: "q", nameHe: "מטען בוחן", unitHe: "קולון (C)", simpleMeaningHe: "כמות המטען החשמלי שמונחת בתוך השדה." },
  "q₁, q₂": { symbol: "q₁, q₂", nameHe: "שני מטענים נקודתיים", unitHe: "קולון (C)", simpleMeaningHe: "שני הגופים הטעונים שדוחים או מושכים זה את זה." },
  Q: { symbol: "Q", nameHe: "מטען חשמלי כולל", unitHe: "קולון (C)", simpleMeaningHe: "סך האלקטרונים העודפים/חסרים או המטען שעבר במוליך." },
  E: { symbol: "E", nameHe: "שדה חשמלי / כא״מ", unitHe: "N/C (או V)", simpleMeaningHe: "כוח ל-1 קולון בנקודה; או המתח הפנימי המלא של סוללה (כא״מ)." },
  r: { symbol: "r", nameHe: "מרחק / התנגדות פנימית", unitHe: "מטר (m) / אוהם (Ω)", simpleMeaningHe: "המרחק בין מטענים (חובה במטרים!), או ההתנגדות שבתוך הסוללה." },
  I: { symbol: "I", nameHe: "זרם חשמלי", unitHe: "אמפר (A)", simpleMeaningHe: "קצב זרימת המטען בחוט (כמו כמות המים בצינור לשנייה)." },
  t: { symbol: "t", nameHe: "זמן", unitHe: "שניות (s)", simpleMeaningHe: "משך הפעולה — בחישובי זרם/מטען חובה בשניות, ב-kWh בשעות." },
  U: { symbol: "U", nameHe: "מתח חשמלי", unitHe: "וולט (V)", simpleMeaningHe: "הפרש הלחץ החשמלי שדוחף את הזרם (כמו הפרש קומות)." },
  R: { symbol: "R", nameHe: "התנגדות חשמלית", unitHe: "אוהם (Ω)", simpleMeaningHe: "כמה החוט או הצרכן 'מפריעים' לזרם לעבור." },
  ρ: { symbol: "ρ", nameHe: "התנגדות סגולית", unitHe: "Ω·mm²/m", simpleMeaningHe: "תכונת החומר עצמו (נחושת 0.0175, אלומיניום 0.028)." },
  L: { symbol: "L", nameHe: "אורך מוליך / השראות", unitHe: "מטר (m) / הנרי (H)", simpleMeaningHe: "אורך הכבל במטרים, או ההשראות של סליל בהנרי." },
  S: { symbol: "S", nameHe: "שטח חתך / הספק מדומה", unitHe: "ממ״ר (mm²) / kVA", simpleMeaningHe: "עובי המוליך (ככל שגדול יותר ההתנגדות יורדת), או ההספק המדומה." },
  "R₁": { symbol: "R₁", nameHe: "נגד ראשון", unitHe: "אוהם (Ω)", simpleMeaningHe: "התנגדות הנגד הראשון במעגל." },
  "R₂": { symbol: "R₂", nameHe: "נגד שני", unitHe: "אוהם (Ω)", simpleMeaningHe: "התנגדות הנגד השני במעגל." },
  "R₁, R₂": { symbol: "R₁, R₂", nameHe: "שני נגדים במעגל", unitHe: "אוהם (Ω)", simpleMeaningHe: "התנגדויות שני הנגדים המחוברים בטור או במקביל." },
  "R_T": { symbol: "R_T", nameHe: "התנגדות שקולה כוללת", unitHe: "אוהם (Ω)", simpleMeaningHe: "ההתנגדות הכוללת שהמקור 'רואה' מהמעגל כולו." },
  "U₂": { symbol: "U₂", nameHe: "מתח על הנגד השני / משני", unitHe: "וולט (V)", simpleMeaningHe: "חלק המתח שנופל על R₂ או המתח ביציאת השנאי." },
  P: { symbol: "P", nameHe: "הספק פעיל", unitHe: "וואט (W) / kW", simpleMeaningHe: "קצב ביצוע העבודה בפועל (חימום, תאורה, סיבוב מנוע)." },
  W: { symbol: "W", nameHe: "אנרגיה חשמלית", unitHe: "kWh / ג׳אול (J)", simpleMeaningHe: "סך ההספק לאורך זמן — מה שמשלמים עליו בחשבון החשמל." },
  "P_out": { symbol: "P_out", nameHe: "הספק מוצא (מופק)", unitHe: "W / kW", simpleMeaningHe: "ההספק השימושי שיוצא מציר המנוע." },
  "P_in": { symbol: "P_in", nameHe: "הספק כניסה (נצרך)", unitHe: "W / kW", simpleMeaningHe: "ההספק החשמלי שהמנוע שואב מהרשת — תמיד גדול מ-P_out." },
  η: { symbol: "η", nameHe: "נצילות", unitHe: "ללא יחידות (0 עד 1)", simpleMeaningHe: "איזה אחוז מההספק הפך לעבודה ולא התבזבז כחום (80% = 0.8)." },
  f: { symbol: "f", nameHe: "תדר", unitHe: "הרץ (Hz)", simpleMeaningHe: "כמה מחזורים בשנייה (ברשת הישראלית תמיד 50 Hz)." },
  "X_L": { symbol: "X_L", nameHe: "היגב השראתי (סליל)", unitHe: "אוהם (Ω)", simpleMeaningHe: "ההתנגדות של סליל לזרם חילופין — גדלה ככל שהתדר עולה." },
  Z: { symbol: "Z", nameHe: "עכבה כוללת (AC)", unitHe: "אוהם (Ω)", simpleMeaningHe: "השילוב הפיתגורי של R עם X_L/X_C במעגל AC." },
  "U_max": { symbol: "U_max", nameHe: "מתח שיא (אמפליטודה)", unitHe: "וולט (V)", simpleMeaningHe: "הפסגה הגבוהה ביותר של גל הסינוס (גדול פי √2 מהאפקטיבי)." },
  "U_rms": { symbol: "U_rms", nameHe: "מתח אפקטיבי", unitHe: "וולט (V)", simpleMeaningHe: "המתח שמודד רב-מודד (למשל 230 V בשקע)." },
  "U_L": { symbol: "U_L", nameHe: "מתח קו (בין פאזות)", unitHe: "וולט (V)", simpleMeaningHe: "המתח בין שתי פאזות ברשת תלת-פאזית (בישראל 400 V)." },
  "U_ph": { symbol: "U_ph", nameHe: "מתח פאזי", unitHe: "וולט (V)", simpleMeaningHe: "המתח על סליל/ענף אחד בצרכן (בכוכב 400/√3 ≈ 230 V)." },
  "I_L": { symbol: "I_L", nameHe: "זרם קו", unitHe: "אמפר (A)", simpleMeaningHe: "הזרם שזורם בכבל ההזנה הראשי מהלוח." },
  "I_ph": { symbol: "I_ph", nameHe: "זרם פאזי", unitHe: "אמפר (A)", simpleMeaningHe: "הזרם שזורם בתוך ענף אחד של הצרכן." },
  "cos φ": { symbol: "cos φ", nameHe: "כופל הספק", unitHe: "ללא יחידות (0 עד 1)", simpleMeaningHe: "יעילות ניצול הרשת (היחס P / S)." },
  C: { symbol: "C", nameHe: "קיבול קבל", unitHe: "פאראד (F)", simpleMeaningHe: "כמה מטען הקבל יודע לאגור לכל וולט (בפועל µF = 10⁻⁶ F)." },
  τ: { symbol: "τ", nameHe: "קבוע זמן (טאו)", unitHe: "שניות (s)", simpleMeaningHe: "הזמן להגיע ל-63.2% טעינה; אחרי 5τ הקבל/סליל יציב." },
  "W_C": { symbol: "W_C", nameHe: "אנרגיה אגורה בקבל", unitHe: "ג׳אול (J)", simpleMeaningHe: "האנרגיה האגורה בשדה החשמלי שבין לוחות הקבל." },
  "ΔU": { symbol: "ΔU", nameHe: "מפל מתח בכבל", unitHe: "וולט (V)", simpleMeaningHe: "המתח ש'הולך לאיבוד' בדרך לאורך הכבל בגלל התנגדות החוט." },
  B: { symbol: "B", nameHe: "צפיפות שטף מגנטי", unitHe: "טסלה (T)", simpleMeaningHe: "עוצמת השדה המגנטי ליחידת שטח." },
  A: { symbol: "A", nameHe: "שטח חתך מגנטי", unitHe: "מ״ר (m²)", simpleMeaningHe: "שטח הליבה שדרכו עובר השטף (זהירות: cm² ÷ 10,000 = m²)." },
  Φ: { symbol: "Φ", nameHe: "שטף מגנטי", unitHe: "וובר (Wb)", simpleMeaningHe: "סך קווי השדה המגנטי שעוברים דרך השטח." },
  "N₁": { symbol: "N₁", nameHe: "כריכות ראשוני", unitHe: "כריכות", simpleMeaningHe: "מספר הליפופים בצד הכניסה של השנאי." },
  "N₂": { symbol: "N₂", nameHe: "כריכות משני", unitHe: "כריכות", simpleMeaningHe: "מספר הליפופים בצד היציאה של השנאי." },
  "U₁": { symbol: "U₁", nameHe: "מתח ראשוני", unitHe: "וולט (V)", simpleMeaningHe: "מתח הכניסה לשנאי." },
};

export function getExerciseAnalogy(exercise: FourStepExercise): string {
  switch (exercise.chapterId) {
    case "electrostatics":
      return "דמיין שדה חשמלי כמו רוח חזקה במגרש: ככל שהמטען (המפרש q) גדול יותר, הרוח (E) דוחפת אותו בכוח (F) חזק יותר.";
    case "ohms-law":
      return "תחשוב על צינור מים: המתח (U) הוא לחץ המים, הזרם (I) הוא קצב הזרימה, וההתנגדות (R) היא עד כמה הצינור צר וארוך.";
    case "dc-circuits":
      return "נגדים במקביל הם כמו פתיחת קופות נוספות בסופר — ככל שיש יותר מסלולים מקבילים, התור (ההתנגדות השקולה) קטן!";
    case "power-energy":
      return "הספק (W) הוא קצב שריפת הדלק ברגע זה; אנרגיה (kWh) היא סך הדלק שצרכת בנסיעה כולה; נצילות היא כמה באמת הגיע לגלגלים.";
    case "ac-circuits":
      return "ב-AC נגד וסליל לא מושכים באותו כיוון אלא ב-90° זה לזה — בדיוק כמו צעידה מזרחה ואז צפונה, לכן המרחק הכולל הוא פיתגורס.";
    case "three-phase":
      return "מערכת תלת-פאזית היא כמו 3 פועלים שדוחפים קרון בתורות חלקות (הפרש 120°) — כוכב (Y) מחלק מתח, משולש (Δ) מחלק זרם.";
    case "transients":
      return "טעינת קבל היא כמו מילוי דלי מים דרך ברז צר (נגד R): ככל שהדלי גדול יותר (C) או הברז צר יותר (R), לוקח יותר זמן (τ = R·C).";
    case "power-factor-drop":
      return "תחשוב על כוס בירה: הנוזל הוא ההספק הפעיל (P), הקצף הוא ההיגבי (Q), וכל הכוס היא המדומה (S). כופל הספק גבוה = יותר בירה, פחות קצף.";
    case "electromagnetism":
      return "שנאי הוא כמו תיבת הילוכים באופניים: כשמורידים מתח (פחות כריכות במשני), מקבלים יותר זרם (כוח) — וההספק הכולל נשמר.";
  }
}

export function getExerciseProgressiveHints(exercise: FourStepExercise): [string, string, string] {
  const correctFormula = exercise.formulaOptions.find((f) => f.isCorrect)?.formulaText ?? "";
  const correctUnit = exercise.unitTrapOptions.find((u) => u.isCorrect)?.labelHe ?? "";
  const correctIsolation = exercise.isolationOptions.find((i) => i.isCorrect)?.formulaText ?? correctFormula;

  return [
    `רמז 1 (איזו נוסחה?): חפש בדף הנוסחאות נוסחה שמכילה בדיוק את האותיות ${exercise.targets.map((t) => t.correctSymbol).join(", ")} ← זו הנוסחה ${correctFormula}.`,
    `רמז 2 (מלכודת יחידות): ${correctUnit}.`,
    `רמז 3 (בידוד הנעלם — טכניקת 2, 3, 6): סדר את הנוסחה כך ש-${exercise.unknownSymbol} יעמוד לבד ← ${correctIsolation}. (טיפ: בדוק תמיד עם 6 = 3 × 2 אם כופלים או מחלקים!).`,
  ];
}

export function getExerciseIsolationSteps(exercise: FourStepExercise): string[] {
  const baseFormula = exercise.formulaOptions.find((f) => f.isCorrect)?.formulaText ?? "";
  const isolated = exercise.isolationOptions.find((i) => i.isCorrect)?.formulaText ?? baseFormula;
  if (baseFormula === isolated) {
    return [baseFormula, `הנעלם ${exercise.unknownSymbol} כבר מבודד בצד שמאל!`];
  }
  return [
    baseFormula,
    `מבודדים את ${exercise.unknownSymbol} (החלפה באלכסון / כפל / שורש)`,
    isolated,
  ];
}
