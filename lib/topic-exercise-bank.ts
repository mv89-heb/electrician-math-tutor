import {
  ELECTRICAL_THEORY_CHAPTER_ORDER,
  type ElectricalTheoryChapterId,
} from "./electrical-theory-progress";

export type ExerciseDifficulty = 1 | 2 | 3;

export type DifficultyMeta = {
  level: ExerciseDifficulty;
  labelHe: string;
  badgeHe: string;
  descriptionHe: string;
  color: string;
};

export const DIFFICULTY_META: Record<ExerciseDifficulty, DifficultyMeta> = {
  1: {
    level: 1,
    labelHe: "בסיסי",
    badgeHe: "רמה 1 • בסיסי והבנה",
    descriptionHe: "הצבה ישירה, יחידות תקניות ובניית אינטואיציה",
    color: "#059669",
  },
  2: {
    level: 2,
    labelHe: "בינוני",
    badgeHe: "רמה 2 • יישום והמרות",
    descriptionHe: "בידוד נעלמים, המרות יחידות ומעגלים דו-שלביים",
    color: "#d97706",
  },
  3: {
    level: 3,
    labelHe: "מתקדם",
    badgeHe: "רמה 3 • מבחן רישוי",
    descriptionHe: "שאלות רב-שלביות, מלכודות יחידות ותרחישי שטח אמיתיים",
    color: "#dc2626",
  },
};

export type CommonMistakeItem = {
  wrongValue: number;
  messageHe: string;
};

export type TopicExercise = {
  id: string;
  chapterId: ElectricalTheoryChapterId;
  topicNumber: number;
  indexInTopic: number; // 1..50
  subtopicHe: string;
  difficulty: ExerciseDifficulty;
  titleHe: string;
  promptHe: string;
  analogyHintHe: string;
  formulaHintHe: string;
  expectedValue: number;
  correctUnit: string;
  unitOptions: string[];
  tolerancePct: number;
  solutionStepsHe: string[];
  commonMistakes: CommonMistakeItem[];
};

export type TopicExerciseEvaluation =
  | { status: "empty"; messageHe: string }
  | { status: "invalid"; messageHe: string }
  | { status: "correct"; messageHe: string }
  | { status: "wrong-unit"; messageHe: string }
  | { status: "wrong"; messageHe: string };

export const TOPIC_BANK_STORAGE_KEY = "sparky-topic-exercise-bank-v1";
export const TOPIC_BANK_EVENT = "sparky-topic-bank-updated";

export type TopicBankProgress = {
  version: 1;
  solvedIds: string[];
  updatedAt: number;
};

type RawExerciseInput = Omit<TopicExercise, "id" | "chapterId" | "topicNumber" | "indexInTopic">;

function round(val: number, decimals = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

function finalizeTopic(
  chapterId: ElectricalTheoryChapterId,
  topicNumber: number,
  rawList: RawExerciseInput[],
): TopicExercise[] {
  return rawList.map((item, idx) => ({
    ...item,
    id: `ch${topicNumber}-${String(idx + 1).padStart(2, "0")}`,
    chapterId,
    topicNumber,
    indexInTopic: idx + 1,
  }));
}

/* ============================================================================
   TOPIC 1: ELECTROSTATICS (50 exercises: 15 L1, 20 L2, 15 L3)
   ============================================================================ */
function buildChapter1(): TopicExercise[] {
  const list: RawExerciseInput[] = [];
  const sub1 = "מבנה האטום, יונים ומטען יסודי";
  const sub2 = "חוק קולון וכוח בין מטענים";
  const sub3 = "שדה חשמלי ממטען ומכוח";
  const sub4 = "סופרפוזיציה ונקודת אפס";

  // --- Level 1 (1..15) ---
  const ionCases: Array<[string, number, number]> = [
    ["יון אלומיניום", 13, 10],
    ["יון מגנזיום", 12, 10],
    ["יון חמצן", 8, 10],
    ["יון נתרן", 11, 10],
    ["יון חנקן", 7, 10],
  ];
  ionCases.forEach(([name, p, e], idx) => {
    const delta = Math.abs(p - e);
    const qC = round(delta * 1.6, 2); // in 10^-19 C -> ask in units of 10^-19 C or e
    list.push({
      subtopicHe: sub1,
      difficulty: 1,
      titleHe: `מטען ${name} (ביחידות 10⁻¹⁹ C)`,
      promptHe: `ל${name} יש ${p} פרוטונים ו-${e} אלקטרונים. מהו גודל המטען החשמלי שלו ביחידות של 10⁻¹⁹ C? (המטען היסודי e = 1.6 × 10⁻¹⁹ C)`,
      analogyHintHe: "כל פרוטון ואלקטרון מבטלים זה את זה — רק העודף (ΔN) נותן מטען נטו.",
      formulaHintHe: "|Q| = |N_p − N_e| · e",
      expectedValue: qC,
      correctUnit: "×10⁻¹⁹ C",
      unitOptions: ["×10⁻¹⁹ C", "C", "N", "N/C"],
      tolerancePct: 2,
      solutionStepsHe: [
        `ΔN = |${p} − ${e}| = ${delta} חלקיקים בעודף (${p > e ? "פרוטונים → קטיון +" : "אלקטרונים → אניון −"})`,
        `|Q| = ${delta} · 1.6 × 10⁻¹⁹ = ${qC} × 10⁻¹⁹ C`,
      ],
      commonMistakes: [
        { wrongValue: p + e, messageHe: "חיברת פרוטונים ואלקטרונים! הם מבטלים זה את זה — מחשבים הפרש ΔN = |N_p − N_e|." },
        { wrongValue: delta, messageHe: `מצאת את עודף החלקיקים (${delta}), אך שכחת לכפול במטען היסודי 1.6!` },
      ],
    });
    void idx;
  });

  const fieldBasic: Array<[number, number]> = [
    [10, 2],
    [24, 4],
    [45, 5],
    [18, 3],
    [60, 12],
  ];
  fieldBasic.forEach(([f, q]) => {
    const eVal = round(f / q, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 1,
      titleHe: `חישוב שדה חשמלי (F = ${f} N, q = ${q} C)`,
      promptHe: `בנקודה מסוימת פועל כוח חשמלי F = ${f} N על מטען בוחן q = ${q} C. מהי עוצמת השדה החשמלי E?`,
      analogyHintHe: "השדה E הוא 'עוצמת הרוח' לכל יחידת מפרש — מחלקים את הדחיפה הכוללת F בגודל המפרש q.",
      formulaHintHe: "E = F / q",
      expectedValue: eVal,
      correctUnit: "N/C",
      unitOptions: ["N/C", "N", "C", "V"],
      tolerancePct: 2,
      solutionStepsHe: [`E = F / q = ${f} / ${q} = ${eVal} N/C`],
      commonMistakes: [
        { wrongValue: f * q, messageHe: "כפלת F · q במקום לחלק! השדה הוא הכוח ליחידת מטען: E = F / q." },
      ],
    });
  });

  const forceFromField: Array<[number, number]> = [
    [50, 3],
    [120, 2],
    [80, 4],
    [200, 1.5],
    [150, 0.5],
  ];
  forceFromField.forEach(([eVal, q]) => {
    const f = round(eVal * q, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 1,
      titleHe: `כוח על מטען בשדה אחיד (E = ${eVal} N/C)`,
      promptHe: `מטען q = ${q} C מוצב בתוך שדה חשמלי אחיד בעוצמה E = ${eVal} N/C. מהו הכוח F הפועל על המטען?`,
      analogyHintHe: "ככל שהרוח (E) והמפרש (q) גדולים יותר, הדחיפה F גדלה כמכפלה: F = q · E.",
      formulaHintHe: "F = q · E",
      expectedValue: f,
      correctUnit: "N",
      unitOptions: ["N", "N/C", "C", "J"],
      tolerancePct: 2,
      solutionStepsHe: [`F = q · E = ${q} · ${eVal} = ${f} N`],
      commonMistakes: [
        { wrongValue: round(eVal / q, 2), messageHe: "חילקת במקום לכפול! הכוח שווה למטען כפול השדה: F = q · E." },
      ],
    });
  });

  // --- Level 2 (16..35) ---
  // 7 Coulomb force with µC and m/cm
  const coulombL2: Array<[number, number, number]> = [
    [2, 4, 0.2],
    [3, 5, 0.3],
    [4, 6, 0.4],
    [5, 8, 0.5],
    [2, 9, 0.3],
    [6, 6, 0.6],
    [10, 4, 0.2],
  ];
  coulombL2.forEach(([q1u, q2u, rM]) => {
    const f = round((9e9 * (q1u * 1e-6) * (q2u * 1e-6)) / (rM * rM), 2);
    const rCm = Math.round(rM * 100);
    list.push({
      subtopicHe: sub2,
      difficulty: 2,
      titleHe: `חוק קולון עם המרת µC ו-cm (r = ${rCm} cm)`,
      promptHe: `שני מטענים נקודתיים q₁ = ${q1u} µC ו-q₂ = ${q2u} µC נמצאים בריק במרחק r = ${rCm} cm זה מזה. חשבו את כוח הדחייה ביניהם (השתמשו ב-k = 9 × 10⁹ N·m²/C²).`,
      analogyHintHe: "זכרו להפוך סנטימטרים למטרים (÷100) לפני שמעלים בריבוע — כמו מרחק מהפנס במטרים!",
      formulaHintHe: "F = k · (q₁ · q₂) / r² (המירו µC→10⁻⁶ C ו-cm→m)",
      expectedValue: f,
      correctUnit: "N",
      unitOptions: ["N", "mN", "N/C", "C"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `המרות: q₁ = ${q1u}×10⁻⁶ C, q₂ = ${q2u}×10⁻⁶ C, r = ${rM} m`,
        `F = 9×10⁹ · (${q1u}×10⁻⁶ · ${q2u}×10⁻⁶) / ${rM}² = ${f} N`,
      ],
      commonMistakes: [
        { wrongValue: round((9e9 * (q1u * 1e-6) * (q2u * 1e-6)) / rM, 2), messageHe: "שכחת להעלות את המרחק r בריבוע (r²) במכנה!" },
        { wrongValue: round(f / 10000, 4), messageHe: "שכחת להמיר את המרחק מסנטימטרים למטרים (חלק ב-100 לפני הריבוע)!" },
      ],
    });
  });

  // 7 Point-charge electric field E = kQ/r² (in kN/C)
  const ePointL2: Array<[number, number]> = [
    [4, 2],
    [8, 2],
    [9, 3],
    [16, 4],
    [5, 0.5],
    [2, 0.5],
    [12, 3],
  ];
  ePointL2.forEach(([qUc, rM]) => {
    const eKnc = round((9e9 * (qUc * 1e-6)) / (rM * rM) / 1000, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 2,
      titleHe: `שדה ממטען נקודתי Q = ${qUc} µC במרחק ${rM} m`,
      promptHe: `מטען נקודתי Q = ${qUc} µC נמצא באוויר. מהי עוצמת השדה החשמלי E במרחק r = ${rM} m ממנו, ביחידות kN/C? (k = 9 × 10⁹)`,
      analogyHintHe: "השדה תלוי רק במקור הרוח (Q) ובמרחק בריבוע (r²) — לא צריך מפרש כדי למדוד את עוצמת הרוח.",
      formulaHintHe: "E = k · Q / r² (חלקו ב-1,000 לקבלת kN/C)",
      expectedValue: eKnc,
      correctUnit: "kN/C",
      unitOptions: ["kN/C", "N/C", "N", "µC"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `E = 9×10⁹ · (${qUc}×10⁻⁶) / ${rM}² = ${round(eKnc * 1000, 1)} N/C`,
        `ביחידות kN/C: ${eKnc} kN/C`,
      ],
      commonMistakes: [
        { wrongValue: round(eKnc * 1000, 1), messageHe: "חישבת ב-N/C! כדי לקבל kN/C יש לחלק ב-1,000." },
        { wrongValue: round((9e9 * (qUc * 1e-6)) / rM / 1000, 2), messageHe: "שכחת להעלות את המרחק r בריבוע במכנה!" },
      ],
    });
  });

  // 6 Inverse scaling / finding q from F & E with mN / µC
  const invFieldL2: Array<[number, number]> = [
    [15, 5000],
    [36, 9000],
    [24, 4000],
    [50, 10000],
    [12, 3000],
    [42, 6000],
  ];
  invFieldL2.forEach(([fMn, eNc]) => {
    const qUc = round(((fMn * 1e-3) / eNc) * 1e6, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 2,
      titleHe: `מציאת מטען q מכוח במילי-ניוטון (F = ${fMn} mN)`,
      promptHe: `על מטען בוחן הנמצא בשדה חשמלי E = ${eNc} N/C פועל כוח F = ${fMn} mN. מהו גודל המטען q במיקרו-קולון (µC)?`,
      analogyHintHe: "יודעים את עוצמת הדחיפה (F) ואת עוצמת הרוח (E) — לכן גודל המפרש הוא q = F / E.",
      formulaHintHe: "q = F / E (המירו mN→10⁻³ N, והתוצאה ל-µC בכפל ב-10⁶)",
      expectedValue: qUc,
      correctUnit: "µC",
      unitOptions: ["µC", "C", "mC", "N"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `F = ${fMn}×10⁻³ N`,
        `q = F / E = (${fMn}×10⁻³) / ${eNc} = ${qUc}×10⁻⁶ C = ${qUc} µC`,
      ],
      commonMistakes: [
        { wrongValue: round((fMn / eNc) * 1e6, 2), messageHe: "שכחת להמיר את הכוח ממילי-ניוטון (mN) לניוטון (×10⁻³)!" },
      ],
    });
  });

  // --- Level 3 (36..50) ---
  // 5 Find distance r from Coulomb force (root isolation!)
  const distL3: Array<[number, number, number]> = [
    [4, 9, 3.24],
    [2, 8, 1.44],
    [5, 5, 2.25],
    [4, 16, 0.64],
    [9, 4, 0.36],
  ];
  distL3.forEach(([q1u, q2u, fN]) => {
    const rM = round(Math.sqrt((9e9 * q1u * 1e-6 * q2u * 1e-6) / fN), 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 3,
      titleHe: `בידוד מרחק r מחוק קולון (F = ${fN} N)`,
      promptHe: `בין שני מטענים q₁ = ${q1u} µC ו-q₂ = ${q2u} µC פועל כוח דחייה F = ${fN} N. מהו המרחק r ביניהם במטרים? (k = 9 × 10⁹)`,
      analogyHintHe: "כאן הכוח נתון ומחפשים כמה התרחקנו מהפנס — מבודדים r² ואז מוציאים שורש ריבועי!",
      formulaHintHe: "r = √(k · q₁ · q₂ / F)",
      expectedValue: rM,
      correctUnit: "m",
      unitOptions: ["m", "cm", "m²", "N"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `r² = (9×10⁹ · ${q1u}×10⁻⁶ · ${q2u}×10⁻⁶) / ${fN} = ${round(rM * rM, 4)} m²`,
        `r = √(${round(rM * rM, 4)}) = ${rM} m`,
      ],
      commonMistakes: [
        { wrongValue: round(rM * rM, 4), messageHe: "חישבת את r² אך שכחת להוציא שורש ריבועי כדי לקבל את המרחק r!" },
      ],
    });
  });

  // 5 Zero-field point between two same-sign charges (Q1 at x=0, Q2 at x=d)
  const zeroFieldL3: Array<[number, number, number]> = [
    [4, 16, 0.9],
    [1, 9, 0.8],
    [4, 36, 1.2],
    [9, 25, 1.6],
    [1, 4, 0.6],
  ];
  zeroFieldL3.forEach(([q1u, q2u, dM]) => {
    // sqrt(q1)/x = sqrt(q2)/(d-x) => x = d * sqrt(q1) / (sqrt(q1) + sqrt(q2))
    const s1 = Math.sqrt(q1u);
    const s2 = Math.sqrt(q2u);
    const xM = round((dM * s1) / (s1 + s2), 2);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `נקודת איפוס שדה בין שני מטענים (d = ${dM} m)`,
      promptHe: `שני מטענים חיוביים q₁ = +${q1u} µC ו-q₂ = +${q2u} µC נמצאים במרחק d = ${dM} m זה מזה. באיזה מרחק x מהמטען הקטן q₁ השדה השקול שווה לאפס?`,
      analogyHintHe: "כמו למצוא נקודה שקטה בין שני מאווררים שנושבים אחד מול השני — הנקודה חייבת להיות קרובה יותר למאוורר החלש יותר!",
      formulaHintHe: "k·q₁/x² = k·q₂/(d−x)²  ⇒  √q₁ / x = √q₂ / (d − x)",
      expectedValue: xM,
      correctUnit: "m",
      unitOptions: ["m", "cm", "N/C", "µC"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `משווים שדות מנוגדים: q₁/x² = q₂/(d−x)²`,
        `מוציאים שורש: ${s1}/x = ${s2}/(${dM} − x)`,
        `${s1}·(${dM} − x) = ${s2}·x  ⇒  x = ${round(s1 * dM, 2)} / ${s1 + s2} = ${xM} m`,
      ],
      commonMistakes: [
        { wrongValue: round(dM - xM, 2), messageHe: "מצאת את המרחק מהמטען הגדול q₂ במקום מהמטען הקטן q₁! נקודת האפס תמיד קרובה יותר למטען הקטן." },
        { wrongValue: round((dM * q1u) / (q1u + q2u), 2), messageHe: "שכחת להוציא שורש מהמטענים! המרחק מופיע בריבוע ולכן היחס הוא √q₁ : √q₂." },
      ],
    });
  });

  // 5 Superposition of fields at midpoint between opposite charges (+Q and -Q)
  const superMidL3: Array<[number, number]> = [
    [2, 0.4],
    [5, 0.6],
    [4, 0.8],
    [8, 1.0],
    [6, 0.6],
  ];
  superMidL3.forEach(([qUc, dM]) => {
    const rHalf = dM / 2;
    const eEach = (9e9 * qUc * 1e-6) / (rHalf * rHalf);
    const eTotalKnc = round((2 * eEach) / 1000, 1);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `שדה שקול באמצע בין דיפול +${qUc} µC ו--${qUc} µC`,
      promptHe: `שני מטענים מנוגדים q₁ = +${qUc} µC ו-q₂ = −${qUc} µC מרוחקים d = ${dM} m זה מזה. מהי עוצמת השדה השקול E בדיוק בנקודת האמצע ביניהם (ב-kN/C)?`,
      analogyHintHe: "מטען חיובי דוחף החוצה (ימינה) ומטען שלילי מושך אליו (גם ימינה!) — שתי הרוחות פועלות באותו כיוון ולכן מתחברות!",
      formulaHintHe: "E_total = E₁ + E₂ = 2 · (k · |Q| / (d/2)²)",
      expectedValue: eTotalKnc,
      correctUnit: "kN/C",
      unitOptions: ["kN/C", "N/C", "N", "V"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `מרחק כל מטען מהאמצע: r = ${dM} / 2 = ${rHalf} m`,
        `שדה ממטען יחיד: E₁ = 9×10⁹ · ${qUc}×10⁻⁶ / ${rHalf}² = ${round(eEach / 1000, 1)} kN/C`,
        `שני השדות באותו כיוון (מהחיובי לשלילי): E_total = 2 · ${round(eEach / 1000, 1)} = ${eTotalKnc} kN/C`,
      ],
      commonMistakes: [
        { wrongValue: 0, messageHe: "השדות לא מתאפסים! המטענים מנוגדי סימן, ולכן בנקודת האמצע שניהם מצביעים לאותו כיוון ומתחברים." },
        { wrongValue: round(eEach / 1000, 1), messageHe: "חישבת את השדה רק ממטען אחד — שכחת להכפיל פי 2!" },
      ],
    });
  });

  return finalizeTopic("electrostatics", 1, list);
}

/* ============================================================================
   TOPIC 2: OHM'S LAW & CONDUCTORS (50 exercises: 15 L1, 20 L2, 15 L3)
   ============================================================================ */
function buildChapter2(): TopicExercise[] {
  const list: RawExerciseInput[] = [];
  const sub1 = "זרם חשמלי כקצב מעבר מטען (I = Q/t)";
  const sub2 = "חוק אוהם (U = I·R) ומוליכות (G)";
  const sub3 = "התנגדות מוליך (R = ρ·L/A) וצפיפות זרם";
  const sub4 = "השפעת טמפרטורה על התנגדות (α·ΔT)";

  // --- Level 1 (1..15) ---
  const ohmDirectI: Array<[string, number, number]> = [
    ["תנור חימום", 230, 23],
    ["נורת בקרה", 24, 12],
    ["ממסר פיקוד", 48, 16],
    ["סוללת מצבר", 12, 4],
    ["גוף חימום", 220, 44],
  ];
  ohmDirectI.forEach(([device, u, r]) => {
    const i = round(u / r, 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 1,
      titleHe: `חוק אוהם — מציאת זרם ב${device}`,
      promptHe: `${device} בעל התנגדות R = ${r} Ω מחובר למקור מתח U = ${u} V. מהו הזרם I הזורם בו?`,
      analogyHintHe: "צינור מים: הלחץ U דוחף את הזרם דרך הצינור R — ככל שהלחץ גדול יותר, הזרם גדול יותר: I = U / R.",
      formulaHintHe: "I = U / R",
      expectedValue: i,
      correctUnit: "A",
      unitOptions: ["A", "V", "Ω", "mA"],
      tolerancePct: 2,
      solutionStepsHe: [`I = U / R = ${u} / ${r} = ${i} A`],
      commonMistakes: [
        { wrongValue: u * r, messageHe: "כפלת U · R במקום לחלק! לפי חוק אוהם I = U / R." },
      ],
    });
  });

  const ohmDirectU: Array<[number, number]> = [
    [2, 15],
    [5, 12],
    [4, 25],
    [10, 23],
    [3, 16],
  ];
  ohmDirectU.forEach(([i, r]) => {
    const u = round(i * r, 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 1,
      titleHe: `חוק אוהם — מציאת מתח (I = ${i} A, R = ${r} Ω)`,
      promptHe: `דרך נגד R = ${r} Ω זורם זרם קבוע I = ${i} A. מהו המתח U הנופל על הנגד?`,
      analogyHintHe: "כדי לדחוף ספיקה I דרך צינור צר R, צריך לחץ משאבה U = I · R.",
      formulaHintHe: "U = I · R",
      expectedValue: u,
      correctUnit: "V",
      unitOptions: ["V", "A", "Ω", "W"],
      tolerancePct: 2,
      solutionStepsHe: [`U = I · R = ${i} · ${r} = ${u} V`],
      commonMistakes: [
        { wrongValue: round(r / i, 2), messageHe: "חילקת במקום לכפול! מפל המתח הוא U = I · R." },
      ],
    });
  });

  const chargeTimeL1: Array<[number, number]> = [
    [60, 10],
    [120, 20],
    [45, 9],
    [300, 60],
    [24, 4],
  ];
  chargeTimeL1.forEach(([q, t]) => {
    const i = round(q / t, 2);
    list.push({
      subtopicHe: sub1,
      difficulty: 1,
      titleHe: `זרם ממטען וזמן (Q = ${q} C, t = ${t} s)`,
      promptHe: `דרך חתך של מוליך עובר מטען Q = ${q} C במשך t = ${t} שניות. מהי עוצמת הזרם I?`,
      analogyHintHe: "ספיקת מים = כמה ליטרים עברו חלקי הזמן בשניות: I = Q / t.",
      formulaHintHe: "I = Q / t",
      expectedValue: i,
      correctUnit: "A",
      unitOptions: ["A", "C", "s", "V"],
      tolerancePct: 2,
      solutionStepsHe: [`I = Q / t = ${q} / ${t} = ${i} A`],
      commonMistakes: [
        { wrongValue: q * t, messageHe: "כפלת במקום לחלק! זרם הוא כמות מטען לשנייה: I = Q / t." },
      ],
    });
  });

  // --- Level 2 (16..35) ---
  // 7 Conductor resistance R = rho * L / A
  const wireCases: Array<[string, number, number, number]> = [
    ["נחושת", 0.0175, 100, 2.5],
    ["נחושת", 0.0175, 80, 1.5],
    ["נחושת", 0.0175, 120, 4],
    ["נחושת", 0.0175, 200, 6],
    ["אלומיניום", 0.028, 100, 10],
    ["אלומיניום", 0.028, 150, 16],
    ["ניכרום", 1.1, 10, 0.5],
  ];
  wireCases.forEach(([mat, rho, l, a]) => {
    const r = round((rho * l) / a, 3);
    list.push({
      subtopicHe: sub3,
      difficulty: 2,
      titleHe: `התנגדות מוליך ${mat} (L = ${l} m, A = ${a} mm²)`,
      promptHe: `חשבו את ההתנגדות של מוליך ${mat} (ρ = ${rho} Ω·mm²/m) באורך L = ${l} m ובשטח חתך A = ${a} mm².`,
      analogyHintHe: "צינור ארוך יותר (L) מקשה יותר; צינור רחב יותר (A) מקל יותר — לכן R = ρ · L / A.",
      formulaHintHe: "R = ρ · L / A",
      expectedValue: r,
      correctUnit: "Ω",
      unitOptions: ["Ω", "mΩ", "S", "m"],
      tolerancePct: 2.5,
      solutionStepsHe: [`R = ${rho} · (${l} / ${a}) = ${r} Ω`],
      commonMistakes: [
        { wrongValue: round(rho * l * a, 3), messageHe: "כפלת בשטח החתך A במקום לחלק בו! כבל עבה יותר מקטין התנגדות." },
      ],
    });
  });

  // 5 Unit conversion Ohm / Charge (mA, kΩ, minutes)
  const unitConvL2: Array<{ title: string; prompt: string; val: number; unit: string; opts: string[]; hint: string; steps: string[]; mistake: CommonMistakeItem }> = [
    {
      title: "חוק אוהם עם מילי-אמפר (mA)",
      prompt: "דרך נגד של 4 kΩ זורם זרם של 6 mA. מהו המתח U על הנגד בוולט?",
      val: 24,
      unit: "V",
      opts: ["V", "mV", "kV", "A"],
      hint: "המירו 4 kΩ = 4,000 Ω ו-6 mA = 0.006 A (טיפ: kΩ × mA = V ישירות!).",
      steps: ["U = (6×10⁻³ A) · (4×10³ Ω) = 24 V"],
      mistake: { wrongValue: 24000, messageHe: "שכחת להמיר mA לאמפר (÷1000) — קילו כפול מילי מצטמצמים!" },
    },
    {
      title: "מטען חשמלי בזמן בדקות",
      prompt: "דרך נורה זורם זרם של 2.5 A במשך 4 דקות. כמה קולון (C) עברו בנורה?",
      val: 600,
      unit: "C",
      opts: ["C", "A", "s", "Ah"],
      hint: "זכרו! בנוסחה Q = I · t הזמן חייב להיות בשניות (4 דקות × 60 = 240 s).",
      steps: ["t = 4 × 60 = 240 s", "Q = I · t = 2.5 · 240 = 600 C"],
      mistake: { wrongValue: 10, messageHe: "הצבת 4 דקות ישירות במקום להמיר לשניות (×60)!" },
    },
    {
      title: "מציאת התנגדות ב-kΩ ממילי-אמפר",
      prompt: "ספק של 12 V מזרים 15 mA דרך נגד הגנה. מהי התנגדות הנגד באוהם (Ω)?",
      val: 800,
      unit: "Ω",
      opts: ["Ω", "kΩ", "mA", "V"],
      hint: "המירו 15 mA = 0.015 A ואז R = U / I.",
      steps: ["I = 15 mA = 0.015 A", "R = 12 / 0.015 = 800 Ω"],
      mistake: { wrongValue: 0.8, messageHe: "חילקת ב-15 במקום ב-0.015 A (התוצאה 0.8 היא ב-kΩ, כלומר 800 Ω)!" },
    },
    {
      title: "חישוב מוליכות חשמלית (G)",
      prompt: "מהי המוליכות החשמלית G (בסימנס) של נגד שהתנגדותו R = 25 Ω?",
      val: 0.04,
      unit: "S",
      opts: ["S", "Ω", "A", "V"],
      hint: "מוליכות היא בדיוק ההופכי של התנגדות: G = 1 / R.",
      steps: ["G = 1 / R = 1 / 25 = 0.04 S"],
      mistake: { wrongValue: 25, messageHe: "מוליכות היא ההופכי של ההתנגדות: G = 1 / R." },
    },
    {
      title: "צפיפות זרם במוליך (J = I / A)",
      prompt: "במוליך נחושת בשטח חתך A = 2.5 mm² זורם זרם I = 15 A. מהי צפיפות הזרם J (ב-A/mm²)?",
      val: 6,
      unit: "A/mm²",
      opts: ["A/mm²", "A", "mm²", "Ω"],
      hint: "צפיפות זרם = כמה אמפר נדחסים בכל 1 ממ״ר של הצינור: J = I / A.",
      steps: ["J = I / A = 15 / 2.5 = 6 A/mm²"],
      mistake: { wrongValue: 37.5, messageHe: "כפלת I · A במקום לחלק! צפיפות זרם היא I / A." },
    },
  ];
  unitConvL2.forEach((c) => {
    list.push({
      subtopicHe: sub2,
      difficulty: 2,
      titleHe: c.title,
      promptHe: c.prompt,
      analogyHintHe: "בדיוק כמו במים — ודאו שכל הגדלים באותן יחידות (אמפר, וולט, אוהם, שניות) לפני החישוב.",
      formulaHintHe: c.hint,
      expectedValue: c.val,
      correctUnit: c.unit,
      unitOptions: c.opts,
      tolerancePct: 2,
      solutionStepsHe: c.steps,
      commonMistakes: [c.mistake],
    });
  });

  // 8 Isolating L or A from R = rho * L / A
  const wireIsoL2: Array<{ mode: "L" | "A"; rho: number; l: number; a: number }> = [
    { mode: "L", rho: 0.0175, l: 100, a: 2.5 },
    { mode: "L", rho: 0.0175, l: 200, a: 4 },
    { mode: "L", rho: 0.028, l: 50, a: 10 },
    { mode: "L", rho: 0.0175, l: 150, a: 1.5 },
    { mode: "A", rho: 0.0175, l: 100, a: 2.5 },
    { mode: "A", rho: 0.0175, l: 160, a: 4 },
    { mode: "A", rho: 0.028, l: 200, a: 16 },
    { mode: "A", rho: 0.0175, l: 240, a: 6 },
  ];
  wireIsoL2.forEach(({ mode, rho, l, a }) => {
    const r = round((rho * l) / a, 3);
    const mat = rho === 0.0175 ? "נחושת" : "אלומיניום";
    if (mode === "L") {
      list.push({
        subtopicHe: sub3,
        difficulty: 2,
        titleHe: `מציאת אורך כבל ${mat} מהתנגדות (R = ${r} Ω)`,
        promptHe: `נמדדה התנגדות R = ${r} Ω לסליל כבל ${mat} (ρ = ${rho} Ω·mm²/m) בשטח חתך A = ${a} mm². מהו אורך הכבל L במטרים?`,
        analogyHintHe: "מבודדים את אורך הצינור: ככל שההתנגדות גבוהה יותר או הצינור רחב יותר, כך האורך גדול יותר: L = R·A / ρ.",
        formulaHintHe: "L = (R · A) / ρ",
        expectedValue: l,
        correctUnit: "m",
        unitOptions: ["m", "mm²", "Ω", "cm"],
        tolerancePct: 2.5,
        solutionStepsHe: [`L = (R · A) / ρ = (${r} · ${a}) / ${rho} = ${l} m`],
        commonMistakes: [
          { wrongValue: round((r * rho) / a, 4), messageHe: "הפכת את בידוד הנוסחה! מכפילים ב-A ומחלקים ב-ρ: L = R·A/ρ." },
        ],
      });
    } else {
      list.push({
        subtopicHe: sub3,
        difficulty: 2,
        titleHe: `מציאת שטח חתך כבל ${mat} מהתנגדות (R = ${r} Ω)`,
        promptHe: `מוליך ${mat} (ρ = ${rho} Ω·mm²/m) באורך L = ${l} m הוא בעל התנגדות R = ${r} Ω. מהו שטח החתך A שלו בממ״ר?`,
        analogyHintHe: "התנגדות קטנה דורשת צינור רחב יותר — מחליפים באלכסון בין A ל-R: A = ρ·L / R.",
        formulaHintHe: "A = (ρ · L) / R",
        expectedValue: a,
        correctUnit: "mm²",
        unitOptions: ["mm²", "m", "Ω", "A"],
        tolerancePct: 2.5,
        solutionStepsHe: [`A = (ρ · L) / R = (${rho} · ${l}) / ${r} = ${a} mm²`],
        commonMistakes: [
          { wrongValue: round((r * l) / rho, 1), messageHe: "הפכת מונה ומכנה! שטח החתך הוא A = ρ · L / R." },
        ],
      });
    }
  });

  // --- Level 3 (36..50) ---
  // 7 Temperature dependence R_T = R0 * (1 + alpha * dT)
  const tempCases: Array<[number, number, number]> = [
    [10, 20, 70],
    [25, 20, 120],
    [50, 20, 80],
    [40, 20, 100],
    [100, 20, 70],
    [20, 20, 145],
    [80, 20, 95],
  ];
  tempCases.forEach(([r0, t1, t2]) => {
    const alpha = 0.004;
    const dT = t2 - t1;
    const rT = round(r0 * (1 + alpha * dT), 2);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `התחממות ליפוף נחושת מ-${t1}°C ל-${t2}°C`,
      promptHe: `התנגדות ליפוף מנוע מנחושת (α = 0.004 1/°C) בטמפרטורה ${t1}°C היא R₀ = ${r0} Ω. מה תהיה ההתנגדות לאחר שיתחמם לטמפרטורה של ${t2}°C?`,
      analogyHintHe: "במתכות, חום גורם לאטומים לרעוד חזק יותר — כמו קהל צפוף שמתחיל לרקוד ומפריע יותר לזרימה (ההתנגדות עולה!).",
      formulaHintHe: "R_T = R₀ · [1 + α · (T₂ − T₁)]",
      expectedValue: rT,
      correctUnit: "Ω",
      unitOptions: ["Ω", "°C", "A", "S"],
      tolerancePct: 2,
      solutionStepsHe: [
        `ΔT = ${t2} − ${t1} = ${dT}°C`,
        `R_T = ${r0} · (1 + 0.004 · ${dT}) = ${r0} · ${round(1 + alpha * dT, 3)} = ${rT} Ω`,
      ],
      commonMistakes: [
        { wrongValue: round(r0 * (1 + alpha * t2), 2), messageHe: "הצבת את T₂ במקום את הפרש הטמפרטורות ΔT = T₂ − T₁!" },
        { wrongValue: round(r0 * alpha * dT, 2), messageHe: "חישבת רק את התוספת ΔR — שכחת להוסיף את R₀ המקורית!" },
      ],
    });
  });

  // 4 Find temperature rise ΔT from R1 & R2 (classic motor winding test!)
  const tempRiseCases: Array<[number, number]> = [
    [20, 24],
    [50, 62],
    [10, 12.8],
    [25, 30],
  ];
  tempRiseCases.forEach(([r1, r2]) => {
    const alpha = 0.004;
    const dT = round((r2 / r1 - 1) / alpha, 1);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `בדיקת התחממות מנוע ממדידת התנגדות (${r1} Ω → ${r2} Ω)`,
      promptHe: `לפני הפעלה נמדדה לליפוף נחושת (α = 0.004 1/°C) התנגדות R₁ = ${r1} Ω, ולאחר שעה של עבודה נמדדה R₂ = ${r2} Ω. בכמה מעלות (°C) עלתה הטמפרטורה ΔT?`,
      analogyHintHe: "העלייה באחוזי ההתנגדות מגלה בדיוק כמה הליפוף התחמם בפנים בלי להכניס מדחום!",
      formulaHintHe: "ΔT = (R₂ − R₁) / (R₁ · α)",
      expectedValue: dT,
      correctUnit: "°C",
      unitOptions: ["°C", "Ω", "A", "%"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `ΔR / R₁ = (${r2} − ${r1}) / ${r1} = ${round((r2 - r1) / r1, 3)}`,
        `ΔT = ${round((r2 - r1) / r1, 3)} / 0.004 = ${dT}°C`,
      ],
      commonMistakes: [
        { wrongValue: round((r2 - r1) / alpha, 1), messageHe: "שכחת לחלק בהתנגדות ההתחלתית R₁!" },
      ],
    });
  });

  // 4 Two-way cable loop resistance & voltage drop via Ohm's law
  const loopCases: Array<[number, number, number]> = [
    [50, 2.5, 16],
    [40, 1.5, 10],
    [80, 4, 20],
    [100, 6, 25],
  ];
  loopCases.forEach(([lOneWay, area, current]) => {
    const rLoop = (0.0175 * (2 * lOneWay)) / area;
    const dropV = round(current * rLoop, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 3,
      titleHe: `מפל מתח בכבל דו-גידי הלוך-ושוב (${lOneWay} m, ${area} mm²)`,
      promptHe: `צרכן חד-פאזי מרוחק L = ${lOneWay} m מהלוח ומוזן בכבל נחושת דו-גידי (פאזה + אפס, ρ = 0.0175) בשטח חתך A = ${area} mm² בזרם I = ${current} A. מהו מפל המתח הכולל על הכבל (הלוך ושוב)?`,
      analogyHintHe: "במעגל מים סגור המים עוברים גם הלוך וגם חזור — לכן אורך הצינור הכולל הוא 2·L!",
      formulaHintHe: "R_loop = ρ · (2·L) / A  ⇒  ΔU = I · R_loop",
      expectedValue: dropV,
      correctUnit: "V",
      unitOptions: ["V", "Ω", "A", "%"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `אורך המוליכים הלוך-ושוב: L_total = 2 · ${lOneWay} = ${2 * lOneWay} m`,
        `R_loop = 0.0175 · ${2 * lOneWay} / ${area} = ${round(rLoop, 3)} Ω`,
        `ΔU = I · R_loop = ${current} · ${round(rLoop, 3)} = ${dropV} V`,
      ],
      commonMistakes: [
        { wrongValue: round(dropV / 2, 2), messageHe: "שכחת להכפיל את האורך פי 2! בחד-פאזי הזרם עובר גם בפאזה (הלוך) וגם באפס (חזור)." },
      ],
    });
  });

  return finalizeTopic("ohms-law", 2, list);
}

/* ============================================================================
   TOPIC 3: DC CIRCUITS & KIRCHHOFF (50 exercises: 15 L1, 20 L2, 15 L3)
   ============================================================================ */
function buildChapter3(): TopicExercise[] {
  const list: RawExerciseInput[] = [];
  const sub1 = "חיבור טורי ומחלק מתח";
  const sub2 = "חיבור מקבילי ומחלק זרם";
  const sub3 = "מעגלים מעורבים וקירכהוף";
  const sub4 = "כא״מ, התנגדות פנימית וגשר ויטסטון";

  // --- Level 1 (1..15) ---
  // 5 Series R_total
  const seriesL1: Array<[number, number, number]> = [
    [10, 20, 30],
    [15, 25, 10],
    [4, 6, 12],
    [100, 150, 250],
    [8, 12, 20],
  ];
  seriesL1.forEach(([r1, r2, r3]) => {
    const rt = r1 + r2 + r3;
    list.push({
      subtopicHe: sub1,
      difficulty: 1,
      titleHe: `התנגדות שקולה בטור (${r1}, ${r2}, ${r3} Ω)`,
      promptHe: `שלושה נגדים R₁ = ${r1} Ω, R₂ = ${r2} Ω ו-R₃ = ${r3} Ω מחוברים בטור. מהי ההתנגדות השקולה R_T?`,
      analogyHintHe: "שלושה מחסומים בזה אחר זה על אותו כביש — העיכובים פשוט מתחברים!",
      formulaHintHe: "R_T = R₁ + R₂ + R₃",
      expectedValue: rt,
      correctUnit: "Ω",
      unitOptions: ["Ω", "A", "V", "kΩ"],
      tolerancePct: 2,
      solutionStepsHe: [`R_T = ${r1} + ${r2} + ${r3} = ${rt} Ω`],
      commonMistakes: [],
    });
  });

  // 5 Parallel pair R_total
  const parL1: Array<[number, number]> = [
    [6, 3],
    [10, 10],
    [12, 4],
    [20, 5],
    [30, 15],
  ];
  parL1.forEach(([r1, r2]) => {
    const rt = round((r1 * r2) / (r1 + r2), 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 1,
      titleHe: `שני נגדים במקביל (${r1} Ω || ${r2} Ω)`,
      promptHe: `שני נגדים R₁ = ${r1} Ω ו-R₂ = ${r2} Ω מחוברים במקביל. מהי ההתנגדות השקולה R_T?`,
      analogyHintHe: "פתיחת קופה שנייה בסופר תמיד מקטינה את התור — R_T חייב להיות קטן מהנגד הקטן ביותר!",
      formulaHintHe: "R_T = (R₁ · R₂) / (R₁ + R₂)",
      expectedValue: rt,
      correctUnit: "Ω",
      unitOptions: ["Ω", "A", "V", "S"],
      tolerancePct: 2,
      solutionStepsHe: [`R_T = (${r1} · ${r2}) / (${r1} + ${r2}) = ${r1 * r2} / ${r1 + r2} = ${rt} Ω`],
      commonMistakes: [
        { wrongValue: r1 + r2, messageHe: "חיברת את הנגדים כאילו הם בטור! במקביל התוצאה תמיד קטנה מכל נגד בודד." },
      ],
    });
  });

  // 5 KCL at a junction
  const kclL1: Array<[number, number, number]> = [
    [12, 5, 4],
    [20, 8, 7],
    [15, 6, 3],
    [30, 12, 10],
    [18, 9, 4],
  ];
  kclL1.forEach(([iIn, i1, i2]) => {
    const i3 = iIn - i1 - i2;
    list.push({
      subtopicHe: sub3,
      difficulty: 1,
      titleHe: `חוק קירכהוף לזרמים בצומת (I_in = ${iIn} A)`,
      promptHe: `לצומת במעגל נכנס זרם ראשי I = ${iIn} A ומתפצל לשלושה ענפים. בענף הראשון זורמים ${i1} A ובשני ${i2} A. מהו הזרם בענף השלישי?`,
      analogyHintHe: "צומת כבישים: מספר הרכבים שנכנסים לצומת חייב להיות שווה למספר שיוצאים ממנו!",
      formulaHintHe: "I_in = I₁ + I₂ + I₃",
      expectedValue: i3,
      correctUnit: "A",
      unitOptions: ["A", "V", "Ω", "mA"],
      tolerancePct: 2,
      solutionStepsHe: [`I₃ = ${iIn} − (${i1} + ${i2}) = ${i3} A`],
      commonMistakes: [
        { wrongValue: iIn + i1 + i2, messageHe: "חיברת את כל הזרמים במקום לחסר מהזרם הנכנס!" },
      ],
    });
  });

  // --- Level 2 (16..35) ---
  // 7 Voltage divider
  const vDivL2: Array<[number, number, number]> = [
    [24, 4, 8],
    [30, 10, 20],
    [60, 15, 45],
    [120, 20, 40],
    [48, 6, 18],
    [100, 30, 70],
    [36, 3, 9],
  ];
  vDivL2.forEach(([u, r1, r2]) => {
    const u2 = round((u * r2) / (r1 + r2), 2);
    list.push({
      subtopicHe: sub1,
      difficulty: 2,
      titleHe: `מחלק מתח (U = ${u} V, R₁ = ${r1} Ω, R₂ = ${r2} Ω)`,
      promptHe: `נגד R₁ = ${r1} Ω ונגד R₂ = ${r2} Ω מחוברים בטור למקור מתח U = ${u} V. מהו המתח הנופל על R₂?`,
      analogyHintHe: "בטור המתח מתחלק לפי גודל המכשול — הנגד הגדול יותר 'גוזל' חלק גדול יותר מלחץ המשאבה.",
      formulaHintHe: "U₂ = U · R₂ / (R₁ + R₂)",
      expectedValue: u2,
      correctUnit: "V",
      unitOptions: ["V", "A", "Ω", "W"],
      tolerancePct: 2,
      solutionStepsHe: [
        `R_T = ${r1} + ${r2} = ${r1 + r2} Ω`,
        `U₂ = ${u} · (${r2} / ${r1 + r2}) = ${u2} V`,
      ],
      commonMistakes: [
        { wrongValue: round((u * r1) / (r1 + r2), 2), messageHe: "חישבת את המתח על R₁ במקום על R₂!" },
      ],
    });
  });

  // 7 Current divider
  const iDivL2: Array<[number, number, number]> = [
    [12, 4, 12],
    [15, 6, 12],
    [20, 5, 15],
    [18, 3, 6],
    [24, 8, 16],
    [10, 2, 8],
    [30, 10, 20],
  ];
  iDivL2.forEach(([iT, r1, r2]) => {
    const i1 = round((iT * r2) / (r1 + r2), 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 2,
      titleHe: `מחלק זרם (I_T = ${iT} A, R₁ = ${r1} Ω || R₂ = ${r2} Ω)`,
      promptHe: `זרם כולל I_T = ${iT} A מתפצל לשני נגדים מקבילים R₁ = ${r1} Ω ו-R₂ = ${r2} Ω. מהו הזרם הזורם דרך R₁?`,
      analogyHintHe: "הזרם מעדיף את הקופה המהירה יותר (ההתנגדות הקטנה יותר) — לכן במונה מופיע הנגד הנגדי R₂!",
      formulaHintHe: "I₁ = I_T · R₂ / (R₁ + R₂)",
      expectedValue: i1,
      correctUnit: "A",
      unitOptions: ["A", "V", "Ω", "mA"],
      tolerancePct: 2,
      solutionStepsHe: [`I₁ = ${iT} · ${r2} / (${r1} + ${r2}) = ${i1} A`],
      commonMistakes: [
        { wrongValue: round((iT * r1) / (r1 + r2), 2), messageHe: "שמת את R₁ במונה במקום את הנגד הנגדי R₂! הענף עם ההתנגדות הקטנה מקבל את הזרם הגדול יותר." },
      ],
    });
  });

  // 6 Mixed circuit R_T: R1 + (R2 || R3)
  const mixedL2: Array<[number, number, number]> = [
    [4, 6, 3],
    [5, 10, 10],
    [7, 12, 4],
    [8, 20, 5],
    [10, 30, 15],
    [6, 12, 12],
  ];
  mixedL2.forEach(([r1, r2, r3]) => {
    const rPar = (r2 * r3) / (r2 + r3);
    const rt = round(r1 + rPar, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 2,
      titleHe: `מעגל מעורב: ${r1} Ω בטור עם (${r2} Ω || ${r3} Ω)`,
      promptHe: `נגד R₁ = ${r1} Ω מחובר בטור לקבוצה מקבילית של R₂ = ${r2} Ω ו-R₃ = ${r3} Ω. מהי ההתנגדות השקולה R_T?`,
      analogyHintHe: "כביש עם מחסום ראשי R₁ ואז שני נתיבים מקבילים — מחשבים קודם את שתי הקופות המקבילות ואז מחברים ל-R₁.",
      formulaHintHe: "R_T = R₁ + (R₂ · R₃) / (R₂ + R₃)",
      expectedValue: rt,
      correctUnit: "Ω",
      unitOptions: ["Ω", "A", "V", "kΩ"],
      tolerancePct: 2,
      solutionStepsHe: [
        `R₂||R₃ = (${r2} · ${r3}) / (${r2} + ${r3}) = ${round(rPar, 2)} Ω`,
        `R_T = ${r1} + ${round(rPar, 2)} = ${rt} Ω`,
      ],
      commonMistakes: [
        { wrongValue: r1 + r2 + r3, messageHe: "חיברת את שלושת הנגדים בטור! R₂ ו-R₃ מחוברים במקביל." },
      ],
    });
  });

  // --- Level 3 (36..50) ---
  // 5 Mixed circuit branch current I2
  const mixedIL3: Array<[number, number, number, number]> = [
    [24, 4, 6, 3],
    [40, 5, 10, 10],
    [60, 7, 12, 4],
    [48, 8, 20, 5],
    [100, 10, 30, 15],
  ];
  mixedIL3.forEach(([u, r1, r2, r3]) => {
    const rPar = (r2 * r3) / (r2 + r3);
    const rt = r1 + rPar;
    const iT = u / rt;
    const uPar = u - iT * r1;
    const i2 = round(uPar / r2, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 3,
      titleHe: `זרם בענף פנימי במעגל מעורב (U = ${u} V)`,
      promptHe: `מעגל מוזן ממתח U = ${u} V: נגד R₁ = ${r1} Ω בטור עם (R₂ = ${r2} Ω || R₃ = ${r3} Ω). חשבו את הזרם I₂ הזורם דרך R₂.`,
      analogyHintHe: "קודם מוצאים כמה מכוניות עוברות במחסום הראשי (I_T), בודקים כמה לחץ נשאר אחריו (U_par), ואז מחלקים ב-R₂.",
      formulaHintHe: "R_T → I_T = U/R_T → U_par = U − I_T·R₁ → I₂ = U_par / R₂",
      expectedValue: i2,
      correctUnit: "A",
      unitOptions: ["A", "V", "Ω", "W"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `R_T = ${r1} + ${round(rPar, 2)} = ${round(rt, 2)} Ω`,
        `I_T = ${u} / ${round(rt, 2)} = ${round(iT, 2)} A`,
        `U_par = ${u} − ${round(iT, 2)}·${r1} = ${round(uPar, 2)} V  ⇒  I₂ = ${round(uPar, 2)} / ${r2} = ${i2} A`,
      ],
      commonMistakes: [
        { wrongValue: round(u / r2, 2), messageHe: "הנחת שכל מתח המקור נופל על R₂ — שכחת את מפל המתח על הנגד הטורי R₁!" },
      ],
    });
  });

  // 5 Real voltage source (EMF E, internal resistance r, load R_L)
  const emfL3: Array<[number, number, number]> = [
    [12, 0.5, 5.5],
    [24, 1, 11],
    [12, 0.2, 3.8],
    [48, 2, 22],
    [15, 0.5, 4.5],
  ];
  emfL3.forEach(([eV, rInt, rLoad]) => {
    const i = eV / (rInt + rLoad);
    const uTerm = round(eV - i * rInt, 2);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `מתח הדקים של מצבר ממשי (E = ${eV} V, r = ${rInt} Ω)`,
      promptHe: `מצבר בעל כא״מ E = ${eV} V והתנגדות פנימית r = ${rInt} Ω מזין עומס R_L = ${rLoad} Ω. מהו מתח ההדקים U הנמדד על המצבר בעומס?`,
      analogyHintHe: "המסנן הפנימי במשאבה (r) גוזל לחץ פנימי I·r — לכן מתח ההדקים ביציאה תמיד קטן מהכא״מ E!",
      formulaHintHe: "I = E / (r + R_L)  ⇒  U = E − I · r",
      expectedValue: uTerm,
      correctUnit: "V",
      unitOptions: ["V", "A", "Ω", "W"],
      tolerancePct: 2,
      solutionStepsHe: [
        `I = ${eV} / (${rInt} + ${rLoad}) = ${round(i, 2)} A`,
        `U = E − I·r = ${eV} − ${round(i, 2)}·${rInt} = ${uTerm} V`,
      ],
      commonMistakes: [
        { wrongValue: eV, messageHe: "נתת את הכא״מ בריקם — בעומס יש נפילת מתח פנימית I·r!" },
      ],
    });
  });

  // 5 Balanced Wheatstone bridge (find Rx = R2 * R3 / R1)
  const wheatL3: Array<[number, number, number]> = [
    [100, 200, 150],
    [50, 150, 80],
    [250, 500, 120],
    [40, 120, 60],
    [100, 350, 200],
  ];
  wheatL3.forEach(([r1, r2, r3]) => {
    const rx = round((r2 * r3) / r1, 2);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `גשר ויטסטון מאוזן (R₁ = ${r1} Ω, R₂ = ${r2} Ω, R₃ = ${r3} Ω)`,
      promptHe: `בגשר ויטסטון מאוזן (הגלוונומטר מראה 0 A) נתונים R₁ = ${r1} Ω, R₂ = ${r2} Ω ו-R₃ = ${r3} Ω. מהו ערך הנגד הנעלם R_x (שמול R₁)?`,
      analogyHintHe: "כשהלחץ משני צידי הגשר זהה — אין זרימה באמצע! זה קורה כשהיחסים באלכסון שווים: R₁·R_x = R₂·R₃.",
      formulaHintHe: "R₁ · R_x = R₂ · R₃  ⇒  R_x = (R₂ · R₃) / R₁",
      expectedValue: rx,
      correctUnit: "Ω",
      unitOptions: ["Ω", "A", "V", "kΩ"],
      tolerancePct: 2,
      solutionStepsHe: [`R_x = (${r2} · ${r3}) / ${r1} = ${rx} Ω`],
      commonMistakes: [
        { wrongValue: round((r1 * r3) / r2, 2), messageHe: "בלבלת את זוגות האלכסון! בגשר מאוזן מכפלות האלכסונים שוות: R₁·R_x = R₂·R₃." },
      ],
    });
  });

  return finalizeTopic("dc-circuits", 3, list);
}

/* ============================================================================
   TOPIC 4: POWER, ENERGY, JOULE HEAT & EFFICIENCY (50: 15 L1, 20 L2, 15 L3)
   ============================================================================ */
function buildChapter4(): TopicExercise[] {
  const list: RawExerciseInput[] = [];
  const sub1 = "הספק חשמלי (P = U·I = I²R = U²/R)";
  const sub2 = "אנרגיה (kWh), ג׳אול ועלות חשמל";
  const sub3 = "חוק ג׳אול והפסדי חום בכבלים";
  const sub4 = "נצילות מנועים וחימום מים בדוד";

  // --- Level 1 (1..15) ---
  const pBasic: Array<[string, number, number]> = [
    ["קומקום חשמלי", 230, 10],
    ["מגהץ", 230, 8],
    ["מטען DC", 24, 5],
    ["מפזר חום", 230, 12],
    ["פנס LED תעשייתי", 48, 3],
  ];
  pBasic.forEach(([dev, u, i]) => {
    const p = round(u * i, 1);
    list.push({
      subtopicHe: sub1,
      difficulty: 1,
      titleHe: `הספק של ${dev} (U = ${u} V, I = ${i} A)`,
      promptHe: `${dev} פועל במתח U = ${u} V וצורך זרם I = ${i} A. מהו ההספק החשמלי P בוואט?`,
      analogyHintHe: "הספק = לחץ המשאבה כפול ספיקת המים: P = U · I.",
      formulaHintHe: "P = U · I",
      expectedValue: p,
      correctUnit: "W",
      unitOptions: ["W", "kW", "kWh", "A"],
      tolerancePct: 2,
      solutionStepsHe: [`P = U · I = ${u} · ${i} = ${p} W`],
      commonMistakes: [
        { wrongValue: round(u / i, 2), messageHe: "חילקת U / I — זו ההתנגדות R, לא ההספק! ההספק הוא P = U · I." },
      ],
    });
  });

  const kwhBasic: Array<[number, number]> = [
    [2, 3],
    [1.5, 4],
    [3, 5],
    [2.5, 2],
    [0.5, 8],
  ];
  kwhBasic.forEach(([pKw, hrs]) => {
    const w = round(pKw * hrs, 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 1,
      titleHe: `אנרגיה בקוט״ש (${pKw} kW למשך ${hrs} שעות)`,
      promptHe: `מכשיר בהספק ${pKw} kW פועל במשך ${hrs} שעות. כמה אנרגיה (kWh) הוא צרך?`,
      analogyHintHe: "קצב צריכת הדלק (kW) כפול משך הנסיעה (שעות) = סך הדלק שנשרף (kWh).",
      formulaHintHe: "W = P(kW) · t(h)",
      expectedValue: w,
      correctUnit: "kWh",
      unitOptions: ["kWh", "kW", "W", "J"],
      tolerancePct: 2,
      solutionStepsHe: [`W = ${pKw} kW · ${hrs} h = ${w} kWh`],
      commonMistakes: [],
    });
  });

  const jouleL1: Array<[number, number]> = [
    [5, 4],
    [10, 2],
    [6, 5],
    [8, 3],
    [4, 10],
  ];
  jouleL1.forEach(([i, r]) => {
    const p = i * i * r;
    list.push({
      subtopicHe: sub3,
      difficulty: 1,
      titleHe: `הספק הפסדי חום I²·R (I = ${i} A, R = ${r} Ω)`,
      promptHe: `דרך נגד R = ${r} Ω זורם זרם I = ${i} A. מהו הספק החום המתפתח בנגד?`,
      analogyHintHe: "חיכוך החום תלוי בריבוע הזרם (I²) — לכן חשוב לא לשכוח להעלות את I בריבוע!",
      formulaHintHe: "P = I² · R",
      expectedValue: p,
      correctUnit: "W",
      unitOptions: ["W", "J", "Ω", "V"],
      tolerancePct: 2,
      solutionStepsHe: [`P = ${i}² · ${r} = ${i * i} · ${r} = ${p} W`],
      commonMistakes: [
        { wrongValue: i * r, messageHe: "חישבת I · R (שזה מתח) במקום I² · R! אל תשכח להעלות את הזרם בריבוע." },
      ],
    });
  });

  // --- Level 2 (16..35) ---
  // 5 Current from Power in kW
  const iFromP: Array<[number, number]> = [
    [2.3, 230],
    [3.45, 230],
    [1.15, 230],
    [4.6, 230],
    [0.92, 230],
  ];
  iFromP.forEach(([pKw, u]) => {
    const i = round((pKw * 1000) / u, 2);
    list.push({
      subtopicHe: sub1,
      difficulty: 2,
      titleHe: `זרם עבודה של צרכן ${pKw} kW ברשת ${u} V`,
      promptHe: `דוד/מכשיר חימום בהספק ${pKw} kW מחובר לרשת חד-פאזית ${u} V. מהו הזרם I שהוא צורך?`,
      analogyHintHe: "המירו קודם קילו-וואט לוואט (×1,000) ואז חלקו בלחץ הרשת U כדי לקבל את ספיקת הזרם I.",
      formulaHintHe: "I = P(W) / U",
      expectedValue: i,
      correctUnit: "A",
      unitOptions: ["A", "W", "kW", "Ω"],
      tolerancePct: 2,
      solutionStepsHe: [`P = ${pKw * 1000} W`, `I = ${pKw * 1000} / ${u} = ${i} A`],
      commonMistakes: [
        { wrongValue: round(pKw / u, 4), messageHe: "שכחת להמיר את ההספק מקילו-וואט לוואט (×1,000)!" },
      ],
    });
  });

  // 5 Resistance from U & P: R = U² / P
  const rFromP: Array<[number, number]> = [
    [230, 2300],
    [230, 1150],
    [220, 1100],
    [24, 48],
    [12, 36],
  ];
  rFromP.forEach(([u, p]) => {
    const r = round((u * u) / p, 2);
    list.push({
      subtopicHe: sub1,
      difficulty: 2,
      titleHe: `התנגדות צרכן מנתוני לוחית (${u} V, ${p} W)`,
      promptHe: `על גוף חימום כתוב ${u} V / ${p} W. מהי ההתנגדות שלו בזמן העבודה?`,
      analogyHintHe: "ככל שההספק גבוה יותר באותו מתח, הצינור חייב להיות רחב יותר (התנגדות קטנה יותר!): R = U² / P.",
      formulaHintHe: "R = U² / P",
      expectedValue: r,
      correctUnit: "Ω",
      unitOptions: ["Ω", "A", "W", "V"],
      tolerancePct: 2,
      solutionStepsHe: [`R = ${u}² / ${p} = ${u * u} / ${p} = ${r} Ω`],
      commonMistakes: [
        { wrongValue: round(u / p, 3), messageHe: "שכחת להעלות את המתח U בריבוע בנוסחה R = U² / P!" },
      ],
    });
  });

  // 5 Monthly electricity bill cost (NIS)
  const billL2: Array<[number, number, number, number]> = [
    [2000, 3, 30, 0.65],
    [1500, 4, 20, 0.6],
    [2500, 2, 30, 0.62],
    [800, 5, 25, 0.64],
    [3000, 2, 15, 0.66],
  ];
  billL2.forEach(([pW, hrsDay, days, tariff]) => {
    const kwh = (pW / 1000) * hrsDay * days;
    const cost = round(kwh * tariff, 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 2,
      titleHe: `עלות הפעלת מכשיר ${pW} W למשך ${days} ימים`,
      promptHe: `מזגן בהספק ${pW} W עובד ${hrsDay} שעות ביום במשך ${days} ימים. תעריף החשמל הוא ${tariff} ₪ ל-kWh. מהי העלות הכוללת בשקלים?`,
      analogyHintHe: "סך הדלק שנשרף בכל החודש (kWh) כפול מחיר ליטר דלק (תעריף) = החשבון הסופי.",
      formulaHintHe: "עלות = (P/1000) · שעות · ימים · תעריף",
      expectedValue: cost,
      correctUnit: "₪",
      unitOptions: ["₪", "kWh", "W", "kW"],
      tolerancePct: 2,
      solutionStepsHe: [
        `P = ${pW / 1000} kW`,
        `W = ${pW / 1000} · ${hrsDay} · ${days} = ${round(kwh, 2)} kWh`,
        `עלות = ${round(kwh, 2)} · ${tariff} = ${cost} ₪`,
      ],
      commonMistakes: [
        { wrongValue: round(cost * 1000, 1), messageHe: "שכחת להמיר מוואט לקילו-וואט (חלק ב-1,000)!" },
      ],
    });
  });

  // 5 Motor efficiency: find P_in from P_out & eta
  const effL2: Array<[number, number]> = [
    [4, 80],
    [7.5, 75],
    [9, 90],
    [5.1, 85],
    [11, 88],
  ];
  effL2.forEach(([pOutKw, etaPct]) => {
    const pInKw = round(pOutKw / (etaPct / 100), 2);
    list.push({
      subtopicHe: sub4,
      difficulty: 2,
      titleHe: `הספק כניסה של מנוע (${pOutKw} kW, η = ${etaPct}%)`,
      promptHe: `מנוע חשמלי מפיק בציר הספק מכני P_out = ${pOutKw} kW בנצילות η = ${etaPct}%. מהו ההספק החשמלי P_in שהמנוע שואב מהרשת (ב-kW)?`,
      analogyHintHe: "מנוע תמיד צורך יותר דלק ממה שמגיע לגלגלים — לכן P_in חייב להיות גדול מ-P_out (מחלקים ב-η, לא כופלים!).",
      formulaHintHe: "P_in = P_out / η",
      expectedValue: pInKw,
      correctUnit: "kW",
      unitOptions: ["kW", "W", "%", "A"],
      tolerancePct: 2,
      solutionStepsHe: [`P_in = ${pOutKw} / ${etaPct / 100} = ${pInKw} kW`],
      commonMistakes: [
        { wrongValue: round(pOutKw * (etaPct / 100), 2), messageHe: "כפלת ב-η במקום לחלק! P_in תמיד גדול יותר מ-P_out כי חלק מתבזבז כחום." },
      ],
    });
  });

  // --- Level 3 (36..50) ---
  // 5 Water boiler heating time (minutes): Q = m * c * dT, c = 4186 J/(kg*C)
  const boilerL3: Array<[number, number, number, number, number]> = [
    [50, 20, 60, 2500, 90],
    [80, 15, 55, 3000, 92],
    [30, 20, 70, 2000, 95],
    [100, 20, 60, 2500, 88],
    [60, 25, 65, 2400, 90],
  ];
  boilerL3.forEach(([liters, t1, t2, pW, etaPct]) => {
    const qJ = liters * 4186 * (t2 - t1);
    const pEff = pW * (etaPct / 100);
    const mins = round(qJ / pEff / 60, 1);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `זמן חימום דוד מים (${liters} ליטר, ${pW} W, η = ${etaPct}%)`,
      promptHe: `דוד מים מכיל ${liters} ליטר מים בטמפרטורה ${t1}°C. גוף החימום בהספק ${pW} W ונצילות תרמית ${etaPct}% מחמם אותם ל-${t2}°C. כמה דקות יארך החימום? (c_water = 4,186 J/kg·°C)`,
      analogyHintHe: "מחשבים כמה אנרגיית חום צריך להכניס למים (m·c·ΔT), ומחלקים בקצב ההספק המועיל (P·η)!",
      formulaHintHe: "t(s) = (m · c · ΔT) / (P · η)  ⇒  חלקו ב-60 לדקות",
      expectedValue: mins,
      correctUnit: "min",
      unitOptions: ["min", "s", "h", "kWh"],
      tolerancePct: 3,
      solutionStepsHe: [
        `Q = ${liters} · 4186 · (${t2} − ${t1}) = ${qJ.toLocaleString("en-US")} J`,
        `P_eff = ${pW} · ${etaPct / 100} = ${pEff} W`,
        `t = ${qJ} / ${pEff} = ${round(qJ / pEff, 0)} s ≈ ${mins} דקות`,
      ],
      commonMistakes: [
        { wrongValue: round(qJ / pW / 60, 1), messageHe: "שכחת להביא בחשבון את הנצילות התרמית η של הדוד!" },
      ],
    });
  });

  // 5 Cascaded system efficiency (motor + pump/gearbox)
  const cascadeL3: Array<[number, number, number]> = [
    [90, 80, 3.6],
    [85, 80, 6.8],
    [92, 75, 6.9],
    [88, 85, 7.48],
    [90, 70, 6.3],
  ];
  cascadeL3.forEach(([e1, e2, pOutKw]) => {
    const etaTot = (e1 / 100) * (e2 / 100);
    const pInKw = round(pOutKw / etaTot, 2);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `נצילות מערכת בטור (מנוע ${e1}% + משאבה ${e2}%)`,
      promptHe: `מנוע בעל נצילות ${e1}% מניע משאבה בעלת נצילות ${e2}%. ההספק ההידראולי המועיל ביציאה הוא ${pOutKw} kW. מהו ההספק החשמלי הנצרך מהרשת P_in (ב-kW)?`,
      analogyHintHe: "בכל שלב בטור 'נשפך' עוד קצת דלק לחום — לכן כופלים את הנצילויות (η_T = η₁ · η₂) ולא עושים ממוצע!",
      formulaHintHe: "η_T = η₁ · η₂  ⇒  P_in = P_out / η_T",
      expectedValue: pInKw,
      correctUnit: "kW",
      unitOptions: ["kW", "W", "%", "kWh"],
      tolerancePct: 2,
      solutionStepsHe: [
        `η_T = ${e1 / 100} · ${e2 / 100} = ${round(etaTot, 4)} (${round(etaTot * 100, 1)}%)`,
        `P_in = ${pOutKw} / ${round(etaTot, 4)} = ${pInKw} kW`,
      ],
      commonMistakes: [
        { wrongValue: round(pOutKw / (((e1 + e2) / 2) / 100), 2), messageHe: "עשית ממוצע בין הנצילויות! במערכת בטור הנצילויות מוכפלות: η_T = η₁ · η₂." },
      ],
    });
  });

  // 5 Voltage drop effect on heater actual power (P_new = P_nom * (U_act/U_nom)²)
  const voltDropPowerL3: Array<[number, number, number]> = [
    [230, 2300, 207],
    [230, 2000, 210],
    [230, 3000, 200],
    [240, 2400, 216],
    [230, 1500, 184],
  ];
  voltDropPowerL3.forEach(([uNom, pNom, uAct]) => {
    const pAct = round(pNom * Math.pow(uAct / uNom, 2), 1);
    list.push({
      subtopicHe: sub1,
      difficulty: 3,
      titleHe: `ירידת הספק גוף חימום במתח מופחת (${uNom} V → ${uAct} V)`,
      promptHe: `גוף חימום מדורג ל-${uNom} V / ${pNom} W. עקב מפל מתח בקו, מגיעים אליו רק ${uAct} V. מהו ההספק האמיתי (בוואט) שהוא יפיק? (הניחו R קבוע)`,
      analogyHintHe: "ההספק תלוי בריבוע הלחץ (U²/R)! לכן ירידה של 10% במתח מפילה כמעט 19% מההספק!",
      formulaHintHe: "R = U_nom² / P_nom  ⇒  P_act = U_act² / R = P_nom · (U_act / U_nom)²",
      expectedValue: pAct,
      correctUnit: "W",
      unitOptions: ["W", "kW", "Ω", "V"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `P_act = ${pNom} · (${uAct} / ${uNom})² = ${pNom} · ${round(Math.pow(uAct / uNom, 2), 4)} = ${pAct} W`,
      ],
      commonMistakes: [
        { wrongValue: round(pNom * (uAct / uNom), 1), messageHe: "חישבת יחס ישר במקום יחס ריבועי! ההספק יחסי ל-U² ולכן (U_act/U_nom)²." },
      ],
    });
  });

  return finalizeTopic("power-energy", 4, list);
}

/* ============================================================================
   TOPIC 5: AC CIRCUITS, REACTANCE, IMPEDANCE & RESONANCE (50: 15 L1, 20 L2, 15 L3)
   ============================================================================ */
function buildChapter5(): TopicExercise[] {
  const list: RawExerciseInput[] = [];
  const sub1 = "גל סינוס, תדר, זמן מחזור ו-RMS";
  const sub2 = "היגב השראתי (X_L) וקיבולי (X_C)";
  const sub3 = "עכבה (Z) ומעגלי RL / RC / RLC";
  const sub4 = "הספקים ב-AC ותדר תהודה (f₀)";

  // --- Level 1 (1..15) ---
  // 5 Period T (ms) from frequency f (Hz)
  const freqL1: number[] = [50, 100, 200, 400, 25];
  freqL1.forEach((f) => {
    const tMs = round(1000 / f, 2);
    list.push({
      subtopicHe: sub1,
      difficulty: 1,
      titleHe: `זמן מחזור של גל סינוס (f = ${f} Hz)`,
      promptHe: `תדר של מתח חילופין הוא f = ${f} Hz. מהו זמן המחזור T במילי-שניות (ms)?`,
      analogyHintHe: `המסור עושה ${f} תנועות מלאות בשנייה — משך תנועה אחת הוא T = 1 / f (כופלים ב-1,000 ל-ms).`,
      formulaHintHe: "T = 1 / f (ואז ×1,000 להמרה ל-ms)",
      expectedValue: tMs,
      correctUnit: "ms",
      unitOptions: ["ms", "s", "Hz", "V"],
      tolerancePct: 2,
      solutionStepsHe: [`T = 1 / ${f} = ${round(1 / f, 4)} s = ${tMs} ms`],
      commonMistakes: [
        { wrongValue: round(1 / f, 4), messageHe: "נתת את התשובה בשניות במקום במילי-שניות (×1,000)!" },
      ],
    });
  });

  // 5 Peak voltage U_max from U_rms
  const rmsL1: number[] = [230, 400, 100, 24, 12];
  rmsL1.forEach((uRms) => {
    const uMax = round(uRms * Math.SQRT2, 1);
    list.push({
      subtopicHe: sub1,
      difficulty: 1,
      titleHe: `מתח שיא ממתח אפקטיבי (U_rms = ${uRms} V)`,
      promptHe: `מתח אפקטיבי ברשת הוא U_rms = ${uRms} V. מהו מתח השיא (אמפליטודה U_max)?`,
      analogyHintHe: "הפסגה של גל הסינוס תמיד גבוהה פי √2 (≈ 1.414) מהערך היעיל (RMS) שמראה הרב-מודד.",
      formulaHintHe: "U_max = √2 · U_rms",
      expectedValue: uMax,
      correctUnit: "V",
      unitOptions: ["V", "A", "Hz", "Ω"],
      tolerancePct: 2,
      solutionStepsHe: [`U_max = √2 · ${uRms} ≈ ${uMax} V`],
      commonMistakes: [
        { wrongValue: round(uRms / Math.SQRT2, 1), messageHe: "חילקת ב-√2 במקום לכפול! מתח השיא תמיד גדול יותר מהאפקטיבי." },
      ],
    });
  });

  // 5 Pythagorean impedance Z = sqrt(R² + X²)
  const zPythL1: Array<[number, number, number]> = [
    [3, 4, 5],
    [6, 8, 10],
    [12, 16, 20],
    [30, 40, 50],
    [15, 20, 25],
  ];
  zPythL1.forEach(([r, xl, z]) => {
    list.push({
      subtopicHe: sub3,
      difficulty: 1,
      titleHe: `עכבת מעגל RL טורי (R = ${r} Ω, X_L = ${xl} Ω)`,
      promptHe: `במעגל RL טורי ב-AC נתונים R = ${r} Ω ו-X_L = ${xl} Ω. מהי העכבה הכוללת Z?`,
      analogyHintHe: `הליכה של ${r} מ׳ מזרחה ו-${xl} מ׳ צפונה — האלכסון הוא משפט פיתגורס!`,
      formulaHintHe: "Z = √(R² + X_L²)",
      expectedValue: z,
      correctUnit: "Ω",
      unitOptions: ["Ω", "H", "Hz", "A"],
      tolerancePct: 2,
      solutionStepsHe: [`Z = √(${r}² + ${xl}²) = √(${r * r + xl * xl}) = ${z} Ω`],
      commonMistakes: [
        { wrongValue: r + xl, messageHe: "חיברת R + X_L ישירות! ב-AC קיימת זווית 90° ולכן חובה להשתמש בפיתגורס." },
      ],
    });
  });

  // --- Level 2 (16..35) ---
  // 6 Inductive reactance X_L = 2*pi*f*L (L in mH)
  const xlL2: Array<[number, number]> = [
    [50, 100],
    [50, 200],
    [50, 50],
    [50, 318],
    [60, 100],
    [100, 80],
  ];
  xlL2.forEach(([f, lMh]) => {
    const xl = round(2 * Math.PI * f * (lMh * 1e-3), 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 2,
      titleHe: `היגב השראתי של סליל (f = ${f} Hz, L = ${lMh} mH)`,
      promptHe: `סליל בעל השראות L = ${lMh} mH מחובר למקור AC בתדר f = ${f} Hz. מהו ההיגב ההשראתי X_L שלו?`,
      analogyHintHe: "ככל שמנענעים את גלגל התנופה (הסליל) מהר יותר (f גבוה) או שהוא כבד יותר (L גדול), ההתנגדות שלו גדלה.",
      formulaHintHe: "X_L = 2 · π · f · L (המירו mH ל-H: ÷1,000)",
      expectedValue: xl,
      correctUnit: "Ω",
      unitOptions: ["Ω", "H", "mH", "Hz"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `L = ${lMh} mH = ${lMh / 1000} H`,
        `X_L = 2 · π · ${f} · ${lMh / 1000} ≈ ${xl} Ω`,
      ],
      commonMistakes: [
        { wrongValue: round(xl * 1000, 1), messageHe: "שכחת להמיר ממילי-הנרי (mH) להנרי (÷1,000)!" },
      ],
    });
  });

  // 6 Capacitive reactance X_C = 1 / (2*pi*f*C) (C in µF)
  const xcL2: Array<[number, number]> = [
    [50, 100],
    [50, 50],
    [50, 200],
    [50, 31.8],
    [50, 63.7],
    [100, 50],
  ];
  xcL2.forEach(([f, cUf]) => {
    const xc = round(1 / (2 * Math.PI * f * (cUf * 1e-6)), 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 2,
      titleHe: `היגב קיבולי של קבל (f = ${f} Hz, C = ${cUf} µF)`,
      promptHe: `קבל בקיבול C = ${cUf} µF מחובר לרשת AC בתדר f = ${f} Hz. מהו ההיגב הקיבולי X_C שלו?`,
      analogyHintHe: "קפיץ רחב יותר (C גדול) או תנודות מהירות יותר (f גבוה) מעבירים יותר זרם — לכן X_C יורד!",
      formulaHintHe: "X_C = 1 / (2 · π · f · C) (המירו µF ל-F: ×10⁻⁶)",
      expectedValue: xc,
      correctUnit: "Ω",
      unitOptions: ["Ω", "µF", "Hz", "A"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `C = ${cUf}×10⁻⁶ F`,
        `X_C = 1 / (2 · π · ${f} · ${cUf}×10⁻⁶) ≈ ${xc} Ω`,
      ],
      commonMistakes: [
        { wrongValue: round(xc / 1e6, 6), messageHe: "שכחת להמיר מיקרו-פאראד (µF) לפאראד (×10⁻⁶)!" },
      ],
    });
  });

  // 4 Series RLC impedance & current
  const rlcL2: Array<[number, number, number, number]> = [
    [230, 30, 70, 30],
    [200, 60, 110, 30],
    [100, 15, 45, 25],
    [150, 12, 20, 36],
  ];
  rlcL2.forEach(([u, r, xl, xc]) => {
    const xNet = xl - xc;
    const z = Math.hypot(r, xNet);
    const i = round(u / z, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 2,
      titleHe: `זרם במעגל RLC טורי (R=${r}, X_L=${xl}, X_C=${xc} Ω)`,
      promptHe: `במעגל RLC טורי במתח ${u} V נתונים R = ${r} Ω, X_L = ${xl} Ω ו-X_C = ${xc} Ω. מהו הזרם I במעגל?`,
      analogyHintHe: "הסליל מושך צפונה והקבל מושך דרומה — קודם מקזזים (X_L − X_C), ואז פיתגורס עם R!",
      formulaHintHe: "Z = √(R² + (X_L − X_C)²)  ⇒  I = U / Z",
      expectedValue: i,
      correctUnit: "A",
      unitOptions: ["A", "Ω", "V", "W"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `X_net = |${xl} − ${xc}| = ${Math.abs(xNet)} Ω`,
        `Z = √(${r}² + ${Math.abs(xNet)}²) = ${round(z, 2)} Ω`,
        `I = ${u} / ${round(z, 2)} = ${i} A`,
      ],
      commonMistakes: [
        { wrongValue: round(u / (r + xl + xc), 2), messageHe: "חיברת את R + X_L + X_C! ב-RLC הסליל והקבל מתקזזים (X_L − X_C) ורק אז עושים פיתגורס עם R." },
      ],
    });
  });

  // 4 Power factor cos phi = R / Z
  const cosL2: Array<[number, number]> = [
    [30, 40],
    [24, 18],
    [16, 12],
    [40, 30],
  ];
  cosL2.forEach(([r, x]) => {
    const z = Math.hypot(r, x);
    const cosPhi = round(r / z, 2);
    list.push({
      subtopicHe: sub4,
      difficulty: 2,
      titleHe: `כופל הספק של מעגל RL (R = ${r} Ω, X_L = ${x} Ω)`,
      promptHe: `במעגל RL טורי נתונים R = ${r} Ω ו-X_L = ${x} Ω. מהו כופל ההספק cos φ של המעגל?`,
      analogyHintHe: "כופל ההספק הוא היחס בין הצעדים מזרחה (R — העבודה) לבין האלכסון הכולל (Z).",
      formulaHintHe: "Z = √(R² + X_L²)  ⇒  cos φ = R / Z",
      expectedValue: cosPhi,
      correctUnit: "(ללא)",
      unitOptions: ["(ללא)", "Ω", "°", "W"],
      tolerancePct: 2,
      solutionStepsHe: [
        `Z = √(${r}² + ${x}²) = ${round(z, 2)} Ω`,
        `cos φ = R / Z = ${r} / ${round(z, 2)} = ${cosPhi}`,
      ],
      commonMistakes: [
        { wrongValue: round(x / z, 2), messageHe: "חישבת X_L / Z — זהו sin φ, לא cos φ! כופל ההספק הוא R / Z." },
      ],
    });
  });

  // --- Level 3 (36..50) ---
  // 5 Resonance frequency f0 = 1 / (2*pi*sqrt(L*C))
  const resL3: Array<[number, number]> = [
    [100, 100], // mH, µF
    [40, 10],
    [250, 100],
    [10, 40],
    [160, 10],
  ];
  resL3.forEach(([lMh, cUf]) => {
    const f0 = round(1 / (2 * Math.PI * Math.sqrt(lMh * 1e-3 * cUf * 1e-6)), 1);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `תדר תהודה של מעגל RLC (L = ${lMh} mH, C = ${cUf} µF)`,
      promptHe: `חשבו את תדר התהודה f₀ (בהרץ) של מעגל RLC טורי בעל L = ${lMh} mH ו-C = ${cUf} µF.`,
      analogyHintHe: "בתהודה הנדנדה נדחפת בדיוק בקצב הטבעי שלה — הסליל והקבל מבטלים זה את זה לגמרי (X_L = X_C)!",
      formulaHintHe: "f₀ = 1 / (2 · π · √(L · C))",
      expectedValue: f0,
      correctUnit: "Hz",
      unitOptions: ["Hz", "kHz", "Ω", "ms"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `L = ${lMh}×10⁻³ H, C = ${cUf}×10⁻⁶ F`,
        `√(L·C) = √(${(lMh * cUf * 1e-9).toExponential(2)})`,
        `f₀ = 1 / (2·π·√(L·C)) ≈ ${f0} Hz`,
      ],
      commonMistakes: [
        { wrongValue: round(f0 / 1000, 3), messageHe: "טעות בהמרת mH או µF! זכרו mH = 10⁻³ ו-µF = 10⁻⁶." },
      ],
    });
  });

  // 5 Real coil (R + L in series) on 230V 50Hz -> active power P = I² * R
  const coilPL3: Array<[number, number, number]> = [
    [230, 30, 127.3], // X_L ≈ 40 -> Z=50 -> I=4.6 -> P=634.8 W
    [230, 18, 76.4],  // X_L ≈ 24 -> Z=30 -> I=7.67 -> P=1058 W
    [200, 12, 50.9],  // X_L ≈ 16 -> Z=20 -> I=10 -> P=1200 W
    [100, 15, 63.7],  // X_L ≈ 20 -> Z=25 -> I=4 -> P=240 W
    [240, 24, 101.9], // X_L ≈ 32 -> Z=40 -> I=6 -> P=864 W
  ];
  coilPL3.forEach(([u, r, lMh]) => {
    const xl = 2 * Math.PI * 50 * (lMh * 1e-3);
    const z = Math.hypot(r, xl);
    const i = u / z;
    const p = round(i * i * r, 1);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `הספק פעיל של סליל ממשי ב-50 Hz (R = ${r} Ω, L = ${lMh} mH)`,
      promptHe: `סליל ממשי (R = ${r} Ω ו-L = ${lMh} mH בטור) מחובר לרשת ${u} V / 50 Hz. מהו ההספק הפעיל P (בוואט) הנצרך בסליל?`,
      analogyHintHe: "רק הנגד R צורך עבודה פעילה (חום) — אבל הסליל X_L מגדיל את העכבה Z ומקטין את הזרם I!",
      formulaHintHe: "X_L = 2πfL → Z = √(R² + X_L²) → I = U/Z → P = I² · R",
      expectedValue: p,
      correctUnit: "W",
      unitOptions: ["W", "VA", "VAr", "A"],
      tolerancePct: 3,
      solutionStepsHe: [
        `X_L = 2π·50·${lMh / 1000} ≈ ${round(xl, 1)} Ω`,
        `Z = √(${r}² + ${round(xl, 1)}²) ≈ ${round(z, 1)} Ω`,
        `I = ${u} / ${round(z, 1)} ≈ ${round(i, 2)} A`,
        `P = I² · R = ${round(i, 2)}² · ${r} ≈ ${p} W`,
      ],
      commonMistakes: [
        { wrongValue: round(u * i, 1), messageHe: "חישבת את ההספק המדומה S = U·I במקום ההספק הפעיל P = U·I·cos φ = I²·R!" },
      ],
    });
  });

  // 5 Find L from U_R and U_L in series RL circuit (U_L = sqrt(U² - U_R²))
  const vectorVL3: Array<[number, number, number]> = [
    [100, 60, 4],
    [50, 30, 2],
    [250, 150, 5],
    [200, 120, 8],
    [150, 90, 3],
  ];
  vectorVL3.forEach(([u, uR, i]) => {
    const uL = Math.sqrt(u * u - uR * uR);
    const xl = round(uL / i, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 3,
      titleHe: `מציאת X_L ממדידות מתח ב-RL (U = ${u} V, U_R = ${uR} V)`,
      promptHe: `במעגל RL טורי במתח מקור U = ${u} V זורם זרם I = ${i} A. מד מתח על הנגד מראה U_R = ${uR} V. מהו ההיגב X_L של הסליל?`,
      analogyHintHe: "גם המתחים ב-RL הם משולש פיתגורס! לא מחסרים U − U_R, אלא מחשבים U_L = √(U² − U_R²).",
      formulaHintHe: "U_L = √(U² − U_R²)  ⇒  X_L = U_L / I",
      expectedValue: xl,
      correctUnit: "Ω",
      unitOptions: ["Ω", "V", "H", "A"],
      tolerancePct: 2,
      solutionStepsHe: [
        `U_L = √(${u}² − ${uR}²) = ${round(uL, 1)} V`,
        `X_L = U_L / I = ${round(uL, 1)} / ${i} = ${xl} Ω`,
      ],
      commonMistakes: [
        { wrongValue: round((u - uR) / i, 2), messageHe: "חיסרת U − U_R בחיסור רגיל! ב-AC המתחים ניצבים ב-90° ולכן U_L = √(U² − U_R²)." },
      ],
    });
  });

  return finalizeTopic("ac-circuits", 5, list);
}

/* ============================================================================
   TOPIC 6: THREE-PHASE SYSTEMS Y / Δ (50 exercises: 15 L1, 20 L2, 15 L3)
   ============================================================================ */
function buildChapter6(): TopicExercise[] {
  const list: RawExerciseInput[] = [];
  const sub1 = "יחסי מתח וזרם בחיבור כוכב (Y)";
  const sub2 = "יחסי מתח וזרם בחיבור משולש (Δ)";
  const sub3 = "הספק תלת-פאזי ומנועים 3~";
  const sub4 = "מעבר כוכב ↔ משולש וזרם באפס";

  const SQ3 = Math.sqrt(3);

  // --- Level 1 (1..15) ---
  // 5 Star U_ph from U_L
  const starUL1: number[] = [400, 690, 230, 380, 415];
  starUL1.forEach((uL) => {
    const uPh = round(uL / SQ3, 1);
    list.push({
      subtopicHe: sub1,
      difficulty: 1,
      titleHe: `מתח פאזי בכוכב (U_L = ${uL} V)`,
      promptHe: `עומס מאוזן מחובר בכוכב (Y) לרשת תלת-פאזית בעלת מתח שלוב (קו) U_L = ${uL} V. מהו המתח הפאזי U_ph על כל ענף?`,
      analogyHintHe: "בחיבור כוכב המתח השלוב מתחלק בין שתי פאזות בזווית 120° — לכן כל ענף מקבל פחות פי √3!",
      formulaHintHe: "U_ph = U_L / √3",
      expectedValue: uPh,
      correctUnit: "V",
      unitOptions: ["V", "A", "kW", "Ω"],
      tolerancePct: 2,
      solutionStepsHe: [`U_ph = ${uL} / √3 ≈ ${uPh} V`],
      commonMistakes: [
        { wrongValue: round(uL * SQ3, 1), messageHe: "כפלת ב-√3 במקום לחלק! המתח הפאזי בכוכב תמיד קטן ממתח הקו." },
      ],
    });
  });

  // 5 Delta I_L from I_ph
  const deltaIL1: number[] = [10, 15, 20, 8, 25];
  deltaIL1.forEach((iPh) => {
    const iL = round(iPh * SQ3, 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 1,
      titleHe: `זרם קו במשולש (I_ph = ${iPh} A)`,
      promptHe: `בצרכן תלת-פאזי מאוזן המחובר במשולש (Δ), זרם הפאזה בכל ענף הוא I_ph = ${iPh} A. מהו זרם הקו I_L בכבל ההזנה?`,
      analogyHintHe: "במשולש כל כבל הזנה מזין שני ענפים במקביל (ב-120°) — לכן זרם הקו גדול פי √3 מזרם הפאזה!",
      formulaHintHe: "I_L = √3 · I_ph",
      expectedValue: iL,
      correctUnit: "A",
      unitOptions: ["A", "V", "kW", "Ω"],
      tolerancePct: 2,
      solutionStepsHe: [`I_L = √3 · ${iPh} ≈ ${iL} A`],
      commonMistakes: [
        { wrongValue: iPh, messageHe: "I_L = I_ph נכון לכוכב (Y), אך במשולש (Δ) זרם הקו גדול פי √3!" },
      ],
    });
  });

  // 5 Star-to-Delta 3× power scaling
  const yToDL1: number[] = [2, 4, 5, 7.5, 10];
  yToDL1.forEach((pY) => {
    const pD = round(pY * 3, 1);
    list.push({
      subtopicHe: sub4,
      difficulty: 1,
      titleHe: `מעבר כוכב למשולש (P_Y = ${pY} kW)`,
      promptHe: `גוף חימום תלת-פאזי צורך P_Y = ${pY} kW בחיבור כוכב (Y). מה יהיה הספקו P_Δ אם נחבר את אותם 3 גופים במשולש (Δ) לאותה רשת?`,
      analogyHintHe: "במשולש כל בוכנה מקבלת מלוא 400 V במקום 230 V — ולכן ההספק גדל בדיוק פי 3!",
      formulaHintHe: "P_Δ = 3 · P_Y",
      expectedValue: pD,
      correctUnit: "kW",
      unitOptions: ["kW", "A", "V", "kVA"],
      tolerancePct: 2,
      solutionStepsHe: [`P_Δ = 3 · ${pY} = ${pD} kW`],
      commonMistakes: [
        { wrongValue: round(pY * SQ3, 2), messageHe: "כפלת ב-√3 במקום ב-3! במשולש גם המתח וגם הזרם בפאזה עולים פי √3, לכן ההספק עולה פי (√3)² = 3." },
      ],
    });
  });

  // --- Level 2 (16..35) ---
  // 6 Star current from Z_ph on 400 V
  const starZL2: number[] = [10, 15, 20, 23, 46, 11.5];
  starZL2.forEach((zPh) => {
    const uPh = 400 / SQ3;
    const iL = round(uPh / zPh, 2);
    list.push({
      subtopicHe: sub1,
      difficulty: 2,
      titleHe: `זרם קו בחיבור כוכב (Z_ph = ${zPh} Ω ברשת 400 V)`,
      promptHe: `עומס מאוזן בעל עכבת פאזה Z_ph = ${zPh} Ω מחובר בכוכב (Y) לרשת 400 V. חשבו את זרם הקו I_L.`,
      analogyHintHe: "בכוכב כל ענף רואה רק 231 V (400/√3), וזרם הקו שווה לזרם הענף.",
      formulaHintHe: "U_ph = 400 / √3 ≈ 231 V  ⇒  I_L = I_ph = U_ph / Z_ph",
      expectedValue: iL,
      correctUnit: "A",
      unitOptions: ["A", "V", "Ω", "kW"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `U_ph = 400 / √3 ≈ 230.9 V`,
        `I_L = I_ph = 230.9 / ${zPh} ≈ ${iL} A`,
      ],
      commonMistakes: [
        { wrongValue: round(400 / zPh, 2), messageHe: "חילקת 400 V ישירות ב-Z_ph! בכוכב המתח על כל ענף הוא U_ph = 400/√3 ≈ 231 V." },
      ],
    });
  });

  // 6 Delta line current from Z_ph on 400 V
  const deltaZL2: number[] = [20, 25, 40, 50, 16, 32];
  deltaZL2.forEach((zPh) => {
    const iPh = 400 / zPh;
    const iL = round(iPh * SQ3, 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 2,
      titleHe: `זרם קו בחיבור משולש (Z_ph = ${zPh} Ω ברשת 400 V)`,
      promptHe: `עומס מאוזן בעל עכבת פאזה Z_ph = ${zPh} Ω מחובר במשולש (Δ) לרשת 400 V. חשבו את זרם הקו I_L.`,
      analogyHintHe: "במשולש כל ענף מקבל מלוא 400 V, וזרם הקו גדול פי √3 מזרם הענף!",
      formulaHintHe: "I_ph = 400 / Z_ph  ⇒  I_L = √3 · I_ph",
      expectedValue: iL,
      correctUnit: "A",
      unitOptions: ["A", "V", "Ω", "kW"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `I_ph = 400 / ${zPh} = ${round(iPh, 2)} A`,
        `I_L = √3 · ${round(iPh, 2)} ≈ ${iL} A`,
      ],
      commonMistakes: [
        { wrongValue: round(iPh, 2), messageHe: "חישבת את זרם הפאזה I_ph — שכחת לכפול ב-√3 לקבלת זרם הקו I_L!" },
      ],
    });
  });

  // 8 Active power P = sqrt(3) * U_L * I_L * cos phi (in kW)
  const p3L2: Array<[number, number, number]> = [
    [400, 15, 0.85],
    [400, 25, 0.8],
    [400, 32, 0.9],
    [400, 50, 0.86],
    [400, 20, 1.0],
    [400, 40, 0.75],
    [400, 63, 0.85],
    [400, 10, 0.92],
  ];
  p3L2.forEach(([uL, iL, cosPhi]) => {
    const pKw = round((SQ3 * uL * iL * cosPhi) / 1000, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 2,
      titleHe: `הספק תלת-פאזי (I_L = ${iL} A, cos φ = ${cosPhi})`,
      promptHe: `צרכן תלת-פאזי מאוזן ברשת ${uL} V צורך זרם קו I_L = ${iL} A בכופל הספק cos φ = ${cosPhi}. מהו ההספק הפעיל P בקילו-וואט (kW)?`,
      analogyHintHe: "שלוש פאזות משולבות בזווית 120° נותנות מקדם √3 בנוסחת ההספק הכולל!",
      formulaHintHe: "P = √3 · U_L · I_L · cos φ (חלקו ב-1,000 ל-kW)",
      expectedValue: pKw,
      correctUnit: "kW",
      unitOptions: ["kW", "kVA", "W", "A"],
      tolerancePct: 2.5,
      solutionStepsHe: [`P = √3 · ${uL} · ${iL} · ${cosPhi} / 1000 ≈ ${pKw} kW`],
      commonMistakes: [
        { wrongValue: round((uL * iL * cosPhi) / 1000, 2), messageHe: "שכחת לכפול ב-√3 בנוסחת ההספק התלת-פאזי!" },
        { wrongValue: round((SQ3 * uL * iL) / 1000, 2), messageHe: "שכחת לכפול בכופל ההספק cos φ (חישבת S ב-kVA במקום P ב-kW)!" },
      ],
    });
  });

  // --- Level 3 (36..50) ---
  // 8 Three-phase motor nominal current (with P_out, eta, cos phi) — #1 Israeli licensing question!
  const motorL3: Array<[number, number, number]> = [
    [7.5, 86, 0.84],
    [11, 88, 0.85],
    [15, 90, 0.86],
    [22, 91, 0.87],
    [5.5, 84, 0.82],
    [30, 92, 0.88],
    [4, 82, 0.8],
    [18.5, 90, 0.85],
  ];
  motorL3.forEach(([pOutKw, etaPct, cosPhi]) => {
    const iL = round((pOutKw * 1000) / (SQ3 * 400 * (etaPct / 100) * cosPhi), 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 3,
      titleHe: `זרם נקוב של מנוע תלת-פאזי ${pOutKw} kW (רישוי!)`,
      promptHe: `על לוחית מנוע תלת-פאזי 400 V רשום: הספק מכני P_out = ${pOutKw} kW, נצילות η = ${etaPct}%, וכופל הספק cos φ = ${cosPhi}. חשבו את זרם הקו הנקוב I_L של המנוע.`,
      analogyHintHe: "הספק הציר P_out קטן מההספק החשמלי (מחלקים ב-η!), וגם הקצף (cos φ) מגדיל את הזרם בכבל!",
      formulaHintHe: "I_L = P_out / (√3 · U_L · η · cos φ)",
      expectedValue: iL,
      correctUnit: "A",
      unitOptions: ["A", "kW", "kVA", "V"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `P_in = ${pOutKw} / ${etaPct / 100} = ${round(pOutKw / (etaPct / 100), 2)} kW`,
        `I_L = ${pOutKw * 1000} / (√3 · 400 · ${etaPct / 100} · ${cosPhi}) ≈ ${iL} A`,
      ],
      commonMistakes: [
        { wrongValue: round((pOutKw * 1000) / (SQ3 * 400 * cosPhi), 2), messageHe: "שכחת לחלק בנצילות η! ההספק על לוחית המנוע הוא תמיד הספק הציר המכני P_out." },
        { wrongValue: round((pOutKw * 1000 * (etaPct / 100)) / (SQ3 * 400 * cosPhi), 2), messageHe: "כפלת בנצילות η במקום לחלק בה! נצילות נמוכה יותר גורמת לצריכת זרם גבוהה יותר." },
      ],
    });
  });

  // 4 Unbalanced neutral current I_N = sqrt(I1² + I2² + I3² - I1I2 - I2I3 - I3I1)
  const neutralL3: Array<[number, number, number]> = [
    [20, 20, 0],
    [10, 20, 10],
    [30, 15, 15],
    [25, 10, 10],
  ];
  neutralL3.forEach(([i1, i2, i3]) => {
    const iN = round(Math.sqrt(i1 * i1 + i2 * i2 + i3 * i3 - i1 * i2 - i2 * i3 - i3 * i1), 2);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `זרם במוליך האפס בעומס לא מאוזן (${i1} A, ${i2} A, ${i3} A)`,
      promptHe: `עומס התנגדותי טהור מחובר בכוכב עם מוליך אפס (N). זרמי הפאזות הם: I₁ = ${i1} A, I₂ = ${i2} A, I₃ = ${i3} A. מהו הזרם במוליך האפס I_N?`,
      analogyHintHe: "משיכת חבל ב-3 כיוונים (120°): כשצד אחד מושך חזק יותר מהשאר, החבל המרכזי (האפס) סופג את ההפרש הווקטורי!",
      formulaHintHe: "I_N = √(I₁² + I₂² + I₃² − I₁·I₂ − I₂·I₃ − I₃·I₁)",
      expectedValue: iN,
      correctUnit: "A",
      unitOptions: ["A", "V", "kW", "Ω"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `I_N = √(${i1}² + ${i2}² + ${i3}² − ${i1}·${i2} − ${i2}·${i3} − ${i3}·${i1}) = ${iN} A`,
      ],
      commonMistakes: [
        { wrongValue: i1 + i2 + i3, messageHe: "חיברת את הזרמים בחיבור רגיל! הפאזות מוזזות ב-120° ולכן יש חיבור וקטורי." },
      ],
    });
  });

  // 3 Star-Delta starter: starting current in Star given Delta running current & starting ratio
  const ydStartL3: Array<[number, number]> = [
    [30, 6],
    [45, 6],
    [24, 5],
  ];
  ydStartL3.forEach(([iNomDelta, kStart]) => {
    const iStartDirect = iNomDelta * kStart;
    const iStartStar = round(iStartDirect / 3, 1);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `זרם התנעה במתנע כוכב-משולש (I_n = ${iNomDelta} A)`,
      promptHe: `למנוע תלת-פאזי זרם נקוב במשולש I_n = ${iNomDelta} A וזרם התנעה ישירה גדול פי ${kStart} מהנקוב. מה יהיה זרם ההתנעה בקו בעת שימוש במתנע כוכב-משולש (Y/Δ)?`,
      analogyHintHe: "התנעה בכוכב מורידה את המתח על כל סליל פי √3 ולכן מפחיתה את זרם ההתנעה בקו לשליש (÷3)!",
      formulaHintHe: "I_start(Δ) = k · I_n  ⇒  I_start(Y) = I_start(Δ) / 3",
      expectedValue: iStartStar,
      correctUnit: "A",
      unitOptions: ["A", "kW", "V", "Ω"],
      tolerancePct: 2,
      solutionStepsHe: [
        `זרם התנעה ישירה (Δ): ${kStart} · ${iNomDelta} = ${iStartDirect} A`,
        `זרם התנעה בכוכב (Y): ${iStartDirect} / 3 = ${iStartStar} A`,
      ],
      commonMistakes: [
        { wrongValue: round(iStartDirect / SQ3, 1), messageHe: "חילקת ב-√3 במקום ב-3! במעבר ממשולש לכוכב זרם הקו יורד פי 3." },
      ],
    });
  });

  return finalizeTopic("three-phase", 6, list);
}

/* ============================================================================
   TOPIC 7: TRANSIENTS RC / RL (50 exercises: 15 L1, 20 L2, 15 L3)
   ============================================================================ */
function buildChapter7(): TopicExercise[] {
  const list: RawExerciseInput[] = [];
  const sub1 = "קבוע זמן RC ו-RL (τ) וכלל 5τ";
  const sub2 = "טעינת ופריקת קבל (u_C, i)";
  const sub3 = "עליית ודעיכת זרם בסליל (RL)";
  const sub4 = "אנרגיה אגורה בקבל (W_C) ובסליל (W_L)";

  // --- Level 1 (1..15) ---
  // 5 RC tau = R * C
  const rcTauL1: Array<[number, number]> = [
    [10, 100], // kΩ, µF -> 1 s
    [5, 200],
    [20, 250],
    [4, 500],
    [2, 1000],
  ];
  rcTauL1.forEach(([rK, cU]) => {
    const tau = round(rK * 1000 * cU * 1e-6, 2);
    list.push({
      subtopicHe: sub1,
      difficulty: 1,
      titleHe: `קבוע זמן RC (R = ${rK} kΩ, C = ${cU} µF)`,
      promptHe: `מעגל RC מכיל נגד R = ${rK} kΩ וקבל C = ${cU} µF. חשבו את קבוע הזמן τ בשניות.`,
      analogyHintHe: "נפח הדלי (C) כפול צרות הברז (R) קובעים כמה מהר הדלי מתמלא: τ = R · C.",
      formulaHintHe: "τ = R · C (kΩ × µF = ms; חלקו ב-1,000 לשניות)",
      expectedValue: tau,
      correctUnit: "s",
      unitOptions: ["s", "ms", "Ω", "µF"],
      tolerancePct: 2,
      solutionStepsHe: [`τ = (${rK}×10³) · (${cU}×10⁻⁶) = ${tau} s`],
      commonMistakes: [
        { wrongValue: rK * cU, messageHe: "שכחת להמיר kΩ (10³) ו-µF (10⁻⁶) — התוצאה שקיבלת היא במילי-שניות!" },
      ],
    });
  });

  // 5 RL tau = L / R (ms)
  const rlTauL1: Array<[number, number]> = [
    [200, 10], // mH, Ω -> 20 ms
    [500, 25],
    [120, 4],
    [400, 8],
    [300, 15],
  ];
  rlTauL1.forEach(([lMh, r]) => {
    const tauMs = round(lMh / r, 2);
    list.push({
      subtopicHe: sub1,
      difficulty: 1,
      titleHe: `קבוע זמן RL (L = ${lMh} mH, R = ${r} Ω)`,
      promptHe: `מעגל RL מכיל סליל L = ${lMh} mH ונגד R = ${r} Ω. חשבו את קבוע הזמן τ במילי-שניות (ms).`,
      analogyHintHe: "קרונית כבדה (L) מול חיכוך (R): ככל שהקרונית כבדה יותר או החיכוך קטן יותר, לוקח יותר זמן לשנות מהירות (τ = L / R).",
      formulaHintHe: "τ = L / R (אם L ב-mH ו-R ב-Ω, התוצאה ישירות ב-ms!)",
      expectedValue: tauMs,
      correctUnit: "ms",
      unitOptions: ["ms", "s", "H", "Ω"],
      tolerancePct: 2,
      solutionStepsHe: [`τ = ${lMh} mH / ${r} Ω = ${tauMs} ms`],
      commonMistakes: [
        { wrongValue: lMh * r, messageHe: "כפלת L · R במקום לחלק! ב-RL קבוע הזמן הוא τ = L / R (בניגוד ל-RC)." },
      ],
    });
  });

  // 5 Initial charging current I0 = U / R (mA)
  const i0L1: Array<[number, number]> = [
    [12, 2],
    [24, 4],
    [15, 3],
    [50, 10],
    [36, 6],
  ];
  i0L1.forEach(([u, rK]) => {
    const iMa = round(u / rK, 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 1,
      titleHe: `זרם התחלתי בטעינת קבל (U = ${u} V, R = ${rK} kΩ)`,
      promptHe: `קבל ריק מחובר דרך נגד R = ${rK} kΩ למקור DC של ${u} V. מהו זרם הטעינה ההתחלתי I₀ ברגע סגירת המפסק (t = 0), במילי-אמפר?`,
      analogyHintHe: "ברגע t = 0 הדלי ריק לגמרי (0 V), לכן כל לחץ המשאבה נופל על הברז R ונותן זרם שיא I₀ = U / R.",
      formulaHintHe: "I₀ = U / R (וולט ÷ קילו-אוהם = מילי-אמפר!)",
      expectedValue: iMa,
      correctUnit: "mA",
      unitOptions: ["mA", "A", "V", "s"],
      tolerancePct: 2,
      solutionStepsHe: [`I₀ = ${u} V / ${rK} kΩ = ${iMa} mA`],
      commonMistakes: [
        { wrongValue: 0, messageHe: "ברגע t = 0 הקבל הריק מתנהג כקצר (u_C = 0) ולכן הזרם דווקא בשיאו!" },
      ],
    });
  });

  // --- Level 2 (16..35) ---
  // 5 Full charge time 5*tau & voltage at t = tau (63.2%)
  const tTauL2: Array<[number, number, number]> = [
    [20, 10, 100],
    [100, 5, 200],
    [50, 4, 250],
    [12, 20, 50],
    [40, 2, 500],
  ];
  tTauL2.forEach(([u, rK, cU]) => {
    const uTau = round(u * (1 - Math.exp(-1)), 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 2,
      titleHe: `מתח קבל לאחר קבוע זמן אחד (U = ${u} V)`,
      promptHe: `קבל ריק (C = ${cU} µF) נטען דרך R = ${rK} kΩ ממקור U = ${u} V. מה יהיה המתח על הקבל בדיוק לאחר קבוע זמן אחד (t = τ)?`,
      analogyHintHe: "אחרי קבוע זמן אחד (1τ) הדלי תמיד מגיע בדיוק ל-63.2% מהגובה הסופי!",
      formulaHintHe: "u_C(τ) = U · (1 − e⁻¹) ≈ 0.632 · U",
      expectedValue: uTau,
      correctUnit: "V",
      unitOptions: ["V", "s", "mA", "µF"],
      tolerancePct: 2,
      solutionStepsHe: [`u_C(τ) = ${u} · 0.6321 = ${uTau} V`],
      commonMistakes: [
        { wrongValue: round(u * 0.368, 2), messageHe: "חישבת 36.8% — זה מתאים לפריקה! בטעינה הקבל עולה ל-63.2% מהמקור." },
      ],
    });
  });

  // 5 Exponential charging u_C(t) at arbitrary t
  const expChargeL2: Array<[number, number, number]> = [
    [24, 2, 4],   // t/tau = 2
    [100, 1, 1.5],
    [50, 2, 1],
    [30, 0.5, 1.5],
    [12, 4, 2],
  ];
  expChargeL2.forEach(([u, tau, t]) => {
    const uc = round(u * (1 - Math.exp(-t / tau)), 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 2,
      titleHe: `מתח טעינת קבל בזמן t = ${t} s (τ = ${tau} s)`,
      promptHe: `במעגל RC עם מקור U = ${u} V וקבוע זמן τ = ${tau} s, מה יהיה המתח על הקבל הריק לאחר t = ${t} שניות?`,
      analogyHintHe: "ככל שחולפים יותר קבועי זמן (t/τ), הדלי מתקרב ל-100% בקצב מעריכי 1 − e^(−t/τ).",
      formulaHintHe: "u_C(t) = U · (1 − e^(−t/τ))",
      expectedValue: uc,
      correctUnit: "V",
      unitOptions: ["V", "A", "s", "%"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `t / τ = ${t} / ${tau} = ${round(t / tau, 2)}`,
        `u_C(${t}) = ${u} · (1 − e^(−${round(t / tau, 2)})) = ${uc} V`,
      ],
      commonMistakes: [
        { wrongValue: round(u * Math.exp(-t / tau), 2), messageHe: "השתמשת בנוסחת פריקה U·e^(−t/τ) במקום נוסחת טעינה U·(1 − e^(−t/τ))!" },
      ],
    });
  });

  // 5 Capacitor discharge u_C(t) = U0 * e^(-t/tau)
  const expDisL2: Array<[number, number, number]> = [
    [100, 2, 2],
    [40, 1, 2],
    [60, 3, 1.5],
    [24, 0.5, 1],
    [200, 4, 6],
  ];
  expDisL2.forEach(([u0, tau, t]) => {
    const uc = round(u0 * Math.exp(-t / tau), 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 2,
      titleHe: `פריקת קבל טעון ל-${u0} V אחרי t = ${t} s`,
      promptHe: `קבל הטעון למתח התחלתי U₀ = ${u0} V נפרק דרך נגד עם קבוע זמן τ = ${tau} s. מה יהיה המתח שנותר עליו לאחר t = ${t} שניות?`,
      analogyHintHe: "בפריקה הדלי מתרוקן מהר בהתחלה ולאט בסוף לפי e^(−t/τ) — אחרי 1τ נשארים 36.8%.",
      formulaHintHe: "u_C(t) = U₀ · e^(−t/τ)",
      expectedValue: uc,
      correctUnit: "V",
      unitOptions: ["V", "A", "s", "J"],
      tolerancePct: 2.5,
      solutionStepsHe: [`u_C(${t}) = ${u0} · e^(−${round(t / tau, 2)}) = ${uc} V`],
      commonMistakes: [
        { wrongValue: round(u0 * (1 - Math.exp(-t / tau)), 2), messageHe: "חישבת נוסחת טעינה במקום פריקה! בפריקה המתח דועך לפי U₀·e^(−t/τ)." },
      ],
    });
  });

  // 5 Energy stored in Capacitor (mJ) and Inductor (J)
  const energyL2: Array<{ kind: "C" | "L"; val: number; drive: number }> = [
    { kind: "C", val: 200, drive: 50 },   // µF, V -> 250 mJ
    { kind: "C", val: 500, drive: 20 },   // 100 mJ
    { kind: "C", val: 100, drive: 100 },  // 500 mJ
    { kind: "L", val: 0.4, drive: 5 },    // H, A -> 5 J
    { kind: "L", val: 0.2, drive: 10 },   // 10 J
  ];
  energyL2.forEach(({ kind, val, drive }) => {
    if (kind === "C") {
      const mJ = round(0.5 * (val * 1e-6) * drive * drive * 1000, 1);
      list.push({
        subtopicHe: sub4,
        difficulty: 2,
        titleHe: `אנרגיה אגורה בקבל (${val} µF ב-${drive} V)`,
        promptHe: `קבל בקיבול C = ${val} µF טעון למתח U = ${drive} V. מהי האנרגיה האגורה בו במילי-ג׳אול (mJ)?`,
        analogyHintHe: "האנרגיה בדלי המים גדלה בריבוע הגובה/הלחץ — ½·C·U²!",
        formulaHintHe: "W_C = ½ · C · U² (כפלו ב-1,000 ל-mJ)",
        expectedValue: mJ,
        correctUnit: "mJ",
        unitOptions: ["mJ", "J", "W", "V"],
        tolerancePct: 2,
        solutionStepsHe: [`W_C = 0.5 · ${val}×10⁻⁶ · ${drive}² = ${round(mJ / 1000, 4)} J = ${mJ} mJ`],
        commonMistakes: [
          { wrongValue: round(mJ * 2, 1), messageHe: "שכחת את הפקטור ½ בנוסחה W_C = ½·C·U²!" },
        ],
      });
    } else {
      const joules = round(0.5 * val * drive * drive, 2);
      list.push({
        subtopicHe: sub4,
        difficulty: 2,
        titleHe: `אנרגיה מגנטית אגורה בסליל (L = ${val} H, I = ${drive} A)`,
        promptHe: `דרך סליל בעל השראות L = ${val} H זורם זרם קבוע I = ${drive} A. מהי האנרגיה המגנטית W_L האגורה בו בג׳אול?`,
        analogyHintHe: "בדיוק כמו אנרגיה קינטית של קרונית נוסעת (½·m·v²), בסליל האנרגיה היא ½·L·I²!",
        formulaHintHe: "W_L = ½ · L · I²",
        expectedValue: joules,
        correctUnit: "J",
        unitOptions: ["J", "mJ", "W", "H"],
        tolerancePct: 2,
        solutionStepsHe: [`W_L = 0.5 · ${val} · ${drive}² = ${joules} J`],
        commonMistakes: [
          { wrongValue: round(joules * 2, 2), messageHe: "שכחת לכפול ב-½ בנוסחת האנרגיה W_L = ½·L·I²!" },
        ],
      });
    }
  });

  // --- Level 3 (36..50) ---
  // 5 Time to reach target voltage in RC (natural log!)
  const timeToVL3: Array<[number, number, number]> = [
    [10, 2, 5],    // half -> tau * ln(2)
    [20, 4, 15],   // 75% -> tau * ln(4)
    [12, 5, 9],    // 75%
    [100, 3, 80],  // 80% -> tau * ln(5)
    [24, 2, 12],   // 50%
  ];
  timeToVL3.forEach(([u, tau, uTarget]) => {
    const tSec = round(-tau * Math.log(1 - uTarget / u), 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 3,
      titleHe: `זמן הגעה למתח סף ${uTarget} V בטעינת RC (מעגל השהיה)`,
      promptHe: `מעגל השהיה RC בעל קבוע זמן τ = ${tau} s מחובר למקור U = ${u} V. לאחר כמה שניות יגיע מתח הקבל הריק ל-${uTarget} V?`,
      analogyHintHe: "מבודדים את t מתוך העקומה המעריכית באמצעות לוגריתם טבעי ln!",
      formulaHintHe: "t = −τ · ln(1 − u_C / U)",
      expectedValue: tSec,
      correctUnit: "s",
      unitOptions: ["s", "ms", "V", "Hz"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `1 − u_C/U = 1 − ${uTarget}/${u} = ${round(1 - uTarget / u, 3)}`,
        `t = −${tau} · ln(${round(1 - uTarget / u, 3)}) ≈ ${tSec} s`,
      ],
      commonMistakes: [
        { wrongValue: round((uTarget / u) * tau, 2), messageHe: "הנחת טעינה ליניארית בקו ישר! קבל נטען בצורה מעריכית וחובה להשתמש ב-ln." },
      ],
    });
  });

  // 5 RL current rise i(t) = (U/R)*(1 - e^(-t/tau))
  const rlRiseL3: Array<[number, number, number, number]> = [
    [24, 6, 300, 50],   // tau=50ms, t=50ms -> 63.2% of 4A
    [48, 8, 400, 100],  // tau=50ms, t=100ms -> 86.5% of 6A
    [20, 4, 200, 50],   // tau=50ms, t=50ms -> 63.2% of 5A
    [60, 10, 500, 150], // tau=50ms, t=150ms -> 95% of 6A
    [30, 5, 100, 20],   // tau=20ms, t=20ms -> 63.2% of 6A
  ];
  rlRiseL3.forEach(([u, r, lMh, tMs]) => {
    const tauMs = lMh / r;
    const iMax = u / r;
    const iT = round(iMax * (1 - Math.exp(-tMs / tauMs)), 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 3,
      titleHe: `עליית זרם בסליל RL בזמן t = ${tMs} ms`,
      promptHe: `סליל L = ${lMh} mH ונגד R = ${r} Ω מחוברים בטור למקור DC של ${u} V. מהו הזרם במעגל לאחר t = ${tMs} ms מרגע סגירת המפסק?`,
      analogyHintHe: "בדיוק כמו קרונית כבדה שמתחילה להאיץ מ-0 עד למהירות הסופית I_∞ = U/R לפי קבוע הזמן τ = L/R.",
      formulaHintHe: "τ = L/R, I_∞ = U/R  ⇒  i(t) = I_∞ · (1 − e^(−t/τ))",
      expectedValue: iT,
      correctUnit: "A",
      unitOptions: ["A", "mA", "ms", "V"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `τ = ${lMh} mH / ${r} Ω = ${tauMs} ms`,
        `I_∞ = ${u} / ${r} = ${iMax} A`,
        `i(${tMs} ms) = ${iMax} · (1 − e^(−${round(tMs / tauMs, 2)})) ≈ ${iT} A`,
      ],
      commonMistakes: [
        { wrongValue: iMax, messageHe: "נתת את הזרם הסופי במצב מתמיד (t = ∞) במקום את הזרם הרגעי בזמן t!" },
      ],
    });
  });

  // 5 Design R for desired 5*tau settling time (or tau) given C
  const designRCL3: Array<[number, number]> = [
    [10, 200], // full time 5tau=10s -> tau=2s, C=200uF -> R=10k
    [5, 100],  // tau=1s -> R=10k
    [15, 500], // tau=3s -> R=6k
    [20, 400], // tau=4s -> R=10k
    [2.5, 50], // tau=0.5s -> R=10k
  ];
  designRCL3.forEach(([fullSec, cUf]) => {
    const tau = fullSec / 5;
    const rKohm = round(tau / (cUf * 1e-6) / 1000, 2);
    list.push({
      subtopicHe: sub1,
      difficulty: 3,
      titleHe: `תכנון נגד R לזמן טעינה מלא של ${fullSec} שניות`,
      promptHe: `רוצים שקבל C = ${cUf} µF יגיע לטעינה מלאה (5τ) בדיוק תוך ${fullSec} שניות. איזה נגד טעינה R (בקילו-אוהם, kΩ) יש לחבר בטור לקבל?`,
      analogyHintHe: "קודם מחלקים את זמן הטעינה המלא ב-5 כדי למצוא את τ, ואז בוחרים את צרות הברז R = τ / C!",
      formulaHintHe: "τ = t_full / 5  ⇒  R = τ / C",
      expectedValue: rKohm,
      correctUnit: "kΩ",
      unitOptions: ["kΩ", "Ω", "s", "µF"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `τ = ${fullSec} / 5 = ${tau} s`,
        `R = ${tau} / (${cUf}×10⁻⁶) = ${rKohm * 1000} Ω = ${rKohm} kΩ`,
      ],
      commonMistakes: [
        { wrongValue: round(rKohm * 5, 2), messageHe: "שכחת לחלק ב-5! זמן טעינה מלא הוא 5τ, לא 1τ." },
      ],
    });
  });

  return finalizeTopic("transients", 7, list);
}

/* ============================================================================
   TOPIC 8: POWER FACTOR CORRECTION, VOLTAGE DROP & THEVENIN (50: 15/20/15)
   ============================================================================ */
function buildChapter8(): TopicExercise[] {
  const list: RawExerciseInput[] = [];
  const sub1 = "משולש הספקים ושיפור כופל הספק (Q_c)";
  const sub2 = "בחירת קבל שיפור cos φ (µF)";
  const sub3 = "מפל מתח בקו חד-פאזי ותלת-פאזי (ΔU%)";
  const sub4 = "בחירת שטח חתך כבל ותבנין";

  const SQ3 = Math.sqrt(3);

  // --- Level 1 (1..15) ---
  // 5 Power triangle S = sqrt(P² + Q²)
  const pTriL1: Array<[number, number, number]> = [
    [6, 8, 10],
    [12, 16, 20],
    [30, 40, 50],
    [15, 20, 25],
    [24, 18, 30],
  ];
  pTriL1.forEach(([p, q, s]) => {
    list.push({
      subtopicHe: sub1,
      difficulty: 1,
      titleHe: `משולש ההספקים (P = ${p} kW, Q = ${q} kVAr)`,
      promptHe: `מפעל צורך הספק פעיל P = ${p} kW והספק היגבי Q = ${q} kVAr. מהו ההספק המדומה S (ב-kVA)?`,
      analogyHintHe: "כוס הבירה בפיתגורס: הבירה (P) והקצף (Q) ניצבים זה לזה, וגודל הכוס S הוא היתר √(P² + Q²)!",
      formulaHintHe: "S = √(P² + Q²)",
      expectedValue: s,
      correctUnit: "kVA",
      unitOptions: ["kVA", "kW", "kVAr", "A"],
      tolerancePct: 2,
      solutionStepsHe: [`S = √(${p}² + ${q}²) = ${s} kVA`],
      commonMistakes: [
        { wrongValue: p + q, messageHe: "חיברת P + Q בחיבור רגיל! במשולש ההספקים S = √(P² + Q²)." },
      ],
    });
  });

  // 5 Percentage voltage drop ΔU% = (ΔU / U_n) * 100
  const dropPctL1: Array<[number, number]> = [
    [6.9, 230],
    [4.6, 230],
    [11.5, 230],
    [12, 400],
    [8, 400],
  ];
  dropPctL1.forEach(([dU, uN]) => {
    const pct = round((dU / uN) * 100, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 1,
      titleHe: `אחוז מפל מתח (ΔU = ${dU} V מתוך ${uN} V)`,
      promptHe: `לאורך כבל הזנה ברשת ${uN} V נמדד מפל מתח של ΔU = ${dU} V. מהו אחוז מפל המתח ΔU%?`,
      analogyHintHe: "איזה אחוז מלחץ המשאבה הלך לאיבוד לאורך צינור ההשקיה (בתאורה מותר עד 3%, בכוח עד 5%).",
      formulaHintHe: "ΔU% = (ΔU / U_n) · 100%",
      expectedValue: pct,
      correctUnit: "%",
      unitOptions: ["%", "V", "Ω", "mm²"],
      tolerancePct: 2,
      solutionStepsHe: [`ΔU% = (${dU} / ${uN}) · 100% = ${pct}%`],
      commonMistakes: [],
    });
  });

  // 5 Reactive power Q from S and P: Q = sqrt(S² - P²)
  const qFromSPL1: Array<[number, number, number]> = [
    [10, 8, 6],
    [25, 20, 15],
    [50, 40, 30],
    [100, 80, 60],
    [20, 16, 12],
  ];
  qFromSPL1.forEach(([s, p, q]) => {
    list.push({
      subtopicHe: sub1,
      difficulty: 1,
      titleHe: `מציאת הספק היגבי Q (S = ${s} kVA, P = ${p} kW)`,
      promptHe: `שנאי מספק הספק מדומה S = ${s} kVA לצרכן בעל הספק פעיל P = ${p} kW. מהו ההספק ההיגבי Q (ב-kVAr)?`,
      analogyHintHe: "יודעים את גודל הכוס (S) ואת כמות הבירה (P) — מוצאים את הקצף Q לפי פיתגורס.",
      formulaHintHe: "Q = √(S² − P²)",
      expectedValue: q,
      correctUnit: "kVAr",
      unitOptions: ["kVAr", "kVA", "kW", "µF"],
      tolerancePct: 2,
      solutionStepsHe: [`Q = √(${s}² − ${p}²) = ${q} kVAr`],
      commonMistakes: [
        { wrongValue: s - p, messageHe: "חיסרת S − P בחיסור רגיל במקום להשתמש במשפט פיתגורס!" },
      ],
    });
  });

  // --- Level 2 (16..35) ---
  // 7 Single-phase cable voltage drop (factor 2)
  const drop1PhL2: Array<[number, number, number, number]> = [
    [40, 2.5, 16, 1.0],
    [50, 4, 20, 0.9],
    [30, 1.5, 10, 1.0],
    [60, 6, 25, 0.85],
    [80, 10, 32, 0.95],
    [45, 2.5, 12, 0.8],
    [70, 4, 15, 1.0],
  ];
  drop1PhL2.forEach(([l, a, i, cosPhi]) => {
    const dU = round((2 * 0.0175 * l * i * cosPhi) / a, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 2,
      titleHe: `מפל מתח בקו חד-פאזי (L=${l} m, A=${a} mm², I=${i} A)`,
      promptHe: `כבל נחושת חד-פאזי (ρ = 0.0175) באורך L = ${l} m ושטח חתך A = ${a} mm² מזין עומס בזרם I = ${i} A וכופל הספק cos φ = ${cosPhi}. מהו מפל המתח ΔU בוולט?`,
      analogyHintHe: "בחד-פאזי המים זורמים גם הלוך וגם חזור (פקטור 2) — ככל שהצינור רחב יותר (A), ירידת הלחץ קטנה יותר.",
      formulaHintHe: "ΔU = (2 · ρ · L · I · cos φ) / A",
      expectedValue: dU,
      correctUnit: "V",
      unitOptions: ["V", "%", "Ω", "mm²"],
      tolerancePct: 2.5,
      solutionStepsHe: [`ΔU = (2 · 0.0175 · ${l} · ${i} · ${cosPhi}) / ${a} = ${dU} V`],
      commonMistakes: [
        { wrongValue: round(dU / 2, 2), messageHe: "שכחת את הפקטור 2 (הלוך + חזור) בנוסחת מפל המתח החד-פאזי!" },
      ],
    });
  });

  // 7 Three-phase cable voltage drop (factor √3)
  const drop3PhL2: Array<[number, number, number, number]> = [
    [60, 6, 30, 0.85],
    [80, 10, 40, 0.9],
    [100, 16, 50, 0.8],
    [50, 4, 20, 0.85],
    [120, 25, 63, 0.9],
    [90, 10, 35, 0.86],
    [150, 35, 80, 0.88],
  ];
  drop3PhL2.forEach(([l, a, i, cosPhi]) => {
    const dU = round((SQ3 * 0.0175 * l * i * cosPhi) / a, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 2,
      titleHe: `מפל מתח בקו תלת-פאזי (L=${l} m, A=${a} mm², I=${i} A)`,
      promptHe: `כבל נחושת תלת-פאזי (ρ = 0.0175) באורך L = ${l} m ושטח חתך A = ${a} mm² מזין מנוע בזרם I = ${i} A ו-cos φ = ${cosPhi}. מהו מפל המתח ΔU בוולט?`,
      analogyHintHe: "בתלת-פאזי מאוזן אין זרם חוזר באפס — לכן הפקטור הוא √3 במקום 2!",
      formulaHintHe: "ΔU = (√3 · ρ · L · I · cos φ) / A",
      expectedValue: dU,
      correctUnit: "V",
      unitOptions: ["V", "%", "Ω", "A"],
      tolerancePct: 2.5,
      solutionStepsHe: [`ΔU = (√3 · 0.0175 · ${l} · ${i} · ${cosPhi}) / ${a} ≈ ${dU} V`],
      commonMistakes: [
        { wrongValue: round((2 * 0.0175 * l * i * cosPhi) / a, 2), messageHe: "השתמשת בפקטור 2 של חד-פאזי! בקו תלת-פאזי הפקטור הוא √3." },
      ],
    });
  });

  // 6 Reactive power Q_c needed to improve cos phi1 -> cos phi2
  const qcL2: Array<[number, number, number]> = [
    [100, 0.7, 0.95],
    [50, 0.75, 0.95],
    [80, 0.65, 0.92],
    [60, 0.72, 0.96],
    [120, 0.8, 0.95],
    [40, 0.6, 0.9],
  ];
  qcL2.forEach(([pKw, c1, c2]) => {
    const t1 = Math.tan(Math.acos(c1));
    const t2 = Math.tan(Math.acos(c2));
    const qc = round(pKw * (t1 - t2), 1);
    list.push({
      subtopicHe: sub1,
      difficulty: 2,
      titleHe: `הספק קבלים Q_c לשיפור cos φ (${c1} → ${c2})`,
      promptHe: `מפעל צורך P = ${pKw} kW בכופל הספק cos φ₁ = ${c1}. איזה הספק קבלים Q_c (ב-kVAr) נדרש כדי לשפר את כופל ההספק ל-cos φ₂ = ${c2}?`,
      analogyHintHe: "כוס הבירה: כמות הבירה P נשארת קבועה — מחשבים כמה 'קצף' (Q₁ − Q₂) צריך לקזז עם קבלים!",
      formulaHintHe: "Q_c = P · (tan φ₁ − tan φ₂)",
      expectedValue: qc,
      correctUnit: "kVAr",
      unitOptions: ["kVAr", "kW", "kVA", "µF"],
      tolerancePct: 3,
      solutionStepsHe: [
        `tan φ₁ = tan(arccos ${c1}) ≈ ${round(t1, 3)},  tan φ₂ = tan(arccos ${c2}) ≈ ${round(t2, 3)}`,
        `Q_c = ${pKw} · (${round(t1, 3)} − ${round(t2, 3)}) ≈ ${qc} kVAr`,
      ],
      commonMistakes: [
        { wrongValue: round(pKw * (c2 - c1), 1), messageHe: "חיסרת cos φ₂ − cos φ₁ במקום להשתמש בטנגנסים: P · (tan φ₁ − tan φ₂)!" },
      ],
    });
  });

  // --- Level 3 (36..50) ---
  // 5 Minimum cable cross-section A_min for max 3% voltage drop (single & 3-phase)
  const cableSizeL3: Array<{ threePhase: boolean; l: number; i: number; cosPhi: number; maxPct: number }> = [
    { threePhase: false, l: 50, i: 16, cosPhi: 1.0, maxPct: 3 },
    { threePhase: false, l: 60, i: 20, cosPhi: 0.9, maxPct: 3 },
    { threePhase: true, l: 80, i: 32, cosPhi: 0.85, maxPct: 3 },
    { threePhase: true, l: 120, i: 50, cosPhi: 0.86, maxPct: 5 },
    { threePhase: true, l: 100, i: 40, cosPhi: 0.9, maxPct: 3 },
  ];
  cableSizeL3.forEach(({ threePhase, l, i, cosPhi, maxPct }) => {
    const uN = threePhase ? 400 : 230;
    const factor = threePhase ? SQ3 : 2;
    const maxDu = (uN * maxPct) / 100;
    const aMin = round((factor * 0.0175 * l * i * cosPhi) / maxDu, 2);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `שטח חתך מינימלי לפי מפל מתח ${maxPct}% (${threePhase ? "3~" : "1~"}, L=${l} m)`,
      promptHe: `נדרש להזין קו נחושת ${threePhase ? "תלת-פאזי (400 V)" : "חד-פאזי (230 V)"} באורך L = ${l} m בזרם I = ${i} A ו-cos φ = ${cosPhi}, כך שמפל המתח לא יעלה על ${maxPct}%. מהו שטח החתך המינימלי המחושב A_min בממ״ר?`,
      analogyHintHe: "מחשבים כמה וולט מותר לאבד לאורך הצינור (ΔU_max), ואז בוחרים את הקוטר המינימלי שמבטיח זאת!",
      formulaHintHe: `ΔU_max = ${maxPct}% · ${uN} V  ⇒  A_min = (${threePhase ? "√3" : "2"} · ρ · L · I · cos φ) / ΔU_max`,
      expectedValue: aMin,
      correctUnit: "mm²",
      unitOptions: ["mm²", "V", "%", "Ω"],
      tolerancePct: 3,
      solutionStepsHe: [
        `ΔU_max = ${maxPct / 100} · ${uN} = ${round(maxDu, 2)} V`,
        `A_min = (${threePhase ? "√3" : "2"} · 0.0175 · ${l} · ${i} · ${cosPhi}) / ${round(maxDu, 2)} ≈ ${aMin} mm²`,
      ],
      commonMistakes: [
        { wrongValue: round((factor * 0.0175 * l * i * cosPhi) / maxPct, 2), messageHe: `הצבת ${maxPct} במכנה במקום להמיר ${maxPct}% לוולט (${round(maxDu, 1)} V)!` },
      ],
    });
  });

  // 5 Required capacitance C (µF) for single-phase 230V/50Hz load PF improvement
  const capUfL3: Array<[number, number, number]> = [
    [2.3, 0.7, 0.95],
    [4.0, 0.75, 0.95],
    [1.5, 0.65, 0.92],
    [3.0, 0.72, 0.95],
    [5.0, 0.8, 0.96],
  ];
  capUfL3.forEach(([pKw, c1, c2]) => {
    const qcVar = pKw * 1000 * (Math.tan(Math.acos(c1)) - Math.tan(Math.acos(c2)));
    const cUf = round((qcVar / (2 * Math.PI * 50 * 230 * 230)) * 1e6, 1);
    list.push({
      subtopicHe: sub2,
      difficulty: 3,
      titleHe: `חישוב קיבול קבל שיפור cos φ (P = ${pKw} kW ב-230 V)`,
      promptHe: `מנוע חד-פאזי 230 V / 50 Hz צורך P = ${pKw} kW בכופל הספק ${c1}. איזה קבל C (במיקרו-פאראד, µF) יש לחבר במקביל אליו כדי לשפר ל-${c2}?`,
      analogyHintHe: "קודם מוצאים כמה 'קצף' Q_c צריך לקזז, ואז מתרגמים אותו לגודל הקבל ב-µF!",
      formulaHintHe: "Q_c = P·(tan φ₁ − tan φ₂)  ⇒  C = Q_c / (2 · π · f · U²)",
      expectedValue: cUf,
      correctUnit: "µF",
      unitOptions: ["µF", "kVAr", "Ω", "A"],
      tolerancePct: 3.5,
      solutionStepsHe: [
        `Q_c = ${pKw * 1000} · (tan φ₁ − tan φ₂) ≈ ${round(qcVar, 0)} VAr`,
        `C = ${round(qcVar, 0)} / (2π · 50 · 230²) ≈ ${cUf} µF`,
      ],
      commonMistakes: [
        { wrongValue: round(qcVar / 1000, 2), messageHe: "חישבת את Q_c ב-kVAr אך שכחת להמיר לקיבול הקבל C = Q_c / (2πfU²)!" },
      ],
    });
  });

  // 5 Thevenin equivalent (U_th from voltage divider and R_th = R1 || R2) -> find load current
  const thevL3: Array<[number, number, number, number]> = [
    [24, 6, 6, 7],   // Uth=12, Rth=3, RL=7 -> I=1.2A
    [30, 10, 20, 13.33], // Uth=20, Rth=6.67, RL=13.33 -> I=1A
    [40, 12, 4, 7],  // Uth=10, Rth=3, RL=7 -> I=1A
    [60, 20, 20, 10], // Uth=30, Rth=10, RL=10 -> I=1.5A
    [36, 6, 12, 8],  // Uth=24, Rth=4, RL=8 -> I=2A
  ];
  thevL3.forEach(([u, r1, r2, rL]) => {
    const uTh = (u * r2) / (r1 + r2);
    const rTh = (r1 * r2) / (r1 + r2);
    const iL = round(uTh / (rTh + rL), 2);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `משפט תבנין — זרם בעומס (U=${u} V, R₁=${r1} Ω, R₂=${r2} Ω)`,
      promptHe: `מחלק מתח מורכב ממקור U = ${u} V, נגד טורי R₁ = ${r1} Ω ונגד מקבילי R₂ = ${r2} Ω. להדקי R₂ מחברים עומס R_L = ${rL} Ω. השתמשו בשקול תבנין כדי למצוא את הזרם בעומס I_L.`,
      analogyHintHe: "תבנין מפשט כל רשת מורכבת למשאבה אחת שקולה (U_th) עם צינור פנימי אחד (R_th = R₁ || R₂)!",
      formulaHintHe: "U_th = U·R₂/(R₁+R₂),  R_th = R₁||R₂  ⇒  I_L = U_th / (R_th + R_L)",
      expectedValue: iL,
      correctUnit: "A",
      unitOptions: ["A", "V", "Ω", "W"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `U_th = ${u} · ${r2} / (${r1} + ${r2}) = ${round(uTh, 2)} V`,
        `R_th = (${r1} · ${r2}) / (${r1} + ${r2}) = ${round(rTh, 2)} Ω`,
        `I_L = ${round(uTh, 2)} / (${round(rTh, 2)} + ${rL}) = ${iL} A`,
      ],
      commonMistakes: [
        { wrongValue: round(uTh / rL, 2), messageHe: "שכחת להוסיף את התנגדות תבנין R_th למכנה!" },
      ],
    });
  });

  return finalizeTopic("power-factor-drop", 8, list);
}

/* ============================================================================
   TOPIC 9: ELECTROMAGNETISM, FARADAY & TRANSFORMERS (50: 15/20/15)
   ============================================================================ */
function buildChapter9(): TopicExercise[] {
  const list: RawExerciseInput[] = [];
  const sub1 = "שטף מגנטי (Φ = B·A) והמרת cm²→m²";
  const sub2 = "כוח לורנץ על מוליך (F = B·I·L)";
  const sub3 = "חוק פאראדיי-לנץ וכא״מ מושרה";
  const sub4 = "שנאי אידיאלי וממשי (יחסי מתח, זרם ונצילות)";

  // --- Level 1 (1..15) ---
  // 5 Magnetic flux Φ = B * A (mWb)
  const fluxL1: Array<[number, number]> = [
    [0.5, 0.04],
    [1.2, 0.05],
    [0.8, 0.025],
    [1.5, 0.02],
    [0.4, 0.1],
  ];
  fluxL1.forEach(([b, a]) => {
    const phiMwb = round(b * a * 1000, 1);
    list.push({
      subtopicHe: sub1,
      difficulty: 1,
      titleHe: `שטף מגנטי בליבה (B = ${b} T, A = ${a} m²)`,
      promptHe: `צפיפות השטף המגנטי בליבת ברזל בשטח חתך A = ${a} m² היא B = ${b} T. מהו השטף המגנטי Φ במילי-וובר (mWb)?`,
      analogyHintHe: "שטף = עוצמת הרוח (B) כפול שטח החלון (A): Φ = B · A (וכופלים ב-1,000 ל-mWb).",
      formulaHintHe: "Φ = B · A (×1,000 ל-mWb)",
      expectedValue: phiMwb,
      correctUnit: "mWb",
      unitOptions: ["mWb", "Wb", "T", "N"],
      tolerancePct: 2,
      solutionStepsHe: [`Φ = ${b} · ${a} = ${round(b * a, 4)} Wb = ${phiMwb} mWb`],
      commonMistakes: [
        { wrongValue: round(b * a, 4), messageHe: "נתת את התוצאה בוובר (Wb) במקום במילי-וובר (mWb — כפול 1,000)!" },
      ],
    });
  });

  // 5 Lorentz force F = B * I * L
  const lorL1: Array<[number, number, number]> = [
    [0.5, 10, 0.4],
    [1.2, 5, 0.5],
    [0.8, 15, 0.25],
    [1.0, 8, 0.6],
    [0.4, 20, 0.5],
  ];
  lorL1.forEach(([b, i, l]) => {
    const f = round(b * i * l, 2);
    list.push({
      subtopicHe: sub2,
      difficulty: 1,
      titleHe: `כוח לורנץ על מוליך (B=${b} T, I=${i} A, L=${l} m)`,
      promptHe: `מוליך ישר באורך L = ${l} m נושא זרם I = ${i} A ונמצא בניצב לשדה מגנטי B = ${b} T. מהו הכוח המגנטי F הפועל עליו?`,
      analogyHintHe: "עקרון המנוע החשמלי: שדה חזק יותר, זרם חזק יותר או חוט ארוך יותר → דחיפה (מומנט) גדולה יותר!",
      formulaHintHe: "F = B · I · L",
      expectedValue: f,
      correctUnit: "N",
      unitOptions: ["N", "T", "Wb", "V"],
      tolerancePct: 2,
      solutionStepsHe: [`F = ${b} · ${i} · ${l} = ${f} N`],
      commonMistakes: [],
    });
  });

  // 5 Ideal transformer V2 from turns ratio
  const xfmrVL1: Array<[number, number, number]> = [
    [230, 1000, 100],
    [230, 500, 50],
    [400, 800, 200],
    [230, 460, 48],
    [120, 600, 150],
  ];
  xfmrVL1.forEach(([u1, n1, n2]) => {
    const u2 = round((u1 * n2) / n1, 1);
    list.push({
      subtopicHe: sub4,
      difficulty: 1,
      titleHe: `מתח משני בשנאי אידיאלי (${n1}:${n2} כריכות)`,
      promptHe: `לשנאי אידיאלי N₁ = ${n1} כריכות בראשוני ו-N₂ = ${n2} כריכות במשני. הראשוני מחובר למתח U₁ = ${u1} V. מהו מתח המשני U₂?`,
      analogyHintHe: "תיבת הילוכים באופניים: יחס המתח זהה בדיוק ליחס הכריכות (פחות כריכות ← מתח נמוך יותר).",
      formulaHintHe: "U₂ = U₁ · (N₂ / N₁)",
      expectedValue: u2,
      correctUnit: "V",
      unitOptions: ["V", "A", "W", "כריכות"],
      tolerancePct: 2,
      solutionStepsHe: [`U₂ = ${u1} · (${n2} / ${n1}) = ${u2} V`],
      commonMistakes: [
        { wrongValue: round((u1 * n1) / n2, 1), messageHe: "הפכת את יחס הכריכות! כאן N₂ < N₁ ולכן השנאי מוריד מתח." },
      ],
    });
  });

  // --- Level 2 (16..35) ---
  // 5 Flux with cm² → m² conversion (classic trap: ÷10,000!)
  const fluxCmL2: Array<[number, number]> = [
    [1.2, 50],
    [0.8, 100],
    [1.5, 40],
    [1.0, 25],
    [0.6, 80],
  ];
  fluxCmL2.forEach(([b, aCm2]) => {
    const phiMwb = round(b * (aCm2 / 10000) * 1000, 2);
    list.push({
      subtopicHe: sub1,
      difficulty: 2,
      titleHe: `שטף מגנטי עם המרת cm² ל-m² (A = ${aCm2} cm²)`,
      promptHe: `שטח חתך של ליבת שנאי הוא A = ${aCm2} cm² וצפיפות השטף היא B = ${b} T. מהו השטף המגנטי Φ במילי-וובר (mWb)?`,
      analogyHintHe: "מלכודת קלאסית! 1 m² = 10,000 cm² (כי 100 × 100 = 10,000) — לא מחלקים ב-100!",
      formulaHintHe: "A(m²) = A(cm²) / 10,000  ⇒  Φ = B · A",
      expectedValue: phiMwb,
      correctUnit: "mWb",
      unitOptions: ["mWb", "Wb", "T", "cm²"],
      tolerancePct: 2,
      solutionStepsHe: [
        `A = ${aCm2} / 10,000 = ${aCm2 / 10000} m²`,
        `Φ = ${b} · ${aCm2 / 10000} = ${round(phiMwb / 1000, 5)} Wb = ${phiMwb} mWb`,
      ],
      commonMistakes: [
        { wrongValue: round(phiMwb * 100, 1), messageHe: "חילקת את cm² ב-100 במקום ב-10,000! זכרו: 1 m² = 100×100 = 10,000 cm²." },
      ],
    });
  });

  // 5 Faraday EMF e = N * ΔΦ / Δt
  const faradayL2: Array<[number, number, number]> = [
    [200, 5, 0.02], // N, dPhi(mWb), dt(s) -> 50 V
    [500, 4, 0.05], // 40 V
    [100, 8, 0.01], // 80 V
    [400, 3, 0.04], // 30 V
    [300, 6, 0.02], // 90 V
  ];
  faradayL2.forEach(([n, dPhiMwb, dt]) => {
    const emf = round((n * (dPhiMwb * 1e-3)) / dt, 1);
    list.push({
      subtopicHe: sub3,
      difficulty: 2,
      titleHe: `חוק פאראדיי (N = ${n}, ΔΦ = ${dPhiMwb} mWb ב-${dt} s)`,
      promptHe: `דרך סליל בעל N = ${n} כריכות משתנה השטף המגנטי ב-ΔΦ = ${dPhiMwb} mWb במשך Δt = ${dt} שניות. מהו הכא״מ המושרה e בוולט?`,
      analogyHintHe: "דינמו באופניים: ככל שמשנים את השטף מהר יותר (Δt קטן) או שיש יותר ליפופים (N), המתח המושרה גבוה יותר!",
      formulaHintHe: "e = N · (ΔΦ / Δt) (המירו mWb ל-Wb: ÷1,000)",
      expectedValue: emf,
      correctUnit: "V",
      unitOptions: ["V", "mV", "Wb", "A"],
      tolerancePct: 2,
      solutionStepsHe: [`e = ${n} · (${dPhiMwb}×10⁻³) / ${dt} = ${emf} V`],
      commonMistakes: [
        { wrongValue: round(emf * 1000, 0), messageHe: "שכחת להמיר ממילי-וובר (mWb) לוובר (÷1,000)!" },
      ],
    });
  });

  // 5 Motional EMF e = B * L * v
  const motionalL2: Array<[number, number, number]> = [
    [0.8, 0.5, 10],
    [1.2, 0.4, 5],
    [0.5, 0.6, 20],
    [1.5, 0.2, 8],
    [0.6, 0.5, 15],
  ];
  motionalL2.forEach(([b, l, v]) => {
    const emf = round(b * l * v, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 2,
      titleHe: `כא״מ תנועה בגנרטור (B=${b} T, L=${l} m, v=${v} m/s)`,
      promptHe: `מוליך באורך L = ${l} m נע במהירות v = ${v} m/s בניצב לשדה מגנטי B = ${b} T. מהו המתח המושרה e בין קצותיו?`,
      analogyHintHe: "מוליך שחותך קווי שדה מגנטי מהר יותר (v) מפיק מתח גבוה יותר: e = B · L · v.",
      formulaHintHe: "e = B · L · v",
      expectedValue: emf,
      correctUnit: "V",
      unitOptions: ["V", "N", "T", "A"],
      tolerancePct: 2,
      solutionStepsHe: [`e = ${b} · ${l} · ${v} = ${emf} V`],
      commonMistakes: [],
    });
  });

  // 5 Ideal transformer current reflection I1 = I2 * (U2 / U1)
  const xfmrIL2: Array<[number, number, number]> = [
    [230, 23, 10],
    [400, 24, 25],
    [230, 11.5, 20],
    [22000, 400, 110],
    [230, 46, 15],
  ];
  xfmrIL2.forEach(([u1, u2, i2]) => {
    const i1 = round((i2 * u2) / u1, 2);
    list.push({
      subtopicHe: sub4,
      difficulty: 2,
      titleHe: `זרם ראשוני בשנאי אידיאלי (${u1} V / ${u2} V, I₂ = ${i2} A)`,
      promptHe: `שנאי אידיאלי מוריד מתח מ-${u1} V ל-${u2} V. בצד המשני זורם זרם עומס I₂ = ${i2} A. מהו הזרם בצד הראשוני I₁?`,
      analogyHintHe: "הילוכים באופניים: צד המתח הגבוה תמיד נושא זרם נמוך יותר (U₁·I₁ = U₂·I₂)!",
      formulaHintHe: "U₁ · I₁ = U₂ · I₂  ⇒  I₁ = I₂ · (U₂ / U₁)",
      expectedValue: i1,
      correctUnit: "A",
      unitOptions: ["A", "V", "kVA", "Ω"],
      tolerancePct: 2,
      solutionStepsHe: [`I₁ = ${i2} · (${u2} / ${u1}) = ${i1} A`],
      commonMistakes: [
        { wrongValue: round((i2 * u1) / u2, 2), messageHe: "הפכת את יחס הזרמים! הזרם הפוך למתח — בצד המתח הגבוה הזרם קטן יותר." },
      ],
    });
  });

  // --- Level 3 (36..50) ---
  // 5 Real transformer primary current with load resistance & efficiency
  const xfmrRealL3: Array<[number, number, number, number]> = [
    [230, 23, 2.3, 92], // I2=10A, P2=230W, P1=250W -> I1=1.09A
    [230, 46, 4.6, 90], // I2=10A, P2=460W, P1=511.1W -> I1=2.22A
    [400, 40, 2, 95],   // I2=20A, P2=800W, P1=842.1W -> I1=2.11A
    [230, 24, 1.2, 96], // I2=20A, P2=480W, P1=500W -> I1=2.17A
    [400, 100, 5, 92],  // I2=20A, P2=2000W, P1=2173.9W -> I1=5.43A
  ];
  xfmrRealL3.forEach(([u1, u2, rLoad, etaPct]) => {
    const i2 = u2 / rLoad;
    const p2 = u2 * i2;
    const p1 = p2 / (etaPct / 100);
    const i1 = round(p1 / u1, 2);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `שנאי ממשי בנצילות ${etaPct}% עם עומס R_L = ${rLoad} Ω`,
      promptHe: `שנאי ${u1} V / ${u2} V בעל נצילות η = ${etaPct}% מזין עומס התנגדותי R_L = ${rLoad} Ω בצד המשני (cos φ = 1). מהו הזרם בצד הראשוני I₁?`,
      analogyHintHe: "כמו תיבת הילוכים עם מעט חיכוך — קודם מחשבים את הספק העומס P₂, מחלקים בנצילות η כדי לקבל P₁, ואז I₁ = P₁ / U₁.",
      formulaHintHe: "P₂ = U₂² / R_L → P₁ = P₂ / η → I₁ = P₁ / U₁",
      expectedValue: i1,
      correctUnit: "A",
      unitOptions: ["A", "W", "V", "Ω"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `I₂ = ${u2} / ${rLoad} = ${round(i2, 2)} A  ⇒  P₂ = ${round(p2, 1)} W`,
        `P₁ = P₂ / ${etaPct / 100} = ${round(p1, 1)} W`,
        `I₁ = ${round(p1, 1)} / ${u1} ≈ ${i1} A`,
      ],
      commonMistakes: [
        { wrongValue: round((i2 * u2) / u1, 2), messageHe: "חישבת לשנאי אידיאלי ושכחת להתחשב בנצילות η!" },
      ],
    });
  });

  // 5 Three-phase distribution transformer secondary nominal current (S in kVA, U2 = 400 V)
  const distXfmrL3: number[] = [100, 160, 250, 400, 630];
  distXfmrL3.forEach((sKva) => {
    const i2n = round((sKva * 1000) / (Math.sqrt(3) * 400), 1);
    list.push({
      subtopicHe: sub4,
      difficulty: 3,
      titleHe: `זרם נקוב בצד מתח נמוך של שנאי חלוקה ${sKva} kVA`,
      promptHe: `שנאי חלוקה תלת-פאזי של חח״י מדורג ל-22 kV / 400 V בהספק S = ${sKva} kVA. מהו הזרם הנקוב I₂n בצד המתח הנמוך (400 V)?`,
      analogyHintHe: "שנאי מדורג ב-kVA ('גודל הכוס'), ובצד המתח הנמוך (400 V) הזרם גבוה במיוחד: I₂ = S / (√3 · U₂).",
      formulaHintHe: "I₂n = S / (√3 · U₂)",
      expectedValue: i2n,
      correctUnit: "A",
      unitOptions: ["A", "kVA", "V", "kW"],
      tolerancePct: 2,
      solutionStepsHe: [`I₂n = ${sKva * 1000} / (√3 · 400) ≈ ${i2n} A`],
      commonMistakes: [
        { wrongValue: round((sKva * 1000) / 400, 1), messageHe: "שכחת את הפקטור √3 בנוסחת שנאי תלת-פאזי!" },
      ],
    });
  });

  // 5 Transformer turns-per-volt / core flux sizing using E = 4.44 * f * N * Phi_max
  const emfXfmrL3: Array<[number, number, number]> = [
    [230, 50, 500],
    [400, 50, 800],
    [220, 50, 440],
    [110, 50, 250],
    [230, 50, 1000],
  ];
  emfXfmrL3.forEach(([u1, f, n1]) => {
    const phiMwb = round((u1 / (4.44 * f * n1)) * 1000, 2);
    list.push({
      subtopicHe: sub3,
      difficulty: 3,
      titleHe: `שטף מרבי בליבת שנאי (U₁=${u1} V, N₁=${n1}, f=${f} Hz)`,
      promptHe: `סליל ראשוני של שנאי בעל N₁ = ${n1} כריכות מחובר לרשת U₁ = ${u1} V בתדר f = ${f} Hz. מהו השטף המגנטי המרבי Φ_max בליבה במילי-וובר (mWb)? (E = 4.44 · f · N · Φ_max)`,
      analogyHintHe: "נוסחת השנאי הראשית קושרת בין המתח, התדר, מספר הליפופים והשטף המרבי שהליבה חייבת להכיל בלי רוויה!",
      formulaHintHe: "Φ_max = U₁ / (4.44 · f · N₁) (×1,000 ל-mWb)",
      expectedValue: phiMwb,
      correctUnit: "mWb",
      unitOptions: ["mWb", "Wb", "T", "V"],
      tolerancePct: 2.5,
      solutionStepsHe: [
        `Φ_max = ${u1} / (4.44 · ${f} · ${n1}) = ${round(phiMwb / 1000, 5)} Wb = ${phiMwb} mWb`,
      ],
      commonMistakes: [
        { wrongValue: round(phiMwb / 1000, 5), messageHe: "נתת את התוצאה בוובר (Wb) — כפול ב-1,000 לקבלת מילי-וובר (mWb)!" },
      ],
    });
  });

  return finalizeTopic("electromagnetism", 9, list);
}

/* ============================================================================
   UNIFIED BANK BY TOPIC (9 TOPICS × 50 EXERCISES = 450 EXERCISES)
   ============================================================================ */

export const TOPIC_EXERCISE_BANKS: Record<ElectricalTheoryChapterId, TopicExercise[]> = {
  electrostatics: buildChapter1(),
  "ohms-law": buildChapter2(),
  "dc-circuits": buildChapter3(),
  "power-energy": buildChapter4(),
  "ac-circuits": buildChapter5(),
  "three-phase": buildChapter6(),
  transients: buildChapter7(),
  "power-factor-drop": buildChapter8(),
  electromagnetism: buildChapter9(),
};

export const ALL_TOPIC_EXERCISES: readonly TopicExercise[] = ELECTRICAL_THEORY_CHAPTER_ORDER.flatMap(
  (id) => TOPIC_EXERCISE_BANKS[id],
);

export function getExercisesForTopic(chapterId: ElectricalTheoryChapterId): TopicExercise[] {
  return TOPIC_EXERCISE_BANKS[chapterId];
}

export function getExercisesByDifficulty(
  chapterId: ElectricalTheoryChapterId,
  difficulty: ExerciseDifficulty,
): TopicExercise[] {
  return TOPIC_EXERCISE_BANKS[chapterId].filter((ex) => ex.difficulty === difficulty);
}

export function getTopicBankStats(
  chapterId: ElectricalTheoryChapterId,
  solvedIds: readonly string[],
): {
  total: number;
  solved: number;
  percentage: number;
  byDifficulty: Record<ExerciseDifficulty, { total: number; solved: number }>;
} {
  const solvedSet = new Set(solvedIds);
  const exercises = TOPIC_EXERCISE_BANKS[chapterId];
  const byDifficulty: Record<ExerciseDifficulty, { total: number; solved: number }> = {
    1: { total: 0, solved: 0 },
    2: { total: 0, solved: 0 },
    3: { total: 0, solved: 0 },
  };
  let solved = 0;
  for (const ex of exercises) {
    byDifficulty[ex.difficulty].total += 1;
    if (solvedSet.has(ex.id)) {
      solved += 1;
      byDifficulty[ex.difficulty].solved += 1;
    }
  }
  return {
    total: exercises.length,
    solved,
    percentage: exercises.length === 0 ? 0 : Math.round((solved / exercises.length) * 100),
    byDifficulty,
  };
}

export function evaluateTopicExerciseAnswer(
  exercise: TopicExercise,
  rawInput: string,
  selectedUnit: string,
): TopicExerciseEvaluation {
  const cleaned = rawInput.trim().replace(/,/g, "").replace(/\s+/g, "");
  if (!cleaned) {
    return { status: "empty", messageHe: "הזינו ערך מספרי לפני הבדיקה." };
  }
  const numeric = Number(cleaned);
  if (!Number.isFinite(numeric)) {
    return { status: "invalid", messageHe: "יש להזין מספר תקין (למשל 12.5)." };
  }

  const absDiff = Math.abs(numeric - exercise.expectedValue);
  const allowedDelta = Math.max(
    Math.abs(exercise.expectedValue) * (exercise.tolerancePct / 100),
    0.02,
  );
  const valueMatches = absDiff <= allowedDelta;

  if (valueMatches && selectedUnit === exercise.correctUnit) {
    return {
      status: "correct",
      messageHe: `מעולה! התשובה ${exercise.expectedValue} ${exercise.correctUnit} מדויקת.`,
    };
  }

  if (valueMatches && selectedUnit !== exercise.correctUnit) {
    return {
      status: "wrong-unit",
      messageHe: `החישוב המספרי (${exercise.expectedValue}) נכון! רק בדקו את יחידת המידה — נבחרה ${selectedUnit} במקום ${exercise.correctUnit}.`,
    };
  }

  for (const mistake of exercise.commonMistakes) {
    const mistakeDelta = Math.max(Math.abs(mistake.wrongValue) * 0.03, 0.03);
    if (Math.abs(numeric - mistake.wrongValue) <= mistakeDelta) {
      return {
        status: "wrong",
        messageHe: `🔍 אבחון טעות: ${mistake.messageHe}`,
      };
    }
  }

  return {
    status: "wrong",
    messageHe:
      "התשובה עדיין לא מדויקת. נסו להיעזר ב״רמז באנלוגיה״ או ב״רמז נוסחה״, ובדקו המרות יחידות!",
  };
}

export function emptyTopicBankProgress(): TopicBankProgress {
  return { version: 1, solvedIds: [], updatedAt: 0 };
}

export function parseTopicBankProgress(raw: string | null): TopicBankProgress {
  if (!raw) return emptyTopicBankProgress();
  try {
    const parsed = JSON.parse(raw) as Partial<TopicBankProgress>;
    if (parsed.version !== 1 || !Array.isArray(parsed.solvedIds)) {
      return emptyTopicBankProgress();
    }
    const validIds = new Set(ALL_TOPIC_EXERCISES.map((ex) => ex.id));
    const clean = [...new Set(parsed.solvedIds.filter((id): id is string => typeof id === "string" && validIds.has(id)))];
    return {
      version: 1,
      solvedIds: clean,
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return emptyTopicBankProgress();
  }
}

export function recordTopicExerciseSolved(
  progress: TopicBankProgress,
  exerciseId: string,
): TopicBankProgress {
  if (progress.solvedIds.includes(exerciseId)) return progress;
  return {
    version: 1,
    solvedIds: [...progress.solvedIds, exerciseId],
    updatedAt: Date.now(),
  };
}

export type TopicPracticeMode = "mixed" | "mcq" | "open";

export type TopicMcqOption = {
  label: string;
  isCorrect: boolean;
  feedbackHe?: string;
};

function formatOptionValue(val: number, unit: string): string {
  const clean = Number.isInteger(val) ? String(val) : String(round(val, Math.abs(val) < 1 ? 3 : 2));
  return unit === "(ללא)" ? clean : `${clean} ${unit}`;
}

/**
 * Deterministically builds 4 distinct, exam-realistic multiple-choice options
 * for any exercise in the 450-exercise bank, using its real commonMistakes
 * as smart diagnostic distractors!
 */
export function buildExerciseMcqOptions(exercise: TopicExercise): TopicMcqOption[] {
  const correctLabel = formatOptionValue(exercise.expectedValue, exercise.correctUnit);
  const usedLabels = new Set<string>([correctLabel]);
  const distractors: TopicMcqOption[] = [];

  for (const m of exercise.commonMistakes) {
    if (distractors.length >= 3) break;
    if (!Number.isFinite(m.wrongValue)) continue;
    const lbl = formatOptionValue(m.wrongValue, exercise.correctUnit);
    if (!usedLabels.has(lbl)) {
      usedLabels.add(lbl);
      distractors.push({ label: lbl, isCorrect: false, feedbackHe: m.messageHe });
    }
  }

  const base = exercise.expectedValue;
  const fallbackMultipliers = base === 0 ? [1, 2, 5, 10] : [2, 0.5, 1.5, 0.75, 1.25, 3, 0.25];
  for (const mult of fallbackMultipliers) {
    if (distractors.length >= 3) break;
    const cand = base === 0 ? mult : round(base * mult, Math.abs(base) < 1 ? 3 : 2);
    const lbl = formatOptionValue(cand, exercise.correctUnit);
    if (!usedLabels.has(lbl) && cand >= 0) {
      usedLabels.add(lbl);
      distractors.push({
        label: lbl,
        isCorrect: false,
        feedbackHe: "התשובה אינה תואמת לחישוב. בדקו את הנוסחה, הבידוד והמרות היחידות!",
      });
    }
  }

  // Deterministic rotation across slots 0..3 so correct answer position is balanced
  const targetSlot = (exercise.topicNumber * 7 + exercise.indexInTopic * 3) % 4;
  const result: TopicMcqOption[] = [];
  let dIdx = 0;
  for (let i = 0; i < 4; i++) {
    if (i === targetSlot) {
      result.push({ label: correctLabel, isCorrect: true });
    } else {
      result.push(distractors[dIdx++] ?? { label: `${round(base + i + 1, 2)} ${exercise.correctUnit}`, isCorrect: false });
    }
  }
  return result;
}

