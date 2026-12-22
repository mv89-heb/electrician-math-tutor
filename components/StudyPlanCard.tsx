"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ArrowLeft, Bookmark, Calendar, Trash2 } from "lucide-react";
import {
  buildStudyPlan,
  EXAM_TARGET_DATE_EVENT,
  EXAM_TARGET_DATE_STORAGE_KEY,
  parseExamTargetDate,
} from "../lib/study-plan";
import { removeBookmark, useBookmarks } from "../lib/bookmarks";

let cachedDateRaw: string | null | undefined;
let cachedDateParsed: string | null = null;

function getTargetDateSnapshot(): string | null {
  try {
    const raw = window.localStorage.getItem(EXAM_TARGET_DATE_STORAGE_KEY);
    if (raw !== cachedDateRaw) {
      cachedDateRaw = raw;
      cachedDateParsed = parseExamTargetDate(raw);
    }
    return cachedDateParsed;
  } catch {
    return null;
  }
}

function subscribeTargetDate(listener: () => void): () => void {
  const onChange = () => {
    cachedDateRaw = undefined;
    listener();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === EXAM_TARGET_DATE_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EXAM_TARGET_DATE_EVENT, onChange);
  window.addEventListener("sparky-system-store-sync", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EXAM_TARGET_DATE_EVENT, onChange);
    window.removeEventListener("sparky-system-store-sync", onChange);
  };
}

function saveTargetDate(nextIso: string | null) {
  try {
    if (nextIso) {
      window.localStorage.setItem(EXAM_TARGET_DATE_STORAGE_KEY, nextIso);
    } else {
      window.localStorage.removeItem(EXAM_TARGET_DATE_STORAGE_KEY);
    }
    cachedDateRaw = nextIso;
    cachedDateParsed = nextIso;
    window.dispatchEvent(new Event(EXAM_TARGET_DATE_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function StudyPlanCard({
  remainingUnits,
  remainingFlashcards,
  theoryPercentage,
  weakTopicTitleHe,
}: {
  remainingUnits: number;
  remainingFlashcards: number;
  theoryPercentage: number;
  weakTopicTitleHe?: string;
}) {
  const targetDate = useSyncExternalStore(subscribeTargetDate, getTargetDateSnapshot, () => null);
  const bookmarks = useBookmarks();

  const plan = useMemo(() => {
    if (!targetDate) return null;
    return buildStudyPlan({
      targetDateIso: targetDate,
      remainingUnits,
      remainingFlashcards,
      theoryPercentage,
      weakTopicTitleHe,
    });
  }, [targetDate, remainingUnits, remainingFlashcards, theoryPercentage, weakTopicTitleHe]);

  return (
    <section className="progressPanels" style={{ marginTop: "1.2rem" }} aria-label="תוכנית לימודים לתאריך בחינה וסימניות אישיות">
      {/* Exam-Date Adaptive Study Plan */}
      <article className="progressPanelCard">
        <div className="progressPanelTitle">
          <span className="progressMetricIcon">
            <Calendar size={19} />
          </span>
          <div>
            <h2>📅 תוכנית לימודים לתאריך המבחן שלך</h2>
            <p>
              {plan
                ? `עוד ${plan.daysLeft} ימים למבחן • ${plan.phaseLabelHe}`
                : "בחר את תאריך בחינת הרישוי הקרובה וקבל יעד יומי מותאם אישית."}
            </p>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 12 }}>
          <label style={{ fontSize: "0.86rem", fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 8 }}>
            תאריך מבחן היעד:
            <input
              type="date"
              aria-label="תאריך מבחן היעד"
              value={targetDate ?? ""}
              onChange={(e) => saveTargetDate(parseExamTargetDate(e.target.value))}
              style={{
                padding: "6px 10px",
                borderRadius: 9,
                border: "1px solid #cbd5e1",
                fontWeight: 700,
              }}
            />
          </label>
          {targetDate && (
            <button
              type="button"
              onClick={() => saveTargetDate(null)}
              style={{
                padding: "5px 10px",
                borderRadius: 9,
                border: "1px solid #cbd5e1",
                background: "transparent",
                color: "inherit",
                fontWeight: 700,
                fontSize: "0.8rem",
                cursor: "pointer",
              }}
            >
              נקה תאריך
            </button>
          )}
        </div>

        {plan && (
          <>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                marginBottom: 12,
                fontSize: "0.82rem",
                fontWeight: 800,
              }}
            >
              <span
                style={{
                  background: plan.phaseColor,
                  color: "#ffffff",
                  padding: "4px 10px",
                  borderRadius: 999,
                }}
              >
                ⏳ {plan.daysLeft} ימים למבחן
              </span>
              <span style={{ background: "rgba(2,132,199,0.12)", color: "#0369a1", padding: "4px 10px", borderRadius: 999 }}>
                ⚡ {plan.dailyQuick10s} Quick 10 ביום
              </span>
              <span style={{ background: "rgba(13,148,136,0.12)", color: "#0f766e", padding: "4px 10px", borderRadius: 999 }}>
                🃏 {plan.dailyFlashcards} כרטיסיות ביום
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {plan.tasks.map((task) => (
                <Link
                  key={task.id}
                  href={task.href}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    padding: "9px 12px",
                    borderRadius: 10,
                    border: task.priority === "high" ? "1.5px solid #0284c7" : "1px solid rgba(148,163,184,0.35)",
                    textDecoration: "none",
                    color: "inherit",
                  }}
                >
                  <span>
                    <strong style={{ display: "block", fontSize: "0.88rem" }}>{task.titleHe}</strong>
                    <small style={{ opacity: 0.78, fontSize: "0.78rem" }}>{task.detailHe}</small>
                  </span>
                  <ArrowLeft size={15} />
                </Link>
              ))}
            </div>
          </>
        )}
      </article>

      {/* Personal Bookmarks Card */}
      <article className="progressPanelCard">
        <div className="progressPanelTitle">
          <span className="progressMetricIcon">
            <Bookmark size={19} />
          </span>
          <div>
            <h2>⭐ הסימניות שלי לחזרה מהירה ({bookmarks.length})</h2>
            <p>
              שמור פרקים, יחידות, תבניות שרטוט ופסיקות ועדת הפירושים מתוך החיפוש המהיר (Ctrl+K) — מסונכרן גם בענן.
            </p>
          </div>
        </div>

        {bookmarks.length === 0 ? (
          <p style={{ margin: "0.25rem 0 0", fontSize: "0.86rem", opacity: 0.8 }}>
            עדיין אין סימניות שמורות. לחץ על <strong>Ctrl+K</strong> וסמן את סמל הסימנייה ליד כל נושא שתרצה לחזור אליו לפני המבחן.
          </p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
            {bookmarks.slice(0, 8).map((bm) => (
              <li
                key={bm.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                  padding: "7px 10px",
                  borderRadius: 10,
                  border: "1px solid rgba(148,163,184,0.35)",
                }}
              >
                <Link
                  href={bm.href}
                  style={{ flex: 1, textDecoration: "none", color: "inherit", minWidth: 0 }}
                >
                  <strong style={{ display: "block", fontSize: "0.86rem" }}>{bm.title}</strong>
                  <small style={{ opacity: 0.76, fontSize: "0.76rem" }}>{bm.category}</small>
                </Link>
                <button
                  type="button"
                  aria-label={`הסר סימנייה ${bm.title}`}
                  onClick={() => removeBookmark(bm.id)}
                  style={{
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: "#94a3b8",
                    padding: 4,
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </article>
    </section>
  );
}
