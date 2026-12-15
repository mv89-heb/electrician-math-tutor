"use client";

import { useState } from "react";
import {
  evaluateDynamicAnswer,
  generateDynamicProblem,
  type DynamicPracticeTopic,
} from "../../lib/electrical-theory-dynamic";
import styles from "../ChargesFieldsTutor.module.css";

const TOPICS: Array<{ id: DynamicPracticeTopic; label: string }> = [
  { id: "all", label: "הכל (מעורב)" },
  { id: "ohm", label: "חוק אוהם" },
  { id: "wire", label: "התנגדות מוליך" },
  { id: "dc", label: "חיבור מקבילי" },
  { id: "power", label: "אנרגיה kWh" },
  { id: "ac", label: "עכבת AC" },
  { id: "three-phase", label: "תלת-פאזי Δ" },
  { id: "transients", label: "קבוע זמן RC" },
  { id: "pf-drop", label: "מפל מתח ΔU%" },
  { id: "transformer", label: "שנאי אידיאלי" },
];

export function DynamicPracticePanel() {
  const [topic, setTopic] = useState<DynamicPracticeTopic>("all");
  const [seed, setSeed] = useState(101);
  const [problem, setProblem] = useState(() => generateDynamicProblem("all", 101));
  const [rawInput, setRawInput] = useState("");
  const [selectedUnit, setSelectedUnit] = useState(() => generateDynamicProblem("all", 101).unitOptions[0]);
  const [feedback, setFeedback] = useState<ReturnType<typeof evaluateDynamicAnswer> | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [streak, setStreak] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);

  function loadNext(nextTopic: DynamicPracticeTopic = topic, nextSeed: number = seed + 17) {
    const nextProb = generateDynamicProblem(nextTopic, nextSeed);
    setTopic(nextTopic);
    setSeed(nextSeed);
    setProblem(nextProb);
    setRawInput("");
    setSelectedUnit(nextProb.unitOptions[0]);
    setFeedback(null);
    setShowHint(false);
    setShowSolution(false);
  }

  function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    const result = evaluateDynamicAnswer(problem, rawInput, selectedUnit);
    setFeedback(result);
    if (result.status === "correct") {
      setStreak((s) => s + 1);
      setSolvedCount((c) => c + 1);
    } else {
      setStreak(0);
    }
  }

  return (
    <section className={styles.simCard} dir="rtl" aria-label="מחולל תרגילים דינמי עם אבחון טעויות">
      <div className={styles.simHeader}>
        <h3 className={styles.simTitle}>🎲 מחולל תרגילים דינמי אינסופי + אבחון טעויות חכם</h3>
        <p className={styles.simSub}>
          הזינו תשובה מספרית ובחרו יחידת מידה — המערכת מזהה טעויות נפוצות (המרות יחידות, פיתגורס, √3, פקטור 2) ומסבירה מיד!
        </p>
      </div>

      <div className={styles.filterBar} style={{ marginBottom: 16 }}>
        <span className={styles.filterLabel}>נושא תרגול:</span>
        {TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`${styles.exChip} ${topic === t.id ? styles.exChipActive : ""}`}
            onClick={() => loadNext(t.id, seed + 13)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className={styles.notebookSheet} style={{ borderRightColor: "#0284c7", marginBottom: 0 }}>
        <div className={styles.nbHeader}>
          <span className={styles.nbBadgeNum} style={{ background: "#0284c7" }}>
            {problem.topicLabel}
          </span>
          <span className={styles.nbTopicTag}>
            רצף הצלחות: {streak} 🔥 | נפתרו: {solvedCount} ✓
          </span>
        </div>

        <div className={styles.nbStatement}>
          <div className={styles.nbStatementLabel}>תרגיל מוגרל חדש:</div>
          <div className={styles.nbStatementText}>{problem.promptHe}</div>
        </div>

        <form onSubmit={handleCheck} style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
          <input
            type="text"
            inputMode="decimal"
            dir="ltr"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder="הזן ערך מספרי..."
            aria-label="תשובה מספרית"
            style={{
              flex: "1 1 180px",
              padding: "11px 14px",
              borderRadius: 10,
              border: "2px solid #cbd5e1",
              fontSize: "1.05rem",
              fontWeight: 800,
              background: "#ffffff",
              color: "#0f172a",
            }}
          />
          <select
            aria-label="יחידת מידה"
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            dir="ltr"
            style={{
              padding: "11px 14px",
              borderRadius: 10,
              border: "2px solid #cbd5e1",
              fontSize: "1rem",
              fontWeight: 800,
              background: "#ffffff",
              color: "#0f172a",
            }}
          >
            {problem.unitOptions.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
          <button type="submit" className={styles.actionBtn}>
            ✓ בדוק תשובה
          </button>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.actionBtnLight}`}
            onClick={() => setShowHint((h) => !h)}
          >
            💡 רמז
          </button>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.actionBtnSecondary}`}
            onClick={() => setShowSolution((s) => !s)}
          >
            ✍️ הצג פתרון
          </button>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.actionBtnTeal}`}
            onClick={() => loadNext(topic, seed + 19)}
          >
            🎲 תרגיל חדש ←
          </button>
        </form>

        {showHint && (
          <div className={styles.nbApproach} style={{ marginBottom: 12 }}>
            <strong>💡 רמז:</strong> {problem.hintHe}
          </div>
        )}

        {feedback && (
          <div
            className={`${styles.feedbackPanel} ${
              feedback.status === "correct" ? styles.feedbackCorrect : styles.feedbackWrong
            }`}
            role="status"
          >
            <div
              className={styles.feedbackStatus}
              style={{ color: feedback.status === "correct" ? "#065f46" : "#9f1239" }}
            >
              {feedback.status === "correct"
                ? "✅ "
                : feedback.status === "diagnostic" || feedback.status === "wrong-unit"
                  ? "🔎 אבחון טעות: "
                  : "❌ "}
              {feedback.messageHe}
            </div>
          </div>
        )}

        {showSolution && (
          <div className={styles.feedbackPanel} style={{ marginTop: 12 }}>
            <div className={styles.feedbackStatus} style={{ color: "#0369a1" }}>
              ✍️ דרך הפתרון המלאה:
            </div>
            <div className={styles.feedbackSteps}>
              {problem.solutionStepsHe.map((line, idx) => (
                <div key={idx} className={styles.eqLine} dir="ltr">
                  {line}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
