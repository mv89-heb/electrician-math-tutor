"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, BookOpen, FlaskConical, Layers3, Search, X, Zap } from "lucide-react";
import { subjectCatalog } from "../lib/subject-catalog";
import { ELECTRICAL_THEORY_CHAPTERS } from "../lib/electrical-theory-progress";
import { curriculum } from "../lib/curriculum";

type SearchItem = {
  id: string;
  title: string;
  subtitle: string;
  category: "תורת החשמל" | "מקצועות ויחידות" | "מעבדות וכלים" | "מתמטיקה";
  href: string;
  keywords: string;
};

const TOOL_ITEMS: SearchItem[] = [
  {
    id: "tool-hub",
    title: "לומדת תורת החשמל — 9 פרקים מלאים",
    subtitle: "דפי נוסחאות, 64 תרגילים פתורים, מעבדות Canvas ומבחנים",
    category: "תורת החשמל",
    href: "/electrical-theory",
    keywords: "תורת החשמל לומדה נוסחאות פרקים",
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
    href: "/subjects/plc/plc-fundamentals",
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

  return [...TOOL_ITEMS, ...chapterItems, ...unitItems, ...mathItems];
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
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allItems = useMemo(() => buildSearchIndex(), []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q),
      )
      .slice(0, 18);
  }, [allItems, query]);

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

        <div className="sparkySearchResults" role="listbox">
          {results.length === 0 ? (
            <div className="sparkySearchEmpty">
              לא נמצאו תוצאות עבור &ldquo;{query}&rdquo;. נסה מילות מפתח כמו &ldquo;אוהם&rdquo;, &ldquo;שנאי&rdquo;, &ldquo;מפל מתח&rdquo; או &ldquo;מנוע&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={idx === safeActiveIdx}
                className={`sparkySearchItem ${idx === safeActiveIdx ? "active" : ""}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => navigateTo(item.href)}
              >
                <span className="sparkySearchItemIcon">{categoryIcon(item.category)}</span>
                <span className="sparkySearchItemCopy">
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </span>
                <span className="sparkySearchBadge">{item.category}</span>
                <ArrowLeft size={15} className="sparkySearchArrow" />
              </button>
            ))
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
