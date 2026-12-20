import type { Metadata } from "next";
import { Suspense } from "react";
import { ExamPrepHub } from "../../components/exam-prep/ExamPrepHub";

export const metadata: Metadata = {
  title: "הכנה למבחן רישוי חשמלאי מוסמך | ספארקי",
  description:
    "סימולציות Quick 10, מבחן מתוזמן, יומן מבחנים אישי, מחשבון שטח חתך כבל, מעבדות חדר רטוב, IP/IK, מידור Form 1-4b וכוונון מפסק אלקטרוני LSI לחשמלאי מוסמך.",
};

export default function ExamPrepPage() {
  return (
    <Suspense fallback={<div style={{ padding: "2rem", textAlign: "center" }}>טוען את מרכז ההכנה לרישוי…</div>}>
      <ExamPrepHub />
    </Suspense>
  );
}
