import {
  LICENSING_QUESTION_BANK,
  type LicensingQuestion,
} from "./licensing-exam";

export type StudyGoalTrack = "beginner" | "course" | "exam-81";

export type StudyGoalMeta = {
  id: StudyGoalTrack;
  emoji: string;
  titleHe: string;
  subtitleHe: string;
  primaryCtaLabelHe: string;
  primaryHref: string;
};

export const STUDY_GOALS: Record<StudyGoalTrack, StudyGoalMeta> = {
  beginner: {
    id: "beginner",
    emoji: "🐣",
    titleHe: "מתחיל מאפס",
    subtitleHe: "קודם מבינים במשחק ובאנלוגיות בלי לחץ, ואז עוברים לחישובים.",
    primaryCtaLabelHe: "התחל ממגרש המשחקים (5 דק׳)",
    primaryHref: "/playground",
  },
  course: {
    id: "course",
    emoji: "⚡",
    titleHe: "לומד בקורס עכשיו",
    subtitleHe: "מסלול מסודר לפי 9 פרקי תורת החשמל + 50 תרגילים בכל נושא.",
    primaryCtaLabelHe: "המשך בלומדת תורת החשמל",
    primaryHref: "/electrical-theory",
  },
  "exam-81": {
    id: "exam-81",
    emoji: "🏅",
    titleHe: "מרתון למבחן רישוי 8.1",
    subtitleHe: "חיזוק נקודות חולשה, שטיקים ומספרי ברזל וסימולציות אמריקאיות.",
    primaryCtaLabelHe: "התחל Quick 10 (מאגר 8.1)",
    primaryHref: "/exam-prep?mode=quick10",
  },
};

export const STUDY_GOAL_STORAGE_KEY = "sparky-study-goal-v1";
export const STUDY_GOAL_EVENT = "sparky-study-goal-change";

export const MISTAKE_BANK_STORAGE_KEY = "sparky-mistake-bank-v1";
export const MISTAKE_BANK_EVENT = "sparky-mistake-bank-change";

export const LAST_STUDY_STORAGE_KEY = "sparky-last-study-v1";
export const LAST_STUDY_EVENT = "sparky-last-study-change";

export type MistakeBankState = {
  licensingIds: string[];
  theoryExerciseIds: string[];
  resolvedCount: number;
};

export const EMPTY_MISTAKE_BANK: MistakeBankState = {
  licensingIds: [],
  theoryExerciseIds: [],
  resolvedCount: 0,
};

export type LastStudyLocation = {
  href: string;
  labelHe: string;
  updatedAt: number;
};

export function parseStudyGoal(raw: string | null): StudyGoalTrack {
  if (raw === "beginner" || raw === "course" || raw === "exam-81") return raw;
  return "course";
}

export function parseMistakeBank(raw: string | null): MistakeBankState {
  if (!raw) return EMPTY_MISTAKE_BANK;
  try {
    const parsed = JSON.parse(raw) as Partial<MistakeBankState>;
    return {
      licensingIds: Array.isArray(parsed.licensingIds)
        ? [...new Set(parsed.licensingIds.filter((x): x is string => typeof x === "string"))]
        : [],
      theoryExerciseIds: Array.isArray(parsed.theoryExerciseIds)
        ? [...new Set(parsed.theoryExerciseIds.filter((x): x is string => typeof x === "string"))]
        : [],
      resolvedCount: typeof parsed.resolvedCount === "number" && parsed.resolvedCount >= 0
        ? Math.floor(parsed.resolvedCount)
        : 0,
    };
  } catch {
    return EMPTY_MISTAKE_BANK;
  }
}

export function recordLicensingMistake(state: MistakeBankState, questionId: string): MistakeBankState {
  if (state.licensingIds.includes(questionId)) return state;
  return {
    ...state,
    licensingIds: [...state.licensingIds, questionId],
  };
}

export function resolveLicensingMistake(state: MistakeBankState, questionId: string): MistakeBankState {
  if (!state.licensingIds.includes(questionId)) return state;
  return {
    ...state,
    licensingIds: state.licensingIds.filter((id) => id !== questionId),
    resolvedCount: state.resolvedCount + 1,
  };
}

export function recordTheoryMistake(state: MistakeBankState, exerciseId: string): MistakeBankState {
  if (state.theoryExerciseIds.includes(exerciseId)) return state;
  return {
    ...state,
    theoryExerciseIds: [...state.theoryExerciseIds, exerciseId],
  };
}

export function resolveTheoryMistake(state: MistakeBankState, exerciseId: string): MistakeBankState {
  if (!state.theoryExerciseIds.includes(exerciseId)) return state;
  return {
    ...state,
    theoryExerciseIds: state.theoryExerciseIds.filter((id) => id !== exerciseId),
    resolvedCount: state.resolvedCount + 1,
  };
}

export function getLicensingMistakeQuestions(wrongIds: string[]): LicensingQuestion[] {
  if (!wrongIds.length) return [];
  const wanted = new Set(wrongIds);
  return LICENSING_QUESTION_BANK.filter((q) => wanted.has(q.id));
}

export function parseLastStudyLocation(raw: string | null): LastStudyLocation | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<LastStudyLocation>;
    if (
      typeof parsed.href === "string" &&
      parsed.href.startsWith("/") &&
      typeof parsed.labelHe === "string" &&
      parsed.labelHe.length > 0
    ) {
      return {
        href: parsed.href,
        labelHe: parsed.labelHe,
        updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export type DailySessionStep = {
  id: string;
  minutes: number;
  emoji: string;
  titleHe: string;
  descHe: string;
  href: string;
};

export function buildDailyStudyPlan(input: {
  goal: StudyGoalTrack;
  mistakesCount: number;
  weakTopicTitleHe?: string | null;
}): DailySessionStep[] {
  const { goal, mistakesCount, weakTopicTitleHe } = input;

  if (goal === "beginner") {
    return [
      {
        id: "daily-1",
        minutes: 3,
        emoji: "🎮",
        titleHe: "חימום במגרש המשחקים",
        descHe: "שחק משימה אחת עם וולט, אמפר ואוהם כדי להרגיש את החומר בידיים.",
        href: "/playground",
      },
      {
        id: "daily-2",
        minutes: 5,
        emoji: "📐",
        titleHe: "5 תרגילי בסיס במתמטיקה / אוהם",
        descHe: "בונים ביטחון בשברים, יחידות ונוסחת אוּרִי בלי לחץ.",
        href: "/math",
      },
      {
        id: "daily-3",
        minutes: 2,
        emoji: "🧠",
        titleHe: "שליפת 3 מספרי ברזל",
        descHe: "הסתר מספרים בדף השטיקים ובדוק כמה נשאר בראש!",
        href: "/exam-prep?tab=formulas",
      },
    ];
  }

  if (goal === "exam-81") {
    return [
      {
        id: "daily-1",
        minutes: 2,
        emoji: "🧠",
        titleHe: "סבב מהיר של מספרי ברזל (8.1)",
        descHe: "הסתר תשובות ובחן את עצמך ב-5Ω/20Ω, פחת, EV ו-BESS.",
        href: "/exam-prep?tab=formulas",
      },
      {
        id: "daily-2",
        minutes: 5,
        emoji: mistakesCount > 0 ? "🎯" : "⚡",
        titleHe:
          mistakesCount > 0
            ? `תיקון ${mistakesCount} טעויות עבר שלך`
            : "Quick 10 מאוזן (10 נושאי 8.1)",
        descHe:
          mistakesCount > 0
            ? "סגירת טעויות עבר מקפיצה את הציון הכי מהר."
            : weakTopicTitleHe
              ? `מיקוד חכם לחיזוק הנושא: ${weakTopicTitleHe}.`
              : "10 שאלות אמריקאיות קצרות מכל 10 נושאי המאגר.",
        href: mistakesCount > 0 ? "/exam-prep?mode=mistakes" : "/exam-prep?mode=quick10",
      },
      {
        id: "daily-3",
        minutes: 3,
        emoji: "🃏",
        titleHe: "10 כרטיסיות שינון (SRS)",
        descHe: "חיזוק זיכרון לטווח ארוך לפני שמסיימים את האימון.",
        href: "/exam-prep?tab=flashcards",
      },
    ];
  }

  // Default: "course"
  return [
    {
      id: "daily-1",
      minutes: 2,
      emoji: "💡",
      titleHe: "הבנה באנלוגיה חיה",
      descHe: "פתח את הפרק הנוכחי בתורת החשמל והזז את הסליידרים 2 דקות.",
      href: "/electrical-theory",
    },
    {
      id: "daily-2",
      minutes: 5,
      emoji: "📝",
      titleHe: "5 תרגילים מדורגים (גם וגם)",
      descHe: "שילוב של אמריקאיות ופתוח ברמת הקושי שמתאימה לך.",
      href: "/electrical-theory?mode=syllabus",
    },
    {
      id: "daily-3",
      minutes: 3,
      emoji: mistakesCount > 0 ? "🎯" : "⚡",
      titleHe: mistakesCount > 0 ? `סגירת ${mistakesCount} טעויות ברישוי` : "Quick 10 קצר לרישוי 8.1",
      descHe: "מחברים את מה שלמדנו בתיאוריה לשאלות המבחן האמיתיות.",
      href: mistakesCount > 0 ? "/exam-prep?mode=mistakes" : "/exam-prep?mode=quick10",
    },
  ];
}
