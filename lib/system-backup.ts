import {
  ELECTRICAL_THEORY_STORAGE_KEY,
  emptyElectricalTheoryProgress,
  parseElectricalTheoryProgress,
  type ElectricalTheoryProgress,
} from "./electrical-theory-progress";
import {
  emptyFlashcardsProgress,
  FLASHCARDS_STORAGE_KEY,
  parseFlashcardsProgress,
  type FlashcardsProgressState,
} from "./flashcards";
import {
  ERROR_ANALYTICS_STORAGE_KEY,
  parseErrorAnalytics,
  type ErrorLogEntry,
} from "./error-analytics";
import {
  FOUR_STEP_STORAGE_KEY,
  FOUR_STEP_TRAPS_STORAGE_KEY,
  parseCompletedFourStepIds,
  parsePersonalTraps,
  type PersonalTrapEntry,
} from "./four-step-practice";
import {
  BOOKMARKS_STORAGE_KEY,
  parseBookmarks,
  type BookmarkEntry,
} from "./bookmarks";
import {
  EXAM_TARGET_DATE_STORAGE_KEY,
  parseExamTargetDate,
} from "./study-plan";
import {
  FULL_EXAM_HISTORY_KEY,
  parseFullExamHistory,
  type FullExamHistoryEntry,
} from "./full-exam-50";
import { emptyLearningState, loadLearningState, saveLearningState, type LearningState } from "./learning";
import {
  emptyExamJournal,
  EXAM_JOURNAL_STORAGE_KEY,
  parseExamJournal,
  type ExamJournalState,
} from "./licensing-exam";
import {
  emptySubjectProgress,
  parseSubjectProgress,
  SUBJECT_PROGRESS_STORAGE_KEY,
  type SubjectProgress,
} from "./subject-progress";
import {
  emptyTopicBankProgress,
  parseTopicBankProgress,
  TOPIC_BANK_STORAGE_KEY,
  type TopicBankProgress,
} from "./topic-exercise-bank";

export const MATH_LEARNING_STORAGE_KEY = "electrician-math-learning";
export const STUDY_STREAK_STORAGE_KEY = "sparky-study-streak-v1";

export type BackupStudyStreak = {
  version: 1;
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string | null;
  activeDates: string[];
};

function emptyBackupStreak(): BackupStudyStreak {
  return {
    version: 1,
    currentStreak: 0,
    bestStreak: 0,
    lastActiveDate: null,
    activeDates: [],
  };
}

function parseBackupStreak(raw: string | null): BackupStudyStreak {
  if (!raw) return emptyBackupStreak();
  try {
    const p = JSON.parse(raw) as Partial<BackupStudyStreak>;
    if (p.version !== 1) return emptyBackupStreak();
    return {
      version: 1,
      currentStreak: typeof p.currentStreak === "number" ? p.currentStreak : 0,
      bestStreak: typeof p.bestStreak === "number" ? p.bestStreak : 0,
      lastActiveDate: typeof p.lastActiveDate === "string" ? p.lastActiveDate : null,
      activeDates: Array.isArray(p.activeDates)
        ? p.activeDates.filter((d): d is string => typeof d === "string").slice(-30)
        : [],
    };
  } catch {
    return emptyBackupStreak();
  }
}

export type SystemBackupPayload = {
  schema: "sparky-full-backup-v1";
  exportedAt: string;
  mathLearning: LearningState;
  subjectProgress: SubjectProgress;
  electricalTheory: ElectricalTheoryProgress;
  topicBankProgress?: TopicBankProgress;
  examJournal?: ExamJournalState;
  flashcards?: FlashcardsProgressState;
  fourStepCompleted?: string[];
  fourStepTraps?: PersonalTrapEntry[];
  errorAnalytics?: ErrorLogEntry[];
  fullExamHistory?: FullExamHistoryEntry[];
  studyStreak?: BackupStudyStreak;
  bookmarks?: BookmarkEntry[];
  examTargetDate?: string | null;
};

export function createSystemBackup(storage: Storage | null): SystemBackupPayload {
  const mathLearning = loadLearningState(storage);
  const subjectProgress = parseSubjectProgress(
    storage ? storage.getItem(SUBJECT_PROGRESS_STORAGE_KEY) : null,
  );
  const electricalTheory = parseElectricalTheoryProgress(
    storage ? storage.getItem(ELECTRICAL_THEORY_STORAGE_KEY) : null,
  );
  const topicBankProgress = parseTopicBankProgress(
    storage ? storage.getItem(TOPIC_BANK_STORAGE_KEY) : null,
  );
  const examJournal = parseExamJournal(
    storage ? storage.getItem(EXAM_JOURNAL_STORAGE_KEY) : null,
  );
  const flashcards = parseFlashcardsProgress(
    storage ? storage.getItem(FLASHCARDS_STORAGE_KEY) : null,
  );
  const fourStepCompleted = parseCompletedFourStepIds(
    storage ? storage.getItem(FOUR_STEP_STORAGE_KEY) : null,
  );
  const fourStepTraps = parsePersonalTraps(
    storage ? storage.getItem(FOUR_STEP_TRAPS_STORAGE_KEY) : null,
  );
  const errorAnalytics = parseErrorAnalytics(
    storage ? storage.getItem(ERROR_ANALYTICS_STORAGE_KEY) : null,
  );
  const fullExamHistory = parseFullExamHistory(
    storage ? storage.getItem(FULL_EXAM_HISTORY_KEY) : null,
  );
  const studyStreak = parseBackupStreak(
    storage ? storage.getItem(STUDY_STREAK_STORAGE_KEY) : null,
  );
  const bookmarks = parseBookmarks(
    storage ? storage.getItem(BOOKMARKS_STORAGE_KEY) : null,
  );
  const examTargetDate = parseExamTargetDate(
    storage ? storage.getItem(EXAM_TARGET_DATE_STORAGE_KEY) : null,
  );

  return {
    schema: "sparky-full-backup-v1",
    exportedAt: new Date().toISOString(),
    mathLearning,
    subjectProgress,
    electricalTheory,
    topicBankProgress,
    examJournal,
    flashcards,
    fourStepCompleted,
    fourStepTraps,
    errorAnalytics,
    fullExamHistory,
    studyStreak,
    bookmarks,
    examTargetDate,
  };
}

export type ParsedBackupResult =
  | { ok: true; payload: SystemBackupPayload }
  | { ok: false; error: string };

export function parseSystemBackupJson(raw: string): ParsedBackupResult {
  try {
    const parsed = JSON.parse(raw) as Partial<SystemBackupPayload>;
    if (!parsed || typeof parsed !== "object") {
      return { ok: false, error: "קובץ הגיבוי אינו בפורמט JSON תקין." };
    }
    if (parsed.schema !== "sparky-full-backup-v1") {
      return { ok: false, error: "קובץ זה אינו גיבוי מערכת מלא של ספארקי (sparky-full-backup-v1)." };
    }

    const mathLearning: LearningState =
      parsed.mathLearning && typeof parsed.mathLearning === "object"
        ? {
            ...emptyLearningState,
            ...parsed.mathLearning,
            version: 7,
            completed: Array.isArray(parsed.mathLearning.completed)
              ? parsed.mathLearning.completed.filter((id): id is string => typeof id === "string")
              : [],
            mistakes: Array.isArray(parsed.mathLearning.mistakes)
              ? parsed.mathLearning.mistakes.filter((id): id is string => typeof id === "string")
              : [],
          }
        : { ...emptyLearningState };

    const subjectProgress = parseSubjectProgress(
      parsed.subjectProgress ? JSON.stringify(parsed.subjectProgress) : null,
    );

    const electricalTheory = parseElectricalTheoryProgress(
      parsed.electricalTheory ? JSON.stringify(parsed.electricalTheory) : null,
    );

    const topicBankProgress = parseTopicBankProgress(
      parsed.topicBankProgress ? JSON.stringify(parsed.topicBankProgress) : null,
    );

    const examJournal = parseExamJournal(
      parsed.examJournal ? JSON.stringify(parsed.examJournal) : null,
    );

    const flashcards = parseFlashcardsProgress(
      parsed.flashcards ? JSON.stringify(parsed.flashcards) : null,
    );
    const fourStepCompleted = parseCompletedFourStepIds(
      parsed.fourStepCompleted ? JSON.stringify(parsed.fourStepCompleted) : null,
    );
    const fourStepTraps = parsePersonalTraps(
      parsed.fourStepTraps ? JSON.stringify(parsed.fourStepTraps) : null,
    );
    const errorAnalytics = parseErrorAnalytics(
      parsed.errorAnalytics ? JSON.stringify(parsed.errorAnalytics) : null,
    );
    const fullExamHistory = parseFullExamHistory(
      parsed.fullExamHistory ? JSON.stringify(parsed.fullExamHistory) : null,
    );
    const studyStreak = parseBackupStreak(
      parsed.studyStreak ? JSON.stringify(parsed.studyStreak) : null,
    );
    const bookmarks = parseBookmarks(
      parsed.bookmarks ? JSON.stringify(parsed.bookmarks) : null,
    );
    const examTargetDate = parseExamTargetDate(
      typeof parsed.examTargetDate === "string" ? parsed.examTargetDate : null,
    );

    return {
      ok: true,
      payload: {
        schema: "sparky-full-backup-v1",
        exportedAt: typeof parsed.exportedAt === "string" ? parsed.exportedAt : new Date().toISOString(),
        mathLearning,
        subjectProgress,
        electricalTheory,
        topicBankProgress,
        examJournal,
        flashcards,
        fourStepCompleted,
        fourStepTraps,
        errorAnalytics,
        fullExamHistory,
        studyStreak,
        bookmarks,
        examTargetDate,
      },
    };
  } catch {
    return { ok: false, error: "שגיאה בקריאת קובץ ה-JSON. ודא שהקובץ תקין ולא נערך חלקית." };
  }
}

export function applySystemBackup(storage: Storage | null, payload: SystemBackupPayload): void {
  if (!storage) return;
  saveLearningState(storage, payload.mathLearning);
  storage.setItem(SUBJECT_PROGRESS_STORAGE_KEY, JSON.stringify(payload.subjectProgress));
  storage.setItem(ELECTRICAL_THEORY_STORAGE_KEY, JSON.stringify(payload.electricalTheory));
  storage.setItem(
    TOPIC_BANK_STORAGE_KEY,
    JSON.stringify(payload.topicBankProgress ?? emptyTopicBankProgress()),
  );
  storage.setItem(
    EXAM_JOURNAL_STORAGE_KEY,
    JSON.stringify(payload.examJournal ?? emptyExamJournal()),
  );
  storage.setItem(
    FLASHCARDS_STORAGE_KEY,
    JSON.stringify(payload.flashcards ?? emptyFlashcardsProgress()),
  );
  storage.setItem(
    FOUR_STEP_STORAGE_KEY,
    JSON.stringify(payload.fourStepCompleted ?? []),
  );
  storage.setItem(
    FOUR_STEP_TRAPS_STORAGE_KEY,
    JSON.stringify(payload.fourStepTraps ?? []),
  );
  storage.setItem(
    ERROR_ANALYTICS_STORAGE_KEY,
    JSON.stringify(payload.errorAnalytics ?? []),
  );
  storage.setItem(
    FULL_EXAM_HISTORY_KEY,
    JSON.stringify(payload.fullExamHistory ?? []),
  );
  storage.setItem(
    STUDY_STREAK_STORAGE_KEY,
    JSON.stringify(payload.studyStreak ?? emptyBackupStreak()),
  );
  storage.setItem(
    BOOKMARKS_STORAGE_KEY,
    JSON.stringify(payload.bookmarks ?? []),
  );
  if (payload.examTargetDate) {
    storage.setItem(EXAM_TARGET_DATE_STORAGE_KEY, payload.examTargetDate);
  } else {
    storage.removeItem(EXAM_TARGET_DATE_STORAGE_KEY);
  }
}

export function clearAllSystemProgress(storage: Storage | null): void {
  if (!storage) return;
  saveLearningState(storage, { ...emptyLearningState });
  storage.setItem(SUBJECT_PROGRESS_STORAGE_KEY, JSON.stringify({ ...emptySubjectProgress }));
  storage.setItem(ELECTRICAL_THEORY_STORAGE_KEY, JSON.stringify(emptyElectricalTheoryProgress()));
  storage.setItem(TOPIC_BANK_STORAGE_KEY, JSON.stringify(emptyTopicBankProgress()));
  storage.setItem(EXAM_JOURNAL_STORAGE_KEY, JSON.stringify(emptyExamJournal()));
  storage.setItem(FLASHCARDS_STORAGE_KEY, JSON.stringify(emptyFlashcardsProgress()));
  storage.setItem(FOUR_STEP_STORAGE_KEY, JSON.stringify([]));
  storage.setItem(FOUR_STEP_TRAPS_STORAGE_KEY, JSON.stringify([]));
  storage.setItem(ERROR_ANALYTICS_STORAGE_KEY, JSON.stringify([]));
  storage.setItem(FULL_EXAM_HISTORY_KEY, JSON.stringify([]));
  storage.setItem(STUDY_STREAK_STORAGE_KEY, JSON.stringify(emptyBackupStreak()));
  storage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify([]));
  storage.removeItem(EXAM_TARGET_DATE_STORAGE_KEY);
}
