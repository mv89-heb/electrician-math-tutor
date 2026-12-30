"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { getCategoryIdFromHash, getSubjectsByCategory, subjectCategories, subjectCatalog } from "../../lib/subject-catalog";
import { SubjectsConstellationCanvas } from "../../components/SystemMotionCanvases";
import { useSubjectProgressStore } from "../../lib/useSystemProgress";

function subscribeHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

function getHashSnapshot() {
  return typeof window === "undefined" ? "" : window.location.hash;
}

export default function SubjectsPage() {
  const locationHash = useSyncExternalStore(subscribeHash, getHashSnapshot, () => "");
  const [categoryOverride, setCategoryOverride] = useState<string | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { completedUnitIds } = useSubjectProgressStore();

  const activeCategory = categoryOverride ?? getCategoryIdFromHash(locationHash) ?? "all";
  const setActiveCategory = (category: string) => setCategoryOverride(category);

  const subjects = useMemo(() => {
    const base = activeCategory === "all" ? subjectCatalog : getSubjectsByCategory(activeCategory);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (subject) =>
        subject.title.toLowerCase().includes(q) ||
        subject.description.toLowerCase().includes(q) ||
        subject.units.some(
          (unit) =>
            unit.title.toLowerCase().includes(q) ||
            unit.description.toLowerCase().includes(q),
        ),
    );
  }, [activeCategory, searchQuery]);

  const visibleSubjects = selectedSubjectId
    ? subjects.filter((subject) => subject.id === selectedSubjectId)
    : subjects;

  const coreCount = subjectCatalog.filter((subject) => subject.status === "core").length;
  const totalUnitCount = subjectCatalog.reduce((sum, subject) => sum + subject.units.length, 0);

  return (
    <main dir="rtl" className="subjectsPage">
      <style>{`
        .subjectsPage{min-height:100vh;background:var(--bg);color:var(--ink);padding:28px 20px 64px;font-family:inherit}
        .subjectsWrap{max-width:1120px;margin:0 auto}
        .subjectsHero{background:linear-gradient(120deg,#122b4d,#1d527b);color:#fff;border-radius:24px;padding:30px;margin-bottom:20px;box-shadow:0 14px 34px #122b4d1c}
        .subjectsEyebrow{font-size:13px;color:#b9d8f4;font-weight:700;margin-bottom:10px}
        .subjectsHero h1{font-size:clamp(26px,4vw,38px);margin:0 0 12px;line-height:1.2}
        .subjectsHero p{max-width:760px;line-height:1.75;color:#e0edf8;margin:0}
        .subjectsNotice{background:#fff8e8;border:1px solid #f1d89a;border-radius:14px;padding:13px 16px;color:#76531b;line-height:1.65;margin-bottom:18px;font-size:14px}
        .subjectsToolbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px}
        .subjectsSearch{flex:1 1 260px;padding:10px 14px;border-radius:12px;border:1px solid #cbd5e1;background:#fff;font:inherit;font-size:14px;color:var(--ink)}
        .subjectsFilters{display:flex;flex-wrap:wrap;gap:8px;padding:2px 0 14px;margin-bottom:8px}
        .subjectsFilter{white-space:nowrap;border:1px solid #d8e1ed;background:#fff;border-radius:999px;padding:9px 14px;color:#42536a;font:inherit;font-size:13px;cursor:pointer}
        .subjectsFilter.active{background:#183b63;color:white;border-color:#183b63}
        .subjectsGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:16px}
        .subjectChoose{border:0;border-radius:10px;background:#eaf2fb;color:#1d5a9b;padding:9px 12px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap}
        .subjectChoose:hover{background:#dceafa}
        .subjectHubLink{display:inline-flex;align-items:center;gap:6px;margin-right:8px;border-radius:10px;background:#0284c7;color:#fff;padding:9px 12px;font-size:13px;font-weight:800;text-decoration:none}
        .subjectHubLink:hover{background:#0369a1}
        .subjectSelectionBar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:4px 0 16px}
        .subjectSelectionBar h2{font-size:19px;margin:0;color:#1a2c44}
        .subjectSelectionBar p{font-size:13px;color:var(--muted);margin:5px 0 0}
        .subjectBackButton{border:1px solid #d8e1ed;background:#fff;color:#1d5a9b;border-radius:10px;padding:9px 13px;font:inherit;font-weight:700;cursor:pointer}
        .subjectCard{background:#fff;border:1px solid var(--line);border-radius:18px;padding:19px;box-shadow:0 5px 18px #1c35500a}
        .subjectCardHead{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
        .subjectCard h2{font-size:19px;margin:0 0 7px;color:#1a2c44}
        .subjectProgress{font-size:12px;color:#356348;background:#edf7f0;border-radius:8px;padding:7px 9px;margin:10px 0 13px;display:inline-block}
        .subjectCard p{font-size:14px;line-height:1.65;color:var(--muted);margin:0 0 14px}
        .subjectStatus{font-size:11px;border-radius:999px;padding:5px 9px;background:#eaf2fb;color:#28547e;white-space:nowrap}
        .subjectStatus.extra{background:#f3efff;color:#6545a0}
        .subjectUnits{border-top:1px solid #edf1f6;padding-top:12px}
        .subjectUnits h3{font-size:12px;color:#66758a;margin:0 0 9px}
        .subjectUnits ul{padding:0 18px 0 0;margin:0}
        .subjectUnits li{margin:0 0 9px;color:#263a53;font-size:13px;line-height:1.55}
        .subjectUnits li span{display:block;color:#7a8798;font-size:12px}
        .subjectUnits li a{color:#1d5a9b;font-weight:700;text-decoration:none}
        .subjectUnits li a:hover{text-decoration:underline}
        .subjectMath{margin-top:12px;display:flex;flex-wrap:wrap;gap:5px}
        .subjectMath span{font-size:11px;background:#f1f5f9;color:#53677f;border-radius:6px;padding:4px 7px}
        .subjectsFooter{margin-top:28px;text-align:center;color:var(--muted);font-size:13px;line-height:1.7}
        html[data-theme="dark"] .subjectsSearch,
        html[data-theme="dark"] .subjectsFilter,
        html[data-theme="dark"] .subjectBackButton{background:#1e293b;border-color:#334155;color:#f1f5f9}
        html[data-theme="dark"] .subjectsFilter.active{background:#0284c7;border-color:#38bdf8;color:#fff}
        html[data-theme="dark"] .subjectSelectionBar h2,
        html[data-theme="dark"] .subjectCard h2{color:#f8fafc}
        html[data-theme="dark"] .subjectCard{background:#111827;border-color:#1f2937;color:#f1f5f9}
        html[data-theme="dark"] .subjectCard p,
        html[data-theme="dark"] .subjectUnits h3,
        html[data-theme="dark"] .subjectUnits li,
        html[data-theme="dark"] .subjectUnits li span{color:#cbd5e1}
        html[data-theme="dark"] .subjectUnits{border-top-color:#1f2937}
        html[data-theme="dark"] .subjectUnits li a{color:#7dd3fc}
        html[data-theme="dark"] .subjectChoose{background:#1e293b;color:#7dd3fc}
        html[data-theme="dark"] .subjectMath span{background:#1e293b;color:#cbd5e1}
        html[data-theme="dark"] .subjectStatus{background:#1e293b;color:#7dd3fc}
        html[data-theme="dark"] .subjectProgress{background:#064e3b;color:#6ee7b7}
        html[data-theme="dark"] .subjectsNotice{background:#1e293b;border-color:#475569;color:#fde68a}
        @media(max-width:600px){.subjectsPage{padding:18px 13px 44px}.subjectsHero{padding:23px 19px;border-radius:19px}}
      `}</style>
      <div className="subjectsWrap">
        <section className="subjectsHero" style={{ padding: "22px 26px", marginBottom: 14 }}>
          <div className="subjectsEyebrow">מפת הלימודים המסודרת שלך • {subjectCatalog.length} מקצועות ({coreCount} ליבה) • {totalUnitCount} יחידות</div>
          <h1 style={{ fontSize: "clamp(22px, 3vw, 30px)", marginBottom: 8 }}>לומדים חשמל. מבינים איך הכול מתחבר.</h1>
          <p style={{ fontSize: 14.5 }}>
            בחרו מקצוע או סננו לפי תחום כדי לפתוח שיעורים מונפשים ב-Canvas, נוסחאות, תרחישי שטח ובדיקות הבנה.
          </p>
        </section>

        <div className="studyFilterBar" style={{ marginTop: 0 }}>
          <input
            type="search"
            className="studySearchInput"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSelectedSubjectId(null);
            }}
            placeholder="🔍 חפש מקצוע או יחידת לימוד (שנאים, הארקה, PLC, חוק אוהם, תלת־פאזי)..."
            aria-label="חיפוש מקצועות ויחידות לימוד"
          />
          <button
            type="button"
            className={activeCategory === "all" ? "studyFilterPill active" : "studyFilterPill"}
            aria-pressed={activeCategory === "all"}
            onClick={() => { setActiveCategory("all"); setSelectedSubjectId(null); }}
          >
            הכול ({subjectCatalog.length})
          </button>
          {subjectCategories.map((category) => (
            <button
              id={category.id}
              key={category.id}
              type="button"
              className={activeCategory === category.id ? "studyFilterPill active" : "studyFilterPill"}
              aria-pressed={activeCategory === category.id}
              onClick={() => { setActiveCategory(category.id); setSelectedSubjectId(null); }}
            >
              {category.title}
            </button>
          ))}
          {selectedSubjectId && (
            <button
              type="button"
              className="subjectBackButton"
              onClick={() => setSelectedSubjectId(null)}
            >
              → חזרה לכל המקצועות
            </button>
          )}
        </div>

        <div className="subjectSelectionBar">
          <div>
            <h2>{selectedSubjectId ? "המקצוע שנבחר ללמידה" : `מוצגים ${visibleSubjects.length} מקצועות`}</h2>
            <p>{selectedSubjectId ? "לחצו על כל יחידה כדי להיכנס לשיעור המלא." : "לחצו על מקצוע לפתיחת רשימת יחידות הלימוד שלו."}</p>
          </div>
        </div>

        <section className="subjectsGrid" aria-live="polite">
          {visibleSubjects.map((subject) => {
            const doneCount = subject.units.filter((unit) => completedUnitIds.includes(`${subject.id}:${unit.id}`)).length;
            const pct = Math.round((doneCount / Math.max(1, subject.units.length)) * 100);
            return (
              <article className="subjectCard" key={subject.id}>
                <div className="subjectCardHead">
                  <h2>{subject.title}</h2>
                  <span className={subject.status === "core" ? "subjectStatus" : "subjectStatus extra"}>{subject.status === "core" ? "מקצוע ליבה" : "הרחבה"}</span>
                </div>
                <p>{subject.description}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div className="homeProgressTrack" style={{ flex: 1 }}>
                    <span style={{ width: `${pct}%` }} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 800, color: "#0369a1", whiteSpace: "nowrap" }}>
                    {doneCount}/{subject.units.length} ({pct}%)
                  </span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                  <button type="button" className="subjectChoose" aria-expanded={selectedSubjectId === subject.id} aria-controls={`subject-units-${subject.id}`} onClick={() => setSelectedSubjectId(selectedSubjectId === subject.id ? null : subject.id)}>
                    {selectedSubjectId === subject.id ? "הסתרת יחידות ↑" : `פתיחת ${subject.units.length} יחידות ←`}
                  </button>
                  {subject.id === "electrical-theory" && (
                    <Link href="/electrical-theory" className="subjectHubLink">
                      ⚡ לומדת 9 הפרקים המלאה ←
                    </Link>
                  )}
                </div>
                <div className="subjectUnits" id={`subject-units-${subject.id}`} hidden={selectedSubjectId !== subject.id} style={{ marginTop: 12 }}>
                  {selectedSubjectId === subject.id && (
                    <>
                      <h3>{subject.units.length} יחידות לימוד · פתיחת שיעור בלחיצה</h3>
                      <ul>
                        {subject.units.map((unit) => (
                          <li key={unit.id}>
                            <Link href={`/subjects/${subject.id}/${unit.id}`}>{unit.title} ←</Link>
                            <span>{unit.description}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
                {selectedSubjectId === subject.id && subject.units.some((unit) => unit.mathConnections.length > 0) && (
                  <div className="subjectMath" aria-label="קשרי מתמטיקה">
                    {[...new Set(subject.units.flatMap((unit) => unit.mathConnections))].map((item) => <span key={item}>מתמטיקה: {item}</span>)}
                  </div>
                )}
              </article>
            );
          })}
        </section>

        <div style={{ marginTop: 22 }}>
          <SubjectsConstellationCanvas activeCategory={activeCategory} />
        </div>

        <div className="subjectsNotice" style={{ marginTop: 16, marginBottom: 0 }}>
          מפת הלימודים בנויה לפי תחומי ההכשרה לחשמלאי מוסמך. יש לאמת דרישות הסמכה ותקנים מול הסילבוס העדכני. כל תרגול מעשי יתבצע בסביבה מנותקת, מוגנת ובהשגחת מדריך מוסמך בלבד.
        </div>

        <footer className="subjectsFooter">
          {subjectCatalog.length} מקצועות ({coreCount} ליבה) · {totalUnitCount} יחידות לימוד מונפשות במפת התוכן
        </footer>
      </div>
    </main>
  );
}
