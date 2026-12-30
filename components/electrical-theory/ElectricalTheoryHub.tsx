"use client";

import { useEffect, useMemo, useState } from "react";
import { QUIZ_CORRECT_ANSWERS } from "../../lib/charges-fields";
import {
  CHAPTER_QUIZ_TOTALS,
  ELECTRICAL_THEORY_STORAGE_KEY,
  parseElectricalTheoryProgress,
  scoreQuizMap,
  type ElectricalTheoryChapterId,
} from "../../lib/electrical-theory-progress";
import { ChargesFieldsTutor } from "../ChargesFieldsTutor";
import { CHAPTER_2_OHMS_LAW } from "./chapter2OhmsLaw";
import { CHAPTER_3_DC_CIRCUITS } from "./chapter3DcCircuits";
import { CHAPTER_4_POWER_ENERGY } from "./chapter4PowerEnergy";
import { CHAPTER_5_AC_CIRCUITS } from "./chapter5AcCircuits";
import { CHAPTER_6_THREE_PHASE } from "./chapter6ThreePhase";
import { CHAPTER_7_TRANSIENTS } from "./chapter7Transients";
import { CHAPTER_8_PF_DROP } from "./chapter8PowerFactorDrop";
import { CHAPTER_9_ELECTROMAGNETISM } from "./chapter9Electromagnetism";
import { DynamicPracticePanel } from "./DynamicPracticePanel";
import { ExamStrategyPanel } from "./ExamStrategyPanel";
import { FourStepPracticePanel } from "./FourStepPracticePanel";
import { OrganizedSyllabusPanel } from "./OrganizedSyllabusPanel";
import styles from "./ElectricalTheoryHub.module.css";
import { TheoryChapterView, type ChapterTutorTab } from "./TheoryChapterView";
import type { ChapterDefinition } from "./types";
import { useElectricalTheoryProgress } from "./useElectricalTheoryProgress";
import { VirtualMultimeterLab } from "./VirtualMultimeterLab";

const CHAPTER_DEFS: Record<Exclude<ElectricalTheoryChapterId, "electrostatics">, ChapterDefinition> = {
  "ohms-law": CHAPTER_2_OHMS_LAW,
  "dc-circuits": CHAPTER_3_DC_CIRCUITS,
  "power-energy": CHAPTER_4_POWER_ENERGY,
  "ac-circuits": CHAPTER_5_AC_CIRCUITS,
  "three-phase": CHAPTER_6_THREE_PHASE,
  transients: CHAPTER_7_TRANSIENTS,
  "power-factor-drop": CHAPTER_8_PF_DROP,
  electromagnetism: CHAPTER_9_ELECTROMAGNETISM,
};

const CHAPTER_META: Array<{
  id: ElectricalTheoryChapterId;
  num: number;
  title: string;
  subtitle: string;
  keywords: string;
}> = [
  { id: "electrostatics", num: 1, title: "מטענים, כוחות ושדות", subtitle: "⛵ רוח במפרש • 50 תרגילים מדורגים", keywords: "מטען יון קטיון אניון קולון שדה אנלוגיה 1-1 1-10" },
  { id: "ohms-law", num: 2, title: "מתח, זרם, התנגדות וחוק אוהם", subtitle: "🚰 מערכת מים בלחץ • 50 תרגילים מדורגים", keywords: "אוהם זרם מתח התנגדות נחושת אלומיניום מוליך סימנס צפיפות טמפרטורה אנלוגיה 2-1" },
  { id: "dc-circuits", num: 3, title: "מעגלי זרם ישר וקירכהוף", subtitle: "🛣️ קופות בסופר ואגרה • 50 תרגילים מדורגים", keywords: "טורי מקבילי מעורב מחלק מתח זרם קירכהוף כאמ סוללות ויטסטון כוכב משולש אנלוגיה 3-1" },
  { id: "power-energy", num: 4, title: "הספק, אנרגיה, חום ונצילות", subtitle: "🚗 מנוע רכב ודלק • 50 תרגילים מדורגים", keywords: "הספק וואט אנרגיה קוטש kwh גאול חום נצילות דוד אנלוגיה 4-1" },
  { id: "ac-circuits", num: 5, title: "זרם חילופין (AC), RLC ועכבה", subtitle: "🪚 מסור דו-כיווני + 90° • 50 תרגילים מדורגים", keywords: "סינוס תדר 50hz rms סליל קבל עכבה תהודה cos אנלוגיה 5-1" },
  { id: "three-phase", num: 6, title: "מערכות תלת־פאזיות (Y / Δ)", subtitle: "⚙️ 3 בוכנות ב-120° • 50 תרגילים מדורגים", keywords: "תלת פאזי כוכב משולש 400v אפס 120 אנלוגיה 6-1" },
  { id: "transients", num: 7, title: "תופעות מעבר RC / RL (τ)", subtitle: "🪣 מילוי דלי דרך ברז • 50 תרגילים מדורגים", keywords: "קבוע זמן tau טעינה פריקה קבל סליל מעבר rc rl אנלוגיה 7-1" },
  { id: "power-factor-drop", num: 8, title: "שיפור cos φ, מפל מתח ותבנין", subtitle: "🍺 כוס בירה + צינור ארוך • 50 תרגילים מדורגים", keywords: "שיפור גורם הספק מפל מתח כבל תבנין משולש כוכב אנלוגיה 8-1" },
  { id: "electromagnetism", num: 9, title: "אלקטרומגנטיות, פאראדיי ושנאי", subtitle: "🚲 הילוכים באופניים • 50 תרגילים מדורגים", keywords: "מגנט שטף טסלה וובר לורנץ פאראדיי לנץ שנאי אנלוגיה 9-1" },
];

const CHAPTER_STAGES: Array<{
  stageId: string;
  label: string;
  chapters: ElectricalTheoryChapterId[];
}> = [
  { stageId: "stage-1", label: "שלב א׳ • יסודות החשמל וזרם ישר (DC)", chapters: ["electrostatics", "ohms-law", "dc-circuits"] },
  { stageId: "stage-2", label: "שלב ב׳ • הספק, זרם חילופין (AC) ותלת־פאזי", chapters: ["power-energy", "ac-circuits", "three-phase"] },
  { stageId: "stage-3", label: "שלב ג׳ • מעברים, תכנון ומגנטיות", chapters: ["transients", "power-factor-drop", "electromagnetism"] },
];

type HubMode = "chapters" | "syllabus" | "four-steps" | "dynamic" | "multimeter" | "exam";

function getChapterCorrectMap(id: ElectricalTheoryChapterId): Record<string, number> {
  if (id === "electrostatics") return QUIZ_CORRECT_ANSWERS;
  const map: Record<string, number> = {};
  for (const q of CHAPTER_DEFS[id].quiz) {
    map[q.id] = q.correct;
  }
  return map;
}

const EXAM_POOL = [
  { id: "ex1", ch: "פרק 1", q: "יון חמצן עם 8 פרוטונים ו-10 אלקטרונים נושא מטען של:", opts: ["-3.2 × 10⁻¹⁹ C (אניון)", "+3.2 × 10⁻¹⁹ C (קטיון)", "0 C", "-1.6 × 10⁻¹⁹ C"], correct: 0 },
  { id: "ex2", ch: "פרק 2", q: "התנגדות מוליך נחושת (ρ=0.0175) באורך 100 m וחתך 2.5 mm² היא:", opts: ["0.7 Ω", "4.375 Ω", "7 Ω", "0.07 Ω"], correct: 0 },
  { id: "ex3", ch: "פרק 3", q: "שני נגדים 6 Ω ו-3 Ω מחוברים במקביל. מהי ההתנגדות השקולה?", opts: ["2 Ω", "9 Ω", "4.5 Ω", "1.5 Ω"], correct: 0 },
  { id: "ex4", ch: "פרק 4", q: "אם הזרם בכבל מוכפל פי 2, פי כמה גדלים הפסדי החום (I²·R)?", opts: ["פי 4", "פי 2", "פי 8", "ללא שינוי"], correct: 0 },
  { id: "ex5", ch: "פרק 5", q: "במעגל RL טורי עם R = 30 Ω ו-X_L = 40 Ω, מהי העכבה Z?", opts: ["50 Ω", "70 Ω", "10 Ω", "35 Ω"], correct: 0 },
  { id: "ex6", ch: "פרק 6", q: "במעבר אותו עומס מחיבור כוכב (Y) לחיבור משולש (Δ) באותה רשת, ההספק:", opts: ["גדל פי 3", "גדל פי √3", "קטן פי 3", "נשאר זהה"], correct: 0 },
  { id: "ex7", ch: "פרק 7", q: "לאיזה אחוז ממתח המקור נטען קבל לאחר קבוע זמן אחד (t = τ)?", opts: ["63.2%", "50%", "36.8%", "99.3%"], correct: 0 },
  { id: "ex8", ch: "פרק 8", q: "מהו פקטור האורך בנוסחת מפל המתח בקו חד-פאזי לעומת תלת-פאזי?", opts: ["2 בחד-פאזי ו-√3 בתלת-פאזי", "1 בחד-פאזי ו-3 בתלת-פאזי", "√2 בחד-פאזי ו-2 בתלת-פאזי", "3 בשניהם"], correct: 0 },
  { id: "ex9", ch: "פרק 9", q: "בשנאי אידיאלי מוריד מתח ביחס 5:1, כאשר V₁ = 230 V, מהו V₂?", opts: ["46 V", "1,150 V", "230 V", "23 V"], correct: 0 },
];

export function ElectricalTheoryHub({
  initialChapter = "electrostatics",
  initialMode = "chapters",
}: {
  initialChapter?: ElectricalTheoryChapterId;
  initialMode?: HubMode;
}) {
  const [hubMode, setHubMode] = useState<HubMode>(initialMode);
  const [activeChapter, setActiveChapter] = useState<ElectricalTheoryChapterId>(initialChapter);
  const [chaptersExpanded, setChaptersExpanded] = useState(false);
  const [chapterTabState, setChapterTabState] = useState<{
    tab: ChapterTutorTab;
    nonce: number;
  }>({ tab: "formulas", nonce: 0 });
  const [searchQuery, setSearchQuery] = useState("");
  const [backupMessage, setBackupMessage] = useState<string | null>(null);

  // Timed Exam State
  const [examStarted, setExamStarted] = useState(false);
  const [examSecondsLeft, setExamSecondsLeft] = useState(600);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);

  const progress = useElectricalTheoryProgress();

  // Keep browser URL synchronized with active chapter & mode for clean sharing/reloads
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("chapter", activeChapter);
      if (hubMode === "chapters") {
        url.searchParams.delete("mode");
      } else {
        url.searchParams.set("mode", hubMode);
      }
      window.history.replaceState(null, "", url.toString());
    } catch {
      // Ignore history API errors in restricted contexts
    }
  }, [activeChapter, hubMode]);

  const currentChapterIndex = CHAPTER_META.findIndex((c) => c.id === activeChapter);
  const prevChapterMeta = currentChapterIndex > 0 ? CHAPTER_META[currentChapterIndex - 1] : null;
  const nextChapterMeta =
    currentChapterIndex >= 0 && currentChapterIndex < CHAPTER_META.length - 1
      ? CHAPTER_META[currentChapterIndex + 1]
      : null;

  useEffect(() => {
    if (!examStarted || examSubmitted) return;
    const id = window.setInterval(() => {
      setExamSecondsLeft((sec) => {
        if (sec <= 1) {
          setExamSubmitted(true);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [examStarted, examSubmitted]);

  const chapterScores = useMemo(() => {
    const scores = {} as Record<ElectricalTheoryChapterId, { score: number; total: number }>;
    for (const meta of CHAPTER_META) {
      const summary = scoreQuizMap(
        progress.answersByChapter[meta.id] ?? {},
        getChapterCorrectMap(meta.id),
      );
      scores[meta.id] = { score: summary.score, total: CHAPTER_QUIZ_TOTALS[meta.id] };
    }
    return scores;
  }, [progress]);

  const totalMastery = useMemo(() => {
    let score = 0;
    let total = 0;
    for (const meta of CHAPTER_META) {
      score += chapterScores[meta.id].score;
      total += chapterScores[meta.id].total;
    }
    return {
      score,
      total,
      pct: total === 0 ? 0 : Math.round((score / total) * 100),
    };
  }, [chapterScores]);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CHAPTER_META;
    return CHAPTER_META.filter(
      (ch) =>
        ch.title.toLowerCase().includes(q) ||
        ch.subtitle.toLowerCase().includes(q) ||
        ch.keywords.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  function handleExportProgress() {
    try {
      const data = JSON.stringify(progress, null, 2);
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "sparky-electrical-theory-progress.json";
      a.click();
      URL.revokeObjectURL(url);
      setBackupMessage("✓ קובץ ההתקדמות יוצא בהצלחה.");
    } catch {
      setBackupMessage("לא ניתן לייצא קובץ בדפדפן זה.");
    }
  }

  function handleImportProgress(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = parseElectricalTheoryProgress(String(reader.result ?? ""));
        window.localStorage.setItem(ELECTRICAL_THEORY_STORAGE_KEY, JSON.stringify(parsed));
        window.dispatchEvent(new StorageEvent("storage", { key: ELECTRICAL_THEORY_STORAGE_KEY }));
        setBackupMessage("✓ ההתקדמות שוחזרה בהצלחה! רענון הנתונים בוצע.");
      } catch {
        setBackupMessage("קובץ הגיבוי אינו תקין.");
      }
    };
    reader.readAsText(file);
  }

  const examScore = useMemo(() => {
    let ok = 0;
    for (const item of EXAM_POOL) {
      if (examAnswers[item.id] === item.correct) ok++;
    }
    return ok;
  }, [examAnswers]);

  return (
    <main className={styles.hubPage} dir="rtl">
      <div className={styles.hubWrap}>
        <header className={styles.hubHero}>
          <div className={styles.hubHeroTop}>
            <div>
              <div className={styles.hubEyebrow}>⚡ מסלול מלא • 9 נושאים × 50 תרגילים (450 תרגילים) + אנלוגיות חיות</div>
              <h1>לומדת תורת החשמל המלאה (פרקים 1 עד 9)</h1>
              <p>
                בחרו פרק מהסרגל המהיר למטה ולמדו בסדר נוח: <strong>אנלוגיה חיה</strong> ← <strong>נוסחאות</strong> ←{" "}
                <strong>50 תרגילים מדורגים (אמריקאיות + פתוח)</strong> ← <strong>מבחן</strong>.
              </p>
            </div>
            <div className={styles.masteryBox}>
              <div className={styles.masteryRow}>
                <span className={styles.masteryLabel}>שליטה כוללת בתורת החשמל</span>
                <span className={styles.masteryNum}>{totalMastery.pct}%</span>
              </div>
              <div className={styles.masteryTrack}>
                <div className={styles.masteryFill} style={{ width: `${totalMastery.pct}%` }} />
              </div>
              <div className={styles.masteryMeta}>
                {totalMastery.score} מתוך {totalMastery.total} שאלות מבחן נענו נכונה
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={handleExportProgress}
                  style={{
                    background: "rgba(56,189,248,0.18)",
                    color: "#bae6fd",
                    border: "1px solid rgba(56,189,248,0.35)",
                    borderRadius: 8,
                    padding: "4px 9px",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  ⬇️ ייצוא
                </button>
                <label
                  style={{
                    background: "rgba(45,212,191,0.18)",
                    color: "#99f6e4",
                    border: "1px solid rgba(45,212,191,0.35)",
                    borderRadius: 8,
                    padding: "4px 9px",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  ⬆️ שחזור
                  <input type="file" accept="application/json" onChange={handleImportProgress} style={{ display: "none" }} />
                </label>
                <button
                  type="button"
                  onClick={() => window.print()}
                  style={{
                    background: "rgba(251,191,36,0.18)",
                    color: "#fde68a",
                    border: "1px solid rgba(251,191,36,0.35)",
                    borderRadius: 8,
                    padding: "4px 9px",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  🖨️ הדפסה
                </button>
              </div>
              {backupMessage && (
                <div style={{ fontSize: "0.75rem", color: "#5eead4", marginTop: 6 }}>{backupMessage}</div>
              )}
            </div>
          </div>

          {/* MODE SWITCHER & SEARCH BAR */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7, alignItems: "center", marginBottom: hubMode === "chapters" ? 12 : 0 }}>
            {(
              [
                ["chapters", "📚 9 פרקי הלימוד"],
                ["syllabus", "🗂️ סילבוס מסודר (450 תרגילים)"],
                ["four-steps", "🔤 שיטת 4 הצעדים"],
                ["dynamic", "🎲 תרגול אינסופי"],
                ["multimeter", "🛠️ מולטימטר ואיתור תקלות"],
                ["exam", "⏱️ מבחן מסכם"],
              ] as Array<[HubMode, string]>
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setHubMode(mode)}
                style={{
                  background: hubMode === mode ? "#0284c7" : "rgba(255,255,255,0.1)",
                  color: "#ffffff",
                  border: hubMode === mode ? "1px solid #7dd3fc" : "1px solid rgba(255,255,255,0.18)",
                  borderRadius: 10,
                  padding: "7px 12px",
                  fontSize: "0.84rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {label}
              </button>
            ))}

            {hubMode === "chapters" && (
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="🔍 חפש פרק או נושא (אוהם, תהודה, כוכב, שנאי)..."
                aria-label="חיפוש פרקים בתורת החשמל"
                style={{
                  flex: "1 1 210px",
                  padding: "7px 12px",
                  borderRadius: 10,
                  border: "1px solid rgba(255,255,255,0.22)",
                  background: "rgba(15,23,42,0.55)",
                  color: "#ffffff",
                  fontSize: "0.84rem",
                }}
              />
            )}
          </div>

          {hubMode === "chapters" && (
            <nav aria-label="בחירת פרק בתורת החשמל">
              <div className={styles.chapterStripHeader}>
                <span className={styles.chapterStripLabel}>
                  פרק פעיל: פרק {CHAPTER_META[currentChapterIndex]?.num} — {CHAPTER_META[currentChapterIndex]?.title}
                </span>
                {!searchQuery.trim() && (
                  <button
                    type="button"
                    className={styles.chapterStripToggle}
                    onClick={() => setChaptersExpanded((v) => !v)}
                    aria-expanded={chaptersExpanded}
                  >
                    {chaptersExpanded ? "▲ צמצם לתצוגה נקייה" : "🗺️ הצג תצוגת כרטיסים מפורטת (3 שלבים)"}
                  </button>
                )}
              </div>

              {searchQuery.trim() ? (
                <div className={styles.chapterGrid}>
                  {filteredChapters.map((ch) => {
                    const isActive = activeChapter === ch.id;
                    const sc = chapterScores[ch.id];
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        aria-current={isActive ? "page" : undefined}
                        className={`${styles.chapterBtn} ${isActive ? styles.chapterBtnActive : ""}`}
                        onClick={() => setActiveChapter(ch.id)}
                      >
                        <div className={styles.chapterBtnTop}>
                          <span className={styles.chapterNumBadge}>פרק {ch.num}</span>
                          <span className={styles.chapterScorePill}>{sc.score} / {sc.total} ✓</span>
                        </div>
                        <div className={styles.chapterBtnTitle}>{ch.title}</div>
                        <div className={styles.chapterBtnSub}>{ch.subtitle}</div>
                      </button>
                    );
                  })}
                </div>
              ) : !chaptersExpanded ? (
                <div className={styles.chapterCompactStrip}>
                  {CHAPTER_META.map((ch) => {
                    const isActive = activeChapter === ch.id;
                    const sc = chapterScores[ch.id];
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        aria-current={isActive ? "page" : undefined}
                        className={`${styles.chapterPillBtn} ${isActive ? styles.chapterPillBtnActive : ""}`}
                        onClick={() => setActiveChapter(ch.id)}
                        title={ch.subtitle}
                      >
                        <span className={styles.chapterPillNum}>פרק {ch.num}</span>
                        <span>{ch.title.split(",")[0]}</span>
                        <span style={{ opacity: 0.75, fontSize: "0.74rem" }}>{sc.score}/{sc.total}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {CHAPTER_STAGES.map((stage) => (
                    <div key={stage.stageId}>
                      <div style={{ fontSize: "0.79rem", fontWeight: 800, color: "#7dd3fc", marginBottom: 6 }}>
                        {stage.label}
                      </div>
                      <div className={styles.chapterGrid}>
                        {stage.chapters.map((chId) => {
                          const ch = CHAPTER_META.find((m) => m.id === chId)!;
                          const isActive = activeChapter === ch.id;
                          const sc = chapterScores[ch.id];
                          return (
                            <button
                              key={ch.id}
                              type="button"
                              aria-current={isActive ? "page" : undefined}
                              className={`${styles.chapterBtn} ${isActive ? styles.chapterBtnActive : ""}`}
                              onClick={() => {
                                setActiveChapter(ch.id);
                                setChaptersExpanded(false);
                              }}
                            >
                              <div className={styles.chapterBtnTop}>
                                <span className={styles.chapterNumBadge}>פרק {ch.num}</span>
                                <span className={styles.chapterScorePill}>{sc.score} / {sc.total} ✓</span>
                              </div>
                              <div className={styles.chapterBtnTitle}>{ch.title}</div>
                              <div className={styles.chapterBtnSub}>{ch.subtitle}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </nav>
          )}
        </header>

        {/* BODY VIEW BY MODE */}
        {hubMode === "chapters" && (
          <>
            {activeChapter === "electrostatics" ? (
              <ChargesFieldsTutor
                key={`electrostatics-${chapterTabState.nonce}`}
                initialTab={chapterTabState.tab}
              />
            ) : (
              <TheoryChapterView
                key={`${activeChapter}-${chapterTabState.nonce}`}
                chapter={CHAPTER_DEFS[activeChapter]}
                initialTab={chapterTabState.tab}
              />
            )}
            <nav
              aria-label="ניווט בין פרקי תורת החשמל"
              className={styles.hubChapterFooterNav}
            >
              {prevChapterMeta ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveChapter(prevChapterMeta.id);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  style={{
                    background: "#f1f5f9",
                    color: "#0f172a",
                    border: "1px solid #cbd5e1",
                    borderRadius: 10,
                    padding: "8px 14px",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  → פרק {prevChapterMeta.num}: {prevChapterMeta.title}
                </button>
              ) : (
                <span style={{ color: "#64748b", fontSize: "0.86rem", fontWeight: 700 }}>
                  תחילת מסלול תורת החשמל
                </span>
              )}
              <span style={{ color: "#0369a1", fontSize: "0.86rem", fontWeight: 800 }}>
                פרק {currentChapterIndex + 1} מתוך {CHAPTER_META.length}
              </span>
              {nextChapterMeta ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveChapter(nextChapterMeta.id);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  style={{
                    background: "#0284c7",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: 10,
                    padding: "8px 14px",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  המשך לפרק {nextChapterMeta.num}: {nextChapterMeta.title} ←
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setHubMode("exam");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  style={{
                    background: "#059669",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: 10,
                    padding: "8px 14px",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  סיום הפרקים — למבחן המסכם ⏱️ ←
                </button>
              )}
            </nav>
          </>
        )}

        {hubMode === "syllabus" && (
          <OrganizedSyllabusPanel
            onOpenTopic={(chapterId, tab) => {
              setActiveChapter(chapterId);
              setChapterTabState((prev) => ({ tab, nonce: prev.nonce + 1 }));
              setHubMode("chapters");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {hubMode === "four-steps" && <FourStepPracticePanel chapterId="all" />}

        {hubMode === "dynamic" && <DynamicPracticePanel />}

        {hubMode === "multimeter" && <VirtualMultimeterLab />}

        {hubMode === "exam" && (
          <>
            <ExamStrategyPanel />
            <section
            style={{
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: 20,
              padding: 22,
              boxShadow: "0 8px 24px rgba(15,23,42,0.08)",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div>
                <h2 style={{ margin: "0 0 4px 0", fontSize: "1.25rem" }}>⏱️ מבחן מסכם משולב (כל 9 פרקי תורת החשמל)</h2>
                <p style={{ margin: 0, color: "#475569", fontSize: "0.92rem" }}>
                  9 שאלות מפתח (שאלה מכל פרק) עם טיימר של 10 דקות לבדיקת מוכנות מלאה.
                </p>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span
                  dir="ltr"
                  style={{
                    background: "#0f172a",
                    color: examSecondsLeft < 60 ? "#fb7185" : "#38bdf8",
                    padding: "8px 14px",
                    borderRadius: 12,
                    fontWeight: 900,
                    fontSize: "1.05rem",
                  }}
                >
                  {Math.floor(examSecondsLeft / 60)}:{String(examSecondsLeft % 60).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setExamStarted(true);
                    setExamSubmitted(false);
                    setExamAnswers({});
                    setExamSecondsLeft(600);
                  }}
                  style={{
                    background: "#0284c7",
                    color: "#fff",
                    border: "none",
                    borderRadius: 10,
                    padding: "9px 16px",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  {examStarted ? "התחל מחדש" : "התחל מבחן"}
                </button>
              </div>
            </div>

            {examStarted && (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {EXAM_POOL.map((item, idx) => {
                  const pick = examAnswers[item.id];
                  return (
                    <div
                      key={item.id}
                      style={{
                        border: "1px solid #cbd5e1",
                        borderRadius: 14,
                        padding: 16,
                        background: "#f8fafc",
                      }}
                    >
                      <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "#0369a1", marginBottom: 4 }}>
                        {item.ch} • שאלה {idx + 1} מתוך {EXAM_POOL.length}
                      </div>
                      <div style={{ fontWeight: 800, marginBottom: 10 }}>{item.q}</div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 8 }}>
                        {item.opts.map((opt, optIdx) => {
                          const isSelected = pick === optIdx;
                          const isRight = optIdx === item.correct;
                          let bg = "#ffffff";
                          let border = "#cbd5e1";
                          if (examSubmitted) {
                            if (isRight) {
                              bg = "#ecfdf5";
                              border = "#10b981";
                            } else if (isSelected) {
                              bg = "#fff1f2";
                              border = "#f43f5e";
                            }
                          } else if (isSelected) {
                            bg = "#e0f2fe";
                            border = "#0284c7";
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={examSubmitted}
                              onClick={() => setExamAnswers((prev) => ({ ...prev, [item.id]: optIdx }))}
                              style={{
                                background: bg,
                                border: `2px solid ${border}`,
                                borderRadius: 10,
                                padding: "10px 12px",
                                textAlign: "right",
                                fontWeight: 700,
                                cursor: examSubmitted ? "default" : "pointer",
                              }}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {!examSubmitted ? (
                  <button
                    type="button"
                    onClick={() => setExamSubmitted(true)}
                    style={{
                      background: "#059669",
                      color: "#fff",
                      border: "none",
                      borderRadius: 12,
                      padding: "13px 20px",
                      fontWeight: 900,
                      fontSize: "1rem",
                      cursor: "pointer",
                    }}
                  >
                    ✅ הגש מבחן ובדוק ציון
                  </button>
                ) : (
                  <div
                    style={{
                      background: "#ecfdf5",
                      border: "2px solid #10b981",
                      borderRadius: 14,
                      padding: 16,
                      fontWeight: 900,
                      color: "#065f46",
                      fontSize: "1.08rem",
                    }}
                  >
                    ציון סופי במבחן המסכם: {examScore} / {EXAM_POOL.length} (
                    {Math.round((examScore / EXAM_POOL.length) * 100)}%)
                  </div>
                )}
              </div>
            )}
          </section>
          </>
        )}

        <aside className={styles.hubSafetyNote}>
          <strong>הערת בטיחות:</strong> הלומדה והסימולציות מיועדות ללימוד עיוני ותרגול חישובי בלבד.
          אין לבצע מדידות, חיבורים או עבודה במתקן חשמלי חי ללא הכשרה, רישיון והשגחה מוסמכת.
        </aside>
      </div>
    </main>
  );
}
