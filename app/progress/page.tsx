"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  GraduationCap,
  Layers3,
  RotateCcw,
  Target,
  TrendingUp,
  Upload,
  Zap,
} from "lucide-react";
import { curriculum } from "../../lib/curriculum";
import { countCompletedSubjectUnits } from "../../lib/subject-progress";
import { subjectCatalog } from "../../lib/subject-catalog";
import {
  ELECTRICAL_THEORY_CHAPTERS,
  summarizeChapterProgress,
  summarizeOverallElectricalTheory,
} from "../../lib/electrical-theory-progress";
import { summarizeExamJournal } from "../../lib/licensing-exam";
import { useExamJournal } from "../../lib/exam-journal-store";
import { useElectricalTheoryProgress } from "../../components/electrical-theory/useElectricalTheoryProgress";
import { useTopicBankProgress } from "../../components/electrical-theory/useTopicBankProgress";
import { ALL_TOPIC_EXERCISES } from "../../lib/topic-exercise-bank";
import { ProgressEnergyCanvas } from "../../components/SystemMotionCanvases";
import { CloudSyncCard } from "../../components/CloudSyncCard";
import { PwaInstallButton } from "../../components/PwaInstallButton";
import { StudyPlanCard } from "../../components/StudyPlanCard";
import { LICENSED_FLASHCARDS } from "../../lib/flashcards";
import { useFlashcardsProgress } from "../../lib/flashcards-store";
import {
  notifyAllSystemProgressStores,
  useLearningProgress,
  useSubjectProgressStore,
} from "../../lib/useSystemProgress";
import {
  clearErrorAnalytics,
  ERROR_ANALYTICS_EVENT,
  ERROR_ANALYTICS_STORAGE_KEY,
  parseErrorAnalytics,
  summarizeErrorAnalytics,
  type ErrorLogEntry,
} from "../../lib/error-analytics";
import {
  FULL_EXAM_HISTORY_EVENT,
  FULL_EXAM_HISTORY_KEY,
  parseFullExamHistory,
  type FullExamHistoryEntry,
} from "../../lib/full-exam-50";
import {
  applySystemBackup,
  clearAllSystemProgress,
  createSystemBackup,
  parseSystemBackupJson,
} from "../../lib/system-backup";

const EMPTY_ERROR_LOG: ErrorLogEntry[] = [];
const EMPTY_EXAM50_HISTORY: FullExamHistoryEntry[] = [];
let cachedErrorLogRaw: string | null | undefined;
let cachedErrorLogParsed: ErrorLogEntry[] = EMPTY_ERROR_LOG;
let cachedExam50Raw: string | null | undefined;
let cachedExam50Parsed: FullExamHistoryEntry[] = EMPTY_EXAM50_HISTORY;

function getExam50HistorySnapshot(): FullExamHistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(FULL_EXAM_HISTORY_KEY);
    if (raw !== cachedExam50Raw) {
      cachedExam50Raw = raw;
      cachedExam50Parsed = parseFullExamHistory(raw);
    }
    return cachedExam50Parsed;
  } catch {
    return EMPTY_EXAM50_HISTORY;
  }
}

function subscribeExam50History(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(FULL_EXAM_HISTORY_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(FULL_EXAM_HISTORY_EVENT, listener);
  };
}

function getErrorLogSnapshot(): ErrorLogEntry[] {
  try {
    const raw = window.localStorage.getItem(ERROR_ANALYTICS_STORAGE_KEY);
    if (raw !== cachedErrorLogRaw) {
      cachedErrorLogRaw = raw;
      cachedErrorLogParsed = parseErrorAnalytics(raw);
    }
    return cachedErrorLogParsed;
  } catch {
    return EMPTY_ERROR_LOG;
  }
}

function subscribeErrorLog(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(ERROR_ANALYTICS_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(ERROR_ANALYTICS_EVENT, listener);
  };
}

export default function ProgressPage() {
  const learning = useLearningProgress();
  const subjectProgress = useSubjectProgressStore();
  const theoryProgress = useElectricalTheoryProgress();
  const topicBankProgress = useTopicBankProgress();
  const examJournal = useExamJournal();
  const flashcardsProgress = useFlashcardsProgress();
  const masteredFlashcardsCount = Object.values(flashcardsProgress.statusById).filter(
    (st) => st === "mastered",
  ).length;
  const remainingFlashcards = Math.max(0, LICENSED_FLASHCARDS.length - masteredFlashcardsCount);
  const errorLog = useSyncExternalStore(
    subscribeErrorLog,
    getErrorLogSnapshot,
    () => EMPTY_ERROR_LOG,
  );
  const exam50History = useSyncExternalStore(
    subscribeExam50History,
    getExam50HistorySnapshot,
    () => EMPTY_EXAM50_HISTORY,
  );
  const errorSummary = useMemo(() => summarizeErrorAnalytics(errorLog), [errorLog]);

  const [backupFeedback, setBackupFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const theorySummary = useMemo(
    () => summarizeOverallElectricalTheory(theoryProgress),
    [theoryProgress],
  );
  const journalSummary = useMemo(() => summarizeExamJournal(examJournal), [examJournal]);

  const completedSet = useMemo(
    () => new Set(subjectProgress.completedUnitIds),
    [subjectProgress.completedUnitIds],
  );

  const units = useMemo(
    () => countCompletedSubjectUnits(subjectProgress.completedUnitIds),
    [subjectProgress.completedUnitIds],
  );

  const totalUnits = subjectCatalog.reduce((n, s) => n + s.units.length, 0);
  const attempts = Object.values(learning.stats).reduce((n, s) => n + s.attempts, 0);
  const correct = Object.values(learning.stats).reduce((n, s) => n + s.correct, 0);
  const accuracy = attempts ? Math.round((correct / attempts) * 100) : 0;
  const mathPct = Math.round((learning.completed.length / Math.max(1, curriculum.length)) * 100);
  const unitsPct = Math.round((units / Math.max(1, totalUnits)) * 100);
  const topicBankSolved = topicBankProgress.solvedIds.length;

  function handleExportFullBackup() {
    try {
      const payload = createSystemBackup(window.localStorage);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sparky-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setBackupFeedback({
        kind: "ok",
        text: "קובץ הגיבוי המלא ירד בהצלחה (כולל תורת החשמל, בנק 450 התרגילים, מתמטיקה, 54 יחידות, יומן מבחני הרישוי וכרטיסיות השינון).",
      });
    } catch {
      setBackupFeedback({ kind: "err", text: "לא ניתן היה ליצור קובץ גיבוי בדפדפן זה." });
    }
  }

  function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseSystemBackupJson(String(reader.result ?? ""));
      if (!parsed.ok) {
        setBackupFeedback({ kind: "err", text: parsed.error });
        return;
      }
      applySystemBackup(window.localStorage, parsed.payload);
      notifyAllSystemProgressStores();
      setBackupFeedback({
        kind: "ok",
        text: "הגיבוי שוחזר בהצלחה! כל נתוני ההתקדמות בכל המערכת עודכנו.",
      });
    };
    reader.onerror = () => {
      setBackupFeedback({ kind: "err", text: "אירעה שגיאה בקריאת הקובץ שנבחר." });
    };
    reader.readAsText(file, "utf-8");
  }

  function handleFullReset() {
    clearAllSystemProgress(window.localStorage);
    notifyAllSystemProgressStores();
    setConfirmReset(false);
    setBackupFeedback({ kind: "ok", text: "כל נתוני ההתקדמות במערכת אופסו בהצלחה." });
  }

  return (
    <main className="progressPage" dir="rtl" style={{ paddingTop: 26 }}>
      <header className="progressHeader">
        <span><TrendingUp size={16} /> תמונת מצב אישית</span>
        <h1>ההתקדמות שלי</h1>
        <p>תוכנית לימודים לתאריך המבחן, מעקב שליטה ב-9 פרקי תורת החשמל, 10 נושאי הרישוי (8.1), 54 יחידות, ניתוח טעויות וגיבוי מלא.</p>
      </header>

      <nav className="studyFilterBar" aria-label="קפיצה מהירה במדורי ההתקדמות">
        <a className="studyFilterPill" href="#progress-metrics">📊 מדדים מהירים</a>
        <a className="studyFilterPill" href="#progress-plan-sync">📅 תוכנית לימוד וענן</a>
        <a className="studyFilterPill" href="#progress-tracks">🎯 מסלולים וטעויות</a>
        <a className="studyFilterPill" href="#etBreakdownHeading">⚡ 9 פרקי תורת החשמל</a>
        <a className="studyFilterPill" href="#subjectsBreakdownHeading">📚 17 מקצועות</a>
        <a className="studyFilterPill" href="#backupHeading">💾 גיבוי והתקנת PWA</a>
      </nav>

      <section id="progress-metrics" className="progressMetrics" style={{ marginTop: 14 }}>
        <article className="progressMetric">
          <span className="progressMetricIcon"><Zap size={20} /></span>
          <div><strong>{theorySummary.correctCount} / {theorySummary.totalQuestions}</strong><small>מבחני תורת החשמל • {topicBankSolved}/{ALL_TOPIC_EXERCISES.length} בבנק</small></div>
        </article>
        <article className="progressMetric">
          <span className="progressMetricIcon"><Target size={20} /></span>
          <div><strong>{learning.completed.length}</strong><small>תרגילי מתמטיקה שהושלמו</small></div>
        </article>
        <article className="progressMetric">
          <span className="progressMetricIcon"><GraduationCap size={20} /></span>
          <div><strong>{units} / {totalUnits}</strong><small>יחידות מקצועיות שהושלמו</small></div>
        </article>
        <article className="progressMetric">
          <span className="progressMetricIcon"><CheckCircle2 size={20} /></span>
          <div><strong>{accuracy}%</strong><small>דיוק במתמטיקה • {journalSummary.totalAttempts} סימולציות</small></div>
        </article>
      </section>

      <div id="progress-plan-sync" className="progressTopSplit">
        <StudyPlanCard
          remainingUnits={Math.max(0, totalUnits - units)}
          remainingFlashcards={remainingFlashcards}
          theoryPercentage={theorySummary.percentage}
          weakTopicTitleHe={journalSummary.weakTopics[0]?.shortTitle}
        />
        <CloudSyncCard />
      </div>

      <div style={{ marginTop: 18 }}>
        <ProgressEnergyCanvas theoryPct={theorySummary.percentage} mathPct={mathPct} unitsPct={unitsPct} />
      </div>

      <section id="progress-tracks" className="progressPanels" style={{ marginTop: 18 }}>
        <article className="progressPanelCard">
          <div className="progressPanelTitle">
            <span className="progressMetricIcon"><Zap size={19} /></span>
            <div><h2>לומדת תורת החשמל (9 פרקים)</h2><p>מעבדות אנלוגיה, בנק 450 תרגילים, DC, הספק, AC, תלת-פאזי, RC/RL, cos φ ושנאים</p></div>
          </div>
          <div className="progressBarTrack" role="progressbar" aria-label="התקדמות בתורת החשמל" aria-valuemin={0} aria-valuemax={100} aria-valuenow={theorySummary.percentage}>
            <span style={{ width: `${theorySummary.percentage}%` }} />
          </div>
          <div className="progressBarMeta">
            <strong>{theorySummary.percentage}% שליטה • {topicBankSolved}/{ALL_TOPIC_EXERCISES.length} בבנק</strong>
            <span>{theorySummary.correctCount} מתוך {theorySummary.totalQuestions} שאלות</span>
          </div>
          <Link href="/electrical-theory" className="progressAction">לכניסה ללומדת תורת החשמל <ArrowLeft size={16} /></Link>
        </article>

        <article className="progressPanelCard">
          <div className="progressPanelTitle">
            <span className="progressMetricIcon"><BookOpen size={19} /></span>
            <div><h2>מתמטיקה לחשמלאים</h2><p>התרגילים והנושאים במסלול המתמטיקה</p></div>
          </div>
          <div className="progressBarTrack" role="progressbar" aria-label="התקדמות במתמטיקה" aria-valuemin={0} aria-valuemax={100} aria-valuenow={mathPct}>
            <span style={{ width: `${mathPct}%` }} />
          </div>
          <div className="progressBarMeta">
            <strong>{mathPct}% הושלמו</strong>
            <span>{learning.completed.length} מתוך {curriculum.length} תרגילים</span>
          </div>
          <Link href="/math" className="progressAction">להמשך תרגול <ArrowLeft size={16} /></Link>
        </article>

        <article className="progressPanelCard">
          <div className="progressPanelTitle">
            <span className="progressMetricIcon"><GraduationCap size={19} /></span>
            <div><h2>מקצועות ויחידות לימוד</h2><p>התקדמות במסלול המקצועי</p></div>
          </div>
          <div className="progressBarTrack" role="progressbar" aria-label="התקדמות במקצועות" aria-valuemin={0} aria-valuemax={100} aria-valuenow={unitsPct}>
            <span style={{ width: `${unitsPct}%` }} />
          </div>
          <div className="progressBarMeta">
            <strong>{unitsPct}% הושלמו</strong>
            <span>{units} מתוך {totalUnits} יחידות</span>
          </div>
          <Link href="/subjects" className="progressAction">למפת המקצועות <ArrowLeft size={16} /></Link>
        </article>

        <article className="progressPanelCard">
          <div className="progressPanelTitle">
            <span className="progressMetricIcon"><Award size={19} /></span>
            <div>
              <h2>הכנה לרישוי חשמלאי מוסמך (מאגר 8.1)</h2>
              <p>יומן מבחני Quick 10 וסימולציות לפי 10 נושאי הרישוי (500 שאלות)</p>
            </div>
          </div>
          <div
            className="progressBarTrack"
            role="progressbar"
            aria-label="ממוצע במבחני רישוי"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={journalSummary.averagePercentage}
          >
            <span style={{ width: `${journalSummary.averagePercentage}%` }} />
          </div>
          <div className="progressBarMeta">
            <strong>
              {journalSummary.totalAttempts > 0
                ? `${journalSummary.averagePercentage}% ממוצע (${journalSummary.totalAttempts} סימולציות)`
                : "טרם בוצעו סימולציות"}
            </strong>
            <span>
              {journalSummary.weakTopics.length > 0
                ? `לחיזוק: ${journalSummary.weakTopics[0].shortTitle}`
                : "מוכן לתרגול Quick 10"}
            </span>
          </div>
          <Link href="/exam-prep?tab=journal" className="progressAction">
            ליומן המבחנים והכנה לרישוי <ArrowLeft size={16} />
          </Link>
        </article>

        <article className="progressPanelCard">
          <div className="progressPanelTitle">
            <span className="progressMetricIcon"><Target size={19} /></span>
            <div>
              <h2>📊 לוח מעקב טעויות אישי (לפי סוג טעות)</h2>
              <p>
                {errorSummary.topTag
                  ? `${errorSummary.topTag.percentage}% מהטעויות שלך הן ב-${errorSummary.topTag.meta.shortHe} (${errorSummary.total} טעויות תועדו)`
                  : "עדיין אין טעויות מתועדות — תרגל בשיטת 4 הצעדים או במבחן 50 השאלות והמערכת תזהה אוטומטית איפה נופלים."}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
            {errorSummary.rows.map((row) => (
              <div key={row.tag}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem", fontWeight: 700, marginBottom: 3 }}>
                  <span>{row.meta.labelHe}</span>
                  <span>{row.count} ({row.percentage}%)</span>
                </div>
                <div className="progressBarTrack" style={{ height: 8 }}>
                  <span style={{ width: `${row.percentage}%`, background: row.meta.color }} />
                </div>
              </div>
            ))}
          </div>

          {errorSummary.topTag && (
            <p style={{ fontSize: "0.85rem", margin: "0 0 10px", fontWeight: 700 }}>
              💡 המלצה ממוקדת: {errorSummary.topTag.meta.adviceHe}
            </p>
          )}

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <Link href="/electrical-theory?mode=four-steps" className="progressAction">
              תרגל בשיטת 4 הצעדים <ArrowLeft size={16} />
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              style={{
                background: "transparent",
                border: "1px solid #cbd5e1",
                borderRadius: 10,
                padding: "7px 12px",
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
                color: "inherit",
              }}
            >
              🖨️ הדפס דף הכנה אישי למבחן
            </button>
            {errorSummary.total > 0 && (
              <button
                type="button"
                onClick={clearErrorAnalytics}
                style={{
                  background: "transparent",
                  border: "1px solid #cbd5e1",
                  borderRadius: 10,
                  padding: "7px 12px",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  color: "inherit",
                }}
              >
                נקה היסטוריית טעויות
              </button>
            )}
          </div>
        </article>

        <article className="progressPanelCard">
          <div className="progressPanelTitle">
            <span className="progressMetricIcon"><Award size={19} /></span>
            <div>
              <h2>🏆 היסטוריית מבחני 50 שאלות (3 שעות)</h2>
              <p>
                {exam50History.length > 0
                  ? `בוצעו ${exam50History.length} מבחנים מלאים • ציון אחרון: ${exam50History[0].percentage}% (${exam50History[0].correct}/${exam50History[0].total})`
                  : "טרם הוגש מבחן 50 שאלות — התחל סימולציה מלאה כדי לעקוב אחר מגמת השיפור שלך."}
              </p>
            </div>
          </div>

          {exam50History.length > 0 && (
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 12px", display: "flex", flexDirection: "column", gap: 6 }}>
              {exam50History.slice(0, 5).map((item) => (
                <li
                  key={item.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 6,
                    fontSize: "0.84rem",
                    fontWeight: 700,
                    padding: "6px 10px",
                    borderRadius: 8,
                    border: "1px solid rgba(148,163,184,0.3)",
                  }}
                >
                  <span>
                    {item.percentage >= 80 ? "✅" : "📌"} {item.correct}/{item.total} ({item.percentage}%) • {item.elapsedMinutes} דק׳
                  </span>
                  <span>
                    {item.weakestChapter ? `לחיזוק: פרק ${item.weakestChapter}` : "שליטה מלאה"}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <Link href="/electrical-theory?mode=exam" className="progressAction">
            למבחן 50 השאלות ומבדק ללא רמזים <ArrowLeft size={16} />
          </Link>
        </article>
      </section>

      <section className="progressBreakdownSection" aria-labelledby="etBreakdownHeading">
        <div className="progressSectionHead">
          <div>
            <span className="homeSectionKicker">פירוט מלא • 9 פרקים</span>
            <h2 id="etBreakdownHeading">שליטה לפי פרקי תורת החשמל</h2>
          </div>
          <Link href="/electrical-theory?mode=exam" className="progressInlineLink">
            למבחן מסכם מתוזמן <ArrowLeft size={15} />
          </Link>
        </div>
        <div className="progressChapterGrid">
          {ELECTRICAL_THEORY_CHAPTERS.map((chapter) => {
            const summary = summarizeChapterProgress(theoryProgress, chapter.id);
            return (
              <Link
                key={chapter.id}
                href={`/electrical-theory?chapter=${chapter.id}`}
                className="progressChapterCard"
              >
                <div className="progressChapterTop">
                  <span className="progressChapterNum">פרק {chapter.number}</span>
                  <strong>{summary.percentage}%</strong>
                </div>
                <h3>{chapter.shortTitle}</h3>
                <div className="progressBarTrack">
                  <span style={{ width: `${summary.percentage}%` }} />
                </div>
                <small>{summary.correctCount} / {summary.totalQuestions} שאלות נכונות</small>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="progressBreakdownSection" aria-labelledby="subjectsBreakdownHeading">
        <div className="progressSectionHead">
          <div>
            <span className="homeSectionKicker">פירוט לפי מקצוע</span>
            <h2 id="subjectsBreakdownHeading"><Layers3 size={18} style={{ verticalAlign: "middle", marginLeft: 6 }} />התקדמות בכל מקצועות הקורס</h2>
          </div>
          <Link href="/subjects" className="progressInlineLink">
            לכל המקצועות <ArrowLeft size={15} />
          </Link>
        </div>
        <div className="progressSubjectsGrid">
          {subjectCatalog.map((subject) => {
            const done = subject.units.filter((u) => completedSet.has(`${subject.id}:${u.id}`)).length;
            const total = subject.units.length;
            const pct = Math.round((done / Math.max(1, total)) * 100);
            const nextUnit =
              subject.units.find((u) => !completedSet.has(`${subject.id}:${u.id}`)) ?? subject.units[0];
            return (
              <Link
                key={subject.id}
                href={nextUnit ? `/subjects/${subject.id}/${nextUnit.id}` : "/subjects"}
                className="progressSubjectCard"
              >
                <div className="progressChapterTop">
                  <strong>{subject.title}</strong>
                  <span>{done}/{total}</span>
                </div>
                <div className="progressBarTrack">
                  <span style={{ width: `${pct}%` }} />
                </div>
                <small>{done === total ? "המקצוע הושלם! לחץ לחזרה" : `הבא: ${nextUnit?.title ?? ""}`}</small>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="progressBackupPanel" aria-labelledby="backupHeading">
        <div>
          <strong id="backupHeading">גיבוי ושחזור מלא של כל המערכת (JSON)</strong>
          <p>שמור קובץ גיבוי אחד שכולל את תורת החשמל, מתמטיקה וכל 54 היחידות — והעבר בקלות בין מחשבים או דפדפנים.</p>
          {backupFeedback && (
            <p className={`progressBackupMsg ${backupFeedback.kind === "ok" ? "ok" : "err"}`} role="status">
              {backupFeedback.text}
            </p>
          )}
        </div>
        <div className="progressBackupActions">
          <button type="button" className="progressBackupBtn primary" onClick={handleExportFullBackup}>
            <Download size={16} /> ייצוא גיבוי מלא
          </button>
          <button type="button" className="progressBackupBtn" onClick={() => fileInputRef.current?.click()}>
            <Upload size={16} /> שחזור מקובץ
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            style={{ display: "none" }}
            aria-label="בחר קובץ גיבוי JSON"
          />
          {!confirmReset ? (
            <button type="button" className="progressBackupBtn danger" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={15} /> איפוס מלא
            </button>
          ) : (
            <div className="progressConfirmRow">
              <button type="button" className="progressBackupBtn dangerSolid" onClick={handleFullReset}>
                אשר איפוס כל הנתונים
              </button>
              <button type="button" className="progressBackupBtn" onClick={() => setConfirmReset(false)}>
                ביטול
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="progressBackupPanel" aria-labelledby="pwaInstallHeading">
        <div>
          <strong id="pwaInstallHeading">📱 התקנת ספארקי כאפליקציה בטלפון / מחשב (PWA)</strong>
          <p>עבודה מהירה מהמסך הראשי כולל תמיכה אופליין בתרגולים, בנוסחאון ובמחשבון הכבלים.</p>
        </div>
        <div className="progressBackupActions">
          <PwaInstallButton />
        </div>
      </section>

      <section className="progressFooter">
        <div><strong>ממשיכים בקצב שלך</strong><p>כל ההתקדמות נשמרת אוטומטית בדפדפן ומסתנכרנת בין כל מסכי המערכת בזמן אמת.</p></div>
        <Link href="/" className="progressHomeLink">חזרה למסך הבית <ArrowLeft size={16} /></Link>
      </section>
    </main>
  );
}
