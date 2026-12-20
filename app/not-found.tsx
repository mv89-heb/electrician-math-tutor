import Link from "next/link";
import { ArrowLeft, Compass, Home, Layers3, Zap } from "lucide-react";

export default function NotFound() {
  return (
    <main className="errorStatePage" dir="rtl">
      <section className="errorStateCard">
        <div className="errorStateBadge"><Compass size={18} /> שגיאה 404</div>
        <h1>העמוד שחיפשת לא נמצא</h1>
        <p>
          ייתכן שהקישור השתנה או שהקלדת כתובת שאינה קיימת. אפשר לחזור למסך הבית או להמשיך ישירות לאחד ממסלולי הלמידה:
        </p>
        <div className="errorStateActions">
          <Link href="/" className="errorBtnPrimary"><Home size={16} /> למסך הבית</Link>
          <Link href="/exam-prep" className="errorBtnSecondary">🏅 הכנה לרישוי מוסמך</Link>
          <Link href="/electrical-theory" className="errorBtnSecondary"><Zap size={16} /> לומדת תורת החשמל</Link>
          <Link href="/subjects" className="errorBtnSecondary"><Layers3 size={16} /> מפת המקצועות <ArrowLeft size={15} /></Link>
        </div>
      </section>
    </main>
  );
}
