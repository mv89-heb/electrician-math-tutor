"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="errorStatePage" dir="rtl">
      <section className="errorStateCard">
        <div className="errorStateBadge danger"><AlertTriangle size={18} /> אירעה שגיאה בלתי צפויה</div>
        <h1>משהו השתבש בהצגת העמוד</h1>
        <p>
          נתוני ההתקדמות שלך שמורים בבטחה בדפדפן. אפשר לנסות לטעון שוב את העמוד או לחזור למסך הבית.
        </p>
        <div className="errorStateActions">
          <button type="button" onClick={reset} className="errorBtnPrimary">
            <RotateCcw size={16} /> נסה שוב
          </button>
          <Link href="/" className="errorBtnSecondary">
            <Home size={16} /> חזרה למסך הבית
          </Link>
        </div>
      </section>
    </main>
  );
}
