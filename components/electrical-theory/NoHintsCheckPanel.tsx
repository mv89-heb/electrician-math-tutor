"use client";

import { useEffect, useMemo, useState } from "react";
import { recordErrorEvent } from "../../lib/error-analytics";
import { generateFull50Exam } from "../../lib/full-exam-50";
import styles from "./FourStepPracticePanel.module.css";

const HEBREW_OPT = ["א׳", "ב׳", "ג׳", "ד׳"] as const;
const NO_HINTS_LAST_KEY = "sparky-no-hints-check-last-v1";

type LastCheckRecord = {
  score: number;
  total: number;
  avgSecPerQuestion: number;
};

export function NoHintsCheckPanel() {
  const [seed, setSeed] = useState(11);
  const questions = useMemo(() => {
    const pool = generateFull50Exam(seed);
    // Pick 5 distinct chapters for a balanced no-hints verification check
    const seen = new Set<number>();
    const picked = [];
    for (const q of pool) {
      if (!seen.has(q.chapterNumber)) {
        seen.add(q.chapterNumber);
        picked.push(q);
        if (picked.length >= 5) break;
      }
    }
    return picked;
  }, [seed]);

  const [started, setStarted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [previousRun, setPreviousRun] = useState<LastCheckRecord | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(NO_HINTS_LAST_KEY);
        if (raw) setPreviousRun(JSON.parse(raw) as LastCheckRecord);
      } catch {
        // ignore
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!started || submitted) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, submitted]);

  function handleSubmit() {
    if (submitted) return;
    setSubmitted(true);
    let score = 0;
    for (const q of questions) {
      const pick = answers[q.id];
      if (pick === q.correctIndex) {
        score++;
      } else if (pick !== undefined && q.options[pick]?.errorTag) {
        recordErrorEvent(
          q.options[pick].errorTag!,
          q.chapterNumber,
          "mini-sim",
          `מבדק ללא רמזים (${q.chapterLabelHe}): ${q.options[pick].feedbackHe}`,
        );
      }
    }
    const rec: LastCheckRecord = {
      score,
      total: questions.length,
      avgSecPerQuestion: Math.max(1, Math.round(elapsedSec / questions.length)),
    };
    try {
      window.localStorage.setItem(NO_HINTS_LAST_KEY, JSON.stringify(rec));
    } catch {
      // ignore
    }
  }

  function startNewCheck() {
    setSeed((s) => s + 7);
    setStarted(true);
    setElapsedSec(0);
    setAnswers({});
    setSubmitted(false);
  }

  const score = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const avgSec = Math.max(1, Math.round(elapsedSec / questions.length));

  if (!started) {
    return (
      <div className={styles.stepCard} style={{ marginBottom: 0 }}>
        <h4 className={styles.stepTitle}>🧪 מבדק אימות: 5 שאלות חדשות ללא רמזים (מדידת זמן ודיוק)</h4>
        <p className={styles.stepSub}>
          בלי רמזים, בלי דף 3 עמודות ובלי מקרא — בדיקה אמיתית של הציון ושל הזמן הממוצע לשאלה (משלב 2 באפיון ספארקי).
        </p>
        {previousRun && (
          <div className={styles.sanityBox}>
            📈 ניסיון קודם שלך: <strong>{previousRun.score}/{previousRun.total}</strong> • ממוצע <strong>{previousRun.avgSecPerQuestion} שניות</strong> לשאלה. נסה לשבור את השיא!
          </div>
        )}
        <button type="button" className={styles.primaryBtn} onClick={() => setStarted(true)}>
          ▶ התחל מבדק ללא רמזים (5 שאלות)
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className={styles.sprintBar}>
        <span>🧪 מבדק ללא רמזים • נענו {Object.keys(answers).length}/{questions.length}</span>
        <span className={styles.sprintTimer} dir="ltr">
          {String(Math.floor(elapsedSec / 60)).padStart(2, "0")}:{String(elapsedSec % 60).padStart(2, "0")}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correctIndex;
          return (
            <article key={q.id} className={styles.stepCard} style={{ marginBottom: 0 }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "#0369a1", marginBottom: 6 }}>
                שאלה {idx + 1} • {q.chapterLabelHe}
              </div>
              <div style={{ fontWeight: 800, marginBottom: 10 }}>{q.promptHe}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked === optIdx;
                  const showRight = submitted && opt.isCorrect;
                  const showWrong = submitted && isPicked && !opt.isCorrect;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`${styles.optionBtn} ${
                        showRight
                          ? styles.optionBtnCorrect
                          : showWrong
                            ? styles.optionBtnEliminated
                            : isPicked
                              ? styles.exPillActive
                              : ""
                      }`}
                      style={{ padding: "9px 10px", fontSize: "0.9rem" }}
                    >
                      <span>
                        <strong>{HEBREW_OPT[optIdx]}</strong>{" "}
                        <span dir="ltr" style={{ unicodeBidi: "isolate" }}>{opt.text}</span>
                      </span>
                      {showRight && <span>✅</span>}
                      {showWrong && <span>❌</span>}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <div className={`${styles.feedbackBox} ${isCorrect ? styles.feedbackSuccess : styles.feedbackError}`}>
                  {isCorrect
                    ? `✅ נכון! ${q.explanationHe}`
                    : picked !== undefined
                      ? `❌ ${q.options[picked].feedbackHe} (${q.explanationHe})`
                      : `⚠️ לא נענתה — ${q.explanationHe}`}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        {!submitted ? (
          <button type="button" className={styles.primaryBtn} onClick={handleSubmit}>
            ✓ הגש מבדק ({Object.keys(answers).length}/{questions.length})
          </button>
        ) : (
          <div className={styles.recapCard} style={{ width: "100%", marginTop: 0 }}>
            <h4 className={styles.recapTitle}>
              📊 תוצאת המבדק: {score}/{questions.length} ({Math.round((score / questions.length) * 100)}%) • זמן ממוצע לשאלה: {avgSec} שניות
            </h4>
            {previousRun && (
              <p style={{ margin: "0 0 10px", fontSize: "0.88rem", fontWeight: 700 }}>
                השוואה לניסיון הקודם: ציון {previousRun.score}/{previousRun.total} ({score >= previousRun.score ? "שיפור/שמירה ✓" : "צריך עוד חזרה"}), ממוצע {previousRun.avgSecPerQuestion} שנ׳ ← {avgSec} שנ׳ לשאלה.
              </p>
            )}
            <button type="button" className={styles.primaryBtn} onClick={startNewCheck}>
              ↻ מבדק חדש (5 שאלות חדשות)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
