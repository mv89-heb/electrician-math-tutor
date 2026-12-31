"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { scoreQuizMap } from "../../lib/electrical-theory-progress";
import styles from "../ChargesFieldsTutor.module.css";
import { FourStepPracticePanel } from "./FourStepPracticePanel";
import { TopicAnalogyLab } from "./TopicAnalogyLab";
import { TopicExerciseBankPanel } from "./TopicExerciseBankPanel";
import type { ChapterDefinition } from "./types";
import {
  clearElectricalTheoryChapter,
  recordElectricalTheoryAnswer,
  useElectricalTheoryProgress,
} from "./useElectricalTheoryProgress";

const HEBREW_LETTERS = ["א׳", "ב׳", "ג׳", "ד׳"] as const;
export type ChapterTutorTab = "analogy" | "formulas" | "bank" | "four-steps" | "notebook" | "lab" | "quiz";

export function TheoryChapterView({
  chapter,
  initialTab = "formulas",
}: {
  chapter: ChapterDefinition;
  initialTab?: ChapterTutorTab;
}) {
  const [activeTab, setActiveTab] = useState<ChapterTutorTab>(initialTab);
  const [animRunning, setAnimRunning] = useState(true);
  const [pendingScrollExId, setPendingScrollExId] = useState<string | null>(null);
  const progress = useElectricalTheoryProgress();
  const quizAnswers = useMemo(
    () => progress.answersByChapter[chapter.chapterId] ?? {},
    [progress, chapter.chapterId],
  );

  const formulaCanvasesRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const notebookCanvasesRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const exerciseArticlesRef = useRef<Map<string, HTMLElement>>(new Map());

  const animStateRef = useRef({
    activeTab,
    animRunning,
    chapter,
  });

  useEffect(() => {
    animStateRef.current = { activeTab, animRunning, chapter };
  }, [activeTab, animRunning, chapter]);

  // Smooth scroll after jumping from Formulas -> Notebook
  useEffect(() => {
    if (activeTab !== "notebook" || !pendingScrollExId) return;
    const rafId = window.requestAnimationFrame(() => {
      const target = exerciseArticlesRef.current.get(pendingScrollExId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setPendingScrollExId(null);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activeTab, pendingScrollExId]);

  // Unified 60fps animation clock & canvas renderer (error-guarded)
  useEffect(() => {
    let rafId = 0;
    let animTime = 0;
    let lastTs = 0;

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;

      const cur = animStateRef.current;
      if (cur.animRunning) {
        animTime += Math.min(dt, 0.05);
      }

      try {
        if (cur.activeTab === "formulas") {
          formulaCanvasesRef.current.forEach((canvas, key) => {
            cur.chapter.renderFormulaAnim(key, canvas, animTime);
          });
        } else if (cur.activeTab === "notebook") {
          notebookCanvasesRef.current.forEach((canvas, exId) => {
            cur.chapter.renderExerciseAnim(exId, canvas, animTime);
          });
        }
      } catch {
        // Keep UI responsive even if a canvas context is unavailable
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const correctMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const q of chapter.quiz) {
      map[q.id] = q.correct;
    }
    return map;
  }, [chapter.quiz]);

  const quizSummary = useMemo(
    () => scoreQuizMap(quizAnswers, correctMap),
    [quizAnswers, correctMap],
  );

  function jumpToExercise(exId: string) {
    if (activeTab === "notebook") {
      const target = exerciseArticlesRef.current.get(exId);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setPendingScrollExId(exId);
    setActiveTab("notebook");
  }

  function handleSelectAnswer(qId: string, optIdx: number) {
    recordElectricalTheoryAnswer(chapter.chapterId, qId, optIdx);
  }

  function handleResetQuiz() {
    clearElectricalTheoryChapter(chapter.chapterId);
  }

  return (
    <section
      className={styles.tutorRoot}
      dir="rtl"
      aria-label={`לומדת תורת החשמל: ${chapter.fullTitle}`}
    >
      {/* HEADER & 4-TAB BAR */}
      <div className={styles.topHeader}>
        <div className={styles.headerTopRow}>
          <div className={styles.brandTitle}>
            <span>⚡ {chapter.fullTitle}</span>
            <span className={styles.brandBadge}>{chapter.badgeText}</span>
          </div>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={`${styles.animToggleBtn} ${!animRunning ? styles.animTogglePaused : ""}`}
              onClick={() => setAnimRunning((r) => !r)}
              aria-pressed={!animRunning}
            >
              <span>{animRunning ? "⏸️" : "▶️"}</span>
              <span>{animRunning ? "השהה הנפשות" : "הפעל הנפשות"}</span>
            </button>
            <div className={styles.scorePill}>
              <span>
                ציון בפרק:{" "}
                <span className={styles.scoreVal}>
                  {quizSummary.score} / {quizSummary.total}
                </span>
              </span>
              <button
                type="button"
                onClick={handleResetQuiz}
                className={`${styles.actionBtn} ${styles.actionBtnSecondary} ${styles.actionBtnSmall}`}
              >
                איפוס
              </button>
            </div>
          </div>
        </div>

        <div className={styles.navTabs} role="tablist" aria-label={`לשוניות ${chapter.shortTitle}`}>
          <div className={styles.stationRow}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "analogy"}
              className={`${styles.tabBtn} ${activeTab === "analogy" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("analogy")}
            >
              <span className={styles.stepNumBadge}>1</span>
              <span>💡 הבנה באנלוגיה</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "formulas"}
              className={`${styles.tabBtn} ${activeTab === "formulas" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("formulas")}
            >
              <span className={styles.stepNumBadge}>2</span>
              <span>📐 דף נוסחאות וקבועים</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "bank"}
              className={`${styles.tabBtn} ${activeTab === "bank" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("bank")}
            >
              <span className={styles.stepNumBadge}>3</span>
              <span>📝 בנק 50 תרגילים מדורגים</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "quiz"}
              className={`${styles.tabBtn} ${activeTab === "quiz" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("quiz")}
            >
              <span className={styles.stepNumBadge}>4</span>
              <span>🎯 תרגול ומבחן מסכם</span>
            </button>
          </div>

          <div className={styles.extraToolsRow}>
            <span className={styles.extraToolsLabel}>עזרי העמקה לפרק:</span>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "four-steps"}
              className={`${styles.tabBtn} ${styles.tabBtnExtra} ${activeTab === "four-steps" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("four-steps")}
            >
              <span>🔤 תרגול 4 צעדים (אותיות ← נוסחה)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "notebook"}
              className={`${styles.tabBtn} ${styles.tabBtnExtra} ${activeTab === "notebook" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("notebook")}
            >
              <span>📓 {chapter.notebookTabLabel}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "lab"}
              className={`${styles.tabBtn} ${styles.tabBtnExtra} ${activeTab === "lab" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("lab")}
            >
              <span>🔬 מעבדת הנפשות אינטראקטיבית</span>
            </button>
          </div>
        </div>
      </div>

      {/* BODY */}
      <div className={styles.bodyContainer}>
        {/* TAB 0: INTERACTIVE ANALOGY LAB */}
        {activeTab === "analogy" && (
          <TopicAnalogyLab
            chapterId={chapter.chapterId}
            animRunning={animRunning}
            onGoToFormulas={() => setActiveTab("formulas")}
            onGoToBank={() => setActiveTab("bank")}
          />
        )}

        {/* TAB: 50 GRADED EXERCISES BANK */}
        {activeTab === "bank" && (
          <TopicExerciseBankPanel chapterId={chapter.chapterId} />
        )}

        {/* TAB 1: FORMULAS & CONSTANTS */}
        {activeTab === "formulas" && (
          <div>
            <div className={styles.notebookSheet} style={{ borderRightColor: "#0284c7" }}>
              <div className={styles.nbHeader}>
                <span className={styles.nbBadgeNum} style={{ background: "#0284c7" }}>
                  מפת החלטות
                </span>
                <h3 className={styles.nbTitle}>איך יודעים איזו נוסחה לבחור בתרגיל?</h3>
                <span className={styles.nbTopicTag}>מדריך זיהוי מהיר</span>
              </div>
              <p style={{ fontSize: "0.95rem", color: "#334155", margin: 0 }}>
                מזהים את <strong>הנתונים ומילות המפתח</strong> בשאלה ובוחרים מיד את הנוסחה המתאימה:
              </p>
              <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 8 }}>
                <button
                  type="button"
                  className={`${styles.actionBtn} ${styles.actionBtnTeal}`}
                  onClick={() => setActiveTab("analogy")}
                >
                  💡 חדש בנושא? הבן קודם דרך אנלוגיה חיה מהחיים ←
                </button>
                <button
                  type="button"
                  className={styles.actionBtn}
                  onClick={() => setActiveTab("bank")}
                >
                  📝 בנק 50 תרגילים מדורגים לפי רמת קושי ←
                </button>
                <button
                  type="button"
                  className={`${styles.actionBtn} ${styles.actionBtnLight}`}
                  onClick={() => setActiveTab("four-steps")}
                >
                  🔤 תרגול 4 צעדים (מצא את האותיות) ←
                </button>
              </div>
              <div className={styles.decisionGrid}>
                {chapter.decisionCards.map((card, idx) => (
                  <div
                    key={idx}
                    className={styles.decisionCard}
                    style={{ borderTopColor: card.color }}
                  >
                    <div className={styles.decisionQ}>{card.question}</div>
                    <div className={styles.decisionEq}>{card.equation}</div>
                    <div className={styles.decisionMeta}>{card.exercisesHint}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.notebookSheet} style={{ borderRightColor: "#0d9488" }}>
              <div className={styles.nbHeader}>
                <span className={styles.nbBadgeNum} style={{ background: "#0d9488" }}>
                  קבועים והמרות
                </span>
                <h3 className={styles.nbTitle}>טבלת קבועים, יחידות והמרות חובה בפרק</h3>
                <span className={styles.nbTopicTag}>מתוך דף הנוסחאות</span>
              </div>
              <div className={styles.tableScroll}>
                <table className={styles.dataTable}>
                  <thead>
                    <tr>
                      <th>שם הקבוע / ההמרה</th>
                      <th>סימון</th>
                      <th>ערך מספרי ויחידות</th>
                      <th>הסבר והערת שימוש</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chapter.constantsRows.map((row, idx) => (
                      <tr key={idx}>
                        <td>
                          <strong>{row.name}</strong>
                        </td>
                        <td>{row.symbol}</td>
                        <td>{row.value}</td>
                        <td>{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {chapter.formulas.map((f) => (
              <article
                key={f.id}
                className={styles.notebookSheet}
                style={{ borderRightColor: f.color }}
              >
                <div className={styles.nbHeader}>
                  <span className={styles.nbBadgeNum} style={{ background: f.color }}>
                    {f.badge}
                  </span>
                  <h3 className={styles.nbTitle}>{f.title}</h3>
                  <span className={styles.nbTopicTag}>{f.unit}</span>
                </div>

                <div className={styles.formulaBanner}>
                  <div className={styles.formulaBannerLeft}>
                    <div className={styles.formulaMainEq}>{f.eq}</div>
                    <div>
                      <div className={styles.formulaIsolatedLabel}>בידוד נעלמים שימושי במחברת:</div>
                      <div className={styles.formulaIsolatedVal}>{f.isolated}</div>
                    </div>
                  </div>
                  <div className={`${styles.canvasStage} ${styles.formulaCanvasWrap}`}>
                    <canvas
                      className={styles.animCanvas}
                      width={300}
                      height={82}
                      aria-label={f.title}
                      ref={(el) => {
                        if (el) {
                          formulaCanvasesRef.current.set(f.animKey, el);
                        } else {
                          formulaCanvasesRef.current.delete(f.animKey);
                        }
                      }}
                    />
                  </div>
                </div>

                <div className={styles.formulaCols}>
                  <div className={styles.infoBox}>
                    <div className={styles.infoBoxHeading}>📖 מהי הנוסחה ומה היא מתארת?</div>
                    <p className={styles.infoBoxText}>{f.meaning}</p>
                    <div className={styles.infoBoxHeading}>🔤 פירוש כל סמל ויחידת מידה:</div>
                    <ul className={styles.symbolsList}>
                      {f.symbols.map((sym, idx) => (
                        <li key={idx}>• {sym}</li>
                      ))}
                    </ul>
                  </div>

                  <div className={styles.infoBox}>
                    <div className={styles.infoBoxHeading}>
                      🎯 מתי משתמשים בנוסחה זו? (זיהוי בשאלה)
                    </div>
                    <p className={styles.infoBoxText}>{f.when}</p>
                    <div className={styles.infoBoxHeading}>
                      🔗 לחץ לצפייה בפתרון מלא של תרגילים מתאימים:
                    </div>
                    <div className={styles.btnRow} style={{ marginTop: 6 }}>
                      {f.exercises.map((exId) => (
                        <button
                          key={exId}
                          type="button"
                          className={`${styles.actionBtn} ${styles.actionBtnLight}`}
                          onClick={() => jumpToExercise(exId)}
                        >
                          עבור לפתרון שאלה {exId} ←
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={styles.pitfallAlert}>⚠️ {f.pitfall}</div>
              </article>
            ))}
          </div>
        )}

        {/* TAB 2: ANIMATED NOTEBOOK */}
        {activeTab === "notebook" && (
          <div>
            <div className={styles.filterBar}>
              <span className={styles.filterLabel}>קפיצה מהירה לתרגיל:</span>
              {chapter.exercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  className={styles.exChip}
                  onClick={() => jumpToExercise(ex.id)}
                >
                  {ex.id}
                </button>
              ))}
            </div>

            {chapter.exercises.map((ex) => (
              <article
                key={ex.id}
                id={`ex-${ex.id}`}
                className={styles.notebookSheet}
                ref={(el) => {
                  if (el) {
                    exerciseArticlesRef.current.set(ex.id, el);
                  } else {
                    exerciseArticlesRef.current.delete(ex.id);
                  }
                }}
              >
                <div className={styles.nbHeader}>
                  <span className={styles.nbBadgeNum}>שאלה {ex.id}</span>
                  <h3 className={styles.nbTitle}>{ex.title}</h3>
                  <span className={styles.nbTopicTag}>{ex.topic}</span>
                </div>

                <div className={styles.nbStatement}>
                  <div className={styles.nbStatementLabel}>נוסח השאלה:</div>
                  <div className={styles.nbStatementText}>״{ex.statement}״</div>
                </div>

                <div className={styles.nbApproach}>
                  <strong>💡 איך ניגשים לתרגיל?</strong> {ex.approach}
                </div>

                <div className={styles.nbGrid}>
                  <div className={styles.nbBox}>
                    <div className={styles.nbBoxTitle}>
                      <span>📋 נתונים והמחשה ויזואלית</span>
                    </div>
                    <ul className={styles.givenList}>
                      {ex.given.map((item, idx) => (
                        <li key={idx} className={styles.givenItem}>
                          {item}
                        </li>
                      ))}
                    </ul>
                    <div className={styles.canvasStage}>
                      <div className={styles.canvasCaptionBar}>
                        <span>
                          <span
                            className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`}
                          />
                          {ex.animCaption}
                        </span>
                      </div>
                      <canvas
                        className={styles.animCanvas}
                        width={380}
                        height={175}
                        aria-label={ex.animCaption}
                        ref={(el) => {
                          if (el) {
                            notebookCanvasesRef.current.set(ex.id, el);
                          } else {
                            notebookCanvasesRef.current.delete(ex.id);
                          }
                        }}
                      />
                    </div>
                  </div>

                  <div className={styles.nbBox}>
                    <div className={styles.nbBoxTitle}>
                      <span>✍️ פתרון מלא שלב אחר שלב במחברת</span>
                    </div>
                    {ex.steps.map((st, idx) => (
                      <div key={idx} className={styles.stepBlock}>
                        <div className={styles.stepLabel}>{st.label}</div>
                        <div className={styles.eqLine}>{st.content}</div>
                      </div>
                    ))}

                    <div className={styles.finalAnswerBox}>
                      <span className={styles.finalAnswerLabel}>✅ תשובה סופית:</span>
                      <span className={styles.finalAnswerVal}>{ex.finalAnswer}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* TAB 3: INTERACTIVE 60FPS LABS */}
        {activeTab === "lab" && chapter.renderLabs({ animRunning })}

        {/* TAB 4: INTERACTIVE QUIZ */}
        {activeTab === "quiz" && (
          <div>
            <div className={`${styles.filterBar} ${styles.filterBarBetween}`}>
              <div>
                <strong>🎯 {chapter.quizBannerTitle}:</strong>{" "}
                <span style={{ color: "#475569", fontSize: "0.9rem" }}>
                  בחר תשובה וקבל מיד פתרון מלא בכתיב מחברת.
                </span>
              </div>
              <div style={{ fontWeight: 800, color: "#0284c7" }}>
                נענו: {quizSummary.answeredCount} / {quizSummary.total} &nbsp;|&nbsp; ציון:{" "}
                {quizSummary.percentage}%
              </div>
            </div>

            {chapter.quiz.map((q, index) => {
              const userPick = quizAnswers[q.id];
              const isAnswered = userPick !== undefined;
              const isCorrect = userPick === q.correct;

              return (
                <div key={q.id} className={styles.quizCard}>
                  <div className={styles.quizQHeader}>
                    <span className={styles.quizTag}>
                      {q.tag} (שאלה {index + 1} מתוך {chapter.quiz.length})
                    </span>
                    {isAnswered && (
                      <span
                        style={{
                          fontWeight: 900,
                          color: isCorrect ? "#059669" : "#e11d48",
                        }}
                      >
                        {isCorrect ? "✓ תשובה נכונה!" : "✗ תשובה שגויה"}
                      </span>
                    )}
                  </div>
                  <div className={styles.quizQuestion}>{q.question}</div>
                  <div className={styles.optionsGrid}>
                    {q.options.map((opt, idx) => {
                      let cls = styles.optBtn;
                      if (isAnswered) {
                        if (idx === q.correct) cls = `${styles.optBtn} ${styles.optBtnCorrect}`;
                        else if (idx === userPick) cls = `${styles.optBtn} ${styles.optBtnWrong}`;
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          className={cls}
                          disabled={isAnswered}
                          onClick={() => handleSelectAnswer(q.id, idx)}
                        >
                          <span className={styles.optLetter}>{HEBREW_LETTERS[idx]}</span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`${styles.feedbackPanel} ${isCorrect ? styles.feedbackCorrect : styles.feedbackWrong}`}
                    >
                      <div
                        className={styles.feedbackStatus}
                        style={{ color: isCorrect ? "#065f46" : "#9f1239" }}
                      >
                        {isCorrect
                          ? "✅ כל הכבוד! הנה דרך הפתרון המלאה במחברת:"
                          : "❌ לא נורא! בדוק את דרך הפתרון המלאה במחברת:"}
                      </div>
                      <div className={styles.feedbackSteps}>
                        {q.explanation.map((line, i) => (
                          <div key={i} className={styles.eqLine}>
                            {line}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {/* TAB: 4-STEP PRACTICE */}
        {activeTab === "four-steps" && (
          <FourStepPracticePanel chapterId={chapter.chapterId} />
        )}
      </div>
    </section>
  );
}
