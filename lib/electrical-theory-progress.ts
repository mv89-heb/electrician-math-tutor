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
