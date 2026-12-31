"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowUpLeft,
  Award,
  CheckCircle2,
  Gamepad2,
  GraduationCap,
  MoonStar,
  Play,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { subjectCatalog } from "../lib/subject-catalog";
import { curriculum } from "../lib/curriculum";
import { countCompletedSubjectUnits } from "../lib/subject-progress";
import { summarizeOverallElectricalTheory } from "../lib/electrical-theory-progress";
import { LICENSING_QUESTION_BANK, summarizeExamJournal } from "../lib/licensing-exam";
import { summarizeFlashcards } from "../lib/flashcards";
import { computeLicensingReadiness } from "../lib/readiness";
import { ALL_TOPIC_EXERCISES } from "../lib/topic-exercise-bank";
import {
  buildDailyStudyPlan,
  STUDY_GOALS,
  type StudyGoalTrack,
} from "../lib/study-experience";
import {
  useLastStudyLocation,
  useMistakeBank,
  useStudyGoal,
  writeStudyGoal,
} from "../lib/study-experience-store";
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
  const goal = useStudyGoal();
  const mistakeBank = useMistakeBank();
  const lastStudy = useLastStudyLocation();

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

  const mathPercent = Math.round((learning.completed.length / Math.max(1, curriculum.length)) * 100);
  const subjectPercent = Math.round((completedUnits / Math.max(1, totalUnits)) * 100);
  const topicBankSolved = topicBankProgress.solvedIds.length;
  const topicBankPct = Math.round((topicBankSolved / Math.max(1, ALL_TOPIC_EXERCISES.length)) * 100);
  const licensingMistakesCount = mistakeBank.licensingIds.length;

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

  const activeGoalMeta = STUDY_GOALS[goal];
  const dailySteps = useMemo(
    () =>
      buildDailyStudyPlan({
        goal,
        mistakesCount: licensingMistakesCount,
        weakTopicTitleHe: journalSummary.weakTopics[0]?.shortTitle ?? null,
      }),
    [goal, licensingMistakesCount, journalSummary.weakTopics],
  );

  return (
    <main className="homeDashboard" dir="rtl">
      <section className="homeWelcome">
        <div className="homeWelcomeCopy">
          <div className="homeEyebrow"><Sparkles size={15} /> ספארקי • למידה אינטואיטיבית למאגר 8.1</div>
          <h1>
            {hasStarted ? "טוב שחזרת!" : "מתחילים מהבסיס,"}
            <br />
            <span>{hasStarted ? "לומדים 10 דקות ביום — בלי לחץ." : "מבינים במשחק ומוכנים למבחן."}</span>
          </h1>
          <p>
            בלי עומס ובלי ספרים יבשים: בוחרים מטרה, לומדים ב-4 צעדים פשוטים עם דמויות ואנלוגיות,
            ומתרגלים 950 שאלות מדורגות (גם אמריקאיות וגם פתוח).
          </p>
          <div className="homeHeroActions">
            <Link
              className="homePrimaryAction"
              href={hasStarted && lastStudy ? lastStudy.href : activeGoalMeta.primaryHref}
            >
              <Play size={17} fill="currentColor" />{" "}
              {hasStarted && lastStudy
                ? `המשך: ${lastStudy.labelHe}`
                : `להתחיל ללמוד — ${activeGoalMeta.titleHe}`}
            </Link>
            <Link className="homeSecondaryAction" href="/exam-eve">
              <MoonStar size={16} /> ערב לפני מבחן (30 דק׳)
            </Link>
            {licensingMistakesCount > 0 && (
              <Link className="homeSecondaryAction" href="/exam-prep?mode=mistakes">
                🎯 תרגל {licensingMistakesCount} טעויות שלי
              </Link>
            )}
          </div>
        </div>
        <div className="homeWelcomeVisual" aria-hidden="true">
          <div className="homeVisualRing ringOuter" />
          <div className="homeVisualRing ringInner" />
          <div className="homeVisualBolt"><Zap size={56} fill="currentColor" strokeWidth={1.4} /></div>
          <span className="homeVisualChip chipTop"><CheckCircle2 size={14} /> 10 דק׳ ביום</span>
          <span className="homeVisualChip chipBottom"><Activity size={14} /> מאגר 8.1</span>
          <span className="homeVisualDot dotOne" /><span className="homeVisualDot dotTwo" />
        </div>
        <div className="homeWelcomeFoot">
          <span>⚡</span> קיצורי מהירות: חיפוש (Ctrl+K) • מחשבון (Alt+C) • מצב מיקוד (Alt+F) • תשובה במקלדת (1–4).
        </div>
      </section>

      {/* 10-SECOND GOAL PICKER */}
      <section className="homeGoalStrip" aria-label="בחירת מסלול אישי">
        <div className="homeGoalHead">
          <strong>🧭 מה המטרה שלך כרגע? (מתאים אוטומטית את האימון היומי שלך)</strong>
          <span>אפשר להחליף בכל רגע בלחיצה</span>
        </div>
        <div className="homeGoalGrid" role="group" aria-label="בחירת מטרת למידה">
          {(Object.keys(STUDY_GOALS) as StudyGoalTrack[]).map((trackId) => {
            const meta = STUDY_GOALS[trackId];
            const isSelected = goal === trackId;
            return (
              <button
                key={trackId}
                type="button"
                className={`homeGoalBtn ${isSelected ? "active" : ""}`}
                aria-pressed={isSelected}
                onClick={() => writeStudyGoal(trackId)}
              >
                <strong>{meta.emoji} {meta.titleHe}</strong>
                <small>{meta.subtitleHe}</small>
              </button>
            );
          })}
        </div>
      </section>

      {/* DAILY 10-MINUTE GUIDED LOOP */}
      <section className="homeDailyCard" aria-label="האימון היומי שלך">
        <div className="homeDailyHead">
          <div>
            <h2>⚡ האימון היומי שלך — 10 דקות ממוקדות ({activeGoalMeta.titleHe})</h2>
            <p>3 משימות קצרות לפי הסדר כדי להתקדם כל יום בלי להתפזר.</p>
          </div>
          <Link className="homeReadinessBtn" href={dailySteps[0]?.href ?? "/electrical-theory"}>
            התחל שלב 1 עכשיו <ArrowLeft size={15} />
          </Link>
        </div>
        <div className="homeDailySteps">
          {dailySteps.map((step, idx) => (
            <Link key={step.id} href={step.href} className="homeDailyStep">
              <div className="homeDailyStepTop">
                <span>שלב {idx + 1} • {step.emoji}</span>
                <span>⏱️ {step.minutes} דק׳</span>
              </div>
              <strong>{step.titleHe}</strong>
              <p>{step.descHe}</p>
            </Link>
          ))}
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
          <h2>ההמלצה החכמה הבאה: {readiness.nextActionTitle}</h2>
          <p>{readiness.nextActionDesc}</p>
          <div className="homeReadinessMeta">
            <span className="homeStreakPill">
              🔥 רצף: {streak.currentStreak} {streak.currentStreak === 1 ? "יום" : "ימים"}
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

      {/* 4 CRYSTAL-CLEAR STUDY PILLARS */}
      <section className="homeExplore" style={{ marginTop: 26 }}>
        <div className="homeSectionHeading">
          <div><span className="homeSectionKicker">4 המדורים של ספארקי</span><h2>לאן נכנסים עכשיו?</h2></div>
          <p>כל החומר והכלים מאורגנים ב-4 אזורים ברורים — בלי ללכת לאיבוד.</p>
        </div>
        <div className="homeExploreGrid">
          <Link href="/playground" className="homeExploreCard math">
            <span className="homeExploreIcon"><Gamepad2 size={22} /></span><span className="homeExploreEyebrow">הבנה בכיף • 6 דמויות</span>
            <h3>מגרש משחקים לחשמל</h3><p>שחק עם וולט, אמפר, אוהם, קבל, סליל ופחת ב-6 משימות קצרות — וקפוץ ישר לשאלת 8.1.</p>
            <span className="homeExploreLink">למגרש המשחקים <ArrowLeft size={15} /></span>
          </Link>
          <Link href="/electrical-theory" className="homeExploreCard theory">
            <span className="homeExploreIcon"><Zap size={22} /></span><span className="homeExploreEyebrow">9 פרקים • 450 תרגילים</span>
            <h3>לומדת תורת החשמל</h3><p>מסלול 4 תחנות בכל פרק: אנלוגיה חיה ← נוסחאות ← 50 תרגילים (אמריקאי + פתוח) ← בוחן.</p>
            <span className="homeExploreLink">לפרקי הלימוד <ArrowLeft size={15} /></span>
          </Link>
          <Link href="/exam-prep" className="homeExploreCard exam">
            <span className="homeExploreIcon"><Award size={22} /></span><span className="homeExploreEyebrow">מאגר 8.1 • {LICENSING_QUESTION_BANK.length} שאלות</span>
            <h3>מבחן רישוי ושטיקים</h3><p>10 נושאי 8.1, דף שטיקים ומספרי ברזל, תרגול טעויות בלבד, Quick 10, שרטוט, לוחות וחיווט.</p>
            <span className="homeExploreLink">למרכז הרישוי <ArrowLeft size={15} /></span>
          </Link>
          <Link href="/subjects" className="homeExploreCard subjects">
            <span className="homeExploreIcon"><GraduationCap size={22} /></span><span className="homeExploreEyebrow">העמקה • {totalUnits} יחידות</span>
            <h3>כל מקצועות הקורס והמעבדות</h3><p>מתמטיקה, 17 מקצועות, סימולטור PLC וכל מעבדות ה-Canvas במקום מסודר אחד.</p>
            <span className="homeExploreLink">למפת היחידות <ArrowLeft size={15} /></span>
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
            <div className="homeProgressCardTop"><span className="homeProgressIcon amber"><Zap size={18} /></span><span>תורת החשמל</span></div>
            <strong>{theorySummary.percentage}%</strong>
            <div className="homeProgressTrack"><span style={{ width: `${theorySummary.percentage}%` }} /></div>
            <p>{topicBankSolved}/{ALL_TOPIC_EXERCISES.length} בבנק ({topicBankPct}%)</p>
          </article>
          <article className="homeProgressCard">
            <div className="homeProgressCardTop"><span className="homeProgressIcon green"><GraduationCap size={18} /></span><span>54 יחידות</span></div>
            <strong>{completedUnits}<small> / {totalUnits}</small></strong>
            <div className="homeProgressTrack"><span style={{ width: `${subjectPercent}%` }} /></div>
            <p>{subjectPercent}% הושלמו</p>
          </article>
          <article className="homeProgressCard">
            <div className="homeProgressCardTop"><span className="homeProgressIcon blue"><Target size={18} /></span><span>מתמטיקה</span></div>
            <strong>{learning.completed.length}<small> / {curriculum.length}</small></strong>
            <div className="homeProgressTrack"><span style={{ width: `${mathPercent}%` }} /></div>
            <p>{mathPercent}% מהבסיס הושלם</p>
          </article>
          <article className="homeProgressCard">
            <div className="homeProgressCardTop"><span className="homeProgressIcon teal"><Award size={18} /></span><span>רישוי 8.1</span></div>
            <strong>{journalSummary.totalAttempts > 0 ? `${journalSummary.averagePercentage}%` : "—"}</strong>
            <div className="homeProgressTrack"><span style={{ width: `${journalSummary.averagePercentage}%` }} /></div>
            <p>{journalSummary.totalAttempts > 0 ? `${journalSummary.totalAttempts} סימולציות` : "עדיין לא נבחנת"}</p>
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
