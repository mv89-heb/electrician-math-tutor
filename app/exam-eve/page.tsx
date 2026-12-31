import type { Metadata } from "next";
import { ExamEveMode } from "../../components/exam-prep/ExamEveMode";

export const metadata: Metadata = {
  title: "מצב ערב לפני מבחן (30 דקות) | ספארקי",
  description:
    "חבילת רענון רגועה וממוקדת לערב שלפני מבחן הרישוי (מאגר 8.1): 15 מספרי ברזל, 12 שטיקים, תיקון טעויות עבר וצ׳קליסט בוקר המבחן.",
};

export default function ExamEvePage() {
  return <ExamEveMode />;
}
