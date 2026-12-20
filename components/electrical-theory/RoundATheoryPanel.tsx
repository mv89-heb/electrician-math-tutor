"use client";

import { useState } from "react";
import { recordErrorEvent } from "../../lib/error-analytics";
import { ROUND_A_QUESTIONS } from "../../lib/round-a-theory";
import styles from "./FourStepPracticePanel.module.css";

const HEBREW_OPT = ["א׳", "ב׳", "ג׳", "ד׳"] as const;
type OptionJudge = "none" | "check" | "cross";

export function RoundATheoryPanel() {
  const [onlyNegative, setOnlyNegative] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [judges, setJudges] = useState<Record<string, OptionJudge>>({});

  const visibleQuestions = onlyNegative
    ? ROUND_A_QUESTIONS.filter((q) => q.isNegativeQuestion)
    : ROUND_A_QUESTIONS;

  function cycleJudge(qId: string, optIdx: number) {
    const key = `${qId}-${optIdx}`;
    setJudges((prev) => {
      const cur = prev[key] ?? "none";
      const next: OptionJudge = cur === "none" ? "cross" : cur === "cross" ? "check" : "none";
      return { ...prev, [key]: next };
    });
  }

  function selectAnswer(qId: string, optIdx: number) {
    if (answers[qId] !== undefined) return;
    const q = ROUND_A_QUESTIONS.find((item) => item.id === qId);
    if (!q) return;
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
    if (optIdx !== q.correctIndex) {
      recordErrorEvent(q.errorTagOnWrong, q.chapterNumber, "mini-sim", `סבב א׳ (${q.chapterLabelHe}): ${q.explanationHe}`);
    }
  }

  const answeredCount = visibleQuestions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = visibleQuestions.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <div>
      <div className={styles.sprintBar}>
        <span>
          🍏 סבב א׳ — הפירות הנמוכים (הבנה ותיאוריה בלי מחשבון!) • ציון: {correctCount}/{answeredCount} (מתוך {visibleQuestions.length})
        </span>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            className={`${styles.modeBtn} ${onlyNegative ? styles.modeBtnActive : ""}`}
            onClick={() => setOnlyNegative((v) => !v)}
          >
            {onlyNegative ? "הצג הכל (16)" : "🚫 רק שאלות 'אינו נכון' (6)"}
          </button>
          <button
            type="button"
            className={styles.modeBtn}
            onClick={() => {
              setAnswers({});
              setJudges({});
            }}
          >
            ↻ אפס סבב א׳
          </button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {visibleQuestions.map((q, idx) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;
          return (
            <article key={q.id} className={styles.stepCard} style={{ marginBottom: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "#0369a1" }}>
                  שאלה {idx + 1} • {q.chapterLabelHe}
                </span>
                {q.isNegativeQuestion && (
                  <span
                    style={{
                      background: "#fee2e2",
                      color: "#991b1b",
                      border: "1px solid #fca5a5",
                      borderRadius: 999,
                      padding: "2px 10px",
                      fontSize: "0.76rem",
                      fontWeight: 900,
                    }}
                  >
                    🚫 שים לב: שאלת &quot;אינו נכון&quot; — סמן ✓/✗ ליד כל תשובה!
                  </span>
                )}
              </div>

              <div style={{ fontWeight: 800, fontSize: "0.96rem", marginBottom: 10 }}>{q.promptHe}</div>

              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked === optIdx;
                  const showRight = isAnswered && optIdx === q.correctIndex;
                  const showWrong = isAnswered && isPicked && !isCorrect;
                  const judge = judges[`${q.id}-${optIdx}`] ?? "none";
                  return (
                    <div key={optIdx} style={{ display: "flex", gap: 5, alignItems: "stretch" }}>
                      <button
                        type="button"
                        disabled={isAnswered}
                        onClick={() => selectAnswer(q.id, optIdx)}
                        className={`${styles.optionBtn} ${
                          showRight
                            ? styles.optionBtnCorrect
                            : showWrong
                              ? styles.optionBtnEliminated
                              : judge === "cross"
                                ? styles.optionBtnEliminated
                                : ""
                        }`}
                        style={{ padding: "9px 12px", fontSize: "0.9rem", flex: 1 }}
                      >
                        <span>
                          <strong>{HEBREW_OPT[optIdx]}</strong> {opt}
                        </span>
                        {showRight && <span>✅</span>}
                        {showWrong && <span>❌</span>}
                      </button>
                      {!isAnswered && (
                        <button
                          type="button"
                          onClick={() => cycleJudge(q.id, optIdx)}
                          className={styles.trapRemoveBtn}
                          title="סמן ✓ (נכון) או ✗ (לא נכון)"
                          style={{ minWidth: 36, padding: "0 6px" }}
                        >
                          {judge === "none" ? "✓/✗" : judge === "cross" ? "✗" : "✓"}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {isAnswered && (
                <div className={`${styles.feedbackBox} ${isCorrect ? styles.feedbackSuccess : styles.feedbackError}`}>
                  {isCorrect ? "✅ בול! " : `❌ התשובה הנכונה היא ${HEBREW_OPT[q.correctIndex]}. `}
                  {q.explanationHe}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
