export type ElectricalTheoryChapterId =
  | "electrostatics"
  | "ohms-law"
  | "dc-circuits"
  | "power-energy"
  | "ac-circuits"
  | "three-phase"
  | "transients"
  | "power-factor-drop"
  | "electromagnetism";

export type ChapterQuizAnswers = Record<string, number>;

export type ElectricalTheoryProgress = {
  version: 1;
  answersByChapter: Record<ElectricalTheoryChapterId, ChapterQuizAnswers>;
  updatedAt: number;
};

export const ELECTRICAL_THEORY_STORAGE_KEY = "sparky-electrical-theory-progress-v1";

export const ELECTRICAL_THEORY_CHAPTER_ORDER: ElectricalTheoryChapterId[] = [
  "electrostatics",
  "ohms-law",
  "dc-circuits",
  "power-energy",
  "ac-circuits",
  "three-phase",
  "transients",
  "power-factor-drop",
  "electromagnetism",
];

export const CHAPTER_QUIZ_TOTALS: Record<ElectricalTheoryChapterId, number> = {
  electrostatics: 10,
  "ohms-law": 8,
  "dc-circuits": 8,
  "power-energy": 6,
  "ac-circuits": 8,
  "three-phase": 6,
  transients: 6,
  "power-factor-drop": 6,
  electromagnetism: 6,
};

export const TOTAL_ELECTRICAL_THEORY_QUESTIONS = Object.values(CHAPTER_QUIZ_TOTALS).reduce(
  (sum, count) => sum + count,
  0,
);

export type ElectricalTheoryChapterSummaryMeta = {
  id: ElectricalTheoryChapterId;
  number: number;
  title: string;
  shortTitle: string;
  totalQuestions: number;
};

export const ELECTRICAL_THEORY_CHAPTERS: readonly ElectricalTheoryChapterSummaryMeta[] = [
  { id: "electrostatics", number: 1, title: "מטענים, כוחות ושדות (אלקטרוסטטיקה)", shortTitle: "מטענים ושדות", totalQuestions: CHAPTER_QUIZ_TOTALS.electrostatics },
  { id: "ohms-law", number: 2, title: "מתח, זרם, התנגדות וחוק אוהם", shortTitle: "חוק אוהם והתנגדות", totalQuestions: CHAPTER_QUIZ_TOTALS["ohms-law"] },
  { id: "dc-circuits", number: 3, title: "מעגלי זרם ישר (DC) וחוקי קירכהוף", shortTitle: "מעגלי DC וקירכהוף", totalQuestions: CHAPTER_QUIZ_TOTALS["dc-circuits"] },
  { id: "power-energy", number: 4, title: "הספק, עבודה, אנרגיה ונצילות", shortTitle: "הספק, אנרגיה ונצילות", totalQuestions: CHAPTER_QUIZ_TOTALS["power-energy"] },
  { id: "ac-circuits", number: 5, title: "זרם חילופין חד-פאזי (AC, עכבה ותהודה)", shortTitle: "AC חד-פאזי ועכבה", totalQuestions: CHAPTER_QUIZ_TOTALS["ac-circuits"] },
  { id: "three-phase", number: 6, title: "מערכות תלת-פאזיות (כוכב Y / משולש Δ)", shortTitle: "מערכות תלת-פאזיות", totalQuestions: CHAPTER_QUIZ_TOTALS["three-phase"] },
  { id: "transients", number: 7, title: "קבלים, סלילים ותופעות מעבר (RC / RL)", shortTitle: "תופעות מעבר RC/RL", totalQuestions: CHAPTER_QUIZ_TOTALS.transients },
  { id: "power-factor-drop", number: 8, title: "שיפור כופל הספק (cos φ) ומפל מתח בקו", shortTitle: "כופל הספק ומפל מתח", totalQuestions: CHAPTER_QUIZ_TOTALS["power-factor-drop"] },
  { id: "electromagnetism", number: 9, title: "אלקטרומגנטיות, השראה ושנאים אידיאליים", shortTitle: "מגנטיות ושנאים", totalQuestions: CHAPTER_QUIZ_TOTALS.electromagnetism },
];

export function summarizeChapterProgress(
  progress: ElectricalTheoryProgress,
  chapterId: ElectricalTheoryChapterId,
): { correctCount: number; answeredCount: number; totalQuestions: number; percentage: number } {
  const entries = Object.values(progress.answersByChapter[chapterId] ?? {});
  const answeredCount = entries.length;
  const correctCount = entries.filter((pick) => pick === 0).length;
  const totalQuestions = CHAPTER_QUIZ_TOTALS[chapterId] ?? 0;
  return {
    correctCount,
    answeredCount,
    totalQuestions,
    percentage: totalQuestions === 0 ? 0 : Math.round((correctCount / totalQuestions) * 100),
  };
}

export function emptyElectricalTheoryProgress(): ElectricalTheoryProgress {
  return {
    version: 1,
    answersByChapter: {
      electrostatics: {},
      "ohms-law": {},
      "dc-circuits": {},
      "power-energy": {},
      "ac-circuits": {},
      "three-phase": {},
      transients: {},
      "power-factor-drop": {},
      electromagnetism: {},
    },
    updatedAt: 0,
  };
}

export function parseElectricalTheoryProgress(raw: string | null): ElectricalTheoryProgress {
  const fallback = emptyElectricalTheoryProgress();
  if (!raw) return fallback;

  try {
    const parsed = JSON.parse(raw) as Partial<ElectricalTheoryProgress>;
    if (parsed.version !== 1 || !parsed.answersByChapter || typeof parsed.answersByChapter !== "object") {
      return fallback;
    }

    const next = emptyElectricalTheoryProgress();
    for (const id of ELECTRICAL_THEORY_CHAPTER_ORDER) {
      const candidate = parsed.answersByChapter[id];
      if (candidate && typeof candidate === "object") {
        const clean: ChapterQuizAnswers = {};
        for (const [qId, opt] of Object.entries(candidate)) {
          if (typeof opt === "number" && Number.isInteger(opt) && opt >= 0 && opt <= 10) {
            clean[qId] = opt;
          }
        }
        next.answersByChapter[id] = clean;
      }
    }

    next.updatedAt = typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now();
    return next;
  } catch {
    return fallback;
  }
}

export function setChapterAnswer(
  progress: ElectricalTheoryProgress,
  chapterId: ElectricalTheoryChapterId,
  questionId: string,
  optionIndex: number,
): ElectricalTheoryProgress {
  const existing = progress.answersByChapter[chapterId] ?? {};
  if (existing[questionId] !== undefined) return progress;
  return {
    version: 1,
    answersByChapter: {
      ...progress.answersByChapter,
      [chapterId]: {
        ...existing,
        [questionId]: optionIndex,
      },
    },
    updatedAt: Date.now(),
  };
}

export function resetChapterAnswers(
  progress: ElectricalTheoryProgress,
  chapterId: ElectricalTheoryChapterId,
): ElectricalTheoryProgress {
  return {
    version: 1,
    answersByChapter: {
      ...progress.answersByChapter,
      [chapterId]: {},
    },
    updatedAt: Date.now(),
  };
}

export function scoreQuizMap(
  answers: ChapterQuizAnswers,
  correctMap: Record<string, number>,
): { score: number; answeredCount: number; total: number; percentage: number } {
  const keys = Object.keys(correctMap);
  let score = 0;
  let answeredCount = 0;

  for (const key of keys) {
    if (answers[key] !== undefined) {
      answeredCount++;
      if (answers[key] === correctMap[key]) {
        score++;
      }
    }
  }

  return {
    score,
    answeredCount,
    total: keys.length,
    percentage: keys.length === 0 ? 0 : Math.round((score / keys.length) * 100),
  };
}

/** Counts total correct answers across all 9 chapters (all quiz keys use correct option index 0). */
export function summarizeOverallElectricalTheory(progress: ElectricalTheoryProgress): {
  correctCount: number;
  answeredCount: number;
  totalQuestions: number;
  percentage: number;
} {
  let correctCount = 0;
  let answeredCount = 0;
  for (const chapterId of ELECTRICAL_THEORY_CHAPTER_ORDER) {
    const entries = Object.values(progress.answersByChapter[chapterId] ?? {});
    answeredCount += entries.length;
    correctCount += entries.filter((pick) => pick === 0).length;
  }
  return {
    correctCount,
    answeredCount,
    totalQuestions: TOTAL_ELECTRICAL_THEORY_QUESTIONS,
    percentage: Math.round((correctCount / TOTAL_ELECTRICAL_THEORY_QUESTIONS) * 100),
  };
}
