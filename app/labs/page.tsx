import Link from "next/link";
import { ArrowLeft, Activity, Atom, CircuitBoard, Cpu, Flame, Radio, RotateCw, Zap } from "lucide-react";
import { LabsShowcaseCanvas } from "../../components/SystemMotionCanvases";

const labs = [
  {
    href: "/electrical-theory",
    icon: Zap,
    title: "מרכז לומדת תורת החשמל המלאה (פרקים 1–9)",
    description: "כל 9 פרקי תורת החשמל במקום אחד: 64 תרגילים פתורים, 17+ מעבדות Canvas, מחולל תרגילים, מולטימטר ומבחן מסכם.",
    tag: "מסלול מלא • תורת החשמל",
  },
  {
    href: "/electrical-theory?chapter=transients",
    icon: Activity,
    title: "פרק 7: תופעות מעבר RC / RL וקבוע זמן τ",
    description: "תרגילים 7-1 עד 7-6, גרף טעינה/פריקה אקספוננציאלי חי ב-Canvas ומעבדת אגירת אנרגיה.",
    tag: "תורת החשמל • פרק 7",
  },
  {
    href: "/electrical-theory?chapter=power-factor-drop",
    icon: Flame,
    title: "פרק 8: שיפור cos φ, מפל מתח ותבנין",
    description: "תרגילים 8-1 עד 8-6, מעבדת קבלים לשיפור גורם הספק ובודק עמידה בתקן מפל מתח (3%/5%).",
    tag: "תורת החשמל • פרק 8",
  },
  {
    href: "/electrical-theory?chapter=electromagnetism",
    icon: RotateCw,
    title: "פרק 9: אלקטרומגנטיות, פאראדיי ושנאי אידיאלי",
    description: "תרגילים 9-1 עד 9-6, סימולטור שנאי חי עם שטף מגנטי בליבה ומעבדת כוח לורנץ.",
    tag: "תורת החשמל • פרק 9",
  },
  {
    href: "/subjects/physics/matter-charge",
    icon: Atom,
    title: "פרק 1: מטענים, כוחות ושדות חשמליים",
    description: "דף נוסחאות וקבועים מונפש, תרגילים 1-1 עד 1-10, בונה אטום ויון, חוק קולון ואיור 1-9.",
    tag: "תורת החשמל • פרק 1",
  },
  {
    href: "/subjects/electrical-theory/electrical-quantities",
    icon: Zap,
    title: "פרק 2: מתח, זרם, התנגדות וחוק אוהם",
    description: "תרגילים 2-1 עד 2-8, סימולטור זרימת אלקטרונים וחוק אוהם, ובונה התנגדות כבל (R = ρ·L/A).",
    tag: "תורת החשמל • פרק 2",
  },
  {
    href: "/subjects/electrical-theory/dc-circuits",
    icon: CircuitBoard,
    title: "פרק 3: מעגלי זרם ישר וחוקי קירכהוף",
    description: "תרגילים 3-1 עד 3-8, סימולטור מעגלים טורי/מקבילי/מעורב וסימולטור KVL ומקור מעשי.",
    tag: "תורת החשמל • פרק 3",
  },
  {
    href: "/subjects/electrical-theory/power-energy",
    icon: Flame,
    title: "פרק 4: הספק, אנרגיה, חום ונצילות",
    description: "תרגילים 4-1 עד 4-6, סימולטור התחממות כבל (חוק ג׳אול) ודיאגרמת סנקי לנצילות ועלות kWh.",
    tag: "תורת החשמל • פרק 4",
  },
  {
    href: "/subjects/electrical-theory/ac-circuits",
    icon: Radio,
    title: "פרק 5: זרם חילופין (AC), RLC ועכבה",
    description: "תרגילים 5-1 עד 5-8, אוסצילוסקופ חי ופאזור מסתובב, משולש עכבות ותדר תהודה.",
    tag: "תורת החשמל • פרק 5",
  },
  {
    href: "/subjects/electrical-theory/three-phase",
    icon: RotateCw,
    title: "פרק 6: מערכות תלת־פאזיות (כוכב / משולש)",
    description: "תרגילים 6-1 עד 6-6, סימולטור 3 גלי 120° והשוואה חיה בין חיבור כוכב (Y) למשולש (Δ).",
    tag: "תורת החשמל • פרק 6",
  },
  {
    href: "/subjects/plc/plc-simulation",
    icon: Cpu,
    title: "למידה ותרגול PLC",
    description: "בחר כניסות דיגיטליות, בנה תנאי AND/OR/NOT וצפה בזמן אמת בתהליך הלוגיקה ובשתי יציאות וירטואליות.",
    tag: "בקרים מתוכנתים",
  },
];

export default function LabsPage() {
  return (
    <main className="labsPage" dir="rtl">
      <header className="labsHeader">
        <span><Activity size={15} /> למידה מעשית</span>
        <h1>מעבדות וסימולציות</h1>
        <p>לומדים דרך התנסות, הנפשות HTML5 Canvas, בדיקת תרחישים והבנת התוצאות — בסביבה לימודית בטוחה.</p>
      </header>
      <LabsShowcaseCanvas />
      <section className="labsGrid">
        {labs.map(({ href, icon: Icon, title, description, tag }) => (
          <Link className="labsCard" href={href} key={href}>
            <div className="labsCardIcon"><Icon size={25} /></div>
            <span className="labsTag">{tag}</span>
            <h2>{title}</h2>
            <p>{description}</p>
            <span className="labsAction">כניסה ללומדה <ArrowLeft size={17} /></span>
          </Link>
        ))}
      </section>
      <p className="labsSafety">הסימולציות מיועדות ללמידה בלבד. אין לבצע עבודה או מדידות במתקן חשמלי חי במסגרת התרגול.</p>
    </main>
  );
}
