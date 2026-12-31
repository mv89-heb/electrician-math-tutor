"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bookmark, BookOpen, FlaskConical, Layers3, Search, X, Zap } from "lucide-react";
import { subjectCatalog } from "../lib/subject-catalog";
import { ELECTRICAL_THEORY_CHAPTERS } from "../lib/electrical-theory-progress";
import { curriculum } from "../lib/curriculum";
import { EXAM_SKETCH_TEMPLATES } from "../lib/exam-sketching";
import { INTERPRETATION_RULINGS } from "../lib/interpretations-committee";
import { toggleBookmark, useBookmarks } from "../lib/bookmarks";

type SearchItem = {
  id: string;
  title: string;
  subtitle: string;
  category: "תורת החשמל" | "מקצועות ויחידות" | "מעבדות וכלים" | "ועדת הפירושים" | "שרטוט" | "מתמטיקה";
  href: string;
  keywords: string;
};

const TOOL_ITEMS: SearchItem[] = [
  {
    id: "tool-hub",
    title: "לומדת תורת החשמל — 9 פרקים מלאים",
    subtitle: "דפי נוסחאות, 75 תרגילים פתורים, מעבדות Canvas ומבחנים",
    category: "תורת החשמל",
    href: "/electrical-theory",
    keywords: "תורת החשמל לומדה נוסחאות פרקים",
  },
  {
    id: "tool-four-steps",
    title: "תרגול בשיטת 4 הצעדים — מצא את האותיות (כל 9 הפרקים)",
    subtitle: "אותיות ← פסילת נוסחאות ← מלכודת יחידות ← הצבה + סבב נוסחאות בלבד",
    category: "תורת החשמל",
    href: "/electrical-theory?mode=four-steps",
    keywords: "אותיות נוסחה יחידות הצבה 4 צעדים פסילה נוסחאות בלבד מלכודות",
  },
  {
    id: "tool-dynamic",
    title: "מחולל תרגילים דינמי + אבחון טעויות",
    subtitle: "אינסוף תרגילים חדשים בכל 9 הפרקים עם זיהוי שגיאות",
    category: "מעבדות וכלים",
    href: "/electrical-theory?mode=dynamic",
    keywords: "מחולל תרגול דינמי טעויות תורת החשמל",
  },
  {
    id: "tool-multimeter",
    title: "מעבדת רב-מודד וירטואלי ואיתור תקלות",
    subtitle: "מדידות מתח, זרם והתנגדות וזיהוי נתק או קצר",
    category: "מעבדות וכלים",
    href: "/electrical-theory?mode=multimeter",
    keywords: "מולטימטר רב מודד תקלות נתק קצר מדידה",
  },
  {
    id: "tool-exam",
    title: "מבחן מסכם מתוזמן — 9 פרקי תורת החשמל",
    subtitle: "בחינת סימולציה מלאה עם ציון ומשוב לפי פרקים",
    category: "מעבדות וכלים",
    href: "/electrical-theory?mode=exam",
    keywords: "מבחן מתוזמן סימולציה רישוי חשמלאי",
  },
  {
    id: "tool-plc",
    title: "סימולטור בקר מתוכנת (PLC Ladder)",
    subtitle: "תכנות מגעים NO/NC, סלילים, טיימרים והחזקה עצמית",
    category: "מעבדות וכלים",
    href: "/subjects/plc/plc-simulation",
    keywords: "plc בקר מתוכנת ladder סולם אוטומציה",
  },
  {
    id: "tool-labs",
    title: "מרכז המעבדות והסימולטורים",
    subtitle: "כל המעבדות המונפשות של הקורס לפי סדר כרונולוגי",
    category: "מעבדות וכלים",
    href: "/labs",
    keywords: "מעבדות סימולטורים קנבס הדמיות",
  },
  {
    id: "tool-progress",
    title: "ההתקדמות שלי וגיבוי מערכת",
    subtitle: "פירוט לפי פרקים ומקצועות, ייצוא וייבוא JSON",
    category: "מעבדות וכלים",
    href: "/progress",
    keywords: "התקדמות ציון גיבוי שחזור json",
  },
  {
    id: "tool-exam-prep",
    title: "הכנה למבחן רישוי חשמלאי מוסמך (מאגר 8.1 — Quick 10 וסימולציות)",
    subtitle: "500 שאלות ב-10 נושאים (3 רמות קושי), אנלוגיות, תרגול אמריקאי/פתוח ומבחן מתוזמן",
    category: "מעבדות וכלים",
    href: "/exam-prep",
    keywords: "רישוי חשמלאי מוסמך quick 10 סימולציה 80A מבחן 500 שאלות מאגר 8.1 אנלוגיה הקראה BESS שנאים",
  },
  {
    id: "tool-exam-cheat-sheet",
    title: "שטיקים, טיפים ומספרי ברזל למבחן (הכי פשוט שיש!)",
    subtitle: "15 מספרי ברזל עם מצב בחינה עצמית, 12 שטיקי זיכרון מהיר ו-6 טריקים למבחן אמריקאי",
    category: "מעבדות וכלים",
    href: "/exam-prep?tab=formulas",
    keywords: "שטיקים טיפים זיכרון מהיר מספרי ברזל אורי פוי 5 אוהם 20 אוהם פחת מגר אמריקאי",
  },
  {
    id: "tool-electric-playground",
    title: "מגרש המשחקים לחשמל — דמויות חיות ואתגרים (וולט, אמפר ואוהם)",
    subtitle: "6 דמויות מונפשות, 6 מיני-משחקים בלי לחץ וגשר ישיר לשאלות מאגר 8.1",
    category: "מעבדות וכלים",
    href: "/playground",
    keywords: "משחק משחקים דמויות וולט אמפר אוהם קבל סליל פחת כוס בירה מגרש משחקים לילדים",
  },
  {
    id: "tool-exam-eve",
    title: "מצב ערב לפני מבחן — חבילת רענון רגועה (30 דקות)",
    subtitle: "15 מספרי ברזל במצב הסתרה, 12 שטיקים, תיקון טעויות עבר וצ׳קליסט בוקר המבחן",
    category: "מעבדות וכלים",
    href: "/exam-eve",
    keywords: "ערב לפני מבחן חבילת חירום רענון צקליסט מספרי ברזל טעויות",
  },
  {
    id: "tool-mistake-review",
    title: "תרגול הטעויות שלי בלבד (חיזוק מהיר)",
    subtitle: "אוסף אוטומטית שאלות שטעית בהן לסבב תיקון ממוקד שמקפיץ ציון",
    category: "מעבדות וכלים",
    href: "/exam-prep?mode=mistakes",
    keywords: "טעויות תיקון טעויות חזרה נקודות חולשה רישוי 8.1",
  },
  {
    id: "tool-panel-builder",
    title: "בונה שרטוט חד-קווי של לוח חשמל שלם (Single-Line Panel Builder)",
    subtitle: "בניית לוח עד 3×80A, איזון פאזות L1/L2/L3, SPD, פחת, עמדת EV והורדת PNG",
    category: "שרטוט",
    href: "/exam-prep?tab=panel",
    keywords: "לוח חשמל שרטוט חד קווי סכימה איזון פאזות SPD פחת ראשי 3x40 3x80",
  },
  {
    id: "tool-sketch-workshop",
    title: "סדנת למד לשרטט ב-10 שניות לפני הפתרון (8 תבניות + עקיבה)",
    subtitle: "דף טיוטה אינטראקטיבי לציור חופשי בעכבר/אצבע + שרטוט מומחה ב-3 שלבים",
    category: "שרטוט",
    href: "/exam-prep?tab=sketch",
    keywords: "שרטוט ציור טיוטה משולש הספקים עכבות כוכב משולש לולאת תקלה פיקוד",
  },
  {
    id: "tool-exam-journal",
    title: "יומן מבחנים אישי — חוזקות וחולשות",
    subtitle: "מעקב ציונים, אחוזי שליטה לפי נושא והיסטוריית מבחנים",
    category: "מעבדות וכלים",
    href: "/exam-prep?tab=journal",
    keywords: "יומן מבחנים חוזקות חולשות היסטוריה רישוי",
  },
  {
    id: "tool-flashcards",
    title: "כרטיסיות שינון חכמות לחוק החשמל וערכי סף (60 כרטיסיות)",
    subtitle: "חזרה מרווחת: 5Ω/20Ω, ועדת הפירושים, כללי שרטוט, מגר, פחת, ANSI ו-PV/EV",
    category: "מעבדות וכלים",
    href: "/exam-prep?tab=flashcards",
    keywords: "כרטיסיות שינון flashcards ערכי סף חוק החשמל צבעים ועדת פירושים",
  },
  {
    id: "tool-wiring-sim",
    title: "סימולטור חיווט מעשי (7 תרחישים: לוח, דוד, מנוע, Start/Stop, Y/Δ, מדרגות ו-SPD)",
    subtitle: "חיווט בצבעים תקניים עם הפעלת מתח חיה וזיהוי קצר / קפיצת פחת / נעילה הדדית",
    category: "מעבדות וכלים",
    href: "/exam-prep?tab=wiring",
    keywords: "חיווט לוח דירתי פחת דוד דו קוטבי מנוע תלת פאזי כוכב משולש מדרגות SPD",
  },
  {
    id: "tool-cable-sizing",
    title: "מחשבון שטח חתך כבל תלת-קריטריוני",
    subtitle: "בדיקת העמסה Ib≤In≤Iz, מפל מתח 3%/5% וקצר אדיאבטי",
    category: "מעבדות וכלים",
    href: "/exam-prep?tab=cable",
    keywords: "מחשבון כבל שטח חתך מפל מתח קצר XLPE PVC אלומיניום נחושת",
  },
  {
    id: "tool-field-visuals",
    title: "מעבדות שטח מונפשות: בדיקת מתקן, EV DLM, חדר רטוב, IP/IK, Form ו-LSI",
    subtitle: "6 סימולטורי Canvas אינטראקטיביים לתקנות החשמל, מגר/LT/פחת ולוחות",
    category: "מעבדות וכלים",
    href: "/exam-prep?tab=visuals",
    keywords: "בדיקת מתקן מגר פחת LT EV DLM 6mA חדר רטוב IP IK Form 4b מידור LSI DIP",
  },
  {
    id: "tool-formula-booklet",
    title: "נוסחאון מורחב וטיפים לרישוי חשמלאי מוסמך",
    subtitle: "נוסחאות DC/AC/תלת-פאזי, LT, ANSI 49/50/51 ותחיליות SI להדפסה",
    category: "תורת החשמל",
    href: "/exam-prep?tab=formulas",
    keywords: "נוסחאון מורחב ANSI 49 50 51 5 אוהם 20 אוהם תחיליות SI הדפסה",
  },
  {
    id: "tool-regs-pv-ev",
    title: "תקציר תקנות החשמל, PV סולארי ועמדות טעינה EV",
    subtitle: "סמכויות 3×80A, הארקות, PV DC/SPD, וטעינת רכב חשמלי Type B/DLM",
    category: "מעבדות וכלים",
    href: "/exam-prep?tab=regs",
    keywords: "תקנות חוק החשמל PV סולארי EV עמדת טעינה Mode 3 Type B DLM מגר",
  },
];

function buildSearchIndex(): SearchItem[] {
  const chapterItems: SearchItem[] = ELECTRICAL_THEORY_CHAPTERS.map((ch) => ({
    id: `et-${ch.id}`,
    title: `פרק ${ch.number}: ${ch.title}`,
    subtitle: `${ch.totalQuestions} שאלות במבחן · נוסחאות, מחברת פתרונות ומעבדות`,
    category: "תורת החשמל",
    href: `/electrical-theory?chapter=${ch.id}`,
    keywords: `פרק ${ch.number} ${ch.title} ${ch.shortTitle} תורת החשמל`,
  }));

  const unitItems: SearchItem[] = subjectCatalog.flatMap((subject) =>
    subject.units.map((unit) => ({
      id: `unit-${subject.id}-${unit.id}`,
      title: unit.title,
      subtitle: `${subject.title} · ${unit.description}`,
      category: "מקצועות ויחידות" as const,
      href: `/subjects/${subject.id}/${unit.id}`,
      keywords: `${subject.title} ${unit.title} ${unit.description} ${subject.id} ${unit.id}`,
    })),
  );

  const uniqueMathTopics = [...new Set(curriculum.map((ex) => ex.topic))];
  const mathItems: SearchItem[] = uniqueMathTopics.map((topic, idx) => ({
    id: `math-${idx}`,
    title: `מתמטיקה: ${topic}`,
    subtitle: "תרגול מודרך, רמזים ומחברת פתרון מונפשת",
    category: "מתמטיקה",
    href: "/math",
    keywords: `מתמטיקה ${topic} משוואות חשבון`,
  }));

  const sketchItems: SearchItem[] = EXAM_SKETCH_TEMPLATES.map((tpl) => ({
    id: `sketch-${tpl.id}`,
    title: `שרטוט: ${tpl.shortTitleHe}`,
    subtitle: `${tpl.categoryHe} · ${tpl.visualInsightHe.slice(0, 78)}…`,
    category: "שרטוט",
    href: "/exam-prep?tab=sketch",
    keywords: `שרטוט ציור ${tpl.titleHe} ${tpl.shortTitleHe} ${tpl.formulaAnchorLtr}`,
  }));

  const rulingItems: SearchItem[] = INTERPRETATION_RULINGS.map((r) => ({
    id: `ruling-${r.id}`,
    title: `ועדת הפירושים: ${r.titleHe}`,
    subtitle: `${r.topicHe} · ${r.examTipHe}`,
    category: "ועדת הפירושים",
    href: "/exam-prep?tab=regs",
    keywords: `ועדת הפירושים תקנות ${r.topicHe} ${r.titleHe} ${r.issueHe} ${r.rulingHe}`,
  }));

  return [...TOOL_ITEMS, ...chapterItems, ...sketchItems, ...rulingItems, ...unitItems, ...mathItems];
}

export function GlobalSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const bookmarks = useBookmarks();
  const bookmarkIdSet = useMemo(() => new Set(bookmarks.map((b) => b.id)), [bookmarks]);

  const allItems = useMemo(() => buildSearchIndex(), []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = onlyBookmarks ? allItems.filter((item) => bookmarkIdSet.has(item.id)) : allItems;
    if (!q) return pool.slice(0, 14);
    return pool
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q),
      )
      .slice(0, 20);
  }, [allItems, query, onlyBookmarks, bookmarkIdSet]);

  const safeActiveIdx = Math.min(activeIdx, Math.max(0, results.length - 1));

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(id);
  }, [open]);

  if (!open) return null;

  function navigateTo(href: string) {
    setQuery("");
    setActiveIdx(0);
    onClose();
    router.push(href);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((prev) => (results.length ? (prev + 1) % results.length : 0));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
      return;
    }
    if (e.key === "Enter" && results[safeActiveIdx]) {
      e.preventDefault();
      navigateTo(results[safeActiveIdx].href);
    }
  }

  const categoryIcon = (cat: SearchItem["category"]) => {
    if (cat === "תורת החשמל") return <Zap size={16} />;
    if (cat === "מעבדות וכלים") return <FlaskConical size={16} />;
    if (cat === "מתמטיקה") return <BookOpen size={16} />;
    return <Layers3 size={16} />;
  };

  return (
    <div
      className="sparkyModalOverlay"
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="חיפוש מהיר במערכת"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div className="sparkySearchModal" onClick={(e) => e.stopPropagation()}>
        <div className="sparkySearchHeader">
          <Search size={18} className="sparkySearchIcon" />
          <input
            ref={inputRef}
            type="search"
            className="sparkySearchInput"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder="חפש פרק, נושא, נוסחה, מעבדה או יחידת לימוד (למשל: קולון, תלת פאזי, פחת, PLC)…"
            aria-label="חיפוש מהיר בכל תכני המערכת"
          />
          <button
            type="button"
            className="sparkyModalClose"
            onClick={onClose}
            aria-label="סגור חיפוש"
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, padding: "8px 14px", borderBottom: "1px solid rgba(148,163,184,0.22)" }}>
          <button
            type="button"
            onClick={() => {
              setOnlyBookmarks(false);
              setActiveIdx(0);
            }}
            style={{
              padding: "4px 10px",
              borderRadius: 999,
              border: !onlyBookmarks ? "1.5px solid #0284c7" : "1px solid #cbd5e1",
              background: !onlyBookmarks ? "#0284c7" : "transparent",
              color: !onlyBookmarks ? "#ffffff" : "inherit",
              fontWeight: 800,
              fontSize: "0.78rem",
              cursor: "pointer",
            }}
          >
            הכל ({allItems.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setOnlyBookmarks(true);
              setActiveIdx(0);
            }}
            style={{
              padding: "4px 10px",
              borderRadius: 999,
              border: onlyBookmarks ? "1.5px solid #d97706" : "1px solid #cbd5e1",
              background: onlyBookmarks ? "#d97706" : "transparent",
              color: onlyBookmarks ? "#ffffff" : "inherit",
              fontWeight: 800,
              fontSize: "0.78rem",
              cursor: "pointer",
            }}
          >
            ⭐ סימניות שלי ({bookmarks.length})
          </button>
        </div>

        <div className="sparkySearchResults" role="listbox">
          {results.length === 0 ? (
            <div className="sparkySearchEmpty">
              {onlyBookmarks
                ? "עדיין לא שמרת סימניות — לחץ על סמל הסימנייה (☆) ליד כל תוצאה כדי לשמור אותה לחזרה מהירה לפני המבחן."
                : `לא נמצאו תוצאות עבור "${query}". נסה מילות מפתח כמו "אוהם", "שרטוט", "ועדת הפירושים" או "מנוע".`}
            </div>
          ) : (
            results.map((item, idx) => {
              const saved = bookmarkIdSet.has(item.id);
              return (
                <div
                  key={item.id}
                  role="option"
                  aria-selected={idx === safeActiveIdx}
                  className={`sparkySearchItem ${idx === safeActiveIdx ? "active" : ""}`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  style={{ display: "flex", alignItems: "center", gap: 6, width: "100%" }}
                >
                  <button
                    type="button"
                    onClick={() => navigateTo(item.href)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      flex: 1,
                      background: "transparent",
                      border: "none",
                      color: "inherit",
                      textAlign: "right",
                      cursor: "pointer",
                      padding: 0,
                      minWidth: 0,
                    }}
                  >
                    <span className="sparkySearchItemIcon">{categoryIcon(item.category)}</span>
                    <span className="sparkySearchItemCopy">
                      <strong>{item.title}</strong>
                      <small>{item.subtitle}</small>
                    </span>
                    <span className="sparkySearchBadge">{item.category}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={saved ? `הסר סימנייה: ${item.title}` : `שמור בסימניות: ${item.title}`}
                    aria-pressed={saved}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBookmark({
                        id: item.id,
                        title: item.title,
                        subtitle: item.subtitle,
                        href: item.href,
                        category: item.category,
                      });
                    }}
                    style={{
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      color: saved ? "#d97706" : "#94a3b8",
                      padding: "4px",
                      display: "inline-flex",
                      alignItems: "center",
                    }}
                  >
                    <Bookmark size={15} fill={saved ? "#f59e0b" : "none"} />
                  </button>
                  <ArrowLeft size={15} className="sparkySearchArrow" />
                </div>
              );
            })
          )}
        </div>

        <div className="sparkySearchFooter">
          <span>↑↓ לניווט · Enter לבחירה · Esc לסגירה</span>
          <span>{allItems.length} נושאים, פרקים ומעבדות באינדקס</span>
        </div>
      </div>
    </div>
  );
}
