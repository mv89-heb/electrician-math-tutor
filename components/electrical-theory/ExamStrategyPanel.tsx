"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { recordErrorEvent, type ErrorTag } from "../../lib/error-analytics";
import styles from "./FourStepPracticePanel.module.css";
import { Full50ExamPanel } from "./Full50ExamPanel";
import { MarkerPromptBox } from "./MarkerPromptBox";
import { NoHintsCheckPanel } from "./NoHintsCheckPanel";
import { RoundATheoryPanel } from "./RoundATheoryPanel";

type MiniSimQuestion = {
  id: string;
  chapterNumber: number;
  chapterLabel: string;
  promptHe: string;
  options: [string, string, string, string];
  correctIndex: number;
  errorTagOnWrong: ErrorTag;
  explanationHe: string;
};

const HEBREW_OPT = ["א׳", "ב׳", "ג׳", "ד׳"] as const;

const MINI_SIM_QUESTIONS: readonly MiniSimQuestion[] = [
  {
    id: "ms-1",
    chapterNumber: 1,
    chapterLabel: "פרק 1 – חוק קולון",
    promptHe:
      "שני מטענים נקודתיים נמצאים במרחק 10 cm זה מזה ודוחים זה את זה בכוח של 18 N. מה יהיה הכוח ביניהם אם ירחיקו אותם למרחק של 30 cm?",
    options: ["6 N", "2 N", "54 N", "9 N"],
    correctIndex: 1,
    errorTagOnWrong: "calculation_or_power",
    explanationHe:
      "המרחק גדל פי 3 (מ-10 cm ל-30 cm). לפי חוק קולון הכוח הפוך לריבוע המרחק (r²), לכן הכוח קטן פי 3² = 9: F = 18 / 9 = 2 N.",
  },
  {
    id: "ms-2",
    chapterNumber: 2,
    chapterLabel: "פרק 2 – עבודה ופוטנציאל",
    promptHe: "הפוטנציאל בנקודה A הוא 40 V ובנקודה B הוא 15 V. מהו המתח U_BA?",
    options: ["25 V", "-25 V", "55 V", "40 V"],
    correctIndex: 1,
    errorTagOnWrong: "sign_or_direction",
    explanationHe:
      "המתח U_BA מוגדר כהפרש הפוטנציאלים V_B − V_A (האות הראשונה פחות השנייה): 15 − 40 = -25 V. זהירות ממלכודת הסימן!",
  },
  {
    id: "ms-3",
    chapterNumber: 2,
    chapterLabel: "פרק 3 – זרם ומטען",
    promptHe: "במוליך זורם זרם קבוע של 500 mA במשך 4 דקות. מהי כמות המטען החשמלי שעברה בחתך המוליך?",
    options: ["2,000 C", "2 C", "120 C", "1,200 C"],
    correctIndex: 2,
    errorTagOnWrong: "unit_conversion",
    explanationHe:
      "מלכודת כפולה של יחידות: I = 500 mA = 0.5 A, ו-t = 4 × 60 = 240 s. מציבים ב-Q = I · t = 0.5 × 240 = 120 C.",
  },
  {
    id: "ms-4",
    chapterNumber: 2,
    chapterLabel: "פרק 3 – צפיפות זרם",
    promptHe: "דרך מוליך בעל שטח חתך של 20 mm² זורם זרם של 4 A. מהי צפיפות הזרם במוליך (ב-A/m²)?",
    options: ["0.2 A/m²", "2 × 10⁵ A/m²", "80 A/m²", "5 × 10⁵ A/m²"],
    correctIndex: 1,
    errorTagOnWrong: "unit_conversion",
    explanationHe:
      "ממירים ממ״ר למ״ר: 1 mm² = 10⁻⁶ m², לכן S = 20 × 10⁻⁶ = 2 × 10⁻⁵ m². צפיפות הזרם: J = I / S = 4 / (2 × 10⁻⁵) = 2 × 10⁵ A/m².",
  },
  {
    id: "ms-5",
    chapterNumber: 4,
    chapterLabel: "פרק 4 – התנגדות וטמפרטורה",
    promptHe:
      "התנגדותו של מוליך ב-20°C היא 100 Ω. לאחר שחומם ל-70°C עלתה התנגדותו ל-120 Ω. מהו מקדם הטמפרטורה α של המוליך?",
    options: ["0.004 1/°C", "0.002 1/°C", "0.005 1/°C", "0.04 1/°C"],
    correctIndex: 0,
    errorTagOnWrong: "formula_isolation",
    explanationHe:
      "ΔR = 120 − 100 = 20 Ω, ΔT = 70 − 20 = 50°C. מתוך ΔR = R₂₀ · α · ΔT מקבלים α = 20 / (100 × 50) = 20 / 5,000 = 0.004 1/°C.",
  },
];

const CHECKLIST_ITEMS = [
  {
    id: "c1",
    title: "אפס שאלות ריקות",
    desc: "במבחן אמריקאי אין קנס על ניחוש (לרוב). גם אם נתקעת — פסול 1–2 תשובות לא הגיוניות בסדר הגודל וסמן אחת מהנותרות.",
  },
  {
    id: "c2",
    title: "בדיקת המרת יחידות (מקור הטעויות מס׳ 1)",
    desc: "עבור בעין על כל שאלה עם cm, mm, mm², min, mA, µA וודא שהמרת ליחידת SI בסיסית.",
  },
  {
    id: "c3",
    title: "בדיקת סימנים (+ / −) ותאומים",
    desc: "בדוק פוטנציאל ומתח (U_AB מול U_BA), עודף אלקטרונים (שלילי) וזוגות 'תאומים' באופציות התשובה.",
  },
  {
    id: "c4",
    title: "טריק Ans במחשבון + השוואה לדף התשובות",
    desc: "בחישובי שבר (קולון / צפיפות זרם) חשב מכנה ← '=' ואז מונה ÷ Ans; לבסוף השווה שורה-שורה מול דף התשובות.",
  },
] as const;

type MarkState = "none" | "star" | "circle";
type OptionJudge = "none" | "check" | "cross";
type StrategyTab = "minisim" | "roundA" | "nohints" | "full50" | "timeplan" | "checklist";

export function ExamStrategyPanel() {
  const [subTab, setSubTab] = useState<StrategyTab>("minisim");

  // 15-minute mini-sim state
  const [simStarted, setSimStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marks, setMarks] = useState<Record<string, MarkState>>({});
  const [optionJudges, setOptionJudges] = useState<Record<string, OptionJudge>>({});
  const [submitted, setSubmitted] = useState(false);

  // 10-minute final checklist state
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!simStarted || submitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((sec) => {
        if (sec <= 1) {
          setSubmitted(true);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [simStarted, submitted]);

  function cycleMark(qId: string) {
    setMarks((prev) => {
      const cur = prev[qId] ?? "none";
      const next: MarkState = cur === "none" ? "star" : cur === "star" ? "circle" : "none";
      return { ...prev, [qId]: next };
    });
  }

  function cycleOptionJudge(qId: string, optIdx: number) {
    const key = `${qId}-${optIdx}`;
    setOptionJudges((prev) => {
      const cur = prev[key] ?? "none";
      const next: OptionJudge = cur === "none" ? "cross" : cur === "cross" ? "check" : "none";
      return { ...prev, [key]: next };
    });
  }

  function handleSubmitMiniSim() {
    setSubmitted(true);
    for (const q of MINI_SIM_QUESTIONS) {
      const picked = answers[q.id];
      if (picked !== undefined && picked !== q.correctIndex) {
        recordErrorEvent(q.errorTagOnWrong, q.chapterNumber, "mini-sim", `${q.chapterLabel}: ${q.explanationHe}`);
      }
    }
  }

  function resetMiniSim() {
    setSimStarted(true);
    setSecondsLeft(15 * 60);
    setAnswers({});
    setMarks({});
    setOptionJudges({});
    setSubmitted(false);
  }

  const score = MINI_SIM_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section className={styles.panel} dir="rtl" style={{ marginBottom: 18 }} aria-label="ערכת הכנה אסטרטגית למבחן">
      <div className={styles.header}>
        <div className={styles.titleWrap}>
          <h3>🎯 ערכת מבחן: ניהול זמן (3 סבבים), בוחן 15 דקות ובקרת איכות</h3>
          <p>
            תרגל את הקצב האמיתי של מבחן 50 שאלות ב-3 שעות — כולל סימון כוכבית (*) ועיגול (⭕) לפי שיטת 3 הסבבים.
          </p>
        </div>

        <div className={styles.modeBar}>
          <button
            type="button"
            className={`${styles.modeBtn} ${subTab === "minisim" ? styles.modeBtnActive : ""}`}
            onClick={() => setSubTab("minisim")}
          >
            ⚡ בוחן 15 דקות (5 שאלות)
          </button>
          <button
            type="button"
            className={`${styles.modeBtn} ${subTab === "roundA" ? styles.modeBtnActive : ""}`}
            onClick={() => setSubTab("roundA")}
          >
            🍏 סבב א׳ (הבנה ו-&apos;אינו נכון&apos;)
          </button>
          <button
            type="button"
            className={`${styles.modeBtn} ${subTab === "nohints" ? styles.modeBtnActive : ""}`}
            onClick={() => setSubTab("nohints")}
          >
            🧪 מבדק ללא רמזים (זמן)
          </button>
          <button
            type="button"
            className={`${styles.modeBtn} ${subTab === "full50" ? styles.modeBtnActive : ""}`}
            onClick={() => setSubTab("full50")}
          >
            🏆 מבחן מלא (50 שאלות / 3 שעות)
          </button>
          <button
            type="button"
            className={`${styles.modeBtn} ${subTab === "timeplan" ? styles.modeBtnActive : ""}`}
            onClick={() => setSubTab("timeplan")}
          >
            🧭 ניהול זמן (3 סבבים)
          </button>
          <button
            type="button"
            className={`${styles.modeBtn} ${subTab === "checklist" ? styles.modeBtnActive : ""}`}
            onClick={() => setSubTab("checklist")}
          >
            ✅ צ׳קליסט 10 דק׳ אחרונות
          </button>
          <Link href="/exam-prep" className={styles.modeBtn} style={{ textDecoration: "none" }}>
            🏅 למבחני רישוי Quick 10 ←
          </Link>
        </div>
      </div>

      {/* TAB 1: 15-MIN MINI SIMULATION */}
      {subTab === "minisim" && (
        <div>
          <div className={styles.sprintBar}>
            <span>
              ⚡ בוחן סימולציה קצר (פרקים 1–4) • קצב מבחן: 3 דקות לשאלה | ענית: {Object.keys(answers).length}/{MINI_SIM_QUESTIONS.length}
            </span>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span className={styles.sprintTimer} dir="ltr">
                {mins}:{secs}
              </span>
              {!simStarted ? (
                <button type="button" className={styles.primaryBtn} onClick={() => setSimStarted(true)}>
                  ▶ התחל 15 דקות
                </button>
              ) : (
                <button type="button" className={styles.modeBtn} onClick={resetMiniSim}>
                  ↻ אתחל בוחן
                </button>
              )}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {MINI_SIM_QUESTIONS.map((q, idx) => {
              const picked = answers[q.id];
              const mark = marks[q.id] ?? "none";
              const isCorrect = picked === q.correctIndex;
              return (
                <article key={q.id} className={styles.stepCard} style={{ marginBottom: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "#0369a1" }}>
                      שאלה {idx + 1} • {q.chapterLabel}
                    </span>
                    <button
                      type="button"
                      className={styles.trapRemoveBtn}
                      onClick={() => cycleMark(q.id)}
                      title="סמן לפי שיטת 3 הסבבים: כוכבית (*) לסבב ב׳ או עיגול (⭕) לסבב ג׳"
                    >
                      {mark === "none"
                        ? "☆ סמן לסבב הבא"
                        : mark === "star"
                          ? "⭐ מסומן לסבב ב׳ (*)"
                          : "⭕ מסומן לסבב ג׳ (קשוחה)"}
                    </button>
                  </div>

                  <MarkerPromptBox key={q.id} text={q.promptHe} compact />

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 8 }}>
                    {q.options.map((opt, optIdx) => {
                      const isPicked = picked === optIdx;
                      const showRight = submitted && optIdx === q.correctIndex;
                      const showWrong = submitted && isPicked && !isCorrect;
                      const judge = optionJudges[`${q.id}-${optIdx}`] ?? "none";
                      return (
                        <div key={optIdx} style={{ display: "flex", gap: 4, alignItems: "stretch" }}>
                          <button
                            type="button"
                            disabled={submitted}
                            onClick={() => {
                              if (!simStarted) setSimStarted(true);
                              setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                            }}
                            className={`${styles.optionBtn} ${
                              showRight
                                ? styles.optionBtnCorrect
                                : showWrong
                                  ? styles.optionBtnEliminated
                                  : isPicked
                                    ? styles.exPillActive
                                    : judge === "cross"
                                      ? styles.optionBtnEliminated
                                      : ""
                            }`}
                            style={{ padding: "9px 10px", fontSize: "0.9rem", flex: 1 }}
                          >
                            <span>
                              <strong>{HEBREW_OPT[optIdx]}</strong>{" "}
                              <span dir="ltr" style={{ unicodeBidi: "isolate" }}>
                                {opt}
                              </span>
                            </span>
                            {showRight && <span>✅</span>}
                            {showWrong && <span>❌</span>}
                          </button>
                          {!submitted && (
                            <button
                              type="button"
                              onClick={() => cycleOptionJudge(q.id, optIdx)}
                              className={styles.trapRemoveBtn}
                              title="פסילה מהירה (✗) או סימון מועמד (✓)"
                              aria-label={`סמן פסילה או אישור לאפשרות ${HEBREW_OPT[optIdx]}`}
                              style={{ minWidth: 32, padding: "0 6px" }}
                            >
                              {judge === "none" ? "✗/✓" : judge === "cross" ? "✗" : "✓"}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {submitted && (
                    <div
                      className={`${styles.feedbackBox} ${
                        isCorrect ? styles.feedbackSuccess : styles.feedbackError
                      }`}
                    >
                      {isCorrect ? "✅ נכון! " : `❌ התשובה הנכונה היא ${HEBREW_OPT[q.correctIndex]}. `}
                      {q.explanationHe}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
            {!submitted ? (
              <button type="button" className={styles.primaryBtn} onClick={handleSubmitMiniSim}>
                {Object.keys(answers).length < MINI_SIM_QUESTIONS.length
                  ? `✓ בדוק את הבוחן (${Object.keys(answers).length}/${MINI_SIM_QUESTIONS.length} — נותרו ${MINI_SIM_QUESTIONS.length - Object.keys(answers).length} ריקות!)`
                  : `✓ בדוק את הבוחן (${MINI_SIM_QUESTIONS.length}/${MINI_SIM_QUESTIONS.length})`}
              </button>
            ) : (
              <div style={{ fontWeight: 900, fontSize: "1.02rem", color: score >= 4 ? "#166534" : "#9a3412" }}>
                ציון בבוחן: {score} / {MINI_SIM_QUESTIONS.length} ({Math.round((score / MINI_SIM_QUESTIONS.length) * 100)}%)
              </div>
            )}
            {submitted && (
              <button type="button" className={styles.modeBtn} onClick={resetMiniSim}>
                ↻ נסה שוב (15 דקות)
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 1-R: ROUND A CONCEPTUAL & "WHICH IS NOT TRUE" DRILL */}
      {subTab === "roundA" && <RoundATheoryPanel />}

      {/* TAB 1A: 5-QUESTION NO-HINTS VERIFICATION CHECK */}
      {subTab === "nohints" && <NoHintsCheckPanel />}

      {/* TAB 1B: FULL 50-QUESTION / 3-HOUR EXAM SIMULATION */}
      {subTab === "full50" && <Full50ExamPanel />}

      {/* TAB 2: 3-ROUND TIME PLAN */}
      {subTab === "timeplan" && (
        <div className={styles.threeColWrap} style={{ marginTop: 0 }}>
          <table className={styles.threeColTable}>
            <thead>
              <tr>
                <th>סבב</th>
                <th>זמן</th>
                <th>מה עושים בפועל (50 שאלות ב-3 שעות)</th>
                <th>חוק ברזל</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>סבב א׳ — הפירות הנמוכים</strong></td>
                <td><strong>60 דקות</strong></td>
                <td>עוברים על כל 50 השאלות. עונים רק על הבנה תיאורטית וחישובים קצרים (&lt; 2 דק׳).</td>
                <td className={styles.threeColWarn}>⭐ ארוכה או מבלבלת? מסמנים כוכבית (*) ומדלגים מיד! מטרה: 25–30 נק׳ בטוחות.</td>
              </tr>
              <tr>
                <td><strong>סבב ב׳ — השאלות החישוביות</strong></td>
                <td><strong>80 דקות</strong></td>
                <td>חוזרים לכוכביות (*): סקיצה 3 שניות, המרת יחידות SI מראש, בידוד נוסחה וחישוב.</td>
                <td className={styles.threeColWarn}>⭕ תקוע יותר מ-5 דקות בלי התקדמות? מסמן עיגול ועובר הלאה!</td>
              </tr>
              <tr>
                <td><strong>סבב ג׳ — הקשוחות + גיבוי</strong></td>
                <td><strong>30 דקות</strong></td>
                <td>חוזרים לשאלות שבעיגול (⭕) כשרוב המבחן כבר מאחוריך ובראש שקט.</td>
                <td className={styles.threeColWarn}>בלי לחץ — כל נקודה כאן היא בונוס על בסיס חזק.</td>
              </tr>
              <tr>
                <td><strong>בקרת איכות לפני הגשה</strong></td>
                <td><strong>10 דקות</strong></td>
                <td>אפס שאלות ריקות, בדיקת המרות יחידות, בדיקת סימנים (+/−) והתאמה לדף התשובות.</td>
                <td className={styles.threeColWarn}>עבור לצ׳קליסט 10 הדקות האחרונות ותתרגל אותו לפני כל בחינה.</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: FINAL 10 MINUTES CHECKLIST */}
      {subTab === "checklist" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {CHECKLIST_ITEMS.map((item) => {
            const done = Boolean(checkedItems[item.id]);
            return (
              <label
                key={item.id}
                className={`${styles.optionBtn} ${done ? styles.optionBtnCorrect : ""}`}
                style={{ justifyContent: "flex-start", gap: 12 }}
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() =>
                    setCheckedItems((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                  style={{ width: 18, height: 18, accentColor: "#16a34a" }}
                />
                <span>
                  <strong>{item.title}:</strong>{" "}
                  <span style={{ fontWeight: 500, color: "#334155" }}>{item.desc}</span>
                </span>
              </label>
            );
          })}
        </div>
      )}
    </section>
  );
}
