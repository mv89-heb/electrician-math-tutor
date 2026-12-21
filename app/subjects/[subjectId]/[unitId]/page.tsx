"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { notFound, useParams } from "next/navigation";
import { getSubjectById, getSubjectUnit, subjectCatalog } from "../../../../lib/subject-catalog";
import { getSubjectEnrichment } from "../../../../lib/subject-enrichment";
import { evaluateLessonAnswer, lessonForUnit } from "../../../../lib/subject-lessons";
import { DcCircuitLab, OhmsLawLab } from "../../../../components/ElectricalLabs";
import { PlcSimulator } from "../../../../components/PlcSimulator";
import { ChargesFieldsTutor } from "../../../../components/ChargesFieldsTutor";
import { TheoryChapterView } from "../../../../components/electrical-theory/TheoryChapterView";
import { CHAPTER_2_OHMS_LAW } from "../../../../components/electrical-theory/chapter2OhmsLaw";
import { CHAPTER_3_DC_CIRCUITS } from "../../../../components/electrical-theory/chapter3DcCircuits";
import { CHAPTER_4_POWER_ENERGY } from "../../../../components/electrical-theory/chapter4PowerEnergy";
import { CHAPTER_5_AC_CIRCUITS } from "../../../../components/electrical-theory/chapter5AcCircuits";
import { CHAPTER_6_THREE_PHASE } from "../../../../components/electrical-theory/chapter6ThreePhase";
import { CHAPTER_7_TRANSIENTS } from "../../../../components/electrical-theory/chapter7Transients";
import { CHAPTER_8_PF_DROP } from "../../../../components/electrical-theory/chapter8PowerFactorDrop";
import { CHAPTER_9_ELECTROMAGNETISM } from "../../../../components/electrical-theory/chapter9Electromagnetism";
import { SubjectVisualCanvas } from "../../../../components/SubjectVisualCanvas";
import { toggleSubjectUnitCompleted, useSubjectProgressStore } from "../../../../lib/useSystemProgress";

export default function SubjectUnitPage() {
  const params = useParams<{ subjectId: string; unitId: string }>();
  const subjectId = params.subjectId;
  const unitId = params.unitId;
  const subject = getSubjectById(subjectId);
  const unit = getSubjectUnit(subjectId, unitId);
  const lesson = lessonForUnit(subjectId, unitId);
  const enrichment = getSubjectEnrichment(subjectId);
  const progress = useSubjectProgressStore();
  const [checkState, setCheckState] = useState<{ key: string; answer: number | null; checked: boolean }>({
    key: "",
    answer: null,
    checked: false,
  });
  const [bonusAnswers, setBonusAnswers] = useState<Record<string, number>>({});

  const progressKey = useMemo(() => `${subjectId}:${unitId}`, [subjectId, unitId]);
  const isCompleted = progress.completedUnitIds.includes(progressKey);
  const answer = checkState.key === progressKey ? checkState.answer : null;
  const checked = checkState.key === progressKey ? checkState.checked : false;

  if (!subject || !unit || !lesson) {
    notFound();
  }

  const allUnits = subjectCatalog.flatMap((item) => item.units.map((entry) => ({ subjectId: item.id, subjectTitle: item.title, unit: entry })));
  const currentUnitIndex = allUnits.findIndex((item) => item.subjectId === subjectId && item.unit.id === unitId);
  const previousUnit = currentUnitIndex > 0 ? allUnits[currentUnitIndex - 1] : undefined;
  const nextUnit = currentUnitIndex >= 0 ? allUnits[currentUnitIndex + 1] : undefined;
  const answerEvaluation = answer === null ? null : evaluateLessonAnswer(lesson, answer);
  const correct = answerEvaluation?.correct ?? false;

  function toggleComplete() {
    toggleSubjectUnitCompleted(progressKey, !isCompleted);
  }

  const isWideTutorUnit =
    (subjectId === "physics" && (unitId === "matter-charge" || unitId === "magnetism-induction")) ||
    (subjectId === "electrical-machines" && unitId === "transformers") ||
    (subjectId === "industrial-electronics" && unitId === "passive-components") ||
    (subjectId === "installation-design" && unitId === "design-calculations") ||
    (subjectId === "electrical-theory" &&
      ["electrical-quantities", "dc-circuits", "power-energy", "ac-circuits", "three-phase"].includes(unitId));

  const hasDedicatedFullTutor = isWideTutorUnit;

  return (
    <main dir="rtl" className="unitPage">
      <style>{`
        .unitPage{min-height:100vh;background:var(--bg);color:var(--ink);padding:26px 18px 60px}
        .unitWrap{max-width:850px;margin:0 auto}
        .unitWrapWide{max-width:1080px}
        .unitNav{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:24px}
        .unitNav a{color:#245b91;text-decoration:none;font-weight:700}
        .unitHero{background:linear-gradient(120deg,#122b4d,#1d527b);color:#fff;border-radius:22px;padding:27px;margin-bottom:18px}
        .unitEyebrow{font-size:13px;color:#b9d8f4;font-weight:700;margin-bottom:8px}
        .unitHero h1{font-size:clamp(25px,4vw,34px);line-height:1.25;margin:0 0 9px}
        .unitHero p{color:#e0edf8;line-height:1.7;margin:0}
        .unitCard{background:white;border:1px solid var(--line);border-radius:17px;padding:22px;margin-bottom:14px}
        .unitCard h2{font-size:19px;margin:0 0 12px}
        .unitCard p{line-height:1.8;color:#4b5d73;margin:0}
        .unitMath{display:flex;gap:7px;flex-wrap:wrap;margin-top:14px}
        .unitMath span{background:#edf4fb;color:#315a80;padding:6px 9px;border-radius:8px;font-size:12px}
        .unitSteps{padding-right:22px;margin:14px 0 0;line-height:1.8;color:#334b64}
        .unitChoices{display:grid;gap:9px;margin-top:15px}
        .unitChoice{border:1px solid #d8e1eb;border-radius:11px;padding:12px 14px;text-align:right;background:white;color:#263c55;font:inherit;cursor:pointer}
        .unitChoice.selected{border-color:#2b6397;background:#edf5fc}
        .unitFeedback{margin-top:14px;border-radius:11px;padding:13px;line-height:1.7;background:#eef6f0;color:#28583a}
        .unitFeedback.wrong{background:#fff4e8;color:#81501b}
        .unitSafety{border-right:4px solid #d59a32;background:#fff8e8;color:#72521c;padding:13px 15px;border-radius:9px;line-height:1.7;margin-top:14px}
        .unitComplete{width:100%;border:0;border-radius:12px;background:#183b63;color:#fff;padding:14px;font:inherit;font-weight:800;cursor:pointer}
        .unitComplete.done{background:#e4f3e9;color:#25613c}.unitSequence{align-items:center;background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin:16px 0}.unitSequence a{color:#245b91;text-decoration:none;font-weight:700}.unitSequence span{font-size:12px;color:#748399}
        .unitEnrichGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:10px;margin-top:12px}
        .unitFormulaBox{background:#0f172a;color:#e2e8f0;border-radius:12px;padding:11px 13px;border:1px solid #334155}
        .unitFormulaBox small{display:block;color:#94a3b8;font-size:11.5px;font-weight:700;margin-bottom:4px}
        .unitFormulaBox code{display:block;direction:ltr;unicode-bidi:isolate;color:#38bdf8;font-family:ui-monospace,Consolas,monospace;font-size:13px;font-weight:800}
        .unitCaseBox{background:#f0f9ff;border:1px solid #bae6fd;border-right:4px solid #0284c7;border-radius:12px;padding:12px 14px;margin-top:12px;color:#0f172a;line-height:1.65;font-size:14px}
        .unitPitfallBox{background:#fff1f2;border:1px solid #fecdd3;border-right:4px solid #e11d48;border-radius:12px;padding:12px 14px;margin-top:10px;color:#881337;line-height:1.65;font-size:14px}
        .unitLabCta{display:inline-flex;align-items:center;gap:7px;margin-top:14px;padding:10px 15px;border-radius:11px;background:#0284c7;color:#fff;text-decoration:none;font-weight:800;font-size:13.5px}
        .unitLabCta:hover{background:#0369a1}
        .unitBonusQ{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-top:12px}
        .unitBonusQ strong{display:block;margin-bottom:8px;color:#0f172a;font-size:14.5px}
        .unitBonusOpts{display:grid;gap:7px}
        .unitBonusBtn{text-align:right;padding:9px 12px;border-radius:9px;border:1.5px solid #cbd5e1;background:#fff;color:#0f172a;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}
        .unitBonusBtn.ok{background:#ecfdf5;border-color:#10b981;color:#065f46}
        .unitBonusBtn.err{background:#fff1f2;border-color:#f43f5e;color:#9f1239}
        .unitBonusExp{margin-top:8px;font-size:13px;color:#334155;line-height:1.55}
        html[data-theme="dark"] .unitCard,html[data-theme="dark"] .unitSequence{background:#111827;border-color:#1f2937;color:#f1f5f9}
        html[data-theme="dark"] .unitCard p,html[data-theme="dark"] .unitBonusExp{color:#94a3b8}
        html[data-theme="dark"] .unitBonusQ{background:#1e293b;border-color:#334155}
        html[data-theme="dark"] .unitBonusQ strong{color:#f8fafc}
        html[data-theme="dark"] .unitBonusBtn{background:#0f172a;border-color:#334155;color:#f1f5f9}
        @media(max-width:600px){.unitPage{padding:16px 12px 40px}.unitHero{padding:22px 18px}.unitCard{padding:18px}}
      `}</style>
      <div className={isWideTutorUnit ? "unitWrap unitWrapWide" : "unitWrap"}>
        <nav className="unitNav">
          <Link href="/subjects">← מפת המקצועות</Link>
          {hasDedicatedFullTutor && <Link href="/electrical-theory">⚡ לומדת תורת החשמל (9 פרקים)</Link>}
          <Link href={`/subjects#${subject.categoryId}`}>{subject.title}</Link>
        </nav>

        <header className="unitHero">
          <div className="unitEyebrow">ספארקי · {subject.title}</div>
          <h1>{lesson.title}</h1>
          <p>{unit.description}</p>
        </header>

        <section className="unitCard">
          <h2>מבינים את הרעיון</h2>
          <p>{lesson.explanation}</p>
          {unit.mathConnections.length > 0 && (
            <div className="unitMath">{unit.mathConnections.map((item) => <span key={item}>קשר מתמטי: {item}</span>)}</div>
          )}
        </section>

        <section className="unitCard">
          <h2>דוגמה מהעולם המקצועי</h2>
          <p>{lesson.example}</p>
          {lesson.mathWalkthrough && (
            <ol className="unitSteps">{lesson.mathWalkthrough.map((step) => <li key={step}>{step}</li>)}</ol>
          )}
        </section>

        {subjectId === "physics" && unitId === "matter-charge" && <ChargesFieldsTutor />}
        {subjectId === "physics" && unitId === "magnetism-induction" && <TheoryChapterView chapter={CHAPTER_9_ELECTROMAGNETISM} />}
        {subjectId === "electrical-theory" && unitId === "electrical-quantities" && (
          <>
            <TheoryChapterView chapter={CHAPTER_2_OHMS_LAW} />
            <OhmsLawLab />
          </>
        )}
        {subjectId === "electrical-theory" && unitId === "dc-circuits" && (
          <>
            <TheoryChapterView chapter={CHAPTER_3_DC_CIRCUITS} />
            <DcCircuitLab />
          </>
        )}
        {subjectId === "electrical-theory" && unitId === "power-energy" && <TheoryChapterView chapter={CHAPTER_4_POWER_ENERGY} />}
        {subjectId === "electrical-theory" && unitId === "ac-circuits" && <TheoryChapterView chapter={CHAPTER_5_AC_CIRCUITS} />}
        {subjectId === "electrical-theory" && unitId === "three-phase" && <TheoryChapterView chapter={CHAPTER_6_THREE_PHASE} />}
        {subjectId === "industrial-electronics" && unitId === "passive-components" && <TheoryChapterView chapter={CHAPTER_7_TRANSIENTS} />}
        {subjectId === "installation-design" && unitId === "design-calculations" && <TheoryChapterView chapter={CHAPTER_8_PF_DROP} />}
        {subjectId === "electrical-machines" && unitId === "transformers" && <TheoryChapterView chapter={CHAPTER_9_ELECTROMAGNETISM} />}
        {!hasDedicatedFullTutor && <SubjectVisualCanvas subjectId={subjectId} unitId={unitId} />}
        {subjectId === "plc" && unitId === "plc-simulation" && <PlcSimulator />}

        <section className="unitCard">
          <h2>בדיקת הבנה קצרה</h2>
          <p>{lesson.checkQuestion}</p>
          <div className="unitChoices" role="group" aria-label="אפשרויות תשובה">
            {lesson.choices.map((choice, index) => (
              <button
                key={choice}
                type="button"
                className={answer === index ? "unitChoice selected" : "unitChoice"}
                aria-pressed={answer === index}
                onClick={() => setCheckState({ key: progressKey, answer: index, checked: false })}
              >
                {["א", "ב", "ג", "ד"][index]}. {choice}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="unitComplete"
            style={{ marginTop: 14, opacity: answer === null ? .55 : 1 }}
            disabled={answer === null}
            onClick={() => setCheckState({ key: progressKey, answer, checked: true })}
          >בדיקת התשובה</button>
          {checked && (
            <div className={correct ? "unitFeedback" : "unitFeedback wrong"} role="status">
              <strong>{correct ? "מצוין!" : "עדיין לא. נסה שוב."}</strong>
              <div>{answerEvaluation?.message}</div>
            </div>
          )}
        </section>

        {lesson.safetyNote && <aside className="unitSafety">{lesson.safetyNote}</aside>}

        {enrichment && (
          <section className="unitCard" aria-label="הרחבה מקצועית ויישום לחשמלאי מוסמך">
            <h2>🧰 העמקה מקצועית — נוסחאות, תרחיש שטח ותרגול נוסף</h2>
            <p>{enrichment.examRelevance}</p>
            <div className="unitEnrichGrid">
              {enrichment.keyFormulas.map((f) => (
                <div key={f.label} className="unitFormulaBox">
                  <small>{f.label}</small>
                  <code dir="ltr">{f.expr}</code>
                </div>
              ))}
            </div>
            <div className="unitCaseBox">
              <strong>📌 תרחיש שטח אמיתי:</strong> {enrichment.fieldCaseStudy}
            </div>
            <div className="unitPitfallBox">
              <strong>⚠️ טעות נפוצה במבחן ובשטח:</strong> {enrichment.commonPitfall}
            </div>
            <Link href={enrichment.recommendedLabHref} className="unitLabCta">
              {enrichment.recommendedLabLabel} ←
            </Link>

            {enrichment.bonusQuestions.map((bq, qIdx) => {
              const chosen = bonusAnswers[bq.id];
              return (
                <div key={bq.id} className="unitBonusQ">
                  <strong>תרגול הרחבה {qIdx + 1}: {bq.question}</strong>
                  <div className="unitBonusOpts">
                    {bq.options.map((opt, oIdx) => {
                      const cls =
                        chosen === undefined
                          ? ""
                          : oIdx === bq.correctIndex
                            ? "ok"
                            : chosen === oIdx
                              ? "err"
                              : "";
                      return (
                        <button
                          key={opt}
                          type="button"
                          className={`unitBonusBtn ${cls}`}
                          onClick={() => setBonusAnswers((prev) => ({ ...prev, [bq.id]: oIdx }))}
                        >
                          {["א׳", "ב׳", "ג׳"][oIdx]} {opt}
                        </button>
                      );
                    })}
                  </div>
                  {chosen !== undefined && (
                    <div className="unitBonusExp" role="status" aria-live="polite">
                      {chosen === bq.correctIndex ? "✅ נכון! " : "❌ לא מדויק — "}
                      {bq.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}

        <nav className="unitNav unitSequence" aria-label="ניווט בין יחידות הלימוד">
          {previousUnit ? <Link href={`/subjects/${previousUnit.subjectId}/${previousUnit.unit.id}`}>← הקודם: {previousUnit.unit.title}</Link> : <span>תחילת מסלול הלימוד</span>}
          <span>יחידה {currentUnitIndex + 1} מתוך {allUnits.length}</span>
          {nextUnit ? <Link href={`/subjects/${nextUnit.subjectId}/${nextUnit.unit.id}`}>הבא: {nextUnit.unit.title} ←</Link> : <Link href="/subjects">סיום המסלול · מפת הלימודים</Link>}
        </nav>

        <section className="unitCard" style={{ marginTop: 15 }}>
          <h2>ההתקדמות שלך</h2>
          <p>{isCompleted ? "היחידה סומנה כהושלמה." : "לאחר הלמידה ובדיקת ההבנה, אפשר לסמן את היחידה כהושלמה."}</p>
          <button type="button" className={isCompleted ? "unitComplete done" : "unitComplete"} onClick={toggleComplete} disabled={!isCompleted && !(checked && correct)} style={{ marginTop: 14, opacity: !isCompleted && !(checked && correct) ? .5 : 1 }}>
            {isCompleted ? "הסר סימון השלמה" : checked && correct ? "סמן יחידה כהושלמה" : "יש לענות נכון על בדיקת ההבנה תחילה"}
          </button>
        </section>
      </div>
    </main>
  );
}
