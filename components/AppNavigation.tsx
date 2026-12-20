"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  Calculator,
  ChartNoAxesCombined,
  ChevronLeft,
  FlaskConical,
  Home,
  Layers3,
  Pause,
  Play,
  Search,
  Zap,
} from "lucide-react";
import { GlobalSearchModal } from "./GlobalSearchModal";
import { QuickElectricianCalc } from "./QuickElectricianCalc";
import { setGlobalMotionEnabled, useGlobalMotionEnabled } from "../lib/useSystemProgress";

const items = [
  { href: "/", label: "מסך הבית", short: "בית", description: "תמונת מצב וקיצורי דרך", icon: Home, matches: (path: string) => path === "/" },
  { href: "/electrical-theory", label: "לומדת תורת החשמל", short: "תורת החשמל", description: "9 פרקים, נוסחאות ומעבדות Canvas", icon: Zap, matches: (path: string) => path.startsWith("/electrical-theory") },
  { href: "/exam-prep", label: "הכנה לרישוי מוסמך", short: "רישוי", description: "Quick 10, יומן, כבלים ו-PV/EV", icon: Award, matches: (path: string) => path.startsWith("/exam-prep") },
  { href: "/subjects", label: "מקצועות לימוד", short: "מקצועות", description: "54 יחידות לימוד מונפשות", icon: Layers3, matches: (path: string) => path.startsWith("/subjects") },
  { href: "/math", label: "מתמטיקה לחשמל", short: "מתמטיקה", description: "תרגול והסברים אישיים", icon: BookOpen, matches: (path: string) => path.startsWith("/math") },
  { href: "/labs", label: "מעבדות וסימולטורים", short: "מעבדות", description: "למידה מעשית ואינטראקטיבית", icon: FlaskConical, matches: (path: string) => path.startsWith("/labs") },
  { href: "/progress", label: "ההתקדמות שלי", short: "התקדמות", description: "פירוט, מעקב וגיבוי מערכת", icon: ChartNoAxesCombined, matches: (path: string) => path.startsWith("/progress") },
];

function NavigationLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  return (
    <>
      {items.map(({ href, label, short, description, icon: Icon, matches }) => {
        const active = matches(pathname);
        return (
          <Link
            key={href}
            href={href}
            className={["appNavItem", active ? "active" : "", mobile ? "mobile" : ""].filter(Boolean).join(" ")}
            aria-current={active ? "page" : undefined}
          >
            <span className="appNavItemIcon"><Icon size={mobile ? 20 : 19} strokeWidth={2} /></span>
            <span className="appNavItemCopy">
              <strong>{mobile ? short : label}</strong>
              {!mobile && <small>{description}</small>}
            </span>
            {!mobile && <ChevronLeft className="appNavChevron" size={16} />}
          </Link>
        );
      })}
    </>
  );
}

export function AppNavigation() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const motionEnabled = useGlobalMotionEnabled();

  useEffect(() => {
    document.documentElement.dataset.motion = motionEnabled ? "on" : "paused";
  }, [motionEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCalcOpen(false);
        setSearchOpen((prev) => !prev);
      } else if (e.altKey && e.key.toLowerCase() === "c") {
        e.preventDefault();
        setSearchOpen(false);
        setCalcOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <a className="skipToContent" href="#main-content">דלג לתוכן</a>
      <aside className="appSidebar" dir="rtl" aria-label="סרגל ניווט ראשי">
        <Link href="/" className="appSidebarBrand" aria-label="ספארקי — מסך הבית">
          <span className="appSidebarLogo"><Zap size={23} fill="currentColor" /></span>
          <span><strong>ספארקי</strong><small>מרכז הלמידה לחשמל</small></span>
        </Link>

        <button
          type="button"
          className="appSidebarQuickSearch"
          onClick={() => setSearchOpen(true)}
          aria-label="פתח חיפוש מהיר במערכת"
        >
          <Search size={15} />
          <span>חיפוש מהיר…</span>
          <kbd dir="ltr">Ctrl+K</kbd>
        </button>

        <div className="appSidebarSectionLabel">סביבת הלמידה</div>
        <nav className="appSidebarNav" aria-label="ניווט ראשי"><NavigationLinks /></nav>

        <div className="appSidebarTools">
          <button
            type="button"
            className="appSidebarToolBtn"
            onClick={() => setCalcOpen(true)}
            title="מחשבון חשמלאי מהיר (Alt+C)"
          >
            <Calculator size={16} />
            <span>מחשבון חשמלאי</span>
            <kbd dir="ltr">Alt+C</kbd>
          </button>
          <button
            type="button"
            className={`appSidebarToolBtn ${motionEnabled ? "" : "isPaused"}`}
            onClick={() => setGlobalMotionEnabled(!motionEnabled)}
            aria-pressed={!motionEnabled}
          >
            {motionEnabled ? <Pause size={15} /> : <Play size={15} />}
            <span>{motionEnabled ? "הנפשות: פעילות" : "הנפשות: מושהות"}</span>
          </button>
        </div>

        <div className="appSidebarBottom">
          <div className="appSidebarSpark">⚡</div>
          <div><strong>לומדים צעד אחר צעד</strong><span>בלי מבחן כניסה ובלי לחץ</span></div>
        </div>
      </aside>

      <div className="appMobileQuickTools" dir="rtl" aria-label="כלים מהירים">
        <button type="button" onClick={() => setSearchOpen(true)} aria-label="חיפוש מהיר">
          <Search size={17} />
        </button>
        <button type="button" onClick={() => setCalcOpen(true)} aria-label="מחשבון חשמלאי">
          <Calculator size={17} />
        </button>
      </div>

      <nav className="appUnifiedMobileNav" dir="rtl" aria-label="ניווט ראשי"><NavigationLinks mobile /></nav>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <QuickElectricianCalc open={calcOpen} onClose={() => setCalcOpen(false)} />
    </>
  );
}
