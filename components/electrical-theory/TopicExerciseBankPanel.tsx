"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ElectricalTheoryChapterId } from "../../lib/electrical-theory-progress";
import { TOPIC_ANALOGIES } from "../../lib/topic-analogies";
import {
  buildExerciseMcqOptions,
  DIFFICULTY_META,
  evaluateTopicExerciseAnswer,
  getExercisesForTopic,
  getTopicBankStats,
  type ExerciseDifficulty,
  type TopicExerciseEvaluation,
  type TopicPracticeMode,
} from "../../lib/topic-exercise-bank";
import {
  clearTopicExerciseProgress,
  markTopicExerciseSolved,
  useTopicBankProgress,
} from "./useTopicBankProgress";
import { trackTheoryAnswerInMistakeBank } from "../../lib/study-experience-store";
import styles from "./TopicExerciseBankPanel.module.css";

const HEBREW_LETTERS = ["א׳", "ב׳", "ג׳", "ד׳"] as const;

export function TopicExerciseBankPanel({
  chapterId,
}: {
  chapterId: ElectricalTheoryChapterId;
}) {
  const allExercises = useMemo(() => getExercisesForTopic(chapterId), [chapterId]);
  const analogyDef = TOPIC_ANALOGIES[chapterId];
  const progress = useTopicBankProgress();
  const solvedSet = useMemo(() => new Set(progress.solvedIds), [progress.solvedIds]);
  const stats = useMemo(
    () => getTopicBankStats(chapterId, progress.solvedIds),
    [chapterId, progress.solvedIds],
  );

  const subtopics = useMemo(
    () => [...new Set(allExercises.map((ex) => ex.subtopicHe))],
    [allExercises],
  );

  const [practiceMode, setPracticeMode] = useState<TopicPracticeMode>("mixed");
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | ExerciseDifficulty>("all");
  const [subtopicFilter, setSubtopicFilter] = useState<string>("all");
  const [onlyUnsolved, setOnlyUnsolved] = useState(false);
  const [activeId, setActiveId] = useState<string>(allExercises[0]?.id ?? "");

  const [rawInput, setRawInput] = useState("");
  const [selectedUnit, setSelectedUnit] = useState(allExercises[0]?.unitOptions[0] ?? "");
  const [pickedMcqIdx, setPickedMcqIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<TopicExerciseEvaluation | null>(null);
  const [showAnalogyHint, setShowAnalogyHint] = useState(false);
  const [showFormulaHint, setShowFormulaHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [sessionStreak, setSessionStreak] = useState(0);

  const filtered = useMemo(() => {
    return allExercises.filter((ex) => {
      if (difficultyFilter !== "all" && ex.difficulty !== difficultyFilter) return false;
      if (subtopicFilter !== "all" && ex.subtopicHe !== subtopicFilter) return false;
      if (onlyUnsolved && solvedSet.has(ex.id)) return false;
      return true;
    });
  }, [allExercises, difficultyFilter, subtopicFilter, onlyUnsolved, solvedSet]);

  const activeExercise = useMemo(() => {
    return (
      filtered.find((ex) => ex.id === activeId) ??
      filtered[0] ??
      allExercises[0]
    );
  }, [filtered, activeId, allExercises]);

  const mcqOptions = useMemo(
    () => (activeExercise ? buildExerciseMcqOptions(activeExercise) : []),
    [activeExercise],
  );

  // In "mixed" (גם וגם) mode: odd exercises are Multiple-Choice (like the exam), even exercises are Open calculation!
  const activeIsMcq =
    practiceMode === "mcq" ||
    (practiceMode === "mixed" && (activeExercise?.indexInTopic ?? 1) % 2 === 1);

  const activeIdxInFiltered = filtered.findIndex((ex) => ex.id === activeExercise?.id);

  const selectExercise = useCallback(
    (nextId: string) => {
      const found = allExercises.find((ex) => ex.id === nextId);
      setActiveId(nextId);
      setRawInput("");
      setSelectedUnit(found?.unitOptions[0] ?? "");
      setPickedMcqIdx(null);
      setFeedback(null);
      setShowAnalogyHint(false);
      setShowFormulaHint(false);
      setShowSolution(false);
    },
    [allExercises],
  );

  function handleCheckOpen(e: React.FormEvent) {
    e.preventDefault();
    if (!activeExercise) return;
    const unitToCheck = activeExercise.unitOptions.includes(selectedUnit)
      ? selectedUnit
      : activeExercise.unitOptions[0];
    const result = evaluateTopicExerciseAnswer(activeExercise, rawInput, unitToCheck);
    setFeedback(result);
    if (result.status === "correct") {
      markTopicExerciseSolved(activeExercise.id);
      trackTheoryAnswerInMistakeBank(activeExercise.id, true);
      setSessionStreak((s) => s + 1);
    } else if (result.status === "wrong") {
      trackTheoryAnswerInMistakeBank(activeExercise.id, false);
      setSessionStreak(0);
    }
  }

  const handlePickMcq = useCallback(
    (optIdx: number) => {
      if (!activeExercise) return;
      const chosen = mcqOptions[optIdx];
      if (!chosen) return;
      setPickedMcqIdx(optIdx);
      if (chosen.isCorrect) {
        setFeedback({
          status: "correct",
          messageHe: `🎉 בול! התשובה ${chosen.label} נכונה — ממשיכים קדימה!`,
        });
        markTopicExerciseSolved(activeExercise.id);
        trackTheoryAnswerInMistakeBank(activeExercise.id, true);
        setSessionStreak((s) => s + 1);
      } else {
        setFeedback({
          status: "wrong",
          messageHe: chosen.feedbackHe
            ? `😉 כמעט! ${chosen.feedbackHe} — נסו שוב או לחצו H לרמז באנלוגיה!`
            : "😉 כמעט! תציצו שנייה ברמז האנלוגיה (מקש H) ונסו שוב בלי לחץ!",
        });
        trackTheoryAnswerInMistakeBank(activeExercise.id, false);
        setSessionStreak(0);
      }
    },
    [activeExercise, mcqOptions],
  );

  // Fast keyboard shortcuts: 1-4 picks MCQ, H toggles analogy hint, Enter moves next when solved
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (activeIsMcq && ["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        handlePickMcq(Number(e.key) - 1);
      } else if (e.key.toLowerCase() === "h") {
        e.preventDefault();
        setShowAnalogyHint((v) => !v);
      } else if (
        e.key === "Enter" &&
        feedback?.status === "correct" &&
        activeIdxInFiltered >= 0 &&
        activeIdxInFiltered < filtered.length - 1
      ) {
        e.preventDefault();
        selectExercise(filtered[activeIdxInFiltered + 1].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIsMcq, handlePickMcq, feedback?.status, activeIdxInFiltered, filtered, selectExercise]);

  const diffMeta = activeExercise ? DIFFICULTY_META[activeExercise.difficulty] : DIFFICULTY_META[1];
  const currentUnitValue =
    activeExercise && activeExercise.unitOptions.includes(selectedUnit)
      ? selectedUnit
      : (activeExercise?.unitOptions[0] ?? "");

  return (
    <section
      className={styles.panel}
      dir="rtl"
      aria-label={`בנק 50 תרגילים מדורגים — ${analogyDef.topicTitleHe}`}
    >
      {/* HEADER & DIFFICULTY LADDER */}
      <div className={styles.headerCard}>
        <div className={styles.headerTop}>
          <div>
            <h3 className={styles.title}>
              📝 בנק {allExercises.length} תרגילים מדורגים — נושא {analogyDef.topicNumber}:{" "}
              {analogyDef.topicTitleHe}
            </h3>
            <p className={styles.subtitle}>
              מסודר מהקל לכבד (רמה 1 בסיסי ← רמה 2 יישום והמרות ← רמה 3 מבחן רישוי) — ניתן לתרגל באמריקאיות, בפתוח או גם וגם!
            </p>
          </div>
          <div className={styles.progressSummary}>
            <span>
              נפתרו: {stats.solved} / {stats.total} ({stats.percentage}%)
            </span>
            {stats.solved > 0 && (
              <button
                type="button"
                className={styles.subChip}
                onClick={() => clearTopicExerciseProgress(`ch${analogyDef.topicNumber}-`)}
              >
                איפוס פרק
              </button>
            )}
          </div>
        </div>

        <div className={styles.progressBarTrack}>
          <div className={styles.progressBarFill} style={{ width: `${stats.percentage}%` }} />
        </div>

        {/* PRACTICE FORMAT SWITCHER (MCQ / OPEN / MIXED) */}
        <div className={styles.subtopicBar} style={{ marginBottom: 12 }}>
          <span style={{ fontSize: "0.82rem", fontWeight: 800 }}>שיטת תרגול:</span>
          {(
            [
              ["mixed", "🔀 גם וגם (אמריקאיות + פתוח)"],
              ["mcq", "☑️ שאלות אמריקאיות (כמו במבחן)"],
              ["open", "✍️ תרגול פתוח (חישוב + יחידה)"],
            ] as Array<[TopicPracticeMode, string]>
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              className={`${styles.subChip} ${practiceMode === mode ? styles.subChipActive : ""}`}
              onClick={() => {
                setPracticeMode(mode);
                setPickedMcqIdx(null);
                setFeedback(null);
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* DIFFICULTY FILTER CARDS */}
        <div className={styles.difficultyBar}>
          <button
            type="button"
            className={`${styles.diffBtn} ${difficultyFilter === "all" ? styles.diffBtnActive : ""}`}
            onClick={() => setDifficultyFilter("all")}
          >
            <div className={styles.diffBtnTop}>
              <span>📚 כל הרמות</span>
              <span>
                {stats.solved}/{stats.total}
              </span>
            </div>
            <div className={styles.diffBtnSub}>כל 50 התרגילים בסדר מדורג</div>
          </button>

          {([1, 2, 3] as ExerciseDifficulty[]).map((lvl) => {
            const meta = DIFFICULTY_META[lvl];
            const dStat = stats.byDifficulty[lvl];
            return (
              <button
                key={lvl}
                type="button"
                className={`${styles.diffBtn} ${difficultyFilter === lvl ? styles.diffBtnActive : ""}`}
                style={{ borderTop: `3px solid ${meta.color}` }}
                onClick={() => setDifficultyFilter(lvl)}
              >
                <div className={styles.diffBtnTop}>
                  <span>{meta.badgeHe}</span>
                  <span>
                    {dStat.solved}/{dStat.total}
                  </span>
                </div>
                <div className={styles.diffBtnSub}>{meta.descriptionHe}</div>
              </button>
            );
          })}
        </div>

        {/* SUBTOPIC CHIPS */}
        <div className={styles.subtopicBar}>
          <button
            type="button"
            className={`${styles.subChip} ${subtopicFilter === "all" ? styles.subChipActive : ""}`}
            onClick={() => setSubtopicFilter("all")}
          >
            כל תתי-הנושאים ({allExercises.length})
          </button>
          {subtopics.map((st) => (
            <button
              key={st}
              type="button"
              className={`${styles.subChip} ${subtopicFilter === st ? styles.subChipActive : ""}`}
              onClick={() => setSubtopicFilter(st)}
            >
              {st}
            </button>
          ))}
          <button
            type="button"
            className={`${styles.subChip} ${onlyUnsolved ? styles.subChipActive : ""}`}
            onClick={() => setOnlyUnsolved((prev) => !prev)}
          >
            {onlyUnsolved ? "✓ מציג רק שטרם נפתרו" : "סנן רק שטרם נפתרו"}
          </button>
        </div>
      </div>

      {/* 50-EXERCISE NUMBERED MAP */}
      <div className={styles.gridCard}>
        <div className={styles.gridHeader}>
          <span>מפת התרגילים ({filtered.length} מוצגים):</span>
          <span>🟢 בסיסי (1–15) • 🟠 בינוני (16–35) • 🔴 מתקדם (36–50)</span>
        </div>
        {filtered.length === 0 ? (
          <p style={{ margin: 0, fontWeight: 700 }}>
            🎉 כל התרגילים בסינון זה כבר נפתרו! נקו את הסינון כדי לתרגל שוב.
          </p>
        ) : (
          <div className={styles.numberGrid}>
            {filtered.map((ex) => {
              const isSolved = solvedSet.has(ex.id);
              const isActive = activeExercise?.id === ex.id;
              const lvlCls =
                ex.difficulty === 1
                  ? styles.numBtnL1
                  : ex.difficulty === 2
                    ? styles.numBtnL2
                    : styles.numBtnL3;
              return (
                <button
                  key={ex.id}
                  type="button"
                  title={`תרגיל ${ex.indexInTopic}: ${ex.titleHe}`}
                  className={`${styles.numBtn} ${lvlCls} ${isSolved ? styles.numBtnSolved : ""} ${isActive ? styles.numBtnActive : ""}`}
                  onClick={() => selectExercise(ex.id)}
                >
                  {isSolved ? `${ex.indexInTopic}✓` : ex.indexInTopic}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ACTIVE EXERCISE WORKSPACE */}
      {activeExercise && (
        <article className={styles.solverCard} style={{ borderRightColor: diffMeta.color }}>
          <div className={styles.solverMeta}>
            <span className={styles.badgeDiff} style={{ background: diffMeta.color }}>
              {diffMeta.badgeHe}
            </span>
            <span className={styles.badgeSub}>{activeExercise.subtopicHe}</span>
            <span className={styles.badgeNum}>
              תרגיל {activeExercise.indexInTopic} מתוך {allExercises.length}
            </span>
            <span className={styles.badgeNum}>
              {activeIsMcq ? "☑️ שאלה אמריקאית" : "✍️ חישוב פתוח"}
            </span>
            {solvedSet.has(activeExercise.id) && (
              <span className={styles.badgeDiff} style={{ background: "#059669" }}>
                ✓ נפתר
              </span>
            )}
          </div>

          <h4 className={styles.exTitle}>{activeExercise.titleHe}</h4>
          <div className={styles.promptBox}>{activeExercise.promptHe}</div>

          {activeIsMcq ? (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                gap: 10,
                marginBottom: 14,
              }}
            >
              {mcqOptions.map((opt, idx) => {
                const isPicked = pickedMcqIdx === idx;
                const answered = pickedMcqIdx !== null;
                let borderColor = "#cbd5e1";
                let bgColor = "transparent";
                if (answered) {
                  if (opt.isCorrect) {
                    borderColor = "#10b981";
                    bgColor = "rgba(16,185,129,0.14)";
                  } else if (isPicked) {
                    borderColor = "#f43f5e";
                    bgColor = "rgba(244,63,94,0.14)";
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePickMcq(idx)}
                    className={styles.diffBtn}
                    style={{
                      borderColor,
                      background: answered ? bgColor : undefined,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "12px 14px",
                    }}
                  >
                    <span style={{ fontWeight: 900 }}>{HEBREW_LETTERS[idx]}</span>
                    <span dir="ltr" style={{ fontWeight: 900, fontSize: "1.02rem" }}>
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <form onSubmit={handleCheckOpen} className={styles.answerForm}>
              <input
                type="text"
                inputMode="decimal"
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder="הזינו תשובה מספרית..."
                aria-label="תשובה מספרית לתרגיל"
                className={styles.numInput}
              />
              <select
                aria-label="בחירת יחידת מידה"
                value={currentUnitValue}
                onChange={(e) => setSelectedUnit(e.target.value)}
                className={styles.unitSelect}
              >
                {activeExercise.unitOptions.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
              <button type="submit" className={styles.btnPrimary}>
                ✓ בדוק תשובה
              </button>
            </form>
          )}

          <div className={styles.supportRow}>
            <button
              type="button"
              className={`${styles.btnSupport} ${styles.btnSupportAnalogy}`}
              onClick={() => setShowAnalogyHint((v) => !v)}
            >
              {analogyDef.analogyEmoji} {showAnalogyHint ? "הסתר רמז אנלוגיה" : "רמז באנלוגיה"}
            </button>
            <button
              type="button"
              className={styles.btnSupport}
              onClick={() => setShowFormulaHint((v) => !v)}
            >
              📐 {showFormulaHint ? "הסתר נוסחה" : "רמז נוסחה"}
            </button>
            <button
              type="button"
              className={styles.btnSupport}
              onClick={() => setShowSolution((v) => !v)}
            >
              ✍️ {showSolution ? "הסתר פתרון מלא" : "פתרון מלא שלב-אחר-שלב"}
            </button>
          </div>

          {feedback && (
            <div
              className={
                feedback.status === "correct"
                  ? styles.feedbackCorrect
                  : feedback.status === "wrong-unit" || feedback.status === "empty"
                    ? styles.feedbackWarn
                    : styles.feedbackWrong
              }
              role="status"
            >
              {feedback.messageHe}
            </div>
          )}

          {showAnalogyHint && (
            <div className={styles.hintBox}>
              <strong>
                {analogyDef.analogyEmoji} איך חושבים על זה באנלוגיה ({analogyDef.analogyShortHe}):
              </strong>{" "}
              {activeExercise.analogyHintHe}
            </div>
          )}

          {showFormulaHint && (
            <div className={styles.hintBox}>
              <strong>📐 הנוסחה המתאימה:</strong>{" "}
              <span dir="ltr" style={{ fontFamily: "Cambria Math, serif", fontWeight: 800 }}>
                {activeExercise.formulaHintHe}
              </span>
            </div>
          )}

          {showSolution && (
            <div className={styles.solutionBox}>
              <strong>✍️ פתרון מלא:</strong>
              {activeExercise.solutionStepsHe.map((step, idx) => (
                <div key={idx} className={styles.solutionStep}>
                  {idx + 1}. {step}
                </div>
              ))}
              <div style={{ marginTop: 8, fontWeight: 900, color: "#059669" }}>
                תשובה סופית:{" "}
                <span dir="ltr">
                  {activeExercise.expectedValue} {activeExercise.correctUnit}
                </span>
              </div>
            </div>
          )}

          {sessionStreak >= 3 && (
            <div
              style={{
                background: "rgba(16, 185, 129, 0.14)",
                border: "1px solid rgba(16, 185, 129, 0.4)",
                borderRadius: 12,
                padding: "8px 12px",
                fontSize: "0.86rem",
                fontWeight: 900,
                color: "#065f46",
                marginBottom: 8,
              }}
              role="status"
            >
              🔥 רצף של {sessionStreak} תשובות נכונות ברצף! {sessionStreak >= 5 ? "אלופים אמיתיים — הקצב מושלם 🏆" : "ממשיכים ככה!"}
            </div>
          )}

          <div className={styles.navRow}>
            <button
              type="button"
              className={styles.btnSupport}
              disabled={activeIdxInFiltered <= 0}
              onClick={() => {
                if (activeIdxInFiltered > 0) {
                  selectExercise(filtered[activeIdxInFiltered - 1].id);
                }
              }}
            >
              → תרגיל קודם
            </button>
            <span style={{ fontSize: "0.8rem", fontWeight: 700, opacity: 0.78 }}>
              {activeIdxInFiltered >= 0
                ? `${activeIdxInFiltered + 1} מתוך ${filtered.length}`
                : ""}
              {activeIsMcq ? " • מקשים: 1–4 בחירה · H רמז · Enter הבא" : " • מקש H לרמז אנלוגיה"}
            </span>
            <button
              type="button"
              className={styles.btnPrimary}
              disabled={activeIdxInFiltered < 0 || activeIdxInFiltered >= filtered.length - 1}
              onClick={() => {
                if (activeIdxInFiltered >= 0 && activeIdxInFiltered < filtered.length - 1) {
                  selectExercise(filtered[activeIdxInFiltered + 1].id);
                }
              }}
            >
              תרגיל הבא ←
            </button>
          </div>
        </article>
      )}
    </section>
  );
}
