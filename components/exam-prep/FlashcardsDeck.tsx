"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildOrderedFlashcardDeck,
  FLASHCARD_CATEGORIES,
  summarizeFlashcards,
  type FlashcardCategoryId,
} from "../../lib/flashcards";
import {
  resetFlashcardsProgress,
  setFlashcardStatus,
  useFlashcardsProgress,
} from "../../lib/flashcards-store";
import { SpeakButton } from "../SpeakButton";
import styles from "./ExamPrepHub.module.css";

export function FlashcardsDeck() {
  const progress = useFlashcardsProgress();
  const [category, setCategory] = useState<FlashcardCategoryId | "all">("all");
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const summary = useMemo(() => summarizeFlashcards(progress), [progress]);
  const deck = useMemo(
    () => buildOrderedFlashcardDeck(progress, category),
    [progress, category],
  );

  const safeIndex = deck.length === 0 ? 0 : cardIndex % deck.length;
  const currentCard = deck[safeIndex] ?? null;
  const currentStatus = currentCard ? (progress.statusById[currentCard.id] ?? "new") : "new";

  const rateCard = (status: "review" | "mastered") => {
    if (!currentCard) return;
    setFlashcardStatus(currentCard.id, status);
    setFlipped(false);
    setCardIndex((prev) => (deck.length > 1 ? (prev + 1) % deck.length : 0));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "1" && flipped && currentCard) {
        setFlashcardStatus(currentCard.id, "review");
        setFlipped(false);
        setCardIndex((prev) => (deck.length > 1 ? (prev + 1) % deck.length : 0));
      } else if (e.key === "2" && flipped && currentCard) {
        setFlashcardStatus(currentCard.id, "mastered");
        setFlipped(false);
        setCardIndex((prev) => (deck.length > 1 ? (prev + 1) % deck.length : 0));
      } else if (e.key === "ArrowLeft" && deck.length > 1) {
        setFlipped(false);
        setCardIndex((prev) => (prev + 1) % deck.length);
      } else if (e.key === "ArrowRight" && deck.length > 1) {
        setFlipped(false);
        setCardIndex((prev) => (prev - 1 + deck.length) % deck.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentCard, deck.length, flipped]);

  return (
    <section className={styles.card}>
      <div className={styles.cardHead}>
        <div>
          <h2>🃏 כרטיסיות שינון חכמות לחוק החשמל, ועדת הפירושים וכללי שרטוט ({summary.total} כרטיסיות)</h2>
          <p>
            חזרה מרווחת אוטומטית: כרטיסיות שסומנו ״לחזור שוב״ קופצות לראש החפיסה עד לשליטה מלאה.
          </p>
        </div>
        {summary.mastered + summary.review > 0 && (
          <button
            type="button"
            className={styles.dangerBtn}
            onClick={() => {
              resetFlashcardsProgress();
              setCardIndex(0);
              setFlipped(false);
            }}
          >
            איפוס כרטיסיות
          </button>
        )}
      </div>

      {/* Mastery Summary Bar */}
      <div className={styles.kpiRow}>
        <div className={styles.kpiBox}>
          <strong dir="ltr">{summary.percentage}%</strong>
          <span>שליטה כוללת בכרטיסיות</span>
        </div>
        <div className={styles.kpiBox}>
          <strong dir="ltr" style={{ color: "#059669" }}>{summary.mastered} / {summary.total}</strong>
          <span>כרטיסיות שנלמדו היטב</span>
        </div>
        <div className={styles.kpiBox}>
          <strong dir="ltr" style={{ color: "#e11d48" }}>{summary.review}</strong>
          <span>מסומנות לחזרה נוספת</span>
        </div>
        <div className={styles.kpiBox}>
          <strong dir="ltr">{summary.remaining}</strong>
          <span>נותרו עד שליטה של 100%</span>
        </div>
      </div>

      {/* Category Chips */}
      <div className={styles.chipRow} style={{ marginBottom: "1rem" }}>
        <button
          type="button"
          className={`${styles.chipBtn} ${category === "all" ? styles.chipBtnActive : ""}`}
          onClick={() => {
            setCategory("all");
            setCardIndex(0);
            setFlipped(false);
          }}
        >
          הכל ({summary.total})
        </button>
        {FLASHCARD_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`${styles.chipBtn} ${category === cat.id ? styles.chipBtnActive : ""}`}
            onClick={() => {
              setCategory(cat.id);
              setCardIndex(0);
              setFlipped(false);
            }}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>

      {/* Interactive Flip Card */}
      {currentCard && (
        <div className={styles.flashcardStage}>
          <div className={styles.flashcardMeta}>
            <span className={styles.badgePill} style={{ background: "#e0f2fe", color: "#0369a1", borderColor: "#7dd3fc" }}>
              {currentCard.categoryLabel}
            </span>
            <span style={{ fontSize: "0.85rem", fontWeight: 800, color: "#475569", display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <SpeakButton
                text={flipped ? `${currentCard.back}. רמז: ${currentCard.hint}` : currentCard.front}
                label={flipped ? "הקרא תשובה" : "הקרא כרטיסייה"}
                compact
              />
              <span>
                כרטיסייה {safeIndex + 1} מתוך {deck.length} ·{" "}
                {currentStatus === "mastered"
                  ? "✅ שולט"
                  : currentStatus === "review"
                    ? "🔁 לחיזוק"
                    : "🆕 חדשה"}
              </span>
            </span>
          </div>

          <button
            type="button"
            className={`${styles.flashcardBox} ${flipped ? styles.flashcardFlipped : ""}`}
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? "הפוך חזרה לשאלה" : "הפוך לצפייה בתשובה"}
          >
            <div className={styles.flashcardSideLabel}>
              {flipped ? "💡 התשובה וערך הסף התקני" : "❓ שאלת שינון — לחץ להפיכת הכרטיסייה"}
            </div>
            <div className={styles.flashcardText}>
              {flipped ? currentCard.back : currentCard.front}
            </div>
            {flipped && (
              <div className={styles.flashcardHint}>
                <strong>טיפ לזכירה:</strong> {currentCard.hint}
              </div>
            )}
          </button>

          <div className={styles.flashcardActions}>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                setFlipped(false);
                setCardIndex((prev) => (prev - 1 + deck.length) % deck.length);
              }}
            >
              → הקודמת
            </button>

            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => setFlipped((f) => !f)}
            >
              {flipped ? "🔄 הסתר תשובה" : "👀 חשוף תשובה"}
            </button>

            {flipped && (
              <>
                <button
                  type="button"
                  className={styles.dangerBtn}
                  onClick={() => rateCard("review")}
                >
                  🔁 לחזור שוב
                </button>
                <button
                  type="button"
                  className={styles.tealBtn}
                  onClick={() => rateCard("mastered")}
                >
                  ✅ זוכר היטב!
                </button>
              </>
            )}

            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                setFlipped(false);
                setCardIndex((prev) => (prev + 1) % deck.length);
              }}
            >
              הבאה ←
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
