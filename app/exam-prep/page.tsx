import type { Metadata } from "next";
import { Suspense } from "react";
import { ExamPrepHub } from "../../components/exam-prep/ExamPrepHub";

export const metadata: Metadata = {
  title: "הכנה למבחן רישוי חשמלאי מוסמך (מאגר 8.1) | ספארקי",
  description:
    "500 שאלות מדורגות ב-10 נושאים לפי מאגר משרד העבודה גרסה 8.1 (אוגוסט 2026), לימוד באנלוגיות, תרגול אמריקאיות + פתוח, Quick 10, מבחן מתוזמן, יומן מבחנים ו-6 מעבדות שטח.",
};

export default function ExamPrepPage() {
  return (
    <Suspense fallback={<div style={{ padding: "2rem", textAlign: "center" }}>טוען את מרכז ההכנה לרישוי…</div>}>
      <ExamPrepHub />
    </Suspense>
  );
}
