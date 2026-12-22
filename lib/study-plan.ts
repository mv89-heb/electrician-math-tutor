/* =========================================================================
   PERSONALIZED EXAM-DATE STUDY PLAN ENGINE
   Generates adaptive daily study quotas based on the user's exam date and
   remaining theory/flashcards/units/weak-topics workload.
   ========================================================================= */

export const EXAM_TARGET_DATE_STORAGE_KEY = "sparky-exam-target-date-v1";
export const EXAM_TARGET_DATE_EVENT = "sparky-exam-target-date-change";

export type StudyPlanPhase = "foundation" | "weak-spot-drill" | "mock-marathon" | "final-week" | "exam-day";

export type DailyPlanTask = {
  id: string;
  titleHe: string;
  detailHe: string;
  href: string;
  priority: "high" | "normal";
};

export type StudyPlanSummary = {
  targetDateIso: string;
  daysLeft: number;
  phase: StudyPlanPhase;
  phaseLabelHe: string;
  phaseColor: string;
  dailyFlashcards: number;
  dailyQuick10s: number;
  dailyUnitsOrChapters: number;
  tasks: DailyPlanTask[];
};

export function parseExamTargetDate(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const ts = new Date(`${trimmed}T00:00:00`).getTime();
  return Number.isFinite(ts) ? trimmed : null;
}

export function buildStudyPlan(input: {
  targetDateIso: string;
  now?: Date;
  remainingUnits: number;
  remainingFlashcards: number;
  theoryPercentage: number;
  weakTopicTitleHe?: string;
}): StudyPlanSummary {
  const now = input.now ?? new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const todayMs = new Date(`${todayIso}T00:00:00`).getTime();
  const targetMs = new Date(`${input.targetDateIso}T00:00:00`).getTime();
  const daysLeft = Math.max(0, Math.round((targetMs - todayMs) / 86_400_000));

  let phase: StudyPlanPhase;
  let phaseLabelHe: string;
  let phaseColor: string;
  if (daysLeft === 0) {
    phase = "exam-day";
    phaseLabelHe = "יום הבחינה — חזרה קלילה ושקט נפשי";
    phaseColor = "#059669";
  } else if (daysLeft <= 7) {
    phase = "final-week";
    phaseLabelHe = "שבוע אחרון — מיקוד במלכודות, ועדת הפירושים ו-Quick 10";
    phaseColor = "#e11d48";
  } else if (daysLeft <= 21) {
    phase = "mock-marathon";
    phaseLabelHe = "מרתון סימולציות — מבחנים מלאים ותיקון חולשות";
    phaseColor = "#d97706";
  } else if (daysLeft <= 45) {
    phase = "weak-spot-drill";
    phaseLabelHe = "שלב העמקה — סגירת פרקי תורת החשמל וחיזוק נושאים חלשים";
    phaseColor = "#0284c7";
  } else {
    phase = "foundation";
    phaseLabelHe = "בניית בסיס יציב — קצב קבוע בלי לחץ";
    phaseColor = "#0d9488";
  }

  const effectiveDays = Math.max(1, daysLeft);
  const dailyFlashcards = Math.min(20, Math.max(5, Math.ceil(Math.max(10, input.remainingFlashcards) / effectiveDays)));
  const dailyQuick10s = daysLeft <= 7 ? 3 : daysLeft <= 21 ? 2 : 1;
  const dailyUnitsOrChapters = Math.min(4, Math.max(1, Math.ceil(Math.max(1, input.remainingUnits) / effectiveDays)));

  const tasks: DailyPlanTask[] = [
    {
      id: "plan-quick10",
      titleHe: `בצע ${dailyQuick10s} סבבי Quick 10 ${input.weakTopicTitleHe ? `(בדגש על ${input.weakTopicTitleHe})` : "מאוזנים"}`,
      detailHe: "תרגול יומי קצר השומר על חדות ב-80 שאלות הרישוי וביומן החולשות.",
      href: "/exam-prep",
      priority: "high",
    },
    {
      id: "plan-flashcards",
      titleHe: `שנן ${dailyFlashcards} כרטיסיות ערכי סף וועדת הפירושים`,
      detailHe: "5Ω/20Ω, חדרים רטובים, מידור Form 1–4b, מגר, PV ו-EV בשיטת החזרה המרווחת.",
      href: "/exam-prep?tab=flashcards",
      priority: "high",
    },
    {
      id: "plan-sketch",
      titleHe: "תרגל שרטוט מהיר של 2 תבניות בחינה (בלי עקיבה)",
      detailHe: "משולש הספקים, עכבות RLC, לולאת תקלה LT או כוכב-משולש ב-10 שניות.",
      href: "/exam-prep?tab=sketch",
      priority: "normal",
    },
  ];

  if (input.theoryPercentage < 85 && daysLeft > 3) {
    tasks.push({
      id: "plan-theory",
      titleHe: "פתור 3 תרגילים בשיטת 4 הצעדים בתורת החשמל",
      detailHe: `שליטה נוכחית: ${input.theoryPercentage}% — מומלץ להגיע ל-85%+ לפני יום המבחן.`,
      href: "/electrical-theory?mode=four-steps",
      priority: "high",
    });
  } else {
    tasks.push({
      id: "plan-rulings",
      titleHe: "עבור על 12 פסיקות ועדת הפירושים + סימולטור החיווט",
      detailHe: "סגירת מלכודות החוק הנפוצות ביותר לפני מועד הבחינה.",
      href: "/exam-prep?tab=regs",
      priority: "normal",
    });
  }

  return {
    targetDateIso: input.targetDateIso,
    daysLeft,
    phase,
    phaseLabelHe,
    phaseColor,
    dailyFlashcards,
    dailyQuick10s,
    dailyUnitsOrChapters,
    tasks,
  };
}
