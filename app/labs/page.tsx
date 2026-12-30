"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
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
    title: "מרכז לומדת תורת החשמל (פרקים 1–9 + 9 מעבדות אנלוגיה)",
    description: "נקודת הכניסה הראשית לכל 9 פרקי תורת החשמל: מעבדות אנלוגיה חיות, 450 תרגילים מדורגים, 75 תרגילים פתורים ו-17+ מעבדות Canvas.",
    tag: "מסלול מלא • פרקים 1–9",
  },
  {
    href: "/electrical-theory?chapter=electrostatics",
    icon: Atom,
    title: "פרק 1: מטענים, כוחות ושדות חשמליים",
    description: "אנלוגיית רוח במפרש, 50 תרגילים מדורגים, בונה אטום ויון, חוק קולון ואיור 1-9 מונפש.",
    tag: "שלב א׳ • פרק 1",
  },
  {
    href: "/electrical-theory?chapter=ohms-law",
    icon: Zap,
    title: "פרק 2: מתח, זרם, התנגדות וחוק אוהם",
    description: "אנלוגיית מערכת מים בלחץ, 50 תרגילים, סימולטור זרימת זרם, צפיפות זרם, טמפרטורה והתנגדות מוליך (R = ρ·L/A).",
    tag: "שלב א׳ • פרק 2",
  },
  {
    href: "/electrical-theory?chapter=dc-circuits",
    icon: CircuitBoard,
    title: "פרק 3: מעגלי זרם ישר וחוקי קירכהוף",
    description: "אנלוגיית קופות ונתיבים, 50 תרגילים, טורי/מקבילי/מעורב, KCL/KVL, סוללות, ויטסטון ו-Δ→Y.",
    tag: "שלב א׳ • פרק 3",
  },
  {
    href: "/electrical-theory?chapter=power-energy",
    icon: Flame,
    title: "פרק 4: הספק, אנרגיה, חום ונצילות",
    description: "אנלוגיית מנוע ודלק, 50 תרגילים, התחממות כבל תרמית (חוק ג׳אול), דיאגרמת סנקי ודוד חימום.",
    tag: "שלב ב׳ • פרק 4",
  },
  {
    href: "/electrical-theory?chapter=ac-circuits",
    icon: Radio,
    title: "פרק 5: זרם חילופין (AC), RLC ועכבה",
    description: "אנלוגיית מסור דו-כיווני + 90°, 50 תרגילים, אוסצילוסקופ חי ופאזור מסתובב, משולש עכבות ותהודה.",
    tag: "שלב ב׳ • פרק 5",
  },
  {
    href: "/electrical-theory?chapter=three-phase",
    icon: RotateCw,
    title: "פרק 6: מערכות תלת־פאזיות (כוכב / משולש)",
    description: "אנלוגיית 3 בוכנות ב-120°, 50 תרגילים, סימולטור 3 גלים, החלקת מנוע והשוואה חיה בין Y ל-Δ.",
    tag: "שלב ב׳ • פרק 6",
  },
  {
    href: "/electrical-theory?chapter=transients",
    icon: Activity,
    title: "פרק 7: תופעות מעבר RC / RL וקבוע זמן τ",
    description: "אנלוגיית מילוי דלי דרך ברז, 50 תרגילים, גרף טעינה/פריקה אקספוננציאלי חי ב-Canvas ואגירת אנרגיה.",
    tag: "שלב ג׳ • פרק 7",
  },
  {
    href: "/electrical-theory?chapter=power-factor-drop",
    icon: Gauge,
    title: "פרק 8: שיפור cos φ, מפל מתח ותבנין",
    description: "אנלוגיית כוס הבירה וצינור ארוך, 50 תרגילים, קבלים (×1.43) ובודק תקן מפל מתח (3%/5%).",
    tag: "שלב ג׳ • פרק 8",
  },
  {
    href: "/electrical-theory?chapter=electromagnetism",
    icon: RotateCw,
    title: "פרק 9: אלקטרומגנטיות, פאראדיי ושנאי אידיאלי",
    description: "אנלוגיית הילוכים באופניים, 50 תרגילים, סימולטור שנאי חי, זרם קצר (uk%) ומעבדת כוח לורנץ.",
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
    description: "בדיקת מוכנות על כל 9 פרקי תורת החשמל עם ציון מיידי וערכת 3 סבבים.",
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
    description: "תרגול שרטוט מהיר ב-10 שניות לכוחות, DC, משולש הספקים, RLC, Y/Δ, לולאת תקלה, מפל מתח וסולם פיקוד.",
    tag: "שרטוט למבחן",
  },
  {
    href: "/exam-prep?tab=panel",
    icon: CircuitBoard,
    title: "בונה שרטוט חד-קווי של לוח חשמל (עד 3×80A + ייצוא PNG)",
    description: "תכנון לוח דירתי/תלת-פאזי מלא עם ראשי, SPD, פחת, איזון L1/L2/L3, בדיקת עומסים והורדת סכימה להדפסה.",
    tag: "תכנון לוחות",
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

type LabCategoryFilter = "all" | "theory" | "tools" | "pro";

export default function LabsPage() {
  const [filter, setFilter] = useState<LabCategoryFilter>("all");
  const [query, setQuery] = useState("");

  const match = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (item: { title: string; description: string; tag: string }) =>
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.tag.toLowerCase().includes(q);
  }, [query]);

  const visibleTheory = useMemo(() => electricalTheoryLabs.filter(match), [match]);
  const visibleTools = useMemo(() => smartToolsLabs.filter(match), [match]);
  const visiblePro = useMemo(() => professionalLabs.filter(match), [match]);

  return (
    <main className="labsPage" dir="rtl" style={{ paddingTop: 26 }}>
      <header className="labsHeader">
        <span><Activity size={15} /> למידה מעשית ומוחשית</span>
        <h1>מעבדות וסימולציות</h1>
        <p>כל הסימולטורים והמעבדות המונפשות במקום אחד — סננו לפי קטגוריה או חפשו נושא כדי לקפוץ ישירות למעבדה.</p>
      </header>

      <div className="studyFilterBar" role="region" aria-label="סינון וחיפוש מעבדות">
        <input
          type="search"
          className="studySearchInput"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="🔍 חפש מעבדה (אוהם, פחת, כוכב-משולש, PLC, חיווט, שרטוט)..."
          aria-label="חיפוש מעבדות וסימולטורים"
        />
        {(
          [
            ["all", `הכול (${electricalTheoryLabs.length + smartToolsLabs.length + professionalLabs.length})`],
            ["theory", `תורת החשמל (${electricalTheoryLabs.length})`],
            ["tools", `כלי רישוי ושרטוט (${smartToolsLabs.length})`],
            ["pro", `מעבדות מקצועיות (${professionalLabs.length})`],
          ] as Array<[LabCategoryFilter, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={filter === id ? "studyFilterPill active" : "studyFilterPill"}
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {(filter === "all" || filter === "theory") && visibleTheory.length > 0 && (
        <section className="labsSection" aria-labelledby="labs-theory-title">
          <div className="labsSectionHead">
            <h2 id="labs-theory-title">1. לומדת תורת החשמל (פרקים 1 עד 9 לפי הסדר)</h2>
            <span>9 מעבדות אנלוגיה • 450 תרגילים • 17+ מעבדות Canvas</span>
          </div>
          <div className="labsGrid" style={{ marginTop: 14 }}>
            {visibleTheory.map(({ href, icon: Icon, title, description, tag }) => (
              <Link className="labsCard" href={href} key={href}>
                <div className="labsCardIcon"><Icon size={23} /></div>
                <span className="labsTag">{tag}</span>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="labsAction">כניסה לפרק <ArrowLeft size={16} /></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {(filter === "all" || filter === "tools") && visibleTools.length > 0 && (
        <section className="labsSection" aria-labelledby="labs-tools-title">
          <div className="labsSectionHead">
            <h2 id="labs-tools-title">2. כלי תרגול חכמים, איתור תקלות, חיווט ורישוי</h2>
            <span>{smartToolsLabs.length} כלי תרגול ורישוי אינטראקטיביים</span>
          </div>
          <div className="labsGrid" style={{ marginTop: 14 }}>
            {visibleTools.map(({ href, icon: Icon, title, description, tag }) => (
              <Link className="labsCard" href={href} key={href}>
                <div className="labsCardIcon"><Icon size={23} /></div>
                <span className="labsTag">{tag}</span>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="labsAction">פתיחת הכלי <ArrowLeft size={16} /></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {(filter === "all" || filter === "pro") && visiblePro.length > 0 && (
        <section className="labsSection" aria-labelledby="labs-pro-title">
          <div className="labsSectionHead">
            <h2 id="labs-pro-title">3. מעבדות מקצועיות משאר מקצועות הקורס</h2>
            <span>אלקטרוניקה • מכונות • מתקנים • פיקוד • PLC</span>
          </div>
          <div className="labsGrid" style={{ marginTop: 14 }}>
            {visiblePro.map(({ href, icon: Icon, title, description, tag }) => (
              <Link className="labsCard" href={href} key={href}>
                <div className="labsCardIcon"><Icon size={23} /></div>
                <span className="labsTag">{tag}</span>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="labsAction">כניסה למעבדה <ArrowLeft size={16} /></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div style={{ marginTop: 16 }}>
        <LabsShowcaseCanvas />
      </div>

      <p className="labsSafety">הסימולציות מיועדות ללמידה בלבד. אין לבצע עבודה או מדידות במתקן חשמלי חי במסגרת התרגול.</p>
    </main>
  );
}
