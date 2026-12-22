"use client";

import { useEffect, useMemo, useState } from "react";
import { ERROR_TAG_META, recordErrorEvent, type ErrorTag } from "../../lib/error-analytics";
import {
  appendFullExamHistory,
  FULL_EXAM_DURATION_SEC,
  FULL_EXAM_PASS_PERCENT,
  FULL_EXAM_TOTAL_QUESTIONS,
  generateFull50Exam,
} from "../../lib/full-exam-50";
import styles from "./FourStepPracticePanel.module.css";
import { MarkerPromptBox } from "./MarkerPromptBox";
import { ExamScratchpad } from "../ExamScratchpad";

const HEBREW_OPT = ["א׳", "ב׳", "ג׳", "ד׳"] as const;

type MarkState = "none" | "star" | "circle";
type OptionJudge = "none" | "check" | "cross";
type NavFilter = "all" | "unanswered" | "star" | "circle";

function formatClock(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function getRoundBanner(secondsLeft: number): string {
  const elapsedMin = Math.floor((FULL_EXAM_DURATION_SEC - secondsLeft) / 60);
  if (elapsedMin < 60) return "סבב א׳ (0–60 דק׳): פירות נמוכים — דלג עם ⭐ על כל שאלה ארוכה";
  if (elapsedMin < 140) return "סבב ב׳ (60–140 דק׳): שאלות חישוביות (⭐) — תקוע 5 דק׳? סמן ⭕ ועבור";
  if (elapsedMin < 170) return "סבב ג׳ (140–170 דק׳): שאלות קשוחות (⭕) + השלמות";
  return "10 דקות אחרונות: בקרת איכות — אפס שאלות ריקות, יחידות וסימנים!";
}

const FULL_EXAM_STATE_KEY = "sparky-full-exam-50-state-v1";

type PersistedFullExamState = {
  seed: number;
  started: boolean;
  paused: boolean;
  secondsLeft: number;
  currentIdx: number;
  answers: Record<string, number>;
  marks: Record<string, MarkState>;
  submitted: boolean;
};

function loadPersistedExam(): PersistedFullExamState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(FULL_EXAM_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedFullExamState>;
    if (typeof parsed.seed !== "number" || typeof parsed.started !== "boolean") return null;
    return {
      seed: parsed.seed,
      started: parsed.started,
      paused: Boolean(parsed.paused),
      secondsLeft:
        typeof parsed.secondsLeft === "number" && parsed.secondsLeft >= 0
          ? parsed.secondsLeft
          : FULL_EXAM_DURATION_SEC,
      currentIdx:
        typeof parsed.currentIdx === "number" &&
        parsed.currentIdx >= 0 &&
        parsed.currentIdx < FULL_EXAM_TOTAL_QUESTIONS
          ? parsed.currentIdx
          : 0,
      answers: parsed.answers && typeof parsed.answers === "object" ? parsed.answers : {},
      marks: parsed.marks && typeof parsed.marks === "object" ? parsed.marks : {},
      submitted: Boolean(parsed.submitted),
    };
  } catch {
    return null;
  }
}

export function Full50ExamPanel() {
  const [seed, setSeed] = useState(1);
  const questions = useMemo(() => generateFull50Exam(seed), [seed]);

  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hasSavedExam, setHasSavedExam] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(FULL_EXAM_DURATION_SEC);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [navFilter, setNavFilter] = useState<NavFilter>("all");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marks, setMarks] = useState<Record<string, MarkState>>({});
  const [optionJudges, setOptionJudges] = useState<Record<string, OptionJudge>>({});
  const [submitted, setSubmitted] = useState(false);

  // Detect saved exam on mount without calling setState synchronously inside effect
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = loadPersistedExam();
      if (saved && saved.started) {
        setHasSavedExam(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Auto-save exam state whenever started
  useEffect(() => {
    if (!started) return;
    try {
      const payload: PersistedFullExamState = {
        seed,
        started,
        paused,
        secondsLeft,
        currentIdx,
        answers,
        marks,
        submitted,
      };
      window.localStorage.setItem(FULL_EXAM_STATE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [seed, started, paused, secondsLeft, currentIdx, answers, marks, submitted]);

  useEffect(() => {
    if (!started || paused || submitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((sec) => {
        if (sec <= 1) {
          setSubmitted(true);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, paused, submitted]);

  const activeQuestion = questions[currentIdx] ?? questions[0];

  // Keyboard shortcuts during exam: ArrowLeft/ArrowRight, 1-4 for options, S for star/circle mark
  useEffect(() => {
    if (!started) return;
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        return;
      }
      if (e.key === "ArrowLeft") {
        setCurrentIdx((i) => Math.min(FULL_EXAM_TOTAL_QUESTIONS - 1, i + 1));
      } else if (e.key === "ArrowRight") {
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (!submitted && ["1", "2", "3", "4"].includes(e.key)) {
        const optIdx = Number(e.key) - 1;
        setAnswers((prev) => ({ ...prev, [activeQuestion.id]: optIdx }));
      } else if (!submitted && (e.key === "s" || e.key === "S")) {
        setMarks((prev) => {
          const cur = prev[activeQuestion.id] ?? "none";
          const next: MarkState = cur === "none" ? "star" : cur === "star" ? "circle" : "none";
          return { ...prev, [activeQuestion.id]: next };
        });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [started, submitted, activeQuestion.id]);

  function resumeSavedExam() {
    const saved = loadPersistedExam();
    if (!saved) return;
    setSeed(saved.seed);
    setStarted(true);
    setPaused(saved.paused);
    setSecondsLeft(saved.secondsLeft);
    setCurrentIdx(saved.currentIdx);
    setAnswers(saved.answers);
    setMarks(saved.marks);
    setSubmitted(saved.submitted);
    setHasSavedExam(false);
  }

  function startFreshExam(nextSeed = seed + 1) {
    setSeed(nextSeed);
    setStarted(true);
    setPaused(false);
    setHasSavedExam(false);
    setSecondsLeft(FULL_EXAM_DURATION_SEC);
    setCurrentIdx(0);
    setNavFilter("all");
    setAnswers({});
    setMarks({});
    setOptionJudges({});
    setSubmitted(false);
  }

  function cycleMark(qId: string) {
    setMarks((prev) => {
      const cur = prev[qId] ?? "none";
      const next: MarkState = cur === "none" ? "star" : cur === "star" ? "circle" : "none";
      return { ...prev, [qId]: next };
    });
  }

  function cycleOptionJudge(qId: string, optIdx: number) {
    const key = `${qId}-${optIdx}`;
    setOptionJudges((prev) => {
      const cur = prev[key] ?? "none";
      const next: OptionJudge = cur === "none" ? "cross" : cur === "cross" ? "check" : "none";
      return { ...prev, [key]: next };
    });
  }

  function handleSubmitExam() {
    if (submitted) return;
    setSubmitted(true);
    let correct = 0;
    const chapterStats: Record<number, { ok: number; total: number }> = {};
    for (const q of questions) {
      chapterStats[q.chapterNumber] = chapterStats[q.chapterNumber] ?? { ok: 0, total: 0 };
      chapterStats[q.chapterNumber].total++;
      const picked = answers[q.id];
      if (picked === q.correctIndex) {
        correct++;
        chapterStats[q.chapterNumber].ok++;
      } else if (picked !== undefined) {
        const chosenOpt = q.options[picked];
        if (chosenOpt?.errorTag) {
          recordErrorEvent(
            chosenOpt.errorTag,
            q.chapterNumber,
            "full-exam-50",
            `שאלה ${q.number} (${q.chapterLabelHe}): ${chosenOpt.feedbackHe}`,
          );
        }
      }
    }
    let weakestChapter: number | null = null;
    let lowestRatio = 2;
    for (const [chStr, st] of Object.entries(chapterStats)) {
      const ratio = st.ok / st.total;
      if (ratio < lowestRatio) {
        lowestRatio = ratio;
        weakestChapter = Number(chStr);
      }
    }
    appendFullExamHistory({
      id: `exam50-${Date.now()}`,
      dateIso: new Date().toISOString(),
      correct,
      total: FULL_EXAM_TOTAL_QUESTIONS,
      percentage: Math.round((correct / FULL_EXAM_TOTAL_QUESTIONS) * 100),
      elapsedMinutes: Math.max(1, Math.round((FULL_EXAM_DURATION_SEC - secondsLeft) / 60)),
      weakestChapter: lowestRatio < 1 ? weakestChapter : null,
    });
  }

  const answeredCount = Object.keys(answers).length;
  const unansweredCount = FULL_EXAM_TOTAL_QUESTIONS - answeredCount;
  const starCount = Object.values(marks).filter((m) => m === "star").length;
  const circleCount = Object.values(marks).filter((m) => m === "circle").length;

  const scoreSummary = useMemo(() => {
    let correct = 0;
    const tagCounts: Partial<Record<ErrorTag, number>> = {};
    const byChapter: Record<number, { ok: number; total: number }> = {};
    for (const q of questions) {
      byChapter[q.chapterNumber] = byChapter[q.chapterNumber] ?? { ok: 0, total: 0 };
      byChapter[q.chapterNumber].total++;
      const picked = answers[q.id];
      if (picked === q.correctIndex) {
        correct++;
        byChapter[q.chapterNumber].ok++;
      } else if (picked !== undefined) {
        const tag = q.options[picked]?.errorTag;
        if (tag) tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
      }
    }
    const pct = Math.round((correct / FULL_EXAM_TOTAL_QUESTIONS) * 100);
    return { correct, pct, passed: pct >= FULL_EXAM_PASS_PERCENT, tagCounts, byChapter };
  }, [questions, answers]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (navFilter === "unanswered") return answers[q.id] === undefined;
      if (navFilter === "star") return marks[q.id] === "star";
      if (navFilter === "circle") return marks[q.id] === "circle";
      return true;
    });
  }, [questions, navFilter, answers, marks]);

  if (!started) {
    return (
      <div className={styles.stepCard} style={{ marginBottom: 0 }}>
        <h4 className={styles.stepTitle}>🏆 סימולציית מבחן משרד העבודה מלאה — 50 שאלות / 3 שעות (180 דקות)</h4>
        <p className={styles.stepSub}>
          מבחן דטרמיניסטי מאומת על פני כל 9 פרקי תורת החשמל. יעד מעבר: <strong>{FULL_EXAM_PASS_PERCENT}% (40/50)</strong>.
          כולל טיימר 3:00:00 עם מחוון 3 הסבבים, סימון כוכבית (⭐) ועיגול (⭕), מרקר שני צבעים, כלי פסילת מסיחים (✗/✓) וניתוח טעויות אוטומטי לפי <code>error_tag</code>.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button type="button" className={styles.primaryBtn} onClick={() => setStarted(true)}>
            ▶ התחל סימולציית 50 שאלות (3:00:00)
          </button>
          {hasSavedExam && (
            <button type="button" className={styles.modeBtn} onClick={resumeSavedExam}>
              ⏯️ המשך מבחן שמור מהמקום שעצרת
            </button>
          )}
        </div>
      </div>
    );
  }

  const picked = answers[activeQuestion.id];
  const mark = marks[activeQuestion.id] ?? "none";
  const isCorrect = picked === activeQuestion.correctIndex;

  return (
    <div>
      {/* 3-hour timer & live 3-round phase banner */}
      <div className={styles.sprintBar} role="status" aria-live="polite">
        <span>
          🧭 {getRoundBanner(secondsLeft)} • נענו {answeredCount}/{FULL_EXAM_TOTAL_QUESTIONS}
        </span>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span className={styles.sprintTimer} dir="ltr">
            {formatClock(secondsLeft)}
          </span>
          {!submitted && (
            <button
              type="button"
              className={styles.modeBtn}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? "▶ המשך טיימר" : "⏸ השהה טיימר"}
            </button>
          )}
          <button type="button" className={styles.modeBtn} onClick={() => startFreshExam(seed + 1)}>
            ↻ מבחן חדש
          </button>
        </div>
      </div>

      {/* Filter bar + 50-question jump grid */}
      <div className={styles.filterRow}>
        <button
          type="button"
          className={`${styles.filterChip} ${navFilter === "all" ? styles.filterChipActive : ""}`}
          onClick={() => setNavFilter("all")}
        >
          הכל ({FULL_EXAM_TOTAL_QUESTIONS})
        </button>
        <button
          type="button"
          className={`${styles.filterChip} ${navFilter === "unanswered" ? styles.filterChipActive : ""}`}
          onClick={() => setNavFilter("unanswered")}
        >
          ריקות ({unansweredCount})
        </button>
        <button
          type="button"
          className={`${styles.filterChip} ${navFilter === "star" ? styles.filterChipActive : ""}`}
          onClick={() => setNavFilter("star")}
        >
          ⭐ כוכביות לסבב ב׳ ({starCount})
        </button>
        <button
          type="button"
          className={`${styles.filterChip} ${navFilter === "circle" ? styles.filterChipActive : ""}`}
          onClick={() => setNavFilter("circle")}
        >
          ⭕ עיגולים לסבב ג׳ ({circleCount})
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(42px, 1fr))",
          gap: 5,
          marginBottom: 14,
        }}
        role="navigation"
        aria-label="ניווט בין 50 שאלות המבחן"
      >
        {filteredQuestions.map((q) => {
          const idx = q.number - 1;
          const isCur = idx === currentIdx;
          const hasAns = answers[q.id] !== undefined;
          const qMark = marks[q.id] ?? "none";
          const rightAfterSubmit = submitted && answers[q.id] === q.correctIndex;
          const wrongAfterSubmit = submitted && answers[q.id] !== q.correctIndex;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={`${styles.exPill} ${
                isCur
                  ? styles.exPillActive
                  : rightAfterSubmit
                    ? styles.exPillDone
                    : wrongAfterSubmit
                      ? styles.optionBtnEliminated
                      : hasAns
                        ? styles.exPillDone
                        : ""
              }`}
              style={{ padding: "5px 4px", textAlign: "center", fontSize: "0.76rem", textDecoration: "none" }}
            >
              {q.number}
              {qMark === "star" ? "⭐" : qMark === "circle" ? "⭕" : ""}
            </button>
          );
        })}
      </div>

      {/* Active question card */}
      <article className={styles.stepCard}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: "0.84rem", fontWeight: 900, color: "#0369a1" }}>
            שאלה {activeQuestion.number} מתוך {FULL_EXAM_TOTAL_QUESTIONS} • {activeQuestion.chapterLabelHe}
          </span>
          <button
            type="button"
            className={styles.trapRemoveBtn}
            onClick={() => cycleMark(activeQuestion.id)}
          >
            {mark === "none"
              ? "☆ סמן לסבב הבא"
              : mark === "star"
                ? "⭐ מסומן לסבב ב׳ (*)"
                : "⭕ מסומן לסבב ג׳ (קשוחה)"}
          </button>
        </div>

        <MarkerPromptBox key={activeQuestion.id} text={activeQuestion.promptHe} compact />
        <ExamScratchpad questionKey={activeQuestion.id} compact />

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 8, marginTop: 10 }}>
          {activeQuestion.options.map((opt, optIdx) => {
            const isPicked = picked === optIdx;
            const showRight = submitted && opt.isCorrect;
            const showWrong = submitted && isPicked && !opt.isCorrect;
            const judge = optionJudges[`${activeQuestion.id}-${optIdx}`] ?? "none";
            return (
              <div key={optIdx} style={{ display: "flex", gap: 4, alignItems: "stretch" }}>
                <button
                  type="button"
                  disabled={submitted}
                  onClick={() => setAnswers((prev) => ({ ...prev, [activeQuestion.id]: optIdx }))}
                  className={`${styles.optionBtn} ${
                    showRight
                      ? styles.optionBtnCorrect
                      : showWrong
                        ? styles.optionBtnEliminated
                        : isPicked
                          ? styles.exPillActive
                          : judge === "cross"
                            ? styles.optionBtnEliminated
                            : ""
                  }`}
                  style={{ padding: "9px 10px", fontSize: "0.9rem", flex: 1 }}
                >
                  <span>
                    <strong>{HEBREW_OPT[optIdx]}</strong>{" "}
                    <span dir="ltr" style={{ unicodeBidi: "isolate" }}>
                      {opt.text}
                    </span>
                  </span>
                  {showRight && <span>✅</span>}
                  {showWrong && <span>❌</span>}
                </button>
                {!submitted && (
                  <button
                    type="button"
                    onClick={() => cycleOptionJudge(activeQuestion.id, optIdx)}
                    className={styles.trapRemoveBtn}
                    title="פסילה מהירה (✗) או סימון מועמד (✓)"
                    style={{ minWidth: 32, padding: "0 6px" }}
                  >
                    {judge === "none" ? "✗/✓" : judge === "cross" ? "✗" : "✓"}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {submitted && (
          <div
            className={`${styles.feedbackBox} ${isCorrect ? styles.feedbackSuccess : styles.feedbackError}`}
          >
            {isCorrect
              ? `✅ נכון! ${activeQuestion.explanationHe}`
              : picked !== undefined
                ? `❌ ${activeQuestion.options[picked].feedbackHe} (${activeQuestion.explanationHe})`
                : `⚠️ לא נענתה. התשובה הנכונה היא ${HEBREW_OPT[activeQuestion.correctIndex]} — ${activeQuestion.explanationHe}`}
          </div>
        )}

        <div className={styles.footerActions} style={{ marginTop: 14 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className={styles.modeBtn}
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              → שאלה קודמת
            </button>
            <button
              type="button"
              className={styles.modeBtn}
              disabled={currentIdx >= FULL_EXAM_TOTAL_QUESTIONS - 1}
              onClick={() => setCurrentIdx((i) => Math.min(FULL_EXAM_TOTAL_QUESTIONS - 1, i + 1))}
            >
              שאלה הבאה ←
            </button>
          </div>

          {!submitted && (
            <button type="button" className={styles.primaryBtn} onClick={handleSubmitExam}>
              {unansweredCount > 0
                ? `✓ הגש מבחן (${answeredCount}/50 — נותרו ${unansweredCount} ריקות!)`
                : "✓ הגש מבחן (50/50)"}
            </button>
          )}
        </div>
        <div style={{ fontSize: "0.76rem", color: "#64748b", marginTop: 8 }}>
          ⌨️ קיצורי מקלדת: חצים ←/→ לניווט | 1–4 לבחירת א׳–ד׳ | מקש S לסימון ⭐/⭕
        </div>
      </article>

      {/* Final Score, Per-Chapter Breakdown & ErrorTag Summary */}
      {submitted && (
        <div className={styles.recapCard}>
          <h4 className={styles.recapTitle}>
            {scoreSummary.passed ? "🎉 עברת את סף המעבר (80%)!" : "📊 סיכום מבחן — הנה בדיוק איפה לשפר:"}{" "}
            ציון: {scoreSummary.correct} / {FULL_EXAM_TOTAL_QUESTIONS} ({scoreSummary.pct}%)
          </h4>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
            {Object.entries(scoreSummary.byChapter).map(([ch, st]) => (
              <span key={ch} className={styles.exPill} style={{ cursor: "default" }}>
                פרק {ch}: {st.ok}/{st.total}
              </span>
            ))}
          </div>
          {Object.keys(scoreSummary.tagCounts).length > 0 && (
            <ul className={styles.recapList}>
              {(Object.entries(scoreSummary.tagCounts) as Array<[ErrorTag, number]>).map(([tag, count]) => (
                <li key={tag}>
                  <strong>{ERROR_TAG_META[tag].shortHe}:</strong> {count} טעויות — {ERROR_TAG_META[tag].adviceHe}
                </li>
              ))}
            </ul>
          )}
          <button type="button" className={styles.primaryBtn} onClick={() => startFreshExam(seed + 1)}>
            ↻ התחל מבחן חדש (50 שאלות חדשות)
          </button>
        </div>
      )}
    </div>
  );
}
