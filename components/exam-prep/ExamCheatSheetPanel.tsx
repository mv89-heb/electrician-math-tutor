"use client";

import { useMemo, useState } from "react";
import {
  IRON_NUMBERS_LIST,
  MCQ_HACKS_LIST,
  SIMPLE_TRICK_CARDS,
} from "../../lib/exam-cheat-sheet";
import styles from "./ExamCheatSheetPanel.module.css";

type TrickFilter = "all" | "calc" | "regs";

export function ExamCheatSheetPanel() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TrickFilter>("all");
  const [selfTestMode, setSelfTestMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const q = query.trim().toLowerCase();

  const filteredIron = useMemo(() => {
    if (!q) return IRON_NUMBERS_LIST;
    return IRON_NUMBERS_LIST.filter(
      (r) =>
        r.topicHe.toLowerCase().includes(q) ||
        r.whenYouSeeHe.toLowerCase().includes(q) ||
        r.answerHe.toLowerCase().includes(q) ||
        r.dumbSimpleTrickHe.toLowerCase().includes(q),
    );
  }, [q]);

  const filteredTricks = useMemo(() => {
    return SIMPLE_TRICK_CARDS.filter((card) => {
      if (filter !== "all" && card.category !== filter) return false;
      if (!q) return true;
      return (
        card.titleHe.toLowerCase().includes(q) ||
        card.memoryHookHe.toLowerCase().includes(q) ||
        card.likeIm5He.toLowerCase().includes(q) ||
        card.examExampleHe.toLowerCase().includes(q)
      );
    });
  }, [filter, q]);

  const filteredHacks = useMemo(() => {
    if (!q) return MCQ_HACKS_LIST;
    return MCQ_HACKS_LIST.filter(
      (h) =>
        h.titleHe.toLowerCase().includes(q) ||
        h.ruleHe.toLowerCase().includes(q) ||
        h.exampleHe.toLowerCase().includes(q),
    );
  }, [q]);

  function toggleReveal(id: string) {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className={styles.wrap} dir="rtl">
      <div className={styles.banner}>
        <div>
          <h3>🧠 שטיקים, טיפים ומספרי ברזל — הכי פשוט שיש (תוך 2 שניות!)</h3>
          <p>
            בלי מילים מסובכות: כל הכללים שמביאים נקודות במבחן הרישוי ובמאגר 8.1, בשפה של בני אדם — כולל מצב &quot;בחן את עצמך&quot; והדפסה לכיס.
          </p>
        </div>
        <div className={styles.toolbar}>
          <input
            type="search"
            className={styles.searchInput}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="🔍 חפש שטיק או מספר (אוהם, פחת, 5 אוהם, EV, מנוע)..."
            aria-label="חיפוש בשטיקים ובמספרי הברזל"
          />
          <button
            type="button"
            className={`${styles.quizToggleBtn} ${selfTestMode ? styles.quizToggleBtnActive : ""}`}
            onClick={() => {
              setSelfTestMode((v) => !v);
              setRevealedIds({});
            }}
            aria-pressed={selfTestMode}
          >
            {selfTestMode ? "👀 חשוף את כל המספרים" : "🙈 הסתר מספרים — בחן אותי!"}
          </button>
        </div>
      </div>

      {/* SECTION 1: 15 IRON NUMBERS */}
      {filteredIron.length > 0 && (
        <section aria-labelledby="iron-numbers-heading">
          <div className={styles.sectionTitleRow}>
            <div>
              <h4 id="iron-numbers-heading">🔢 15 מספרי הברזל שחייבים לדעת מתוך שינה</h4>
              <p>
                {selfTestMode
                  ? "מצב בחינה עצמית פעיל! נסו להגיד את המספר בקול — ולחצו על התיבה כדי לבדוק אם צדקתם."
                  : "רואים את הנושא במבחן ← שולפים את המספר מיד! (כולל העדכונים החדשים של מאגר 8.1)"}
              </p>
            </div>
          </div>

          <div className={styles.ironGrid}>
            {filteredIron.map((row) => {
              const isHidden = selfTestMode && !revealedIds[row.id];
              return (
                <article key={row.id} className={styles.ironCard}>
                  <div className={styles.ironTop}>
                    <span className={styles.ironTopic}>{row.topicHe}</span>
                    {row.isV81 && <span className={styles.v81Badge}>🆕 חדש 8.1</span>}
                  </div>
                  <div className={styles.ironQuestion}>{row.whenYouSeeHe}</div>
                  {isHidden ? (
                    <button
                      type="button"
                      className={styles.ironHiddenBtn}
                      onClick={() => toggleReveal(row.id)}
                    >
                      👁️ לחץ לחשיפת התשובה והטריק
                    </button>
                  ) : (
                    <>
                      <div className={styles.ironAnswerBox}>✅ {row.answerHe}</div>
                      <div className={styles.ironTrick}>💡 <strong>איך זוכרים:</strong> {row.dumbSimpleTrickHe}</div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 2: 12 SIMPLE TRICKS */}
      <section aria-labelledby="simple-tricks-heading">
        <div className={styles.sectionTitleRow}>
          <div>
            <h4 id="simple-tricks-heading">💡 12 שטיקים של זיכרון מהיר (ככה שכל אחד קולט בשנייה)</h4>
            <p>כל נושא מסובך מתורגם למשפט אחד קליט + דוגמה קצרצרה מהמבחן.</p>
          </div>
          <div className={styles.toolbar}>
            {(
              [
                ["all", `הכול (${SIMPLE_TRICK_CARDS.length})`],
                ["calc", "🧮 חישובים ונוסחאות"],
                ["regs", "📘 תקנות ו-8.1"],
              ] as Array<[TrickFilter, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`${styles.pill} ${filter === id ? styles.pillActive : ""}`}
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.tricksGrid}>
          {filteredTricks.map((card) => (
            <article key={card.id} className={styles.trickCard}>
              <div className={styles.trickHead}>
                <span className={styles.trickEmoji} aria-hidden="true">{card.emoji}</span>
                <h5>{card.titleHe}</h5>
              </div>
              <div className={styles.hookBox}>⚡ השטיק: {card.memoryHookHe}</div>
              <p className={styles.likeIm5}>{card.likeIm5He}</p>
              <div className={styles.exampleBox}>🎯 במבחן: {card.examExampleHe}</div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 3: 6 MCQ EXAM HACKS */}
      {filteredHacks.length > 0 && (
        <section aria-labelledby="mcq-hacks-heading">
          <div className={styles.sectionTitleRow}>
            <div>
              <h4 id="mcq-hacks-heading">🎯 6 שטיקים לפיצוח מבחן אמריקאי (גם כשנתקעים!)</h4>
              <p>ככה לוקחים עוד 15–20 נקודות בקלות בלי להילחץ מהזמן.</p>
            </div>
          </div>

          <div className={styles.hacksGrid}>
            {filteredHacks.map((hack) => (
              <article key={hack.id} className={styles.hackCard}>
                <div className={styles.hackTop}>
                  <span className={styles.hackNum}>{hack.stepNum}</span>
                  <h5>{hack.emoji} {hack.titleHe}</h5>
                </div>
                <p>{hack.ruleHe}</p>
                <div className={styles.hackExample}>👉 {hack.exampleHe}</div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
