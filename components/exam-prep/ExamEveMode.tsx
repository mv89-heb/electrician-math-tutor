"use client";

import Link from "next/link";
import { useState } from "react";
import { ExamCheatSheetPanel } from "./ExamCheatSheetPanel";
import { useMistakeBank } from "../../lib/study-experience-store";
import { useExamJournal } from "../../lib/exam-journal-store";
import { summarizeExamJournal } from "../../lib/licensing-exam";

const MORNING_CHECKLIST = [
  "תעודת זהות + זימון למבחן + מחשבון מדעי תקין (עם סוללה רעננה)",
  "עטים, עפרון ומרקר לסימון נתונים (צהוב לנתון, ירוק למבוקש)",
  "חוק 3 הסיבובים: סיבוב 1 רק קל (45 שניות לשאלה) ← סיבוב 2 חישובים ← סיבוב 3 קשות",
  "בכל חישוב: בודקים m/k/μ לפני לחיצה על =, ומעגלים בראש לפסילת 2 מסיחים",
  "10 דקות אחרונות: אפס שאלות ריקות! אין הורדת נקודות על ניחוש",
  "שינה טובה של 7+ שעות — מוח רענן שווה יותר מעוד שעת שינון ב-2 בלילה!",
];

export function ExamEveMode() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const mistakeBank = useMistakeBank();
  const journal = useExamJournal();
  const overview = summarizeExamJournal(journal);
  const mistakesCount = mistakeBank.licensingIds.length;

  return (
    <main style={{ maxWidth: 1120, margin: "0 auto", padding: "22px 18px 64px", direction: "rtl" }}>
      <section
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #312e81 58%, #0369a1 100%)",
          color: "#ffffff",
          borderRadius: 22,
          padding: "22px 24px",
          marginBottom: 18,
          boxShadow: "0 14px 32px rgba(15,23,42,0.18)",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 12px",
            borderRadius: 999,
            background: "rgba(253,224,71,0.18)",
            border: "1px solid rgba(253,224,71,0.45)",
            color: "#fde047",
            fontSize: "0.8rem",
            fontWeight: 900,
            marginBottom: 8,
          }}
        >
          🌙 חבילת חירום רגועה • 30 דקות לפני הבחינה
        </div>
        <h1 style={{ margin: "0 0 6px", fontSize: "clamp(1.4rem, 2.8vw, 1.95rem)", fontWeight: 900 }}>
          מצב ערב לפני מבחן (מאגר 8.1)
        </h1>
        <p style={{ margin: 0, color: "#dbeafe", fontSize: "0.94rem", maxWidth: "70ch", lineHeight: 1.6 }}>
          לא פותחים עכשיו פרקים חדשים ולא נלחצים! עוברים רגוע על 3 תחנות קצרות: שטיקים ומספרי ברזל ←
          סגירת הטעויות האחרונות ← חימום קצר וצ׳קליסט בוקר.
        </p>

        {/* 3-STATION STEPPER */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10, marginTop: 16 }}>
          {(
            [
              [1, "1. שטיקים ומספרי ברזל (10 דק׳)", "15 מספרים במצב הסתרה + 12 טריקים"],
              [2, "2. טעויות וחימום Quick 10 (15 דק׳)", mistakesCount > 0 ? `${mistakesCount} טעויות ממתינות לסגירה` : "Quick 10 אחרון לביטחון"],
              [3, "3. צ׳קליסט בוקר וניהול זמן (5 דק׳)", "סימון מה לוקחים ואיך פותרים"],
            ] as const
          ).map(([num, title, sub]) => {
            const active = step === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => setStep(num)}
                style={{
                  textAlign: "right",
                  padding: "11px 14px",
                  borderRadius: 14,
                  border: active ? "2px solid #38bdf8" : "1px solid rgba(255,255,255,0.22)",
                  background: active ? "#ffffff" : "rgba(255,255,255,0.1)",
                  color: active ? "#0f172a" : "#ffffff",
                  cursor: "pointer",
                  font: "inherit",
                }}
              >
                <div style={{ fontWeight: 900, fontSize: "0.9rem" }}>{title}</div>
                <div style={{ fontSize: "0.78rem", opacity: 0.8, marginTop: 2 }}>{sub}</div>
              </button>
            );
          })}
        </div>
      </section>

      {step === 1 && (
        <section
          style={{
            background: "var(--card, #ffffff)",
            border: "1px solid var(--line, #cbd5e1)",
            borderRadius: 20,
            padding: 20,
          }}
        >
          <ExamCheatSheetPanel />
          <div style={{ marginTop: 18, display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={() => setStep(2)}
              style={{
                padding: "11px 18px",
                borderRadius: 12,
                border: "none",
                background: "#0284c7",
                color: "#ffffff",
                fontWeight: 900,
                cursor: "pointer",
              }}
            >
              סיימתי שטיקים — לשלב 2: טעויות וחימום ←
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section
          style={{
            background: "var(--card, #ffffff)",
            border: "1px solid var(--line, #cbd5e1)",
            borderRadius: 20,
            padding: 22,
            display: "grid",
            gap: 14,
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 900 }}>
            🎯 שלב 2: סגירת טעויות אחרונות וחימום קצר (15 דקות)
          </h2>
          <p style={{ margin: 0, color: "var(--muted, #475569)", lineHeight: 1.6 }}>
            זה המהלך הכי חכם בערב שלפני: לסגור רק את השאלות שכבר נפלת עליהן בעבר ולעשות סיבוב Quick 10 אחד לחיזוק הביטחון.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
            <div
              style={{
                padding: 16,
                borderRadius: 16,
                border: "1.5px solid #fda4af",
                background: "rgba(255, 241, 242, 0.55)",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <strong style={{ fontSize: "1rem" }}>
                🎯 בנק הטעויות שלך ({mistakesCount} שאלות)
              </strong>
              <span style={{ fontSize: "0.86rem", lineHeight: 1.5 }}>
                {mistakesCount > 0
                  ? `נצברו ${mistakesCount} שאלות שטעית בהן ברישוי. סבב אחד ממוקד ינקה אותן לגמרי!`
                  : "נקי מטעויות פתוחות! מעולה — אפשר לעבור ישר ל-Quick 10."}
              </span>
              <Link
                href={mistakesCount > 0 ? "/exam-prep?mode=mistakes" : "/exam-prep?mode=quick10"}
                style={{
                  marginTop: "auto",
                  display: "inline-flex",
                  justifyContent: "center",
                  padding: "10px 14px",
                  borderRadius: 11,
                  background: "#e11d48",
                  color: "#ffffff",
                  fontWeight: 900,
                  textDecoration: "none",
                }}
              >
                {mistakesCount > 0 ? `תרגל עכשיו את ${mistakesCount} הטעויות ←` : "התחל Quick 10 לחימום ←"}
              </Link>
            </div>

            <div
              style={{
                padding: 16,
                borderRadius: 16,
                border: "1.5px solid #7dd3fc",
                background: "rgba(240, 249, 255, 0.65)",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <strong style={{ fontSize: "1rem" }}>⚡ Quick 10 אחרון (10 נושאי 8.1)</strong>
              <span style={{ fontSize: "0.86rem", lineHeight: 1.5 }}>
                {overview.weakTopics.length > 0
                  ? `זוהו לחיזוק: ${overview.weakTopics.slice(0, 2).map((t) => t.shortTitle).join(", ")}.`
                  : "10 שאלות מהירות שנותנות טעימה מכל 10 נושאי המאגר."}
              </span>
              <Link
                href="/exam-prep?mode=quick10"
                style={{
                  marginTop: "auto",
                  display: "inline-flex",
                  justifyContent: "center",
                  padding: "10px 14px",
                  borderRadius: 11,
                  background: "#0284c7",
                  color: "#ffffff",
                  fontWeight: 900,
                  textDecoration: "none",
                }}
              >
                התחל Quick 10 (5 דקות) ←
              </Link>
            </div>

            <div
              style={{
                padding: 16,
                borderRadius: 16,
                border: "1.5px solid #a7f3d0",
                background: "rgba(236, 253, 245, 0.65)",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <strong style={{ fontSize: "1rem" }}>🃏 רענון כרטיסיות (60 כרטיסיות)</strong>
              <span style={{ fontSize: "0.86rem", lineHeight: 1.5 }}>
                מעבר של 3 דקות על ערכי הסף החשובים (5Ω/20Ω, 0.60m, מגר, פחת, ANSI ו-8.1).
              </span>
              <Link
                href="/exam-prep?tab=flashcards"
                style={{
                  marginTop: "auto",
                  display: "inline-flex",
                  justifyContent: "center",
                  padding: "10px 14px",
                  borderRadius: 11,
                  background: "#059669",
                  color: "#ffffff",
                  fontWeight: 900,
                  textDecoration: "none",
                }}
              >
                פתח כרטיסיות שינון ←
              </Link>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <button
              type="button"
              onClick={() => setStep(1)}
              style={{ padding: "9px 14px", borderRadius: 10, border: "1px solid #cbd5e1", background: "transparent", color: "inherit", fontWeight: 800, cursor: "pointer" }}
            >
              → חזרה לשטיקים
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              style={{ padding: "10px 18px", borderRadius: 11, border: "none", background: "#0284c7", color: "#fff", fontWeight: 900, cursor: "pointer" }}
            >
              לשלב 3: צ׳קליסט בוקר המבחן ←
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section
          style={{
            background: "var(--card, #ffffff)",
            border: "1px solid var(--line, #cbd5e1)",
            borderRadius: 20,
            padding: 22,
            display: "grid",
            gap: 12,
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 900 }}>
            ✅ שלב 3: צ׳קליסט בוקר המבחן — מוכן ב-100%!
          </h2>
          <p style={{ margin: 0, color: "var(--muted, #475569)" }}>
            סמנו כל סעיף, סגרו את המסך ולכו לישון בראש שקט — אתם יודעים את החומר! 💪
          </p>
          <div style={{ display: "grid", gap: 8 }}>
            {MORNING_CHECKLIST.map((item, idx) => (
              <label
                key={item}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "11px 14px",
                  borderRadius: 12,
                  border: "1px solid var(--line, #cbd5e1)",
                  background: checked[idx] ? "rgba(16, 185, 129, 0.14)" : "transparent",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={Boolean(checked[idx])}
                  onChange={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                />
                <span style={{ textDecoration: checked[idx] ? "line-through" : "none" }}>{item}</span>
              </label>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginTop: 6 }}>
            <button
              type="button"
              onClick={() => setStep(2)}
              style={{ padding: "9px 14px", borderRadius: 10, border: "1px solid #cbd5e1", background: "transparent", color: "inherit", fontWeight: 800, cursor: "pointer" }}
            >
              → חזרה לשלב 2
            </button>
            <Link
              href="/"
              style={{ padding: "10px 18px", borderRadius: 11, background: "#059669", color: "#fff", fontWeight: 900, textDecoration: "none" }}
            >
              בהצלחה במבחן! חזרה למסך הבית 🏅
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
