"use client";

import { useState } from "react";
import styles from "./FourStepPracticePanel.module.css";

type MarkerColor = "yellow" | "pink" | "erase";

type MarkerPromptBoxProps = {
  /** Problem statement text to highlight word-by-word */
  text: string;
  /** Optional key to reset marks when switching questions (use React key prop on parent) */
  compact?: boolean;
};

const QUESTION_WORD_PATTERN =
  /^(מהו|מהי|מה|חשב|חשבו|כמה|מצא|מצאו|השדה|החשמלי\?|המטען|ההתנגדות|הכוח|הזרם|המתח|ההספק|העכבה|קבוע|הזמן|השטף|מקדם|צפיפות|האנרגיה|היגב|U_BA\?|U₂\?|R_T\?|X_L\?|Z\?|U_rms\?|U_ph\?|P\?|I_L\?|τ\?|W_C\?|S\?|ΔU\?|I\?|Φ\?|F\?|U₂\?|α)$/;

function isLikelyDataToken(token: string, nextToken?: string): boolean {
  if (/\d/.test(token)) return true;
  if (/^(N|C|mC|µC|A|mA|V|kV|Ω|kΩ|W|kW|kWh|Hz|mH|H|µF|F|cm|cm²|m|mm²|T|Wb|°C|דקות|שעות|כריכות)$/i.test(token)) {
    return true;
  }
  if (nextToken && /\d/.test(nextToken) && /^(כוח|מטען|מרחק|זמן|זרם|מתח|התנגדות|אורך|שטח|הספק|נצילות|השראות|תדר|קיבול|שדה)$/.test(token)) {
    return true;
  }
  return false;
}

export function MarkerPromptBox({ text, compact = false }: MarkerPromptBoxProps) {
  const [activeTool, setActiveTool] = useState<MarkerColor>("yellow");
  const [tokenMarks, setTokenMarks] = useState<Record<number, "yellow" | "pink">>({});

  const tokens = text.split(/\s+/).filter(Boolean);

  function handleTokenClick(idx: number) {
    setTokenMarks((prev) => {
      const next = { ...prev };
      if (activeTool === "erase" || prev[idx] === activeTool) {
        delete next[idx];
      } else {
        next[idx] = activeTool;
      }
      return next;
    });
  }

  function applyAutoHighlight() {
    const next: Record<number, "yellow" | "pink"> = {};
    let inQuestionClause = false;
    tokens.forEach((tok, idx) => {
      const clean = tok.replace(/[.,:;!?()"]/g, "");
      if (/^(מהו|מהי|מה|חשב|חשבו|כמה|מצא|מצאו)$/.test(clean)) {
        inQuestionClause = true;
      }
      if (inQuestionClause) {
        if (QUESTION_WORD_PATTERN.test(clean) || tok.includes("?")) {
          next[idx] = "pink";
        }
      } else if (isLikelyDataToken(clean, tokens[idx + 1])) {
        next[idx] = "yellow";
      }
    });
    setTokenMarks(next);
  }

  const yellowWords = tokens.filter((_, i) => tokenMarks[i] === "yellow");
  const pinkWords = tokens.filter((_, i) => tokenMarks[i] === "pink");
  const hasAnyMarks = yellowWords.length > 0 || pinkWords.length > 0;

  return (
    <div className={styles.markerWrap}>
      <div className={styles.markerToolbar} role="toolbar" aria-label="סרגל מרקרים לסימון השאלה">
        <button
          type="button"
          onClick={() => setActiveTool("yellow")}
          className={`${styles.markerToolBtn} ${styles.markerToolYellow} ${
            activeTool === "yellow" ? styles.markerToolActive : ""
          }`}
          aria-pressed={activeTool === "yellow"}
        >
          🟡 מרקר צהוב (יש לי)
        </button>
        <button
          type="button"
          onClick={() => setActiveTool("pink")}
          className={`${styles.markerToolBtn} ${styles.markerToolPink} ${
            activeTool === "pink" ? styles.markerToolActive : ""
          }`}
          aria-pressed={activeTool === "pink"}
        >
          🩷 מרקר ורוד (שואלים)
        </button>
        <button
          type="button"
          onClick={() => setActiveTool("erase")}
          className={`${styles.markerToolBtn} ${
            activeTool === "erase" ? styles.markerToolActive : ""
          }`}
          aria-pressed={activeTool === "erase"}
        >
          🧹 מחק
        </button>
        <button
          type="button"
          onClick={applyAutoHighlight}
          className={styles.markerToolBtn}
          title="מדגים איך למרקר את השאלה הזו בצהוב ובוורוד"
        >
          ✨ סמן אוטומטית
        </button>
        {hasAnyMarks && (
          <button
            type="button"
            onClick={() => setTokenMarks({})}
            className={styles.markerToolBtn}
          >
            נקה הכל
          </button>
        )}
      </div>

      <div
        className={`${styles.markerPromptText} ${compact ? styles.markerPromptCompact : ""}`}
        title="לחץ על מילים בשאלה כדי למרקר אותן בצהוב (נתונים) או בוורוד (מה ששואלים)"
      >
        {tokens.map((tok, idx) => {
          const mark = tokenMarks[idx];
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleTokenClick(idx)}
              className={`${styles.markerToken} ${
                mark === "yellow"
                  ? styles.markerTokenYellow
                  : mark === "pink"
                    ? styles.markerTokenPink
                    : ""
              }`}
            >
              {tok}
            </button>
          );
        })}
      </div>

      {hasAnyMarks && (
        <div className={styles.markerSummary}>
          {yellowWords.length > 0 && (
            <span className={styles.markerGiven}>🟡 יש לי: {yellowWords.join(" ")}</span>
          )}
          {pinkWords.length > 0 && (
            <span className={styles.markerUnknown}>🩷 שואלים על: {pinkWords.join(" ")}</span>
          )}
        </div>
      )}
    </div>
  );
}
