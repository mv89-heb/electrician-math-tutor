"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  ELECTRICAL_THEORY_CHAPTERS,
  type ElectricalTheoryChapterId,
} from "../../lib/electrical-theory-progress";
import {
  buildSprintDeck,
  evaluateFourStepCalculation,
  FOUR_STEP_STORAGE_KEY,
  FOUR_STEP_TRAPS_STORAGE_KEY,
  getExerciseAnalogy,
  getExerciseIsolationSteps,
  getExerciseLecturerTwist,
  getExerciseProgressiveHints,
  getExerciseSanityCheck,
  getExerciseThreeColumns,
  getExerciseUnitProof,
  getExerciseWhatIf,
  getFourStepExercisesByChapter,
  parseCompletedFourStepIds,
  parsePersonalTraps,
  SYMBOL_GLOSSARY,
  type FourStepExercise,
  type PersonalTrapEntry,
  type PracticeTrackMode,
} from "../../lib/four-step-practice";
import {
  ERROR_ANALYTICS_EVENT,
  ERROR_ANALYTICS_STORAGE_KEY,
  parseErrorAnalytics,
  recordErrorEvent,
  type ErrorLogEntry,
} from "../../lib/error-analytics";
import { FormulaKatex } from "./FormulaKatex";
import styles from "./FourStepPracticePanel.module.css";
import { MarkerPromptBox } from "./MarkerPromptBox";
import { ExamScratchpad } from "../ExamScratchpad";

type FourStepPracticePanelProps = {
  /** Pass a specific chapterId when embedded inside a chapter, or "all" for the hub-wide trainer */
  chapterId?: ElectricalTheoryChapterId | "all";
};

const EMPTY_IDS: string[] = [];
const EMPTY_TRAPS: PersonalTrapEntry[] = [];
const EMPTY_ERRORS: ErrorLogEntry[] = [];
const FOUR_STEP_EVENT = "sparky-four-step-store-change";

let cachedErrorRaw: string | null | undefined;
let cachedErrorParsed: ErrorLogEntry[] = EMPTY_ERRORS;

function getErrorsSnapshot(): ErrorLogEntry[] {
  try {
    const raw = window.localStorage.getItem(ERROR_ANALYTICS_STORAGE_KEY);
    if (raw !== cachedErrorRaw) {
      cachedErrorRaw = raw;
      cachedErrorParsed = parseErrorAnalytics(raw);
    }
    return cachedErrorParsed;
  } catch {
    return EMPTY_ERRORS;
  }
}

function subscribeErrors(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(ERROR_ANALYTICS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(ERROR_ANALYTICS_EVENT, callback);
  };
}

let cachedIdsRaw: string | null | undefined;
let cachedIdsParsed: string[] = EMPTY_IDS;

function getCompletedIdsSnapshot(): string[] {
  try {
    const raw = window.localStorage.getItem(FOUR_STEP_STORAGE_KEY);
    if (raw !== cachedIdsRaw) {
      cachedIdsRaw = raw;
      cachedIdsParsed = parseCompletedFourStepIds(raw);
    }
    return cachedIdsParsed;
  } catch {
    return EMPTY_IDS;
  }
}

let cachedTrapsRaw: string | null | undefined;
let cachedTrapsParsed: PersonalTrapEntry[] = EMPTY_TRAPS;

function getPersonalTrapsSnapshot(): PersonalTrapEntry[] {
  try {
    const raw = window.localStorage.getItem(FOUR_STEP_TRAPS_STORAGE_KEY);
    if (raw !== cachedTrapsRaw) {
      cachedTrapsRaw = raw;
      cachedTrapsParsed = parsePersonalTraps(raw);
    }
    return cachedTrapsParsed;
  } catch {
    return EMPTY_TRAPS;
  }
}

function subscribeFourStepStore(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(FOUR_STEP_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(FOUR_STEP_EVENT, callback);
  };
}

function persistCompletedId(existing: string[], exId: string) {
  if (existing.includes(exId)) return;
  const next = [...existing, exId];
  try {
    window.localStorage.setItem(FOUR_STEP_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(FOUR_STEP_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function persistPersonalTrap(
  existing: PersonalTrapEntry[],
  exerciseId: string,
  chapterNumber: number,
  noteHe: string,
) {
  const trimmed = noteHe.trim();
  if (!trimmed || existing.some((t) => t.noteHe === trimmed)) return;
  const now = Date.now();
  const next: PersonalTrapEntry[] = [
    {
      id: `${exerciseId}-${now}`,
      chapterNumber,
      noteHe: trimmed,
      createdAt: now,
    },
    ...existing,
  ].slice(0, 25);
  try {
    window.localStorage.setItem(FOUR_STEP_TRAPS_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(FOUR_STEP_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function deletePersonalTrap(existing: PersonalTrapEntry[], trapId: string) {
  const next = existing.filter((t) => t.id !== trapId);
  try {
    window.localStorage.setItem(FOUR_STEP_TRAPS_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(FOUR_STEP_EVENT));
  } catch {
    // Ignore storage errors
  }
}

const QUICK_TIPS: Array<{ title: string; body: string }> = [
  {
    title: "🟡🩷 שיטת שני הצבעים",
    body: "צהוב לנתונים שיש לך (כולל יחידות), ורוד למה ששואלים — העין לא נאבדת בסיפור.",
  },
  {
    title: "⚡ סבב נוסחאות בלבד",
    body: "עבור ל'נוסחאות בלבד' ועשה 5 שאלות ברצף בלי מחשבון — רק אותיות, פסילה ויחידות.",
  },
  {
    title: "👟 שיטת הצעד אחורה (יחידות מראש)",
    body: "לפני חישוב, תרגם מראש כל יחידה ליחידת בסיס (5 cm = 0.05 m, 6 min = 360 s).",
  },
  {
    title: "✏️ ציור מהיר של 3 שניות",
    body: "בשאלות כוח ושדה: רק נקודות, חצים ומספרים — מיד רואים אם מחברים או מחסרים.",
  },
  {
    title: "⚖️ הפרדה בין 'איך' ל'כמה' (יחסים)",
    body: "בשאלות 'מה קורה אם המרחק כפול?', החלף את כל הקבועים ב-1 והסתכל רק על המשתנה שמשתנה.",
  },
  {
    title: "🧠 בדיקת היגיון לפני שמסמנים",
    body: "עצור לשנייה: מספר אלקטרונים חייב להיות ענק (10²¹), חוט חם מעלה התנגדות, P_in > P_out.",
  },
  {
    title: "🗣️ שיטת פיינמן (משפט אחד בקול רם)",
    body: "בסיום תרגיל הסבר לעצמך במשפט אחד למה בחרת דווקא בנוסחה הזו.",
  },
  {
    title: "🔢 חישוב 'בלי מספרים' (יחסים ופרופורציות)",
    body: "כשנתון 'רדיוס קטן פי 2' או 'מרחק הוכפל', מציבים 1 לכל קבוע ורק את השינוי: 1 / (0.5)² = 4 תוך 3 שניות.",
  },
  {
    title: "👯 סריקת 'תאומים' במבחן אמריקאי",
    body: "רואה זוג תשובות כמעט זהות (+25 V מול -25 V, או 25 mA מול 0.025 mA)? מקד בדיקה רק בסימן או בהמרת היחידות.",
  },
  {
    title: "🚫 שאלות 'מה לא נכון' (סימון ✓ / ✗)",
    body: "הקף את המילה 'לא/אינו', סמן ✓ או ✗ ליד כל תשובה ובחר את היחידה עם הסימן השונה.",
  },
  {
    title: "🧮 טריק Ans במחשבון (אפס טעויות סוגריים)",
    body: "חשב קודם את המכנה בנפרד ולחץ '=', ואז הקלד מונה ÷ Ans — מעלים טעויות סוגריים בקולון ובצפיפות זרם.",
  },
];

export function FourStepPracticePanel({ chapterId = "all" }: FourStepPracticePanelProps) {
  const [hubChapterFilter, setHubChapterFilter] = useState<ElectricalTheoryChapterId | "all" | "weak">("all");
  const selectedChapter: ElectricalTheoryChapterId | "all" | "weak" =
    chapterId === "all" ? hubChapterFilter : chapterId;
  const errorLog = useSyncExternalStore(subscribeErrors, getErrorsSnapshot, () => EMPTY_ERRORS);
  const [trackMode, setTrackMode] = useState<PracticeTrackMode>("full");
  const [exerciseIndex, setExerciseIndex] = useState(0);

  // Per-exercise interactive state
  const [activeTargetId, setActiveTargetId] = useState<string | null>(null);
  const [matchedSymbols, setMatchedSymbols] = useState<Record<string, string>>({});
  const [step1Feedback, setStep1Feedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [eliminatedFormulas, setEliminatedFormulas] = useState<Record<string, boolean>>({});
  const [formulaSolved, setFormulaSolved] = useState(false);
  const [step2Feedback, setStep2Feedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [unitSolved, setUnitSolved] = useState(false);
  const [step3AFeedback, setStep3AFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [isolationSolved, setIsolationSolved] = useState(false);
  const [step3BFeedback, setStep3BFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [rawCalcInput, setRawCalcInput] = useState("");
  const [calcFeedback, setCalcFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [calcSolved, setCalcSolved] = useState(false);
  const [showWhatIfAnswer, setShowWhatIfAnswer] = useState(false);
  const [showLecturerTwist, setShowLecturerTwist] = useState(false);
  const [showThreeColumns, setShowThreeColumns] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [activeGlossarySymbol, setActiveGlossarySymbol] = useState<string | null>(null);

  // 10-minute no-calculator sprint state
  const [sprintSecondsLeft, setSprintSecondsLeft] = useState(600);
  const [sprintSolvedIds, setSprintSolvedIds] = useState<string[]>([]);

  // Persisted progress & personal traps (SSR-safe external store)
  const completedIds = useSyncExternalStore(
    subscribeFourStepStore,
    getCompletedIdsSnapshot,
    () => EMPTY_IDS,
  );
  const traps = useSyncExternalStore(
    subscribeFourStepStore,
    getPersonalTrapsSnapshot,
    () => EMPTY_TRAPS,
  );
  const [trapsOpen, setTrapsOpen] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);

  const weakChapterNumbers = useMemo(
    () => new Set(errorLog.map((e) => e.chapterNumber)),
    [errorLog],
  );

  const exercises = useMemo(() => {
    if (trackMode === "sprint") {
      return buildSprintDeck(selectedChapter === "weak" ? "all" : selectedChapter, 5);
    }
    if (selectedChapter === "weak") {
      const all = getFourStepExercisesByChapter("all");
      const filtered = all.filter((ex) => weakChapterNumbers.has(ex.chapterNumber));
      return filtered.length > 0 ? filtered : all;
    }
    return getFourStepExercisesByChapter(selectedChapter);
  }, [selectedChapter, trackMode, weakChapterNumbers]);

  const exercise: FourStepExercise = exercises[exerciseIndex % exercises.length] ?? exercises[0];

  const sprintFinishedAll =
    trackMode === "sprint" && sprintSolvedIds.length >= exercises.length;

  useEffect(() => {
    if (trackMode !== "sprint" || sprintFinishedAll) return;
    const timerId = window.setInterval(() => {
      setSprintSecondsLeft((sec) => (sec > 0 ? sec - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [trackMode, sprintFinishedAll]);

  function resetExerciseState(nextEx?: FourStepExercise) {
    setActiveTargetId(nextEx?.targets[0]?.id ?? null);
    setMatchedSymbols({});
    setStep1Feedback(null);
    setEliminatedFormulas({});
    setFormulaSolved(false);
    setStep2Feedback(null);
    setUnitSolved(false);
    setStep3AFeedback(null);
    setIsolationSolved(false);
    setStep3BFeedback(null);
    setRawCalcInput("");
    setCalcFeedback(null);
    setCalcSolved(false);
    setShowWhatIfAnswer(false);
    setShowLecturerTwist(false);
    setShowThreeColumns(false);
    setHintLevel(0);
    setActiveGlossarySymbol(null);
  }

  function switchTrackMode(nextMode: PracticeTrackMode) {
    setTrackMode(nextMode);
    setExerciseIndex(0);
    const effectiveCh = selectedChapter === "weak" ? "all" : selectedChapter;
    if (nextMode === "sprint") {
      setSprintSecondsLeft(600);
      setSprintSolvedIds([]);
      resetExerciseState(buildSprintDeck(effectiveCh, 5)[0]);
    } else {
      resetExerciseState(getFourStepExercisesByChapter(effectiveCh)[0]);
    }
  }

  function selectHubChapter(nextChapter: ElectricalTheoryChapterId | "all" | "weak") {
    const nextList =
      nextChapter === "weak"
        ? getFourStepExercisesByChapter("all")
        : getFourStepExercisesByChapter(nextChapter);
    setHubChapterFilter(nextChapter);
    setExerciseIndex(0);
    resetExerciseState(nextList[0]);
  }

  function selectExerciseAt(idx: number) {
    setExerciseIndex(idx);
    resetExerciseState(exercises[idx]);
  }

  function markCompleted(exId: string) {
    persistCompletedId(completedIds, exId);
  }

  function addPersonalTrap(noteHe: string) {
    persistPersonalTrap(traps, exercise.id, exercise.chapterNumber, noteHe);
  }

  function removePersonalTrap(trapId: string) {
    deletePersonalTrap(traps, trapId);
  }

  const allTargetsMatched = exercise.targets.every(
    (t) => matchedSymbols[t.id] === t.correctSymbol,
  );
  const currentTargetId =
    activeTargetId && matchedSymbols[activeTargetId] !== exercise.targets.find((t) => t.id === activeTargetId)?.correctSymbol
      ? activeTargetId
      : exercise.targets.find((t) => matchedSymbols[t.id] !== t.correctSymbol)?.id ?? null;

  const isExerciseFinished =
    trackMode === "formulas-only"
      ? unitSolved
      : trackMode === "sprint"
        ? isolationSolved
        : calcSolved;

  function handlePickSymbol(symbol: string) {
    if (allTargetsMatched || !currentTargetId) return;
    const target = exercise.targets.find((t) => t.id === currentTargetId);
    if (!target) return;

    if (target.correctSymbol === symbol) {
      const nextMatched = { ...matchedSymbols, [target.id]: symbol };
      setMatchedSymbols(nextMatched);
      const nextUnmatched = exercise.targets.find((t) => nextMatched[t.id] !== t.correctSymbol);
      setActiveTargetId(nextUnmatched?.id ?? null);
      setStep1Feedback({
        ok: true,
        msg: nextUnmatched
          ? `בול! "${target.phraseHe}" ← ${symbol}. המשך לנתון הבא.`
          : `מעולה! מצאת את כל האותיות (${exercise.targets.map((t) => t.correctSymbol).join(", ")}). עוברים לפסילת נוסחאות!`,
      });
    } else {
      setStep1Feedback({
        ok: false,
        msg: `לא ${symbol} — ${target.hintHe}`,
      });
    }
  }

  function handlePickFormula(optionId: string) {
    if (formulaSolved) return;
    const opt = exercise.formulaOptions.find((f) => f.id === optionId);
    if (!opt) return;
    if (opt.isCorrect) {
      setFormulaSolved(true);
      setStep2Feedback({ ok: true, msg: opt.feedbackHe });
    } else {
      setEliminatedFormulas((prev) => ({ ...prev, [optionId]: true }));
      setStep2Feedback({ ok: false, msg: opt.feedbackHe });
      recordErrorEvent("formula_selection", exercise.chapterNumber, "four-step", opt.feedbackHe);
    }
  }

  function handlePickUnitTrap(optionId: string) {
    if (unitSolved) return;
    const opt = exercise.unitTrapOptions.find((u) => u.id === optionId);
    if (!opt) return;
    if (opt.isCorrect) {
      setUnitSolved(true);
      setStep3AFeedback({ ok: true, msg: opt.feedbackHe });
      if (trackMode === "formulas-only") {
        markCompleted(exercise.id);
      }
    } else {
      setStep3AFeedback({ ok: false, msg: opt.feedbackHe });
      addPersonalTrap(`פרק ${exercise.chapterNumber}: ${opt.feedbackHe}`);
      recordErrorEvent("unit_conversion", exercise.chapterNumber, "four-step", opt.feedbackHe);
    }
  }

  function handlePickIsolation(optionId: string) {
    if (isolationSolved) return;
    const opt = exercise.isolationOptions.find((i) => i.id === optionId);
    if (!opt) return;
    if (opt.isCorrect) {
      setIsolationSolved(true);
      setStep3BFeedback({ ok: true, msg: opt.feedbackHe });
      if (trackMode === "sprint") {
        setSprintSolvedIds((prev) => (prev.includes(exercise.id) ? prev : [...prev, exercise.id]));
        markCompleted(exercise.id);
      }
    } else {
      setStep3BFeedback({ ok: false, msg: opt.feedbackHe });
      recordErrorEvent("formula_isolation", exercise.chapterNumber, "four-step", opt.feedbackHe);
    }
  }

  function handleCheckCalc(e: React.FormEvent) {
    e.preventDefault();
    const res = evaluateFourStepCalculation(exercise, rawCalcInput);
    if (res.status === "correct") {
      setCalcSolved(true);
      setCalcFeedback({ ok: true, msg: res.messageHe });
      markCompleted(exercise.id);
    } else {
      setCalcFeedback({ ok: false, msg: res.messageHe });
      if (res.status === "wrong") {
        addPersonalTrap(`פרק ${exercise.chapterNumber} (${exercise.titleHe}): ${res.messageHe}`);
        const isUnitMsg = /להמיר|דקות|מילי|מיקרו|סמ״ר|cm|mA|kW|µF/.test(res.messageHe);
        recordErrorEvent(
          isUnitMsg ? "unit_conversion" : "calculation_or_power",
          exercise.chapterNumber,
          "four-step",
          res.messageHe,
        );
      }
    }
  }

  function goToNextExercise() {
    const nextIdx = (exerciseIndex + 1) % exercises.length;
    selectExerciseAt(nextIdx);
  }

  const completedInCurrentList = exercises.filter((ex) => completedIds.includes(ex.id)).length;
  const sanityCheck = getExerciseSanityCheck(exercise);
  const unitProof = getExerciseUnitProof(exercise);
  const whatIf = getExerciseWhatIf(exercise);
  const lecturerTwist = getExerciseLecturerTwist(exercise);
  const threeColumns = getExerciseThreeColumns(exercise);
  const analogyHe = getExerciseAnalogy(exercise);
  const isolationSteps = getExerciseIsolationSteps(exercise);
  const progressiveHints = getExerciseProgressiveHints(exercise);
  const glossarySymbols = Array.from(
    new Set(exercise.targets.map((t) => t.correctSymbol).filter((sym) => Boolean(SYMBOL_GLOSSARY[sym]))),
  );
  const activeGlossaryEntry = activeGlossarySymbol ? SYMBOL_GLOSSARY[activeGlossarySymbol] : null;
  const sprintMins = String(Math.floor(sprintSecondsLeft / 60)).padStart(2, "0");
  const sprintSecs = String(sprintSecondsLeft % 60).padStart(2, "0");

  return (
    <section className={styles.panel} dir="rtl" aria-label="תרגול בשיטת 4 הצעדים — מצא את האותיות">
      <div className={styles.header}>
        <div className={styles.titleWrap}>
          <h3>🔤 שיטת 4 הצעדים: אותיות ← נוסחה ← יחידות ← הצבה</h3>
          <p>
            בלי טבלאות עמוסות ובלי לנחש: מסמנים בשני צבעים, פוסלים נוסחאות, בודקים מלכודת יחידות ופותרים.
          </p>
        </div>

        <div className={styles.modeBar}>
          <button
            type="button"
            className={`${styles.modeBtn} ${trackMode === "full" ? styles.modeBtnActive : ""}`}
            onClick={() => switchTrackMode("full")}
          >
            🧮 פתרון מלא (4 צעדים)
          </button>
          <button
            type="button"
            className={`${styles.modeBtn} ${trackMode === "formulas-only" ? styles.modeBtnActive : ""}`}
            onClick={() => switchTrackMode("formulas-only")}
          >
            ⚡ נוסחאות בלבד (בלי מחשבון)
          </button>
          <button
            type="button"
            className={`${styles.modeBtn} ${trackMode === "sprint" ? styles.modeBtnActive : ""}`}
            onClick={() => switchTrackMode("sprint")}
          >
            ⏱️ ספרינט 10 דקות (5 שאלות)
          </button>
          <button
            type="button"
            className={styles.trapBtn}
            onClick={() => {
              setTipsOpen(false);
              setTrapsOpen((o) => !o);
            }}
            aria-expanded={trapsOpen}
          >
            📌 דף המלכודות שלי ({traps.length})
          </button>
          <button
            type="button"
            className={styles.modeBtn}
            onClick={() => {
              setTrapsOpen(false);
              setTipsOpen((o) => !o);
            }}
            aria-expanded={tipsOpen}
          >
            💡 טיפים למבחן
          </button>
          <Link href="/exam-prep?tab=sketch" className={styles.modeBtn} style={{ textDecoration: "none" }}>
            ✏️ סדנת שרטוט (10 שניות)
          </Link>
        </div>
      </div>

      {tipsOpen && (
        <div className={styles.trapDrawer} style={{ background: "#f0f9ff", borderColor: "#bae6fd" }} role="region" aria-label="טיפים מהירים לפתרון תרגילים">
          <div className={styles.trapDrawerHead} style={{ color: "#0369a1" }}>
            <span>💡 כללי הזהב לפתרון מהיר וממוקד בתורת החשמל</span>
            <button type="button" className={styles.trapRemoveBtn} onClick={() => setTipsOpen(false)}>
              סגור
            </button>
          </div>
          <ul className={styles.trapList}>
            {QUICK_TIPS.map((tip) => (
              <li key={tip.title} className={styles.trapItem} style={{ borderColor: "#bae6fd", justifyContent: "flex-start" }}>
                <span>
                  <strong>{tip.title}:</strong> {tip.body}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {trapsOpen && (
        <div className={styles.trapDrawer} role="region" aria-label="דף מלכודות אישי">
          <div className={styles.trapDrawerHead}>
            <span>📌 דף &quot;מלכודות המחשבון והיחידות&quot; שלך — הצצה של דקה לפני מבחן</span>
            <button type="button" className={styles.trapRemoveBtn} onClick={() => setTrapsOpen(false)}>
              סגור
            </button>
          </div>
          {traps.length === 0 ? (
            <p style={{ margin: 0, fontSize: "0.86rem", color: "#78350f" }}>
              עדיין אין מלכודות רשומות — בכל פעם שתיפול במלכודת יחידות או חישוב, השורה תישמר כאן אוטומטית כדי שלא תחזור עליה במבחן.
            </p>
          ) : (
            <ul className={styles.trapList}>
              {traps.map((t) => (
                <li key={t.id} className={styles.trapItem}>
                  <span>⚠️ {t.noteHe}</span>
                  <button
                    type="button"
                    className={styles.trapRemoveBtn}
                    onClick={() => removePersonalTrap(t.id)}
                  >
                    ✓ הבנתי, הסר
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Chapter selector when shown in Hub mode */}
      {chapterId === "all" && (
        <div className={styles.filterRow} role="group" aria-label="סינון תרגילים לפי פרק">
          <button
            type="button"
            className={`${styles.filterChip} ${selectedChapter === "all" ? styles.filterChipActive : ""}`}
            onClick={() => selectHubChapter("all")}
          >
            כל 9 הפרקים ({getFourStepExercisesByChapter("all").length})
          </button>
          {weakChapterNumbers.size > 0 && (
            <button
              type="button"
              className={`${styles.filterChip} ${selectedChapter === "weak" ? styles.filterChipActive : ""}`}
              onClick={() => selectHubChapter("weak")}
            >
              🎯 סבב תיקון טעויות ({weakChapterNumbers.size} פרקים)
            </button>
          )}
          {ELECTRICAL_THEORY_CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className={`${styles.filterChip} ${selectedChapter === ch.id ? styles.filterChipActive : ""}`}
              onClick={() => selectHubChapter(ch.id)}
            >
              פרק {ch.number}: {ch.shortTitle}
            </button>
          ))}
        </div>
      )}

      {/* Exercise switcher pills */}
      <div className={styles.exercisePills}>
        {exercises.map((ex, idx) => {
          const isCurrent = ex.id === exercise.id;
          const isDone = completedIds.includes(ex.id);
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => selectExerciseAt(idx)}
              className={`${styles.exPill} ${isCurrent ? styles.exPillActive : ""} ${isDone && !isCurrent ? styles.exPillDone : ""}`}
            >
              {isDone ? "✓ " : ""}
              {selectedChapter === "all" ? `פ׳${ex.chapterNumber} • ` : ""}
              {ex.titleHe}
            </button>
          );
        })}
        <span style={{ marginRight: "auto", fontSize: "0.82rem", fontWeight: 800, color: "#0369a1" }}>
          הושלמו: {completedInCurrentList} / {exercises.length}
        </span>
      </div>

      {/* Stepper */}
      <div className={styles.stepper} aria-label="שלבי הפתרון">
        <div className={`${styles.stepBadge} ${allTargetsMatched ? styles.stepBadgeDone : styles.stepBadgeActive}`}>
          <span>{allTargetsMatched ? "✅" : "1️⃣"}</span>
          <span>מצא את האותיות</span>
        </div>
        <div
          className={`${styles.stepBadge} ${
            formulaSolved ? styles.stepBadgeDone : allTargetsMatched ? styles.stepBadgeActive : ""
          }`}
        >
          <span>{formulaSolved ? "✅" : "2️⃣"}</span>
          <span>פסילת נוסחאות</span>
        </div>
        <div
          className={`${styles.stepBadge} ${
            (trackMode === "formulas-only" ? unitSolved : unitSolved && isolationSolved)
              ? styles.stepBadgeDone
              : formulaSolved
                ? styles.stepBadgeActive
                : ""
          }`}
        >
          <span>{(trackMode === "formulas-only" ? unitSolved : unitSolved && isolationSolved) ? "✅" : "3️⃣"}</span>
          <span>{trackMode === "formulas-only" ? "מלכודת יחידות" : "יחידות ובידוד"}</span>
        </div>
        {trackMode === "full" && (
          <div
            className={`${styles.stepBadge} ${
              calcSolved ? styles.stepBadgeDone : unitSolved && isolationSolved ? styles.stepBadgeActive : ""
            }`}
          >
            <span>{calcSolved ? "✅" : "4️⃣"}</span>
            <span>הצבה והיגיון</span>
          </div>
        )}
      </div>

      {trackMode === "sprint" && (
        <div className={styles.sprintBar} role="status" aria-live="polite">
          <span>
            {sprintFinishedAll
              ? `🏆 כל הכבוד! השלמת את כל ${exercises.length} שאלות הספרינט ללא מחשבון!`
              : `⏱️ אימון ספרינט (ללא מחשבון): אותיות ← נוסחה ← המרת SI ← נוסחה מבודדת | הושלמו ${sprintSolvedIds.length} / ${exercises.length}`}
          </span>
          <span className={styles.sprintTimer} dir="ltr">
            {sprintMins}:{sprintSecs}
          </span>
        </div>
      )}

      {/* Problem statement with 2-color marker legend */}
      <div className={styles.promptCard}>
        <div className={styles.promptMeta}>
          <span>
            פרק {exercise.chapterNumber} — {exercise.chapterShortTitle} • {exercise.titleHe}
          </span>
          <span>
            {trackMode === "formulas-only"
              ? "⚡ מצב מהיר: נוסחאות בלבד"
              : trackMode === "sprint"
                ? "⏱️ ספרינט 10 דקות (עד בידוד נוסחה)"
                : "🧮 מצב מלא: 4 צעדים"}
          </span>
        </div>
        <MarkerPromptBox key={exercise.id} text={exercise.promptHe} />
        <ExamScratchpad questionKey={exercise.id} compact />
        <div className={styles.sanityBox} style={{ marginTop: 8, marginBottom: 10 }}>
          💬 <strong>הסבר פשוט מהחיים:</strong> {analogyHe}
        </div>
        <div className={styles.markerLegend}>
          <button
            type="button"
            className={styles.trapRemoveBtn}
            onClick={() => setHintLevel((lvl) => Math.min(3, lvl + 1))}
            disabled={hintLevel >= 3}
          >
            💡 נתקעתי — רמז ({hintLevel}/3)
          </button>
          <button
            type="button"
            className={styles.trapRemoveBtn}
            onClick={() => setShowThreeColumns((v) => !v)}
          >
            {showThreeColumns ? "הסתר דף 3 עמודות" : "📋 דף 3 עמודות"}
          </button>
          {glossarySymbols.map((sym) => (
            <button
              key={sym}
              type="button"
              className={`${styles.trapRemoveBtn} ${activeGlossarySymbol === sym ? styles.exPillActive : ""}`}
              onClick={() => setActiveGlossarySymbol((prev) => (prev === sym ? null : sym))}
              title={`לחץ לפירוש האות ${sym}`}
            >
              🔎 מקרא: <span dir="ltr">{sym}</span>
            </button>
          ))}
        </div>

        {activeGlossaryEntry && (
          <div className={styles.feedbackBox} style={{ background: "#f0f9ff", border: "1px solid #7dd3fc", color: "#0c4a6e" }}>
            <strong dir="ltr">{activeGlossaryEntry.symbol}</strong> — <strong>{activeGlossaryEntry.nameHe}</strong>{" "}
            ({activeGlossaryEntry.unitHe}): {activeGlossaryEntry.simpleMeaningHe}
          </div>
        )}

        {hintLevel > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10 }}>
            {progressiveHints.slice(0, hintLevel).map((hint, idx) => (
              <div key={idx} className={styles.sanityBox} style={{ marginBottom: 0 }}>
                {hint}
              </div>
            ))}
          </div>
        )}

        {showThreeColumns && (
          <div className={styles.threeColWrap}>
            <table className={styles.threeColTable}>
              <thead>
                <tr>
                  <th>המתמטיקה</th>
                  <th>התרגום לעברית (מה עשינו)</th>
                  <th>האזהרה (מה מפיל במבחן)</th>
                </tr>
              </thead>
              <tbody>
                {threeColumns.map((row, i) => (
                  <tr key={i}>
                    <td>
                      <span className={styles.formulaCode}>{row.mathLtr}</span>
                    </td>
                    <td>{row.hebrewHe}</td>
                    <td className={styles.threeColWarn}>⚠️ {row.warningHe}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* STEP 1: IDENTIFY LETTERS */}
      <div className={styles.stepCard}>
        <h4 className={styles.stepTitle}>דבר 1: מחק את הסיפור — התאם אות לכל נתון (בלי לפתור!)</h4>
        <p className={styles.stepSub}>
          בחר משבצת צבעונית ולחץ על האות המתאימה לה מבנק האותיות:
        </p>

        <div className={styles.targetsGrid}>
          {exercise.targets.map((target) => {
            const matched = matchedSymbols[target.id];
            const isSelected = currentTargetId === target.id && !matched;
            return (
              <button
                key={target.id}
                type="button"
                onClick={() => !matched && setActiveTargetId(target.id)}
                className={`${styles.targetSlot} ${
                  target.role === "given" ? styles.targetSlotGiven : styles.targetSlotUnknown
                } ${isSelected ? styles.targetSlotSelected : ""} ${matched ? styles.targetSlotMatched : ""}`}
              >
                <span className={styles.targetRole}>
                  {target.role === "given" ? "🟡 יש לי:" : "🩷 שואלים על:"}
                </span>
                <span className={styles.targetPhrase}>{target.phraseHe}</span>
                <span
                  className={`${styles.targetAnswer} ${matched ? styles.targetAnswerMatched : ""}`}
                  dir="ltr"
                >
                  {matched ?? "?"}
                </span>
              </button>
            );
          })}
        </div>

        {!allTargetsMatched && (
          <div className={styles.symbolBank} role="group" aria-label="בנק אותיות">
            {exercise.symbolBank.map((item) => {
              const alreadyUsed = Object.values(matchedSymbols).includes(item.symbol);
              return (
                <button
                  key={item.symbol}
                  type="button"
                  disabled={alreadyUsed}
                  className={styles.symbolChip}
                  onClick={() => handlePickSymbol(item.symbol)}
                >
                  <span className={styles.symbolLetter} dir="ltr">
                    {item.symbol}
                  </span>
                  <span>{item.nameHe}</span>
                </button>
              );
            })}
          </div>
        )}

        {step1Feedback && (
          <div
            className={`${styles.feedbackBox} ${
              step1Feedback.ok ? styles.feedbackSuccess : styles.feedbackError
            }`}
          >
            {step1Feedback.msg}
          </div>
        )}
      </div>

      {/* STEP 2: FORMULA ELIMINATION */}
      {allTargetsMatched && (
        <div className={styles.stepCard}>
          <h4 className={styles.stepTitle}>
            דבר 2: פסילת נוסחאות — חפש נוסחה שיש בה בדיוק את האותיות{" "}
            <span dir="ltr">({exercise.targets.map((t) => t.correctSymbol).join(", ")})</span>
          </h4>
          <p className={styles.stepSub}>
            יש בנוסחה אות שאין לנו בשאלה? פוסלים אותה מיד!
          </p>

          <div className={styles.optionsStack}>
            {exercise.formulaOptions.map((opt) => {
              const isEliminated = Boolean(eliminatedFormulas[opt.id]);
              const isChosenCorrect = formulaSolved && opt.isCorrect;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={formulaSolved || isEliminated}
                  onClick={() => handlePickFormula(opt.id)}
                  aria-label={opt.formulaText}
                  className={`${styles.optionBtn} ${
                    isEliminated ? styles.optionBtnEliminated : ""
                  } ${isChosenCorrect ? styles.optionBtnCorrect : ""}`}
                >
                  <span className={styles.formulaCode}>
                    <FormulaKatex expr={opt.formulaText} />
                  </span>
                  <span>
                    {isChosenCorrect ? "✅ בול! זו הנוסחה" : isEliminated ? "❌ נפסלה" : "בדוק נוסחה ←"}
                  </span>
                </button>
              );
            })}
          </div>

          {step2Feedback && (
            <div
              className={`${styles.feedbackBox} ${
                step2Feedback.ok ? styles.feedbackSuccess : styles.feedbackError
              }`}
            >
              {step2Feedback.msg}
            </div>
          )}
        </div>
      )}

      {/* STEP 3A: UNIT TRAP */}
      {formulaSolved && (
        <div className={styles.stepCard}>
          <h4 className={styles.stepTitle}>דבר 3: בדיקת מלכודת היחידות</h4>
          <p className={styles.stepSub}>{exercise.unitTrapQuestionHe}</p>

          <div className={styles.optionsStack}>
            {exercise.unitTrapOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={unitSolved}
                onClick={() => handlePickUnitTrap(opt.id)}
                className={`${styles.optionBtn} ${unitSolved && opt.isCorrect ? styles.optionBtnCorrect : ""}`}
              >
                <span>{opt.labelHe}</span>
                {unitSolved && opt.isCorrect && <span>✅</span>}
              </button>
            ))}
          </div>

          {step3AFeedback && (
            <div
              className={`${styles.feedbackBox} ${
                step3AFeedback.ok ? styles.feedbackSuccess : styles.feedbackError
              }`}
            >
              {step3AFeedback.msg}
            </div>
          )}
        </div>
      )}

      {/* STEP 3B: ISOLATION (full & sprint modes) */}
      {(trackMode === "full" || trackMode === "sprint") && unitSolved && (
        <div className={styles.stepCard}>
          <h4 className={styles.stepTitle}>
            סידור הנוסחה: מבודדים את הנעלם <span dir="ltr">({exercise.unknownSymbol})</span> לבד
          </h4>
          <p className={styles.stepSub}>
            איזו צורה משאירה את <strong dir="ltr">{exercise.unknownSymbol}</strong> לבד בצד שמאל?
          </p>
          <div className={styles.sanityBox}>
            📏 <strong>{unitProof}</strong>
          </div>

          <div className={styles.optionsStack}>
            {exercise.isolationOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={isolationSolved}
                onClick={() => handlePickIsolation(opt.id)}
                aria-label={opt.formulaText}
                className={`${styles.optionBtn} ${isolationSolved && opt.isCorrect ? styles.optionBtnCorrect : ""}`}
              >
                <span className={styles.formulaCode}>
                  <FormulaKatex expr={opt.formulaText} />
                </span>
                {isolationSolved && opt.isCorrect && <span>✅</span>}
              </button>
            ))}
          </div>

          {step3BFeedback && (
            <div
              className={`${styles.feedbackBox} ${
                step3BFeedback.ok ? styles.feedbackSuccess : styles.feedbackError
              }`}
            >
              {step3BFeedback.msg}
              {isolationSolved && isolationSteps.length >= 2 && (
                <div style={{ marginTop: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  {isolationSteps.map((st, idx) => (
                    <div key={idx} style={{ textAlign: "center" }}>
                      {idx > 0 && <div style={{ fontSize: "1rem", lineHeight: 1, color: "#0284c7" }}>⇓</div>}
                      {st.includes("=") ? (
                        <FormulaKatex expr={st} />
                      ) : (
                        <span style={{ fontSize: "0.82rem", fontWeight: 700 }}>{st}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* STEP 4: SUBSTITUTE & CALCULATE (full mode only) */}
      {trackMode === "full" && isolationSolved && (
        <div className={styles.stepCard}>
          <h4 className={styles.stepTitle}>דבר 4: מציבים, בודקים היגיון ומחשבים</h4>

          <div className={styles.calcSummary}>
            <div>
              <strong>נתונים אחרי המרת יחידות:</strong>{" "}
              <span className={styles.formulaCode}>{exercise.convertedSummaryLtr}</span>
            </div>
            <div>
              <strong>הצבה בנוסחה:</strong>{" "}
              <span className={styles.formulaCode}>{exercise.substitutionLtr}</span>
            </div>
          </div>

          <div className={styles.sanityBox}>
            🧠 <strong>בדיקת היגיון לפני שמסמנים:</strong> {sanityCheck}
          </div>

          <form className={styles.calcForm} onSubmit={handleCheckCalc}>
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={rawCalcInput}
              onChange={(e) => setRawCalcInput(e.target.value)}
              placeholder="הקלד תוצאה מספרית..."
              aria-label="תוצאה מספרית"
              className={styles.calcInput}
              disabled={calcSolved}
            />
            <span className={styles.unitTag} dir="ltr">
              {exercise.answerUnit}
            </span>
            <button type="submit" className={styles.primaryBtn} disabled={calcSolved}>
              ✓ בדוק תוצאה
            </button>
          </form>

          {calcFeedback && (
            <div
              className={`${styles.feedbackBox} ${
                calcFeedback.ok ? styles.feedbackSuccess : styles.feedbackError
              }`}
            >
              {calcFeedback.msg}
            </div>
          )}
        </div>
      )}

      {/* COMPLETION RECAP + WHAT-IF CHECK */}
      {isExerciseFinished && (
        <div className={styles.recapCard}>
          <h4 className={styles.recapTitle}>
            {trackMode === "formulas-only"
              ? "⚡ סבב נוסחאות הושלם (בלי מחשבון)!"
              : trackMode === "sprint"
                ? `⏱️ שאלת ספרינט הושלמה (ללא מחשבון)! (${sprintSolvedIds.length}/${exercises.length})`
                : "🎉 פתרת את התרגיל לפי תבנית 4 הצעדים!"}
          </h4>
          <ol className={styles.recapList}>
            {exercise.recapSteps.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ol>

          <div className={styles.whatIfBox}>
            <div>
              🔄 <strong>בדיקת הבנה (שינוי קטן — איך מול כמה):</strong> {whatIf.questionHe}
            </div>
            {showWhatIfAnswer ? (
              <div style={{ marginTop: 6, color: "#166534", fontWeight: 800 }}>
                💡 {whatIf.answerHe}
              </div>
            ) : (
              <button
                type="button"
                className={styles.whatIfToggle}
                onClick={() => setShowWhatIfAnswer(true)}
              >
                חשוף תשובה לבדיקת ההבנה
              </button>
            )}
            <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px dashed #bbf7d0" }}>
              <div>
                🎓 <strong>שאלה הפוכה (כמו המרצה):</strong> {lecturerTwist.promptHe}
              </div>
              {showLecturerTwist ? (
                <div style={{ marginTop: 6, color: "#0369a1", fontWeight: 800 }}>
                  💡 {lecturerTwist.answerHe}
                </div>
              ) : (
                <button
                  type="button"
                  className={styles.whatIfToggle}
                  onClick={() => setShowLecturerTwist(true)}
                >
                  חשוף איך המרצה הופך את השאלה
                </button>
              )}
            </div>
            <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px dashed #bbf7d0", color: "#334155", fontSize: "0.84rem" }}>
              🗣️ <strong>שיטת פיינמן (10 שניות):</strong> אמור לעצמך בקול רם במשפט אחד למה בחרת בנוסחה הזו ולא באחרות.
            </div>
          </div>

          <div className={styles.footerActions}>
            <button type="button" className={styles.primaryBtn} onClick={goToNextExercise}>
              לתרגיל הבא ←
            </button>
            <button
              type="button"
              className={styles.modeBtn}
              onClick={() => resetExerciseState(exercise)}
            >
              ↻ תרגל שוב
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
