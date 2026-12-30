"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  Accessibility,
  Award,
  BookOpen,
  Calculator,
  ChartNoAxesCombined,
  ChevronLeft,
  Contrast,
  FlaskConical,
  Gamepad2,
  Home,
  Layers3,
  Menu,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Play,
  Search,
  Sun,
  X,
  Zap,
} from "lucide-react";
import { GlobalSearchModal } from "./GlobalSearchModal";
import { QuickElectricianCalc } from "./QuickElectricianCalc";
import { setGlobalMotionEnabled, useGlobalMotionEnabled } from "../lib/useSystemProgress";
import {
  updateAccessibilityPrefs,
  useAccessibilityPrefs,
  type FontScale,
} from "../lib/user-preferences";

const FOCUS_MODE_STORAGE_KEY = "sparky-focus-mode-v1";
const FOCUS_MODE_EVENT = "sparky-focus-mode-change";

function subscribeFocusMode(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(FOCUS_MODE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(FOCUS_MODE_EVENT, listener);
  };
}

function getFocusModeSnapshot(): boolean {
  try {
    return window.localStorage.getItem(FOCUS_MODE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeFocusMode(next: boolean) {
  try {
    window.localStorage.setItem(FOCUS_MODE_STORAGE_KEY, next ? "1" : "0");
    window.dispatchEvent(new Event(FOCUS_MODE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

const items = [
  { href: "/", label: "מסך הבית", short: "בית", description: "מסלול למידה ומוכנות לרישוי", icon: Home, matches: (path: string) => path === "/" },
  { href: "/playground", label: "מגרש משחקים לחשמל", short: "משחקים", description: "דמויות חיות, מיני-משחקים ו-8.1", icon: Gamepad2, matches: (path: string) => path.startsWith("/playground") },
  { href: "/electrical-theory", label: "לומדת תורת החשמל", short: "תורת החשמל", description: "9 נושאים, אנלוגיות ו-450 תרגילים", icon: Zap, matches: (path: string) => path.startsWith("/electrical-theory") },
  { href: "/exam-prep", label: "הכנה לרישוי (מאגר 8.1)", short: "רישוי", description: "500 שאלות, אנלוגיות וסימולציות", icon: Award, matches: (path: string) => path.startsWith("/exam-prep") },
  { href: "/subjects", label: "מקצועות לימוד", short: "מקצועות", description: "54 יחידות לימוד מונפשות", icon: Layers3, matches: (path: string) => path.startsWith("/subjects") },
  { href: "/math", label: "מתמטיקה לחשמל", short: "מתמטיקה", description: "תרגול הדרגתי והסברים", icon: BookOpen, matches: (path: string) => path.startsWith("/math") },
  { href: "/labs", label: "מעבדות וסימולטורים", short: "מעבדות", description: "מעבדות Canvas, חיווט ושרטוט", icon: FlaskConical, matches: (path: string) => path.startsWith("/labs") },
  { href: "/progress", label: "ההתקדמות שלי", short: "התקדמות", description: "מעקב, תוכנית לימוד וגיבוי", icon: ChartNoAxesCombined, matches: (path: string) => path.startsWith("/progress") },
];

const MOBILE_PRIMARY_HREFS = new Set(["/", "/electrical-theory", "/exam-prep", "/subjects"]);

function DesktopNavigationLinks() {
  const pathname = usePathname();
  return (
    <>
      {items.map(({ href, label, description, icon: Icon, matches }) => {
        const active = matches(pathname);
        return (
          <Link
            key={href}
            href={href}
            className={["appNavItem", active ? "active" : ""].filter(Boolean).join(" ")}
            aria-current={active ? "page" : undefined}
          >
            <span className="appNavItemIcon"><Icon size={18} strokeWidth={2} /></span>
            <span className="appNavItemCopy">
              <strong>{label}</strong>
              <small>{description}</small>
            </span>
            <ChevronLeft className="appNavChevron" size={16} />
          </Link>
        );
      })}
    </>
  );
}

export function AppNavigation() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const focusMode = useSyncExternalStore(subscribeFocusMode, getFocusModeSnapshot, () => false);
  const setFocusMode = (next: boolean | ((prev: boolean) => boolean)) => {
    const resolved = typeof next === "function" ? next(getFocusModeSnapshot()) : next;
    writeFocusMode(resolved);
  };

  const motionEnabled = useGlobalMotionEnabled();
  const prefs = useAccessibilityPrefs();

  useEffect(() => {
    document.documentElement.dataset.focusMode = focusMode ? "on" : "off";
  }, [focusMode]);

  useEffect(() => {
    document.documentElement.dataset.motion = motionEnabled ? "on" : "paused";
  }, [motionEnabled]);

  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.dataset.fontScale = prefs.fontScale;
    document.documentElement.dataset.contrast = prefs.highContrast ? "high" : "normal";
  }, [prefs.theme, prefs.fontScale, prefs.highContrast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCalcOpen(false);
        setA11yOpen(false);
        setMobileMoreOpen(false);
        setSearchOpen((prev) => !prev);
      } else if (e.altKey && e.key.toLowerCase() === "c") {
        e.preventDefault();
        setSearchOpen(false);
        setA11yOpen(false);
        setMobileMoreOpen(false);
        setCalcOpen((prev) => !prev);
      } else if (e.altKey && e.key.toLowerCase() === "f") {
        e.preventDefault();
        setFocusMode((prev) => !prev);
      } else if (e.key === "Escape") {
        setA11yOpen(false);
        setMobileMoreOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const cycleFontScale = (next: FontScale) => updateAccessibilityPrefs({ fontScale: next });
  const isMoreRouteActive = items.some((it) => !MOBILE_PRIMARY_HREFS.has(it.href) && it.matches(pathname));

  return (
    <>
      <a className="skipToContent" href="#main-content">דלג לתוכן</a>
      {focusMode && (
        <button
          type="button"
          className="appFocusRestoreBtn"
          onClick={() => setFocusMode(false)}
          title="הצג שוב את תפריט הניווט (Alt+F)"
        >
          <PanelRightOpen size={16} />
          <span>תפריט ניווט</span>
        </button>
      )}
      <aside className="appSidebar" dir="rtl" aria-label="סרגל ניווט ראשי">
        <div className="appSidebarBrandRow">
          <Link href="/" className="appSidebarBrand" aria-label="ספארקי — מסך הבית">
            <span className="appSidebarLogo"><Zap size={22} fill="currentColor" /></span>
            <span><strong>ספארקי</strong><small>לומדת חשמלאי מוסמך</small></span>
          </Link>
          <button
            type="button"
            className="appSidebarCollapseBtn"
            onClick={() => setFocusMode(true)}
            title="מצב מיקוד — הסתר תפריט למסך רחב (Alt+F)"
            aria-label="הסתר תפריט למצב מיקוד"
          >
            <PanelRightClose size={16} />
          </button>
        </div>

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
        <nav className="appSidebarNav" aria-label="ניווט ראשי"><DesktopNavigationLinks /></nav>

        <div className="appSidebarTools">
          <button
            type="button"
            className="appSidebarToolBtn"
            onClick={() => setCalcOpen(true)}
            title="מחשבון חשמלאי מהיר (Alt+C)"
          >
            <Calculator size={15} />
            <span>מחשבון חשמלאי</span>
            <kbd dir="ltr">Alt+C</kbd>
          </button>

          <div className="appSidebarQuickRow">
            <button
              type="button"
              className={`appSidebarIconBtn ${prefs.theme === "dark" ? "isActive" : ""}`}
              onClick={() => updateAccessibilityPrefs({ theme: prefs.theme === "dark" ? "light" : "dark" })}
              aria-pressed={prefs.theme === "dark"}
              title={prefs.theme === "dark" ? "מעבר למצב בהיר" : "מעבר למצב כהה"}
            >
              {prefs.theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              <span>{prefs.theme === "dark" ? "בהיר" : "כהה"}</span>
            </button>

            <button
              type="button"
              className={`appSidebarIconBtn ${a11yOpen || prefs.fontScale !== "normal" || prefs.highContrast ? "isActive" : ""}`}
              onClick={() => setA11yOpen((v) => !v)}
              aria-expanded={a11yOpen}
              title="תפריט נגישות (תקן 5568)"
            >
              <Accessibility size={15} />
              <span>נגישות</span>
            </button>

            <button
              type="button"
              className={`appSidebarIconBtn ${!motionEnabled ? "isPaused" : ""}`}
              onClick={() => setGlobalMotionEnabled(!motionEnabled)}
              aria-pressed={!motionEnabled}
              title={motionEnabled ? "השהה הנפשות" : "הפעל הנפשות"}
            >
              {motionEnabled ? <Pause size={14} /> : <Play size={14} />}
              <span>{motionEnabled ? "הנפשה" : "מושהה"}</span>
            </button>
          </div>

          {a11yOpen && (
            <div className="appA11yPanel" role="region" aria-label="הגדרות נגישות">
              <div className="appA11yRow">
                <span>גודל טקסט</span>
                <div className="appA11yBtnGroup">
                  {(
                    [
                      ["normal", "רגיל"],
                      ["large", "A+"],
                      ["xlarge", "A++"],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      className={prefs.fontScale === val ? "active" : ""}
                      onClick={() => cycleFontScale(val)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className={`appA11yToggle ${prefs.highContrast ? "active" : ""}`}
                onClick={() => updateAccessibilityPrefs({ highContrast: !prefs.highContrast })}
                aria-pressed={prefs.highContrast}
              >
                <Contrast size={14} />
                <span>ניגודיות גבוהה (תקן 5568)</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* SPACIOUS 5-SLOT MOBILE BOTTOM DOCK (NO FLOATING OVERLAP BUTTONS!) */}
      <nav className="appUnifiedMobileNav" dir="rtl" aria-label="ניווט ראשי">
        {items
          .filter((it) => MOBILE_PRIMARY_HREFS.has(it.href))
          .map(({ href, short, icon: Icon, matches }) => {
            const active = matches(pathname);
            return (
              <Link
                key={href}
                href={href}
                className={["appNavItem", "mobile", active ? "active" : ""].filter(Boolean).join(" ")}
                aria-current={active ? "page" : undefined}
                onClick={() => setMobileMoreOpen(false)}
              >
                <span className="appNavItemIcon"><Icon size={20} strokeWidth={2} /></span>
                <span className="appNavItemCopy"><strong>{short}</strong></span>
              </Link>
            );
          })}
        <button
          type="button"
          className={["appNavItem", "mobile", mobileMoreOpen || isMoreRouteActive ? "active" : ""].filter(Boolean).join(" ")}
          onClick={() => setMobileMoreOpen((v) => !v)}
          aria-expanded={mobileMoreOpen}
          aria-label="תפריט נוסף, כלים ונגישות"
        >
          <span className="appNavItemIcon">{mobileMoreOpen ? <X size={20} /> : <Menu size={20} />}</span>
          <span className="appNavItemCopy"><strong>עוד</strong></span>
        </button>
      </nav>

      {/* MOBILE SLIDE-UP MORE & ACCESSIBILITY DRAWER */}
      {mobileMoreOpen && (
        <div className="appMobileSheetOverlay" dir="rtl" onClick={() => setMobileMoreOpen(false)}>
          <div
            className="appMobileSheet"
            role="dialog"
            aria-modal="true"
            aria-label="עמודים נוספים, כלים ונגישות"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="appMobileSheetHead">
              <strong>עוד בספארקי — כלים ונגישות</strong>
              <button type="button" onClick={() => setMobileMoreOpen(false)} aria-label="סגור תפריט">
                <X size={18} />
              </button>
            </div>

            <div className="appMobileSheetLinks">
              {items
                .filter((it) => !MOBILE_PRIMARY_HREFS.has(it.href))
                .map(({ href, label, description, icon: Icon, matches }) => (
                  <Link
                    key={href}
                    href={href}
                    className={`appMobileSheetLink ${matches(pathname) ? "active" : ""}`}
                    onClick={() => setMobileMoreOpen(false)}
                  >
                    <Icon size={18} />
                    <span>
                      <strong>{label}</strong>
                      <small>{description}</small>
                    </span>
                  </Link>
                ))}
            </div>

            <div className="appMobileSheetTools">
              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  setSearchOpen(true);
                }}
              >
                <Search size={16} /> חיפוש מהיר
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  setCalcOpen(true);
                }}
              >
                <Calculator size={16} /> מחשבון חשמלאי
              </button>
              <button
                type="button"
                onClick={() => updateAccessibilityPrefs({ theme: prefs.theme === "dark" ? "light" : "dark" })}
              >
                {prefs.theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                {prefs.theme === "dark" ? " מצב בהיר" : " מצב כהה"}
              </button>
              <button
                type="button"
                onClick={() =>
                  cycleFontScale(
                    prefs.fontScale === "normal" ? "large" : prefs.fontScale === "large" ? "xlarge" : "normal",
                  )
                }
              >
                <Accessibility size={16} /> טקסט:{" "}
                {prefs.fontScale === "normal" ? "רגיל" : prefs.fontScale === "large" ? "גדול" : "ענק"}
              </button>
              <button
                type="button"
                onClick={() => updateAccessibilityPrefs({ highContrast: !prefs.highContrast })}
              >
                <Contrast size={16} /> {prefs.highContrast ? "ניגודיות: גבוהה" : "ניגודיות רגילה"}
              </button>
              <button
                type="button"
                onClick={() => setGlobalMotionEnabled(!motionEnabled)}
              >
                {motionEnabled ? <Pause size={16} /> : <Play size={16} />}
                {motionEnabled ? " השהה הנפשות" : " הפעל הנפשות"}
              </button>
            </div>
          </div>
        </div>
      )}

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <QuickElectricianCalc open={calcOpen} onClose={() => setCalcOpen(false)} />
    </>
  );
}
