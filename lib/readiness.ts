/* =========================================================================
   LICENSED ELECTRICIAN (חשמלאי מוסמך) READINESS & SMART REMEDIATION ENGINE
   Combines progress across Electrical Theory, Licensing Exam Journal,
   Smart Flashcards, Subject Units, and Math into a single readiness score
   and recommends the next highest-impact study action.
   ========================================================================= */

import type { LicensingTopicId } from "./licensing-exam";

export type ReadinessInput = {
  theoryPct: number;        // 0..100
  examAvgPct: number;       // 0..100
  examAttempts: number;
  flashcardsPct: number;    // 0..100
  unitsPct: number;         // 0..100
  mathPct: number;          // 0..100
  weakTopic?: { topicId: LicensingTopicId; shortTitle: string } | null;
  topErrorTag?: { shortHe: string; percentage: number; adviceHe: string } | null;
};

export type ReadinessSummary = {
  score: number; // 0..100
  levelLabel: string;
  nextActionTitle: string;
  nextActionDesc: string;
  nextActionHref: string;
};

export function computeLicensingReadiness(input: ReadinessInput): ReadinessSummary {
  const clamp = (v: number) => Math.max(0, Math.min(100, Number.isFinite(v) ? v : 0));
  const theory = clamp(input.theoryPct);
  const exam = input.examAttempts > 0 ? clamp(input.examAvgPct) : 0;
  const flashcards = clamp(input.flashcardsPct);
  const foundations = (clamp(input.unitsPct) + clamp(input.mathPct)) / 2;

  const score = Math.round(theory * 0.3 + exam * 0.35 + flashcards * 0.2 + foundations * 0.15);

  const levelLabel =
    score >= 85
      ? "מוכן לבחינת הרישוי!"
      : score >= 65
        ? "בשלבים מתקדמים — עוד ליטוש אחרון"
        : score >= 35
          ? "בתהליך בניית שליטה טובה"
          : "תחילת המסלול — בוא נצבור תנופה";

  if (input.topErrorTag && input.topErrorTag.percentage >= 30) {
    return {
      score,
      levelLabel,
      nextActionTitle: `תיקון מוקש עיקרי: ${input.topErrorTag.shortHe} (${input.topErrorTag.percentage}%)`,
      nextActionDesc: input.topErrorTag.adviceHe,
      nextActionHref: "/electrical-theory?mode=four-steps",
    };
  }
  if (input.weakTopic) {
    return {
      score,
      levelLabel,
      nextActionTitle: `חיזוק נושא חלש: ${input.weakTopic.shortTitle}`,
      nextActionDesc: "ביומן המבחנים שלך זוהה נושא שדורש חיזוק — תרגול Quick 10 ממוקד יקפיץ את הציון.",
      nextActionHref: "/exam-prep?tab=sims",
    };
  }
  if (input.examAttempts === 0) {
    return {
      score,
      levelLabel,
      nextActionTitle: "בצע סימולציית Quick 10 ראשונה",
      nextActionDesc: "10 שאלות מהירות ב-10 תחומי הרישוי (מאגר 8.1) שימפו את החוזקות והחולשות שלך ביומן.",
      nextActionHref: "/exam-prep?tab=sims",
    };
  }
  if (flashcards < 50) {
    return {
      score,
      levelLabel,
      nextActionTitle: "שנן ערכי סף בכרטיסיות החכמות",
      nextActionDesc: "5 דקות עם 32 כרטיסיות ערכי החובה (5Ω/20Ω, 0.60m, מגר, פחת, ANSI) יבטיחו נקודות קלות.",
      nextActionHref: "/exam-prep?tab=flashcards",
    };
  }
  if (theory < 70) {
    return {
      score,
      levelLabel,
      nextActionTitle: "חזק את 9 פרקי תורת החשמל",
      nextActionDesc: "עבור על מחברות הפתרון והמעבדות המונפשות כדי לסגור פערים בחישובי DC, AC ותלת-פאזי.",
      nextActionHref: "/electrical-theory",
    };
  }
  return {
    score,
    levelLabel,
    nextActionTitle: "מבחן סימולציה מתוזמן מלא",
    nextActionDesc: "המוכנות שלך גבוהה! בדוק את עצמך במבחן 30 שאלות עם טיימר וסינון טעויות.",
    nextActionHref: "/exam-prep?tab=sims",
  };
}

/**
 * Maps each Licensing Exam topic to the most relevant interactive lab or
 * study resource so a student who misses a question can jump straight to practice.
 */
export function getRemediationLinkForTopic(topicId: LicensingTopicId): {
  label: string;
  href: string;
} {
  switch (topicId) {
    case "wet-rooms":
      return { label: "🛁 תרגל במעבדת חדר רטוב (אזורים 0–3)", href: "/exam-prep?tab=visuals" };
    case "cables-panels":
      return { label: "🔌 פתח מחשבון שטח חתך כבל ומעבדת Form", href: "/exam-prep?tab=cable" };
    case "earthing":
      return { label: "⚡ תרגל חיווט פחת 30mA והארקות", href: "/exam-prep?tab=wiring" };
    case "measurements-faults":
      return { label: "🧪 פתח סימולטור מגר, LT ובדיקת מתקן", href: "/exam-prep?tab=visuals" };
    case "motors-control":
      return { label: "⚙️ תרגל מנוע תלת-פאזי ופיקוד", href: "/exam-prep?tab=wiring" };
    case "ev-charging":
      return { label: "🚗 פתח סימולטור עמדת EV + DLM ו-6mA DC", href: "/exam-prep?tab=visuals" };
    case "pv-solar":
      return { label: "☀️ קרא תקציר PV ואגירת אנרגיה BESS", href: "/exam-prep?tab=regs" };
    case "transformers-mv":
      return { label: "🏭 תרגל שנאים, %Uk ומתח גבוה", href: "/electrical-theory?chapter=electromagnetism" };
    case "backup-power-quality":
      return { label: "🔄 תרגל שיפור cos φ, גנרטורים ואיכות חשמל", href: "/electrical-theory?chapter=power-factor-drop" };
    case "regulations":
    default:
      return { label: "🃏 שנן סמכויות וערכי סף בכרטיסיות", href: "/exam-prep?tab=flashcards" };
  }
}
