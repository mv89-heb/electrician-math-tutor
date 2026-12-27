import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  Atom,
  CircuitBoard,
  Cpu,
  Flame,
  Gauge,
  Radio,
  RotateCw,
  ShieldCheck,
  Sliders,
  Timer,
  Wrench,
  Zap,
} from "lucide-react";
import { LabsShowcaseCanvas } from "../../components/SystemMotionCanvases";

const electricalTheoryLabs = [
  {
    href: "/electrical-theory",
    icon: Zap,
    title: "מרכז לומדת תורת החשמל המלאה (פרקים 1–9)",
    description: "נקודת הכניסה הראשית לכל 9 פרקי תורת החשמל: 75 תרגילים פתורים, 17+ מעבדות Canvas ומד שליטה כולל.",
    tag: "מסלול מלא • פרקים 1–9",
  },
  {
    href: "/electrical-theory?chapter=electrostatics",
    icon: Atom,
    title: "פרק 1: מטענים, כוחות ושדות חשמליים",
    description: "תרגילים 1-1 עד 1-10, בונה אטום ויון, חוק קולון ואיור 1-9 מונפש.",
    tag: "שלב א׳ • פרק 1",
  },
  {
    href: "/electrical-theory?chapter=ohms-law",
    icon: Zap,
    title: "פרק 2: מתח, זרם, התנגדות וחוק אוהם",
    description: "תרגילים 2-1 עד 2-10, סימולטור זרימת זרם, צפיפות זרם, טמפרטורה ובונה התנגדות מוליך (R = ρ·L/A).",
    tag: "שלב א׳ • פרק 2",
  },
  {
    href: "/electrical-theory?chapter=dc-circuits",
    icon: CircuitBoard,
    title: "פרק 3: מעגלי זרם ישר וחוקי קירכהוף",
    description: "תרגילים 3-1 עד 3-11, מעגלים טורי/מקבילי/מעורב, KCL/KVL, סוללות, ויטסטון ו-Δ→Y.",
    tag: "שלב א׳ • פרק 3",
  },
  {
    href: "/electrical-theory?chapter=power-energy",
    icon: Flame,
    title: "פרק 4: הספק, אנרגיה, חום ונצילות",
    description: "תרגילים 4-1 עד 4-8, התחממות כבל תרמית (חוק ג׳אול), דיאגרמת סנקי לנצילות ודוד חימום.",
    tag: "שלב ב׳ • פרק 4",
  },
  {
    href: "/electrical-theory?chapter=ac-circuits",
    icon: Radio,
    title: "פרק 5: זרם חילופין (AC), RLC ועכבה",
    description: "תרגילים 5-1 עד 5-9, אוסצילוסקופ חי ופאזור מסתובב, משולש עכבות ותדר תהודה.",
    tag: "שלב ב׳ • פרק 5",
  },
  {
    href: "/electrical-theory?chapter=three-phase",
    icon: RotateCw,
    title: "פרק 6: מערכות תלת־פאזיות (כוכב / משולש)",
    description: "תרגילים 6-1 עד 6-7, סימולטור 3 גלי 120°, החלקת מנוע והשוואה חיה בין כוכב (Y) למשולש (Δ).",
    tag: "שלב ב׳ • פרק 6",
  },
  {
    href: "/electrical-theory?chapter=transients",
    icon: Activity,
    title: "פרק 7: תופעות מעבר RC / RL וקבוע זמן τ",
    description: "תרגילים 7-1 עד 7-6, גרף טעינה/פריקה אקספוננציאלי חי ב-Canvas ואגירת אנרגיה.",
    tag: "שלב ג׳ • פרק 7",
  },
  {
    href: "/electrical-theory?chapter=power-factor-drop",
    icon: Gauge,
    title: "פרק 8: שיפור cos φ, מפל מתח ותבנין",
    description: "תרגילים 8-1 עד 8-7, קבלים לשיפור גורם הספק (×1.43) ובודק עמידה בתקן מפל מתח (3%/5%).",
    tag: "שלב ג׳ • פרק 8",
  },
  {
    href: "/electrical-theory?chapter=electromagnetism",
    icon: RotateCw,
    title: "פרק 9: אלקטרומגנטיות, פאראדיי ושנאי אידיאלי",
    description: "תרגילים 9-1 עד 9-7, סימולטור שנאי חי, זרם קצר (uk%) ומעבדת כוח לורנץ.",
    tag: "שלב ג׳ • פרק 9",
  },
];

const smartToolsLabs = [
  {
    href: "/electrical-theory?mode=dynamic",
    icon: Sliders,
    title: "מחולל תרגילים אינסופי + אבחון טעויות",
    description: "הגרלת תרגילים חדשים עם הזנת תשובה חופשית, בחירת יחידות ואבחון מדויק של טעויות נפוצות.",
    tag: "תרגול חכם",
  },
  {
    href: "/electrical-theory?mode=multimeter",
    icon: Wrench,
    title: "מולטימטר וירטואלי ואיתור תקלות",
    description: "מדידת מתח, זרם והתנגדות (עם התרעת בטיחות) ואבחון תקלות נתק, קצר ומגע רופף.",
    tag: "איתור תקלות",
  },
  {
    href: "/electrical-theory?mode=exam",
    icon: Timer,
    title: "מבחן מסכם משולב עם טיימר",
    description: "בדיקת מוכנות של 10 דקות על כל 9 פרקי תורת החשמל עם ציון מיידי.",
    tag: "בדיקת מוכנות",
  },
  {
    href: "/exam-prep?tab=visuals",
    icon: ShieldCheck,
    title: "6 מעבדות שטח לרישוי: בדיקת מתקן, EV DLM, חדר רטוב, IP/IK, Form ו-LSI",
    description: "סימולטורי Canvas אינטראקטיביים לבדיקות מגר/LT/פחת לפני חח״י, עמדת EV עם DLM ו-6mA DC, חדר רטוב, IP/IK, מידור לוחות וכוונון DIP.",
    tag: "הכנה לרישוי מוסמך",
  },
  {
    href: "/exam-prep?tab=cable",
    icon: Gauge,
    title: "מחשבון שטח חתך כבל (העמסה + מפל מתח + קצר)",
    description: "בדיקת Ib ≤ In ≤ Iz, מפל מתח 3%/5% ועמידות תרמית אדיאבטית לזרם קצר.",
    tag: "תכנון מתקנים",
  },
  {
    href: "/exam-prep?tab=sketch",
    icon: Sliders,
    title: "סדנת למד לשרטט לפני פתרון (8 תבניות + דף טיוטה ועקיבה)",
    description: "תרגול שרטוט מהיר ב-10 שניות לכוחות, DC, משולש הספקים, RLC, Y/Δ, לולאת תקלה, מפל מתח וסולם פיקוד — עם ציור חופשי בעכבר/אצבע.",
    tag: "חדש • שרטוט למבחן",
  },
  {
    href: "/exam-prep?tab=panel",
    icon: CircuitBoard,
    title: "בונה שרטוט חד-קווי של לוח חשמל (עד 3×80A + ייצוא PNG)",
    description: "תכנון לוח דירתי/תלת-פאזי מלא עם ראשי, SPD, פחת, איזון L1/L2/L3, בדיקת עומסים והורדת סכימה להדפסה.",
    tag: "חדש • תכנון לוחות",
  },
  {
    href: "/exam-prep?tab=wiring",
    icon: Wrench,
    title: "סימולטור חיווט מעשי (7 תרחישים: לוח, דוד, מנוע, Start/Stop, Y/Δ, מדרגות ו-SPD)",
    description: "חיווט מוליכים בצבעי תקן ישראלי, הפעלת מתח חיה, נעילה הדדית בכוכב-משולש, קפיצת פחת 30mA והגנת ברקים.",
    tag: "חיווט מעשי • 7 מעגלים",
  },
];

const professionalLabs = [
  {
    href: "/subjects/industrial-electronics/power-conversion",
    icon: Activity,
    title: "גשר מיישר AC→DC וקבל סינון",
    description: "הדמיית יישור גל מלא והשוואה בין DC פועם ל-DC מסונן בזמן אמת.",
    tag: "אלקטרוניקה תעשייתית",
  },
  {
    href: "/subjects/electrical-machines/motors",
    icon: RotateCw,
    title: "מנוע השראה תלת־פאזי ושדה מסתובב",
    description: "שדה מגנטי מסתובב בסטטור, רוטור כלוב סנאי והיפוך כיוון סיבוב בהחלפת 2 פאזות.",
    tag: "מכונות חשמל",
  },
  {
    href: "/subjects/electrical-installations/earthing-protection",
    icon: ShieldCheck,
    title: "לוח חשמל, הארקה ובדיקת ממסר פחת (30mA)",
    description: "הדמיית זליגה לאדמה וניתוק מיידי של ממסר הפחת להגנה בפני חשמול.",
    tag: "מתקני חשמל",
  },
  {
    href: "/subjects/control-switching/control-circuits",
    icon: Sliders,
    title: "מעגל פיקוד הפעלה/עצירה עם החזקה עצמית (KM1)",
    description: "הפעלה ועצירה אינטראקטיבית של מגען ומגע עזר להחזקה עצמית.",
    tag: "מיתוג, פיקוד ובקרה",
  },
  {
    href: "/subjects/plc/plc-simulation",
    icon: Cpu,
    title: "סימולטור PLC דיגיטלי ומחזור סריקה",
    description: "כניסות דיגיטליות, לוגיקת AND/OR/NOT, צפייה בזמן אמת במחזור הסריקה וביציאות.",
    tag: "בקרים מתוכנתים",
  },
];

export default function LabsPage() {
  return (
    <main className="labsPage" dir="rtl">
      <header className="labsHeader">
        <span><Activity size={15} /> למידה מעשית</span>
        <h1>מעבדות וסימולציות</h1>
        <p>כל הסימולטורים והמעבדות המונפשות של המערכת — מאורגנים לפי סדר הלימוד: תורת החשמל (1–9), כלי תרגול חכמים ומעבדות מקצועיות.</p>
      </header>
      <LabsShowcaseCanvas />

      <section className="labsSection" aria-labelledby="labs-theory-title">
        <div className="labsSectionHead">
          <h2 id="labs-theory-title">1. לומדת תורת החשמל (פרקים 1 עד 9 לפי הסדר)</h2>
          <span>10 מסלולים • 75 תרגילים • 17+ מעבדות Canvas</span>
        </div>
        <div className="labsGrid">
          {electricalTheoryLabs.map(({ href, icon: Icon, title, description, tag }) => (
            <Link className="labsCard" href={href} key={href}>
              <div className="labsCardIcon"><Icon size={25} /></div>
              <span className="labsTag">{tag}</span>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="labsAction">כניסה לפרק <ArrowLeft size={17} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="labsSection" aria-labelledby="labs-tools-title">
        <div className="labsSectionHead">
          <h2 id="labs-tools-title">2. כלי תרגול חכמים, איתור תקלות, חיווט ורישוי</h2>
          <span>6 כלי תרגול ורישוי אינטראקטיביים</span>
        </div>
        <div className="labsGrid">
          {smartToolsLabs.map(({ href, icon: Icon, title, description, tag }) => (
            <Link className="labsCard" href={href} key={href}>
              <div className="labsCardIcon"><Icon size={25} /></div>
              <span className="labsTag">{tag}</span>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="labsAction">פתיחת הכלי <ArrowLeft size={17} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="labsSection" aria-labelledby="labs-pro-title">
        <div className="labsSectionHead">
          <h2 id="labs-pro-title">3. מעבדות מקצועיות משאר מקצועות הקורס</h2>
          <span>אלקטרוניקה • מכונות • מתקנים • פיקוד • PLC</span>
        </div>
        <div className="labsGrid">
          {professionalLabs.map(({ href, icon: Icon, title, description, tag }) => (
            <Link className="labsCard" href={href} key={href}>
              <div className="labsCardIcon"><Icon size={25} /></div>
              <span className="labsTag">{tag}</span>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="labsAction">כניסה למעבדה <ArrowLeft size={17} /></span>
            </Link>
          ))}
        </div>
      </section>

      <p className="labsSafety">הסימולציות מיועדות ללמידה בלבד. אין לבצע עבודה או מדידות במתקן חשמלי חי במסגרת התרגול.</p>
    </main>
  );
}
