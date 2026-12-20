"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import {
  Activity, ArrowLeft, ArrowUpLeft, BookOpen, CheckCircle2, CircuitBoard,
  GraduationCap, Layers3, Play, Sparkles, Target, TrendingUp, Zap
} from "lucide-react";
import { subjectCatalog, subjectCategories } from "../lib/subject-catalog";
import { curriculum } from "../lib/curriculum";
import { chooseNextExercise } from "../lib/learning";
import { countCompletedSubjectUnits } from "../lib/subject-progress";
import { summarizeOverallElectricalTheory } from "../lib/electrical-theory-progress";
import { summarizeExamJournal } from "../lib/licensing-exam";
import { summarizeFlashcards } from "../lib/flashcards";
import { computeLicensingReadiness } from "../lib/readiness";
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

  const attempts = Object.values(learning.stats).reduce((sum, item) => sum + item.attempts, 0);
  const correct = Object.values(learning.stats).reduce((sum, item) => sum + item.correct, 0);
  const accuracy = attempts ? Math.round((correct / attempts) * 100) : 0;
  const mathPercent = Math.round((learning.completed.length / Math.max(1, curriculum.length)) * 100);
  const subjectPercent = Math.round((completedUnits / Math.max(1, totalUnits)) * 100);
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
    journalSummary.totalAttempts > 0 ||
    flashcardsSummary.mastered > 0;
  const allMathDone = learning.completed.length >= curriculum.length;

  return (
    <main className="homeDashboard" dir="rtl">
      <section className="homeWelcome">
        <div className="homeWelcomeCopy">
          <div className="homeEyebrow"><Sparkles size={15} /> סביבת הלמידה של ספארקי</div>
          <h1>{hasStarted ? "טוב שחזרת!" : "מתחילים מהבסיס,"}<br /><span>{hasStarted ? "ממשיכים להתקדם." : "ומתקדמים עד שמבינים."}</span></h1>
          <p>כל מסלול הלימוד שלך במקום אחד. בוחרים נושא, לומדים בקצב שלך ורואים איך המתמטיקה מתחברת לעולם החשמל.</p>
          <div className="homeHeroActions">
            <Link className="homePrimaryAction" href="/math"><Play size={17} fill="currentColor" /> {hasStarted ? "להמשיך לתרגול" : "להתחיל ללמוד"}</Link>
            <Link className="homeSecondaryAction" href="/electrical-theory?mode=four-steps">🔤 שיטת 4 הצעדים (מצא את האותיות)</Link>
            <Link className="homeSecondaryAction" href="/electrical-theory">ללומדת תורת החשמל (9 פרקים) <ArrowLeft size={17} /></Link>
            <Link className="homeSecondaryAction" href="/exam-prep">🏅 הכנה לרישוי חשמלאי מוסמך</Link>
          </div>
        </div>
        <div className="homeWelcomeVisual" aria-hidden="true">
          <div className="homeVisualRing ringOuter" />
          <div className="homeVisualRing ringInner" />
          <div className="homeVisualBolt"><Zap size={66} fill="currentColor" strokeWidth={1.4} /></div>
          <span className="homeVisualChip chipTop"><CheckCircle2 size={14} /> לומדים</span>
          <span className="homeVisualChip chipBottom"><Activity size={14} /> מתקדמים</span>
          <span className="homeVisualDot dotOne" /><span className="homeVisualDot dotTwo" />
        </div>
        <div className="homeWelcomeFoot"><span>⚡</span> אין מבחן כניסה. אין לחץ. מתקדמים צעד אחד בכל פעם — עם חיפוש מהיר (Ctrl+K) ומחשבון חשמלאי (Alt+C).</div>
      </section>

      <HomeGridCanvas />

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
          </div>
        </div>
        <Link className="homeReadinessBtn" href={readiness.nextActionHref}>
          בצע עכשיו <ArrowLeft size={16} />
        </Link>
      </section>

      <section className="homeContinue" aria-labelledby="homeContinueTitle">
        <div className="homeContinueIcon"><BookOpen size={23} /></div>
        <div className="homeContinueCopy">
          <span className="homeSectionKicker">{hasStarted ? "הצעד הבא שלך" : "מתחילים כאן"}</span>
          <h2 id="homeContinueTitle">{allMathDone ? "סיימת את מסלול התרגול הנוכחי!" : nextExercise?.title ?? "התרגול מחכה לך"}</h2>
          <p>{allMathDone ? "אפשר לחזור על נושאים, לחזק נקודות חלשות או להמשיך למקצועות החשמל." : nextExercise ? `נושא: ${nextExercise.topic} · תרגול קצר שממשיך מהשלב המתאים במסלול.` : "פתח את מסלול המתמטיקה והתחל ללמוד."}</p>
        </div>
        <Link className="homeContinueAction" href="/math">{allMathDone ? "למסלול המתמטיקה" : "כניסה לשיעור"} <ArrowLeft size={17} /></Link>
      </section>

      <section className="homeProgressSection">
        <div className="homeSectionHeading">
          <div><span className="homeSectionKicker">התמונה שלך</span><h2>ההתקדמות שלי</h2></div>
          <Link href="/progress">לכל הנתונים והגיבוי <ArrowLeft size={15} /></Link>
        </div>
        <div className="homeProgressGrid">
          <article className="homeProgressCard">
            <div className="homeProgressCardTop"><span className="homeProgressIcon blue"><Target size={19} /></span><span>מתמטיקה</span></div>
            <strong>{learning.completed.length}<small> / {curriculum.length}</small></strong>
            <div className="homeProgressTrack"><span style={{ width: `${mathPercent}%` }} /></div>
            <p>{mathPercent}% מהתרגילים הושלמו</p>
          </article>
          <article className="homeProgressCard">
            <div className="homeProgressCardTop"><span className="homeProgressIcon green"><GraduationCap size={19} /></span><span>מקצועות</span></div>
            <strong>{completedUnits}<small> / {totalUnits}</small></strong>
            <div className="homeProgressTrack"><span style={{ width: `${subjectPercent}%` }} /></div>
            <p>{subjectPercent}% מיחידות הלימוד הושלמו</p>
          </article>
          <article className="homeProgressCard">
            <div className="homeProgressCardTop"><span className="homeProgressIcon amber"><Zap size={19} /></span><span>תורת החשמל</span></div>
            <strong>{theorySummary.correctCount}<small> / {theorySummary.totalQuestions}</small></strong>
            <div className="homeProgressTrack"><span style={{ width: `${theorySummary.percentage}%` }} /></div>
            <p>{theorySummary.percentage}% שליטה ב-9 פרקי תורת החשמל</p>
          </article>
          <article className="homeProgressCard">
            <div className="homeProgressCardTop"><span className="homeProgressIcon violet"><TrendingUp size={19} /></span><span>דיוק במתמטיקה</span></div>
            <strong>{accuracy}%</strong>
            <div className="homeProgressTrack"><span style={{ width: `${accuracy}%` }} /></div>
            <p>{attempts} ניסיונות תרגול נרשמו</p>
          </article>
        </div>
      </section>

      <section className="homeExplore">
        <div className="homeSectionHeading">
          <div><span className="homeSectionKicker">כל הכלים שלך</span><h2>לאן ממשיכים?</h2></div>
          <p>בחר את סביבת הלמידה שמתאימה לך כרגע.</p>
        </div>
        <div className="homeExploreGrid">
          <Link href="/math" className="homeExploreCard math">
            <span className="homeExploreIcon"><BookOpen size={24} /></span><span className="homeExploreEyebrow">שלב 1 • בסיס מתמטי</span>
            <h3>מתמטיקה לחשמלאים</h3><p>חשבון, שברים, משוואות, חזקות, רמזים ומחברת פתרון מונפשת.</p>
            <span className="homeExploreLink">לכניסה לתרגול <ArrowLeft size={16} /></span>
          </Link>
          <Link href="/electrical-theory" className="homeExploreCard theory">
            <span className="homeExploreIcon"><Zap size={24} /></span><span className="homeExploreEyebrow">שלב 2 • תורת החשמל</span>
            <h3>לומדת תורת החשמל (9 פרקים)</h3><p>71 תרגילים פתורים, 17+ מעבדות Canvas, מחולל תרגילים, מולטימטר ומבחן מסכם.</p>
            <span className="homeExploreLink">לכניסה ללומדה <ArrowLeft size={16} /></span>
          </Link>
          <Link href="/subjects" className="homeExploreCard subjects">
            <span className="homeExploreIcon"><Layers3 size={24} /></span><span className="homeExploreEyebrow">שלב 3 • כל המקצועות</span>
            <h3>מקצועות ויחידות לימוד</h3><p>{subjectCatalog.length} מקצועות ({coreSubjects} ליבה), {totalUnits} יחידות מונפשות ו-{subjectCategories.length} תחומי סינון.</p>
            <span className="homeExploreLink">לפתיחת מפת הלימודים <ArrowLeft size={16} /></span>
          </Link>
          <Link href="/labs" className="homeExploreCard labs">
            <span className="homeExploreIcon"><CircuitBoard size={24} /></span><span className="homeExploreEyebrow">שלב 4 • התנסות מעשית</span>
            <h3>מעבדות וסימולטורים</h3><p>כל המעבדות המונפשות, איתור תקלות, פיקוד ומעגלי PLC במקום אחד.</p>
            <span className="homeExploreLink">לפתיחת המעבדות <ArrowLeft size={16} /></span>
          </Link>
        </div>
      </section>

      <section className="homeTrustNote">
        <div className="homeTrustIcon"><Zap size={20} /></div>
        <div><strong>הלמידה נשארת בשליטה שלך</strong><p>ההתקדמות נשמרת אוטומטית בדפדפן, וניתן לייצא ולשחזר גיבוי מלא בכל רגע ממסך ההתקדמות.</p></div>
        <Link href="/progress">מעקב וגיבוי <ArrowUpLeft size={16} /></Link>
      </section>
    </main>
  );
}
