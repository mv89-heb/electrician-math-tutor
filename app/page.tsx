"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import {
  Activity, ArrowLeft, ArrowUpLeft, Award, BookOpen, CheckCircle2, CircuitBoard,
  GraduationCap, Layers3, Play, Sparkles, Target, Zap
} from "lucide-react";
import { subjectCatalog, subjectCategories } from "../lib/subject-catalog";
import { curriculum } from "../lib/curriculum";
import { chooseNextExercise } from "../lib/learning";
import { countCompletedSubjectUnits } from "../lib/subject-progress";
import { summarizeOverallElectricalTheory } from "../lib/electrical-theory-progress";
import { LICENSING_QUESTION_BANK, summarizeExamJournal } from "../lib/licensing-exam";
import { summarizeFlashcards } from "../lib/flashcards";
import { computeLicensingReadiness } from "../lib/readiness";
import { ALL_TOPIC_EXERCISES } from "../lib/topic-exercise-bank";
import {
  ERROR_ANALYTICS_EVENT,
  ERROR_ANALYTICS_STORAGE_KEY,
  parseErrorAnalytics,
  summarizeErrorAnalytics,
  type ErrorLogEntry,
} from "../lib/error-analytics";
import { useExamJournal } from "../lib/exam-journal-store";
import { useFlashcardsProgress } from "../lib/flashcards-store";
import { useStudyStreak } from "../lib/user-preferences";
import { useElectricalTheoryProgress } from "../components/electrical-theory/useElectricalTheoryProgress";
import { useTopicBankProgress } from "../components/electrical-theory/useTopicBankProgress";
import { HomeGridCanvas } from "../components/SystemMotionCanvases";
import { useLearningProgress, useSubjectProgressStore } from "../lib/useSystemProgress";

const totalUnits = subjectCatalog.reduce((sum, subject) => sum + subject.units.length, 0);
const coreSubjects = subjectCatalog.filter((subject) => subject.status === "core").length;

const EMPTY_HOME_ERRORS: ErrorLogEntry[] = [];
let cachedHomeErrRaw: string | null | undefined;
let cachedHomeErrParsed: ErrorLogEntry[] = EMPTY_HOME_ERRORS;

function getHomeErrorsSnapshot(): ErrorLogEntry[] {
  try {
    const raw = window.localStorage.getItem(ERROR_ANALYTICS_STORAGE_KEY);
    if (raw !== cachedHomeErrRaw) {
      cachedHomeErrRaw = raw;
      cachedHomeErrParsed = parseErrorAnalytics(raw);
    }
    return cachedHomeErrParsed;
  } catch {
    return EMPTY_HOME_ERRORS;
  }
}

function subscribeHomeErrors(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(ERROR_ANALYTICS_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(ERROR_ANALYTICS_EVENT, listener);
  };
}

export default function HomePage() {
  const learning = useLearningProgress();
  const subjectProgress = useSubjectProgressStore();
  const theoryProgress = useElectricalTheoryProgress();
  const topicBankProgress = useTopicBankProgress();
  const examJournal = useExamJournal();
  const flashcardsProgress = useFlashcardsProgress();
  const streak = useStudyStreak();
  const errorLog = useSyncExternalStore(
    subscribeHomeErrors,
    getHomeErrorsSnapshot,
    () => EMPTY_HOME_ERRORS,
  );
  const errorSummary = useMemo(() => summarizeErrorAnalytics(errorLog), [errorLog]);

  const completedUnits = useMemo(
    () => countCompletedSubjectUnits(subjectProgress.completedUnitIds),
    [subjectProgress.completedUnitIds],
  );
  const theorySummary = useMemo(
    () => summarizeOverallElectricalTheory(theoryProgress),
    [theoryProgress],
  );
  const journalSummary = useMemo(() => summarizeExamJournal(examJournal), [examJournal]);
  const flashcardsSummary = useMemo(() => summarizeFlashcards(flashcardsProgress), [flashcardsProgress]);

  const nextExercise = useMemo(() => {
    if (!curriculum.length) return null;
    const index = chooseNextExercise(curriculum, learning);
    return curriculum[index] ?? curriculum[0];
  }, [learning]);

  const mathPercent = Math.round((learning.completed.length / Math.max(1, curriculum.length)) * 100);
  const subjectPercent = Math.round((completedUnits / Math.max(1, totalUnits)) * 100);
  const topicBankSolved = topicBankProgress.solvedIds.length;
  const topicBankPct = Math.round((topicBankSolved / Math.max(1, ALL_TOPIC_EXERCISES.length)) * 100);
  const readiness = useMemo(
    () =>
      computeLicensingReadiness({
        theoryPct: theorySummary.percentage,
        examAvgPct: journalSummary.averagePercentage,
        examAttempts: journalSummary.totalAttempts,
        flashcardsPct: flashcardsSummary.percentage,
        unitsPct: subjectPercent,
        mathPct: mathPercent,
        weakTopic: journalSummary.weakTopics[0] ?? null,
        topErrorTag: errorSummary.topTag
          ? {
              shortHe: errorSummary.topTag.meta.shortHe,
              percentage: errorSummary.topTag.percentage,
              adviceHe: errorSummary.topTag.meta.adviceHe,
            }
          : null,
      }),
    [
      theorySummary.percentage,
      journalSummary.averagePercentage,
      journalSummary.totalAttempts,
      journalSummary.weakTopics,
      flashcardsSummary.percentage,
      subjectPercent,
      mathPercent,
      errorSummary.topTag,
    ],
  );
  const hasStarted =
    learning.attempts > 0 ||
    completedUnits > 0 ||
    theorySummary.answeredCount > 0 ||
    topicBankSolved > 0 ||
    journalSummary.totalAttempts > 0 ||
    flashcardsSummary.mastered > 0;
  const allMathDone = learning.completed.length >= curriculum.length;

  return (
    <main className="homeDashboard" dir="rtl">
      <section className="homeWelcome">
        <div className="homeWelcomeCopy">
          <div className="homeEyebrow"><Sparkles size={15} /> סביבת הלמידה של ספארקי • מאגר 8.1</div>
          <h1>{hasStarted ? "טוב שחזרת!" : "מתחילים מהבסיס,"}<br /><span>{hasStarted ? "לומדים בצורה מסודרת." : "מבינים לעומק ומוכנים לרישוי."}</span></h1>
          <p>
            כל המסלול מסודר לפי שלבים ברורים: אנלוגיות חיות מהחיים, 450 תרגילים בתורת החשמל ו-500 שאלות
            מותאמות למאגר משרד העבודה גרסה 8.1 — במצב אמריקאיות + פתוח.
          </p>
          <div className="homeHeroActions">
            <Link className="homePrimaryAction" href="/electrical-theory">
              <Play size={17} fill="currentColor" /> {hasStarted ? "להמשיך ללמוד (תורת החשמל)" : "להתחיל ללמוד — תורת החשמל"}
            </Link>
            <Link className="homeSecondaryAction" href="/playground">
              🎮 מגרש משחקים (דמויות חיות!)
            </Link>
            <Link className="homeSecondaryAction" href="/exam-prep">
              🏅 הכנה לרישוי (מאגר 8.1)
            </Link>
            <Link className="homeSecondaryAction" href="/math">
              📐 מתמטיקה לחשמל <ArrowLeft size={16} />
            </Link>
          </div>
        </div>
        <div className="homeWelcomeVisual" aria-hidden="true">
          <div className="homeVisualRing ringOuter" />
          <div className="homeVisualRing ringInner" />
          <div className="homeVisualBolt"><Zap size={56} fill="currentColor" strokeWidth={1.4} /></div>
          <span className="homeVisualChip chipTop"><CheckCircle2 size={14} /> אנלוגיות חיות</span>
          <span className="homeVisualChip chipBottom"><Activity size={14} /> 950 תרגילים</span>
          <span className="homeVisualDot dotOne" /><span className="homeVisualDot dotTwo" />
        </div>
        <div className="homeWelcomeFoot">
          <span>⚡</span> קיצורי נוחות ללמידה: חיפוש מהיר (Ctrl+K) • מחשבון חשמלאי (Alt+C) • מצב מיקוד ומסך רחב (Alt+F).
        </div>
      </section>

      {/* UNIFIED LICENSING READINESS + DAILY STREAK BANNER */}
      <section className="homeReadinessBanner" aria-label="מד מוכנות לרישוי חשמלאי מוסמך">
        <div
          className="homeReadinessGauge"
          style={{ ["--readiness-deg" as string]: `${Math.round(readiness.score * 3.6)}deg` }}
          dir="ltr"
          aria-label={`מוכנות משוקללת: ${readiness.score}%`}
        >
          {readiness.score}%
        </div>
        <div className="homeReadinessCopy">
          <span className="homeSectionKicker" style={{ color: "#7dd3fc" }}>
            מד מוכנות משוקלל לחשמלאי מוסמך • {readiness.levelLabel}
          </span>
          <h2>הצעד הבא המומלץ שלך: {readiness.nextActionTitle}</h2>
          <p>{readiness.nextActionDesc}</p>
          <div className="homeReadinessMeta">
            <span className="homeStreakPill">
              🔥 רצף למידה: {streak.currentStreak} {streak.currentStreak === 1 ? "יום" : "ימים"}
            </span>
            <span className="homeStreakPill" style={{ background: "rgba(56,189,248,.16)", borderColor: "rgba(56,189,248,.4)", color: "#7dd3fc" }}>
              🃏 כרטיסיות: {flashcardsSummary.mastered}/{flashcardsSummary.total}
            </span>
            <span className="homeStreakPill" style={{ background: "rgba(45,212,191,.16)", borderColor: "rgba(45,212,191,.4)", color: "#5eead4" }}>
              📝 בנק תרגילים: {topicBankSolved}/{ALL_TOPIC_EXERCISES.length}
            </span>
          </div>
        </div>
        <Link className="homeReadinessBtn" href={readiness.nextActionHref}>
          בצע עכשיו <ArrowLeft size={16} />
        </Link>
      </section>

      {/* CLEAR 5-STAGE STUDY PATH */}
      <section className="homeExplore" style={{ marginTop: 26 }}>
        <div className="homeSectionHeading">
          <div><span className="homeSectionKicker">מסלול הלימוד המסודר</span><h2>בוחרים שלב ומתחילים ללמוד</h2></div>
          <p>מומלץ להתקדם לפי הסדר — או לקפוץ ישירות לנושא שצריך לחזק.</p>
        </div>
        <div className="homeExploreGrid">
          <Link href="/math" className="homeExploreCard math">
            <span className="homeExploreIcon"><BookOpen size={22} /></span><span className="homeExploreEyebrow">שלב 1 • בסיס מתמטי</span>
            <h3>מתמטיקה לחשמלאים</h3><p>חשבון, שברים, משוואות, חזקות, רמזים ומחברת פתרון אינטראקטיבית.</p>
            <span className="homeExploreLink">לכניסה לתרגול <ArrowLeft size={15} /></span>
          </Link>
          <Link href="/electrical-theory" className="homeExploreCard theory">
            <span className="homeExploreIcon"><Zap size={22} /></span><span className="homeExploreEyebrow">שלב 2 • תורת החשמל</span>
            <h3>9 פרקים + אנלוגיות + 450 תרגילים</h3><p>מעבדת אנלוגיה חיה לכל נושא, 50 תרגילים מדורגים (אמריקאיות + פתוח), שיטת 4 הצעדים ומחברת פתרון.</p>
            <span className="homeExploreLink">לכניסה ללומדה <ArrowLeft size={15} /></span>
          </Link>
          <Link href="/exam-prep" className="homeExploreCard exam">
            <span className="homeExploreIcon"><Award size={22} /></span><span className="homeExploreEyebrow">שלב 3 • מבחן הרישוי (8.1)</span>
            <h3>הכנה לרישוי ({LICENSING_QUESTION_BANK.length} שאלות)</h3><p>10 נושאים לפי מאגר 8.1 (50 לכל נושא), אנלוגיות, תרגול גם-וגם, Quick 10, שרטוט, לוחות וחיווט.</p>
            <span className="homeExploreLink">למרכז הרישוי <ArrowLeft size={15} /></span>
          </Link>
          <Link href="/subjects" className="homeExploreCard subjects">
            <span className="homeExploreIcon"><Layers3 size={22} /></span><span className="homeExploreEyebrow">שלב 4 • כל המקצועות</span>
            <h3>{subjectCatalog.length} מקצועות ({totalUnits} יחידות)</h3><p>{coreSubjects} מקצועות ליבה ו-{subjectCategories.length} תחומים עם שיעורים מונפשים, תרחישי שטח וסימולטור PLC.</p>
            <span className="homeExploreLink">למפת הלימודים <ArrowLeft size={15} /></span>
          </Link>
          <Link href="/labs" className="homeExploreCard labs">
            <span className="homeExploreIcon"><CircuitBoard size={22} /></span><span className="homeExploreEyebrow">שלב 5 • תרגול מעשי</span>
            <h3>מעבדות וסימולטורים</h3><p>קטלוג מרוכז עם סינון וחיפוש של כל המעבדות המונפשות, מולטימטר, חיווט ובונה לוחות.</p>
            <span className="homeExploreLink">לפתיחת המעבדות <ArrowLeft size={15} /></span>
          </Link>
        </div>
      </section>

      <section className="homeProgressSection">
        <div className="homeSectionHeading">
          <div><span className="homeSectionKicker">תמונת מצב מהירה</span><h2>ההתקדמות שלי</h2></div>
          <Link href="/progress">לכל הנתונים, תוכנית הלימוד והגיבוי <ArrowLeft size={15} /></Link>
        </div>
        <div className="homeProgressGrid">
          <article className="homeProgressCard">
            <div className="homeProgressCardTop"><span className="homeProgressIcon amber"><Zap size={18} /></span><span>תורת החשמל (9 פרקים)</span></div>
            <strong>{theorySummary.percentage}%</strong>
            <div className="homeProgressTrack"><span style={{ width: `${theorySummary.percentage}%` }} /></div>
            <p>{theorySummary.correctCount}/{theorySummary.totalQuestions} שאלות • {topicBankSolved}/{ALL_TOPIC_EXERCISES.length} בבנק ({topicBankPct}%)</p>
          </article>
          <article className="homeProgressCard">
            <div className="homeProgressCardTop"><span className="homeProgressIcon green"><GraduationCap size={18} /></span><span>מקצועות ({totalUnits} יחידות)</span></div>
            <strong>{completedUnits}<small> / {totalUnits}</small></strong>
            <div className="homeProgressTrack"><span style={{ width: `${subjectPercent}%` }} /></div>
            <p>{subjectPercent}% מיחידות הלימוד הושלמו</p>
          </article>
          <article className="homeProgressCard">
            <div className="homeProgressCardTop"><span className="homeProgressIcon blue"><Target size={18} /></span><span>מתמטיקה לחשמל</span></div>
            <strong>{learning.completed.length}<small> / {curriculum.length}</small></strong>
            <div className="homeProgressTrack"><span style={{ width: `${mathPercent}%` }} /></div>
            <p>{allMathDone ? "כל התרגילים הושלמו!" : `הבא: ${nextExercise?.topic ?? "בסיס"}`}</p>
          </article>
          <article className="homeProgressCard">
            <div className="homeProgressCardTop"><span className="homeProgressIcon teal"><Award size={18} /></span><span>סימולציות רישוי 8.1</span></div>
            <strong>{journalSummary.totalAttempts > 0 ? `${journalSummary.averagePercentage}%` : "—"}</strong>
            <div className="homeProgressTrack"><span style={{ width: `${journalSummary.averagePercentage}%` }} /></div>
            <p>{journalSummary.totalAttempts > 0 ? `${journalSummary.totalAttempts} סימולציות ביומן` : "עדיין לא בוצעה סימולציה"}</p>
          </article>
        </div>
      </section>

      <div style={{ marginTop: 22 }}>
        <HomeGridCanvas />
      </div>

      <section className="homeTrustNote">
        <div className="homeTrustIcon"><Zap size={20} /></div>
        <div><strong>הלמידה נשמרת אוטומטית</strong><p>ההתקדמות נשמרת בדפדפן וניתנת לגיבוי JSON או סנכרון ענן מאובטח ממסך ההתקדמות.</p></div>
        <Link href="/progress">מעקב וגיבוי <ArrowUpLeft size={16} /></Link>
      </section>
    </main>
  );
}
