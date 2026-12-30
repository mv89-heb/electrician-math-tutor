"use client";

import { useMemo } from "react";
import type { ElectricalTheoryChapterId } from "../../lib/electrical-theory-progress";
import { TOPIC_ANALOGY_LIST } from "../../lib/topic-analogies";
import {
  ALL_TOPIC_EXERCISES,
  getTopicBankStats,
} from "../../lib/topic-exercise-bank";
import { useTopicBankProgress } from "./useTopicBankProgress";
import styles from "./TopicAnalogyLab.module.css";

const STAGES: Array<{ id: string; label: string; chapters: ElectricalTheoryChapterId[] }> = [
  {
    id: "stage-1",
    label: "שלב א׳ • יסודות החשמל וזרם ישר (DC)",
    chapters: ["electrostatics", "ohms-law", "dc-circuits"],
  },
  {
    id: "stage-2",
    label: "שלב ב׳ • הספק, זרם חילופין (AC) ותלת־פאזי",
    chapters: ["power-energy", "ac-circuits", "three-phase"],
  },
  {
    id: "stage-3",
    label: "שלב ג׳ • מעברים, תכנון ומגנטיות",
    chapters: ["transients", "power-factor-drop", "electromagnetism"],
  },
];

export function OrganizedSyllabusPanel({
  onOpenTopic,
}: {
  onOpenTopic: (chapterId: ElectricalTheoryChapterId, tab: "analogy" | "bank" | "formulas") => void;
}) {
  const progress = useTopicBankProgress();
  const totalSolved = progress.solvedIds.length;
  const totalExercises = ALL_TOPIC_EXERCISES.length;
  const overallPct = totalExercises === 0 ? 0 : Math.round((totalSolved / totalExercises) * 100);

  const statsByChapter = useMemo(() => {
    const map = {} as Record<ElectricalTheoryChapterId, ReturnType<typeof getTopicBankStats>>;
    for (const topic of TOPIC_ANALOGY_LIST) {
      map[topic.chapterId] = getTopicBankStats(topic.chapterId, progress.solvedIds);
    }
    return map;
  }, [progress.solvedIds]);

  return (
    <section
      className={styles.wrap}
      dir="rtl"
      aria-label="סילבוס מסודר: כל 9 הנושאים, האנלוגיות ו-450 התרגילים"
    >
      <div className={styles.heroCard}>
        <div className={styles.heroTop}>
          <span className={styles.eyebrow}>🗂️ מפת לימוד מסודרת • 9 נושאים × 50 תרגילים = {totalExercises} תרגילים</span>
          <span className={styles.stageTag}>
            התקדמות כוללת בבנק: {totalSolved} / {totalExercises} ({overallPct}%)
          </span>
        </div>
        <h2 className={styles.heroTitle}>כל חומר הלימוד מסודר לנושאים, אנלוגיות ודרגות קושי</h2>
        <p className={styles.story}>
          בכל נושא מתחילים מ<strong>הבנה אינטואיטיבית באנלוגיה חיה</strong> (לפני הנוסחאות), ממשיכים
          לדף הנוסחאות והמחברת המודרכת, ומתרגלים <strong>50 תרגילים מדורגים</strong>: 15 בסיסי (רמה 1)
          ← 20 יישום והמרות (רמה 2) ← 15 שאלות מבחן רישוי (רמה 3).
        </p>
      </div>

      {STAGES.map((stage) => (
        <div key={stage.id} className={styles.labCard}>
          <h3 className={styles.sectionHeading}>{stage.label}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 14 }}>
            {stage.chapters.map((chId) => {
              const def = TOPIC_ANALOGY_LIST.find((t) => t.chapterId === chId)!;
              const st = statsByChapter[chId];
              return (
                <article
                  key={chId}
                  className={styles.controlBox}
                  style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}
                >
                  <div>
                    <div className={styles.controlHeader}>
                      <span className={styles.controlTitle}>
                        {def.analogyEmoji} נושא {def.topicNumber}: {def.topicTitleHe}
                      </span>
                      <span className={styles.controlVal}>
                        {st.solved}/{st.total}
                      </span>
                    </div>
                    <div className={styles.controlSub} style={{ fontWeight: 700 }}>
                      אנלוגיה מרכזית: {def.analogyShortHe}
                    </div>
                    <ol style={{ margin: "6px 0 8px 0", paddingRight: 18, fontSize: "0.82rem", lineHeight: 1.55 }}>
                      {def.subtopicsHe.map((sub, i) => (
                        <li key={i}>{sub}</li>
                      ))}
                    </ol>
                    <div style={{ fontSize: "0.78rem", fontWeight: 800, display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <span>🟢 בסיסי: {st.byDifficulty[1].solved}/{st.byDifficulty[1].total}</span>
                      <span>🟠 בינוני: {st.byDifficulty[2].solved}/{st.byDifficulty[2].total}</span>
                      <span>🔴 מתקדם: {st.byDifficulty[3].solved}/{st.byDifficulty[3].total}</span>
                    </div>
                  </div>

                  <div className={styles.ctaRow}>
                    <button
                      type="button"
                      className={styles.ctaBtn}
                      style={{ flex: "1 1 120px", padding: "8px 10px", fontSize: "0.83rem" }}
                      onClick={() => onOpenTopic(chId, "analogy")}
                    >
                      {def.analogyEmoji} ללמוד באנלוגיה
                    </button>
                    <button
                      type="button"
                      className={`${styles.ctaBtn} ${styles.ctaBtnSecondary}`}
                      style={{ flex: "1 1 120px", padding: "8px 10px", fontSize: "0.83rem" }}
                      onClick={() => onOpenTopic(chId, "bank")}
                    >
                      📝 50 תרגילים
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
