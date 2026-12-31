"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  calculateCoulombForce,
  calculateIonCharge,
  FIELD_POINT_IDS,
  getExercise10PointResult,
  scoreChargesFieldsQuiz,
  type FieldPointId,
} from "../lib/charges-fields";
import {
  clearElectricalTheoryChapter,
  recordElectricalTheoryAnswer,
  useElectricalTheoryProgress,
} from "./electrical-theory/useElectricalTheoryProgress";
import { FourStepPracticePanel } from "./electrical-theory/FourStepPracticePanel";
import { TopicAnalogyLab } from "./electrical-theory/TopicAnalogyLab";
import { TopicExerciseBankPanel } from "./electrical-theory/TopicExerciseBankPanel";
import type { ChapterTutorTab } from "./electrical-theory/TheoryChapterView";
import {
  renderAtomLabCanvas,
  renderCoulombLabCanvas,
  renderFieldLabCanvas,
  renderFormulaCanvas,
  renderNotebookCanvas,
  type ElectronParticle,
  type ExerciseId,
  type FormulaAnimKey,
} from "./ChargesFieldsCanvas";
import styles from "./ChargesFieldsTutor.module.css";

/* =========================================================
   MATH FORMATTING COMPONENTS (Strict LTR Isolation)
   ========================================================= */
function MathLtr({ children }: { children: ReactNode }) {
  return (
    <span className={styles.mathLtr} dir="ltr">
      {children}
    </span>
  );
}

function MathInline({ children }: { children: ReactNode }) {
  return (
    <span className={styles.mathInline} dir="ltr">
      {children}
    </span>
  );
}

function Frac({ num, den }: { num: ReactNode; den: ReactNode }) {
  return (
    <span className={styles.frac}>
      <span className={styles.fracNum}>{num}</span>
      <span className={styles.fracDen}>{den}</span>
    </span>
  );
}

function Sqrt({ children }: { children: ReactNode }) {
  return (
    <span className={styles.sqrtWrap}>
      <span className={styles.sqrtSign}>√</span>
      <span className={styles.sqrtBody}>{children}</span>
    </span>
  );
}

/* =========================================================
   TAB 1 DATA: FORMULAS & CONSTANTS
   ========================================================= */
type FormulaCardEntry = {
  id: string;
  badge: string;
  color: string;
  animKey: FormulaAnimKey;
  title: string;
  eq: ReactNode;
  unit: ReactNode;
  isolated: ReactNode;
  meaning: ReactNode;
  symbols: ReactNode[];
  when: ReactNode;
  exercises: ExerciseId[];
  pitfall: ReactNode;
};

const FORMULAS_DATA: FormulaCardEntry[] = [
  {
    id: "f-charge",
    badge: "נוסחה 1",
    color: "#0d9488",
    animKey: "charge",
    title: "חישוב מטען חשמלי של יון או גוף טעון",
    eq: <MathLtr>Q = ± ΔN · e</MathLtr>,
    unit: <>יחידת מידה: קולון (<MathInline>C</MathInline>)</>,
    isolated: <MathLtr>ΔN = <Frac num="|Q|" den="e" /></MathLtr>,
    meaning:
      "הנוסחה מקשרת בין מספר האלקטרונים העודפים או החסרים בגוף לבין המטען החשמלי הכולל שלו בקולון. כיוון שלכל פרוטון ואלקטרון יש מטען בסיסי קבוע, כופלים את כמות העודף במטען היסודי.",
    symbols: [
      <span key="s1"><MathLtr>Q</MathLtr> — המטען החשמלי הכולל של הגוף או היון (בקולון, <MathInline>C</MathInline>).</span>,
      <span key="s2"><MathLtr>ΔN = |N<sub>p⁺</sub> - N<sub>e⁻</sub>|</MathLtr> — כמות החלקיקים העודפים ללא בן זוג (מספר טבעי).</span>,
      <span key="s3"><MathLtr>e = 1.6 × 10<sup>-19</sup> C</MathLtr> — גודל המטען היסודי של חלקיק בודד.</span>,
    ],
    when: (
      <>
        משתמשים בה כאשר נותנים מספר פרוטונים ומספר אלקטרונים ושואלים מה המטען של היון, או כשנתון
        עודף/חוסר אלקטרונים. מילות מפתח:{" "}
        <strong>&quot;פרוטונים&quot;, &quot;אלקטרונים&quot;, &quot;יון&quot;, &quot;עודף/חוסר אלקטרונים&quot;</strong>.
      </>
    ),
    exercises: ["1-1", "1-4"],
    pitfall: (
      <>
        <strong>שימו לב לסימן:</strong> הנוסחה נותנת את הגודל. את הסימן קובעים לפי מי שנמצא בעודף:{" "}
        <strong>יותר אלקטרונים ← מינוס (-)</strong>; <strong>יותר פרוטונים ← פלוס (+)</strong>.
      </>
    ),
  },
  {
    id: "f-coulomb",
    badge: "נוסחה 2",
    color: "#0284c7",
    animKey: "coulomb",
    title: "חוק קולון — הכוח החשמלי בין שני מטענים נקודתיים",
    eq: <MathLtr>F = <Frac num={<>k · |q<sub>1</sub>| · |q<sub>2</sub>|</>} den={<>r<sup>2</sup></>} /></MathLtr>,
    unit: <>יחידת מידה: ניוטון (<MathInline>N</MathInline>)</>,
    isolated: (
      <>
        <MathLtr>r = <Sqrt><Frac num={<>k · |q<sub>1</sub>| · |q<sub>2</sub>|</>} den="F" /></Sqrt></MathLtr>
        {"  |  "}
        <MathLtr>|q<sub>1</sub>| = <Frac num={<>F · r<sup>2</sup></>} den={<>k · |q<sub>2</sub>|</>} /></MathLtr>
      </>
    ),
    meaning:
      "הנוסחה מחשבת את עוצמת כוח המשיכה או הדחייה החשמלי שפועל בין שני מטענים נקודתיים במרחק מסוים זה מזה. הכוח גדל ככל שהמטענים גדולים יותר, וקטן פי 4 בכל פעם שמכפילים את המרחק פי 2.",
    symbols: [
      <span key="s1"><MathLtr>F</MathLtr> — עוצמת הכוח החשמלי ההדדי בין המטענים (בניוטון, <MathInline>N</MathInline>).</span>,
      <span key="s2"><MathLtr>k = 9 × 10<sup>9</sup> <Frac num={<>N·m<sup>2</sup></>} den={<>C<sup>2</sup></>} /></MathLtr> — קבוע קולון (בריק ובאוויר).</span>,
      <span key="s3"><MathLtr>|q<sub>1</sub>|, |q<sub>2</sub>|</MathLtr> — גדלי שני המטענים בערך מוחלט (בקולון, <MathInline>C</MathInline>).</span>,
      <span key="s4"><MathLtr>r</MathLtr> — המרחק בין מרכזי המטענים (<strong>במטרים בלבד</strong>, <MathInline>m</MathInline>).</span>,
    ],
    when: (
      <>
        משתמשים בה כאשר מופיעים בשאלה <strong>שני מטענים</strong>, <strong>מרחק ביניהם</strong>,
        ומדברים על <strong>כוח</strong> (משיכה או דחייה). מילות מפתח:{" "}
        <strong>&quot;כוח משיכה&quot;, &quot;כוח דחייה&quot;, &quot;נדחים&quot;, &quot;מושכים&quot;, &quot;מרחק בין המטענים&quot;</strong>.
      </>
    ),
    exercises: ["1-5", "1-6", "1-7", "1-8"],
    pitfall: (
      <>
        <strong>3 כללי ברזל:</strong> (1) מציבים מטענים <strong>בערך מוחלט</strong> (בלי מינוס!)
        וקובעים משיכה/דחייה בנפרד. (2) ממירים ס״מ למטרים (<MathInline>5 cm = 0.05 m</MathInline>).
        (3) מעלים את <MathInline>r</MathInline> <strong>בריבוע</strong> במכנה!
      </>
    ),
  },
  {
    id: "f-field-test",
    badge: "נוסחה 3",
    color: "#d97706",
    animKey: "field-test",
    title: "הגדרת השדה החשמלי בעזרת מטען בוחן",
    eq: <MathLtr>E = <Frac num="F" den="q" /></MathLtr>,
    unit: <>יחידת מידה: ניוטון לקולון (<MathInline>N/C</MathInline>)</>,
    isolated: (
      <>
        <MathLtr>F = q · E</MathLtr>
        {"  |  "}
        <MathLtr>q = <Frac num="F" den="E" /></MathLtr>
      </>
    ),
    meaning:
      "השדה החשמלי בנקודה מוגדר ככוח החשמלי הפועל על כל יחידת מטען חיובי (1 קולון) המונח באותה נקודה. כך מודדים את עוצמת השדה גם בלי לדעת מי יצר אותו.",
    symbols: [
      <span key="s1"><MathLtr>E</MathLtr> — עוצמת השדה החשמלי בנקודה (בניוטון לקולון, <MathInline>N/C</MathInline>).</span>,
      <span key="s2"><MathLtr>F</MathLtr> — הכוח החשמלי הפועל על מטען הבוחן (בניוטון, <MathInline>N</MathInline>).</span>,
      <span key="s3"><MathLtr>q</MathLtr> — גודל מטען הבוחן המונח בנקודה (בקולון, <MathInline>C</MathInline>).</span>,
    ],
    when: (
      <>
        משתמשים בה כאשר נתון <strong>מטען בוחן</strong> <MathInline>q</MathInline> וה
        <strong>כוח</strong> <MathInline>F</MathInline> שפועל עליו, ומבקשים למצוא את עוצמת השדה{" "}
        <MathInline>E</MathInline>. מילות מפתח:{" "}
        <strong>&quot;מטען בוחן&quot;, &quot;כוח פועל על מטען&quot;, &quot;גודל השדה בנקודה&quot;</strong>.
      </>
    ),
    exercises: ["1-9"],
    pitfall: (
      <>
        <strong>שימו לב:</strong> השדה <MathInline>E</MathInline> בנקודה אינו תלוי בגודל מטען
        הבוחן <MathInline>q</MathInline>. הכפלת <MathInline>q</MathInline> תכפיל גם את{" "}
        <MathInline>F</MathInline>, ולכן המנה <MathInline>E = F/q</MathInline> נשארת קבועה.
      </>
    ),
  },
  {
    id: "f-field-point",
    badge: "נוסחה 4",
    color: "#e11d48",
    animKey: "field-point",
    title: "עוצמת שדה חשמלי של מטען נקודתי",
    eq: <MathLtr>E = <Frac num="k · |Q|" den={<>r<sup>2</sup></>} /></MathLtr>,
    unit: <>יחידת מידה: ניוטון לקולון (<MathInline>N/C</MathInline>)</>,
    isolated: (
      <>
        <MathLtr>r = <Sqrt><Frac num="k · |Q|" den="E" /></Sqrt></MathLtr>
        {"  |  "}
        <MathLtr>|Q| = <Frac num={<>E · r<sup>2</sup></>} den="k" /></MathLtr>
      </>
    ),
    meaning: (
      <>
        הנוסחה מחשבת את עוצמת השדה החשמלי שמטען מקור יחיד (<MathInline>Q</MathInline>) יוצר סביבו
        במרחק <MathInline>r</MathInline> ממנו, גם כאשר אין מטען בוחן בנקודה.
      </>
    ),
    symbols: [
      <span key="s1"><MathLtr>E</MathLtr> — עוצמת השדה החשמלי במרחק <MathInline>r</MathInline> מהמטען (ב-<MathInline>N/C</MathInline>).</span>,
      <span key="s2"><MathLtr>k = 9 × 10<sup>9</sup> <Frac num={<>N·m<sup>2</sup></>} den={<>C<sup>2</sup></>} /></MathLtr> — קבוע קולון.</span>,
      <span key="s3"><MathLtr>|Q|</MathLtr> — גודל מטען המקור היוצר את השדה בערך מוחלט (בקולון, <MathInline>C</MathInline>).</span>,
      <span key="s4"><MathLtr>r</MathLtr> — המרחק ממרכז המטען <MathInline>Q</MathInline> אל הנקודה הנבדקת (במטרים, <MathInline>m</MathInline>).</span>,
    ],
    when: (
      <>
        משתמשים בה כאשר נתון <strong>מטען מקור אחד</strong> <MathInline>Q</MathInline> ושואלים
        מהי עוצמת השדה החשמלי בנקודות במרחקים שונים ממנו. מילות מפתח:{" "}
        <strong>&quot;בנקודה X נמצא מטען Q&quot;, &quot;מצא את עוצמת השדה בנקודות A, B...&quot;</strong>.
      </>
    ),
    exercises: ["1-10"],
    pitfall: (
      <>
        <strong>כיוון השדה:</strong> מציבים את <MathInline>|Q|</MathInline>{" "}
        <strong>בערך מוחלט</strong>. מטען חיובי (<MathInline>+Q</MathInline>) יוצר שדה הפונה{" "}
        <strong>החוצה ממנו</strong>, ומטען שלילי (<MathInline>-Q</MathInline>) יוצר שדה הפונה{" "}
        <strong>פנימה אליו</strong>.
      </>
    ),
  },
];

/* =========================================================
   TAB 2 DATA: NOTEBOOK EXERCISES (1-1 to 1-10)
   ========================================================= */
type ExerciseEntry = {
  id: ExerciseId;
  topic: string;
  title: string;
  statement: string;
  approach: string;
  animCaption: string;
  given: ReactNode[];
  steps: Array<{ label: string; content: ReactNode }>;
  finalAnswer: ReactNode;
};

const EXERCISES: ExerciseEntry[] = [
  {
    id: "1-1",
    topic: "חלק א׳ • מטען חשמלי ויונים",
    title: "חישוב מטען של יון חמצן",
    statement: "נתון יון חמצן ובו 10 אלקטרונים ו-8 פרוטונים. מהו המטען של יון זה?",
    approach:
      "משווים בין מספר האלקטרונים (השליליים) למספר הפרוטונים (החיוביים). ההפרש נותן את כמות החלקיקים העודפים, ואותה כופלים במטען היסודי של אלקטרון אחד.",
    animCaption: "הנפשה חיה: 8 פרוטונים בגרעין ו-10 אלקטרונים נעים (2 עודפים בכתום)",
    given: [
      <span key="g1"><MathLtr>N<sub>p⁺</sub> = 8</MathLtr> פרוטונים (מטען חיובי)</span>,
      <span key="g2"><MathLtr>N<sub>e⁻</sub> = 10</MathLtr> אלקטרונים (מטען שלילי)</span>,
      <MathLtr key="g3">e = 1.6 × 10<sup>-19</sup> C</MathLtr>,
    ],
    steps: [
      {
        label: "שלב 1 — מציאת מספר החלקיקים העודפים וסוג היון:",
        content: (
          <>
            <MathLtr>ΔN = N<sub>e⁻</sub> - N<sub>p⁺</sub> = 10 - 8 = 2</MathLtr>{" "}
            (עודף של 2 אלקטרונים ← <strong>אניון שלילי</strong>)
          </>
        ),
      },
      {
        label: "שלב 2 — נוסחת חישוב המטען החשמלי:",
        content: <MathLtr>Q = -ΔN · e</MathLtr>,
      },
      {
        label: "שלב 3 — הצבה וחישוב:",
        content: <MathLtr>Q = -2 · (1.6 × 10<sup>-19</sup> C) = -3.2 × 10<sup>-19</sup> C</MathLtr>,
      },
    ],
    finalAnswer: <><MathLtr>Q = -3.2 × 10<sup>-19</sup> C</MathLtr> (יון שלילי — אניון)</>,
  },
  {
    id: "1-2",
    topic: "חלק א׳ • מטען חשמלי ויונים",
    title: "מיון חלקיקים לנייטרליים וטעונים",
    statement: "אילו מהחלקיקים הבאים הם נייטרליים מבחינה חשמלית: אטום, פרוטון, נייטרון, אלקטרון, קטיון, אניון?",
    approach:
      "בודקים עבור כל חלקיק האם סך המטען החשמלי שלו שווה לאפס. רק חלקיק מאוזן (מספר פרוטונים שווה למספר אלקטרונים) או חלקיק חסר מטען הוא נייטרלי.",
    animCaption: "הנפשה חיה: מאזני המטען — נייטרלי (מאוזן) מול טעון",
    given: ["הרשימה לבדיקה: אטום, פרוטון, נייטרון, אלקטרון, קטיון, אניון"],
    steps: [
      {
        label: "אטום:",
        content: <>מספר הפרוטונים שווה למספר האלקטרונים: <MathLtr>N<sub>p⁺</sub> = N<sub>e⁻</sub> ⇒ Q = 0</MathLtr> (<strong>נייטרלי ✓</strong>)</>,
      },
      {
        label: "נייטרון:",
        content: <>חלקיק בגרעין חסר מטען חשמלי כלל: <MathLtr>Q<sub>n</sub> = 0</MathLtr> (<strong>נייטרלי ✓</strong>)</>,
      },
      {
        label: "פרוטון וקטיון:",
        content: <>נושאים מטען חיובי: <MathLtr>Q &gt; 0</MathLtr> (טעונים חיובית ✗)</>,
      },
      {
        label: "אלקטרון ואניון:",
        content: <>נושאים מטען שלילי: <MathLtr>Q &lt; 0</MathLtr> (טעונים שלילית ✗)</>,
      },
    ],
    finalAnswer: "החלקיקים הנייטרליים הם: אטום ונייטרון בלבד.",
  },
  {
    id: "1-3",
    topic: "חלק א׳ • מטען חשמלי ויונים",
    title: "מסקנות מכוח משיכה בין שני גופים טעונים",
    statement: "שני גופים טעונים מושכים זה את זה. מהן המסקנות הנכונות האפשריות מטענה זו, מבין המסקנות הבאות (א׳–ו׳)?",
    approach:
      "כוח משיכה חשמלי פועל אך ורק בין גופים בעלי מטענים מנוגדים בסימנם (אחד חיובי והשני שלילי). עודף אלקטרונים = מטען שלילי, חוסר אלקטרונים = מטען חיובי.",
    animCaption: "הנפשה חיה: כוח משיכה בין מטענים בעלי סימנים מנוגדים",
    given: [
      <span key="g1">הגופים טעונים: <MathLtr>q<sub>1</sub> ≠ 0 , q<sub>2</sub> ≠ 0</MathLtr></span>,
      "פועל ביניהם כוח משיכה חשמלי",
    ],
    steps: [
      {
        label: "תנאי פיזיקלי למשיכה:",
        content: <>מטענים בעלי סימנים הפוכים: <MathLtr>q<sub>1</sub> · q<sub>2</sub> &lt; 0</MathLtr></>,
      },
      {
        label: "סעיף ג׳ (נכון ✓):",
        content: <>לאחד עודף אלקטרונים (<MathInline>-</MathInline>) ולשני חוסר אלקטרונים (<MathInline>+</MathInline>) ← משיכה.</>,
      },
      {
        label: "סעיף ו׳ (נכון ✓):",
        content: <>אחד הגופים טעון חיובית (<MathInline>+</MathInline>) והשני טעון שלילית (<MathInline>-</MathInline>) ← משיכה.</>,
      },
      {
        label: "סעיפים א׳, ב׳, ד׳, ה׳ (שגויים ✗):",
        content: <>מתארים מטענים בעלי אותו סימן (<MathInline>+/+</MathInline> או <MathInline>-/-</MathInline>) שדוחים זה את זה.</>,
      },
    ],
    finalAnswer: "המסקנות הנכונות הן סעיף ג׳ וסעיף ו׳.",
  },
  {
    id: "1-4",
    topic: "חלק א׳ • מטען חשמלי ויונים",
    title: "סוגי יונים, קטיון מימן וחוק שימור המטען (סעיפים א׳–ד׳)",
    statement:
      "א. האניון טעון מטען ___, והקטיון טעון מטען ___. ב. אטום המימן כולל פרוטון ואלקטרון — מה כולל קטיון מימן? ג. שני אטומים נמצאים במערכת סגורה. אטום א׳ מסר אלקטרון לאטום ב׳ — אילו יונים יהיו עתה במערכת והאם המטען הכולל נשמר? ד. נתונים קטיון ואניון — האם הם מושכים או דוחים זה את זה?",
    approach:
      "מיישמים את הגדרת היונים: אלקטרון שעוזב אטום משאיר יון חיובי (קטיון), והאטום שמקבל את האלקטרון הופך ליון שלילי (אניון), תוך שימור סך המטען במערכת סגורה.",
    animCaption: "הנפשה חיה: מעבר אלקטרון מאטום א׳ לאטום ב׳ ושימור המטען",
    given: [
      <span key="g1">אטום מימן נייטרלי: <MathLtr>1 p<sup>+</sup> + 1 e<sup>-</sup></MathLtr></span>,
      <span key="g2">חוק שימור המטען במערכת סגורה: <MathLtr>ΔQ<sub>total</sub> = 0</MathLtr></span>,
    ],
    steps: [
      {
        label: "סעיף א׳:",
        content: <>האניון טעון מטען <strong>שלילי</strong> (<MathInline>-</MathInline>), והקטיון טעון מטען <strong>חיובי</strong> (<MathInline>+</MathInline>).</>,
      },
      {
        label: "סעיף ב׳:",
        content: <><MathLtr>H (1p<sup>+</sup>, 1e<sup>-</sup>) - 1e<sup>-</sup> ⇒ H<sup>+</sup></MathLtr> — קטיון מימן כולל <strong>פרוטון אחד בלבד</strong>.</>,
      },
      {
        label: "סעיף ג׳:",
        content: <>אטום א׳ הפך ל<strong>קטיון</strong> (<MathInline>+e</MathInline>), אטום ב׳ הפך ל<strong>אניון</strong> (<MathInline>-e</MathInline>). סך המטען: <MathLtr>(+e) + (-e) = 0</MathLtr> (<strong>המטען נשמר ✓</strong>).</>,
      },
      {
        label: "סעיף ד׳:",
        content: <>קטיון (<MathInline>+</MathInline>) ואניון (<MathInline>-</MathInline>) בעלי סימנים הפוכים ולכן <strong>מושכים זה את זה</strong>.</>,
      },
    ],
    finalAnswer: "א. שלילי, חיובי | ב. פרוטון אחד בלבד | ג. א׳ קטיון, ב׳ אניון, נשמר | ד. מושכים זה את זה.",
  },
  {
    id: "1-5",
    topic: "חלק ב׳ • חוק קולון",
    title: "כוח המשיכה החשמלי באטום המימן",
    statement:
      "אטום המימן מורכב מפרוטון ומאלקטרון. מרחקו הממוצע של האלקטרון מהפרוטון הוא 5.3 × 10⁻¹¹ m. חשב את כוח המשיכה החשמלי בין האלקטרון לפרוטון, כאשר הם מרוחקים זה מזה מרחק ממוצע זה.",
    approach:
      "מציבים את מטען הפרוטון והאלקטרון בערך מוחלט (ללא סימן מינוס) ואת המרחק במטרים ישירות בנוסחת חוק קולון.",
    animCaption: "הנפשה חיה: תנועת האלקטרון סביב הפרוטון וכוח המשיכה F",
    given: [
      <span key="g1"><MathLtr>|q<sub>1</sub>| = 1.6 × 10<sup>-19</sup> C</MathLtr> (מטען פרוטון)</span>,
      <span key="g2"><MathLtr>|q<sub>2</sub>| = 1.6 × 10<sup>-19</sup> C</MathLtr> (מטען אלקטרון)</span>,
      <MathLtr key="g3">r = 5.3 × 10<sup>-11</sup> m</MathLtr>,
      <MathLtr key="g4">k = 9 × 10<sup>9</sup> <Frac num={<>N·m<sup>2</sup></>} den={<>C<sup>2</sup></>} /></MathLtr>,
    ],
    steps: [
      {
        label: "שלב 1 — נוסחת חוק קולון:",
        content: <MathLtr>F = <Frac num={<>k · |q<sub>1</sub>| · |q<sub>2</sub>|</>} den={<>r<sup>2</sup></>} /></MathLtr>,
      },
      {
        label: "שלב 2 — הצבת הנתונים:",
        content: (
          <MathLtr>
            F = <Frac num={<>9 × 10<sup>9</sup> · (1.6 × 10<sup>-19</sup>) · (1.6 × 10<sup>-19</sup>)</>} den={<>(5.3 × 10<sup>-11</sup>)<sup>2</sup></>} />
          </MathLtr>
        ),
      },
      {
        label: "שלב 3 — חישוב המונה והמכנה:",
        content: (
          <MathLtr>
            F = <Frac num={<>2.304 × 10<sup>-28</sup></>} den={<>2.809 × 10<sup>-21</sup></>} /> ≈ 8.2 × 10<sup>-8</sup> N
          </MathLtr>
        ),
      },
    ],
    finalAnswer: <><MathLtr>F ≈ 8.2 × 10<sup>-8</sup> N</MathLtr> (כוח משיכה)</>,
  },
  {
    id: "1-6",
    topic: "חלק ב׳ • חוק קולון",
    title: "חישוב המרחק בין שני מטענים מתוך הכוח",
    statement: "שני מטענים זהים בני קולון אחד נדחים זה מזה בכוח של ניוטון אחד. חשב את המרחק בין המטענים.",
    approach:
      "הפעם הכוח נתון והמרחק נעלם. מבודדים את r² מתוך נוסחת חוק קולון על ידי כפל בהצלבה, ובסוף מוציאים שורש ריבועי.",
    animCaption: "הנפשה חיה: דחייה הדדית של 1 N בין שני מטענים של 1 C",
    given: [
      <MathLtr key="g1">q<sub>1</sub> = 1 C</MathLtr>,
      <MathLtr key="g2">q<sub>2</sub> = 1 C</MathLtr>,
      <MathLtr key="g3">F = 1 N</MathLtr>,
      <MathLtr key="g4">r = ?</MathLtr>,
    ],
    steps: [
      {
        label: "שלב 1 — בידוד המרחק בריבוע מתוך נוסחת קולון:",
        content: (
          <MathLtr>
            F = <Frac num={<>k · |q<sub>1</sub>| · |q<sub>2</sub>|</>} den={<>r<sup>2</sup></>} /> ⇒ r<sup>2</sup> = <Frac num={<>k · |q<sub>1</sub>| · |q<sub>2</sub>|</>} den="F" />
          </MathLtr>
        ),
      },
      {
        label: "שלב 2 — הצבת הנתונים:",
        content: (
          <MathLtr>
            r<sup>2</sup> = <Frac num={<>9 × 10<sup>9</sup> · 1 · 1</>} den="1" /> = 9 × 10<sup>9</sup> m<sup>2</sup>
          </MathLtr>
        ),
      },
      {
        label: "שלב 3 — הוצאת שורש ריבועי:",
        content: <MathLtr>r = <Sqrt>9 × 10<sup>9</sup></Sqrt> ≈ 94,868.3 m</MathLtr>,
      },
    ],
    finalAnswer: <><MathLtr>r ≈ 94,868.3 m</MathLtr> (או <MathLtr>9.49 × 10<sup>4</sup> m</MathLtr>)</>,
  },
  {
    id: "1-7",
    topic: "חלק ב׳ • חוק קולון",
    title: "מציאת גודל וסימן של מטען נעלם",
    statement: "מהו גודלו וסימנו של מטען Q, אם מטען בן 5 × 10⁻⁶ C, המרוחק ממנו 5 cm, נדחה ממנו בכוח של 7.2 N?",
    approach:
      "קודם קובעים את הסימן: המטען הידוע חיובי ונדחה מ-Q, לכן Q חייב להיות חיובי (+). לאחר מכן ממירים 5 ס״מ ל-0.05 מטר ומבודדים את |Q|.",
    animCaption: "הנפשה חיה: דחייה בכוח 7.2 N קובעת ש-Q חיובי (+)",
    given: [
      <MathLtr key="g1">q = +5 × 10<sup>-6</sup> C</MathLtr>,
      <MathLtr key="g2">r = 5 cm = 0.05 m</MathLtr>,
      <span key="g3"><MathLtr>F = 7.2 N</MathLtr> (כוח דחייה)</span>,
    ],
    steps: [
      {
        label: "שלב 1 — קביעת סימן המטען Q:",
        content: <>המטען <MathInline>q &gt; 0</MathInline> נדחה מ-<MathInline>Q</MathInline> ⟹ לשניהם אותו סימן ⟹ <MathLtr>Q &gt; 0</MathLtr> (<strong>חיובי</strong>).</>,
      },
      {
        label: "שלב 2 — בידוד |Q| מתוך נוסחת קולון:",
        content: <MathLtr>|Q| = <Frac num={<>F · r<sup>2</sup></>} den="k · |q|" /></MathLtr>,
      },
      {
        label: "שלב 3 — הצבה וחישוב:",
        content: (
          <MathLtr>
            |Q| = <Frac num={<>7.2 · (0.05)<sup>2</sup></>} den={<>9 × 10<sup>9</sup> · (5 × 10<sup>-6</sup>)</>} /> = <Frac num="0.018" den={<>4.5 × 10<sup>4</sup></>} /> = 4 × 10<sup>-7</sup> C
          </MathLtr>
        ),
      },
    ],
    finalAnswer: <><MathLtr>Q = +4 × 10<sup>-7</sup> C</MathLtr> (מטען חיובי)</>,
  },
  {
    id: "1-8",
    topic: "חלק ב׳ • חוק קולון",
    title: "חישוב כוח משיכה והשפעת הכפלת המרחק (סעיפים א׳ ו-ב׳)",
    statement:
      "מטען של -1 C נמצא במרחק 3 m ממטען של +0.5 C. א. חשב את הכוח הפועל ביניהם, וקבע אם זהו כוח משיכה או דחייה. ב. מהו הכוח שהיה פועל ביניהם, אילו המרחק ביניהם היה כפול?",
    approach:
      "בסעיף א׳ מציבים בערך מוחלט וקובעים משיכה בגלל סימנים הפוכים. בסעיף ב׳ הכפלת המרחק פי 2 (ל-6 מטרים) מקטינה את הכוח פי 2² = 4.",
    animCaption: "הנפשה חיה: מרחק r = 3 m מול מרחק כפול 2r = 6 m (כוח קטן פי 4)",
    given: [
      <MathLtr key="g1">q<sub>1</sub> = -1 C</MathLtr>,
      <MathLtr key="g2">q<sub>2</sub> = +0.5 C</MathLtr>,
      <span key="g3"><MathLtr>r<sub>1</sub> = 3 m</MathLtr> &nbsp;|&nbsp; <MathLtr>r<sub>2</sub> = 2 · 3 = 6 m</MathLtr></span>,
    ],
    steps: [
      {
        label: "סעיף א׳ — חישוב הכוח במרחק 3 מ׳:",
        content: (
          <>
            <MathLtr>
              F<sub>1</sub> = <Frac num={<>9 × 10<sup>9</sup> · |-1| · |0.5|</>} den={<>3<sup>2</sup></>} /> = <Frac num={<>4.5 × 10<sup>9</sup></>} den="9" /> = 5 × 10<sup>8</sup> N
            </MathLtr>{" "}
            (<strong>כוח משיכה</strong>)
          </>
        ),
      },
      {
        label: "סעיף ב׳ — חישוב במרחק כפול (r₂ = 6 m):",
        content: (
          <MathLtr>
            F<sub>2</sub> = <Frac num={<>9 × 10<sup>9</sup> · |-1| · |0.5|</>} den={<>6<sup>2</sup></>} /> = <Frac num={<>4.5 × 10<sup>9</sup></>} den="36" /> = 1.25 × 10<sup>8</sup> N
          </MathLtr>
        ),
      },
      {
        label: "דרך קצרה (יחס ריבועי הפוך):",
        content: (
          <MathLtr>
            F<sub>2</sub> = <Frac num={<>F<sub>1</sub></>} den={<>2<sup>2</sup></>} /> = <Frac num={<>5 × 10<sup>8</sup></>} den="4" /> = 1.25 × 10<sup>8</sup> N
          </MathLtr>
        ),
      },
    ],
    finalAnswer: <>א. <MathLtr>5 × 10<sup>8</sup> N</MathLtr> (משיכה) &nbsp;|&nbsp; ב. <MathLtr>1.25 × 10<sup>8</sup> N</MathLtr></>,
  },
  {
    id: "1-9",
    topic: "חלק ג׳ • עוצמת שדה חשמלי",
    title: "חישוב עוצמת שדה חשמלי בעזרת מטען בוחן",
    statement: "כוח חשמלי של 5 N פועל על מטען בוחן של 2 × 10⁻⁴ C. מה גודל השדה החשמלי בנקודה שבה נמצא מטען הבוחן?",
    approach:
      "כאשר נתון הכוח הפועל על מטען בוחן q בנקודה מסוימת, משתמשים בהגדרת עוצמת השדה החשמלי E = F / q.",
    animCaption: "הנפשה חיה: שדה חשמלי אחיד המפעיל כוח 5 N על מטען הבוחן",
    given: [
      <MathLtr key="g1">F = 5 N</MathLtr>,
      <MathLtr key="g2">q = 2 × 10<sup>-4</sup> C</MathLtr>,
      <MathLtr key="g3">E = ?</MathLtr>,
    ],
    steps: [
      {
        label: "שלב 1 — נוסחת הגדרת השדה החשמלי:",
        content: <MathLtr>E = <Frac num="F" den="q" /></MathLtr>,
      },
      {
        label: "שלב 2 — הצבת הנתונים:",
        content: <MathLtr>E = <Frac num="5" den={<>2 × 10<sup>-4</sup></>} /></MathLtr>,
      },
      {
        label: "שלב 3 — חישוב:",
        content: (
          <MathLtr>
            E = 2.5 × 10<sup>4</sup> <Frac num="N" den="C" /> (25,000 <Frac num="N" den="C" />)
          </MathLtr>
        ),
      },
    ],
    finalAnswer: <MathLtr>E = 2.5 × 10<sup>4</sup> N/C</MathLtr>,
  },
  {
    id: "1-10",
    topic: "חלק ג׳ • עוצמת שדה חשמלי",
    title: "שדה חשמלי בנקודות A, B, G, D, H (איור 1-9, סעיפים א׳ ו-ב׳)",
    statement:
      "בנקודה X באיור 1-9 נמצא מטען חיובי Q שגודלו 20 × 10⁻⁶ C. א. מצא את עוצמת השדה בנקודות A, B, G, D, H. ב. חזור על סעיף א׳ עבור Q = -20 × 10⁻⁶ C.",
    approach:
      "מודדים את המרחק r של כל נקודה מהמטען X באיור 1-9 (נקודה D רחוקה 10 + 5 = 15 m). עבור מטען חיובי כיוון השדה פונה החוצה מ-X, ועבור שלילי הגדלים זהים אך הכיוון מתהפך פנימה אל X.",
    animCaption: "איור 1-9 מונפש: פולסי שדה מ-X לנקודות A, B, G, D, H",
    given: [
      <MathLtr key="g1">|Q| = 20 × 10<sup>-6</sup> C</MathLtr>,
      <MathLtr key="g2">r<sub>B</sub> = r<sub>H</sub> = 5 m</MathLtr>,
      <MathLtr key="g3">r<sub>A</sub> = r<sub>G</sub> = 10 m</MathLtr>,
      <MathLtr key="g4">r<sub>D</sub> = 10 + 5 = 15 m</MathLtr>,
    ],
    steps: [
      {
        label: "עבור נקודות B ו-H (r = 5 m):",
        content: (
          <MathLtr>
            E<sub>B</sub> = E<sub>H</sub> = <Frac num={<>9 × 10<sup>9</sup> · 20 × 10<sup>-6</sup></>} den={<>5<sup>2</sup></>} /> = <Frac num="180,000" den="25" /> = 7,200 <Frac num="N" den="C" />
          </MathLtr>
        ),
      },
      {
        label: "עבור נקודות A ו-G (r = 10 m):",
        content: (
          <MathLtr>
            E<sub>A</sub> = E<sub>G</sub> = <Frac num={<>9 × 10<sup>9</sup> · 20 × 10<sup>-6</sup></>} den={<>10<sup>2</sup></>} /> = <Frac num="180,000" den="100" /> = 1,800 <Frac num="N" den="C" />
          </MathLtr>
        ),
      },
      {
        label: "עבור נקודה D (r = 15 m):",
        content: (
          <MathLtr>
            E<sub>D</sub> = <Frac num={<>9 × 10<sup>9</sup> · 20 × 10<sup>-6</sup></>} den={<>15<sup>2</sup></>} /> = <Frac num="180,000" den="225" /> = 800 <Frac num="N" den="C" />
          </MathLtr>
        ),
      },
      {
        label: "סעיף א׳ (+Q) מול סעיף ב׳ (-Q):",
        content: (
          <>
            סעיף א׳: כיוון השדה <strong>החוצה מ-X</strong> (A שמאלה, B למעלה, G ו-D ימינה, H למטה).
            <br />
            סעיף ב׳: אותם גדלים בדיוק, אך כיוון השדה מתהפך <strong>פנימה אל X</strong>.
          </>
        ),
      },
    ],
    finalAnswer: <>B,H: <MathLtr>7,200 N/C</MathLtr> | A,G: <MathLtr>1,800 N/C</MathLtr> | D: <MathLtr>800 N/C</MathLtr></>,
  },
];

/* =========================================================
   TAB 4 DATA: INTERACTIVE QUIZ (10 Questions)
   ========================================================= */
type QuizItem = {
  id: string;
  tag: string;
  question: ReactNode;
  options: ReactNode[];
  correct: number;
  explanation: ReactNode[];
};

const QUIZ_QUESTIONS: QuizItem[] = [
  {
    id: "q1",
    tag: "שאלה 1-1",
    question: "נתון יון חמצן ובו 10 אלקטרונים ו-8 פרוטונים. מהו המטען של יון זה?",
    options: [
      <><MathLtr>-3.2 × 10<sup>-19</sup> C</MathLtr> (אניון)</>,
      <><MathLtr>+3.2 × 10<sup>-19</sup> C</MathLtr> (קטיון)</>,
      <><MathLtr>-1.6 × 10<sup>-19</sup> C</MathLtr> (אניון)</>,
      <><MathLtr>0 C</MathLtr> (נייטרלי)</>,
    ],
    correct: 0,
    explanation: [
      <><MathLtr>ΔN = 10 - 8 = 2</MathLtr> אלקטרונים עודפים (אניון שלילי).</>,
      <MathLtr key="e2">Q = -2 · (1.6 × 10<sup>-19</sup> C) = -3.2 × 10<sup>-19</sup> C</MathLtr>,
    ],
  },
  {
    id: "q2",
    tag: "שאלה 1-2",
    question: "אילו מהחלקיקים הבאים הם נייטרליים מבחינה חשמלית: אטום, פרוטון, נייטרון, אלקטרון, קטיון, אניון?",
    options: [
      "אטום ונייטרון בלבד",
      "נייטרון בלבד",
      "אטום, נייטרון ואניון",
      "פרוטון ונייטרון",
    ],
    correct: 0,
    explanation: [
      <><strong>אטום:</strong> <MathLtr>N<sub>p⁺</sub> = N<sub>e⁻</sub> ⇒ Q = 0</MathLtr> (נייטרלי).</>,
      <><strong>נייטרון:</strong> <MathLtr>Q<sub>n</sub> = 0</MathLtr> (חסר מטען חשמלי — נייטרלי).</>,
    ],
  },
  {
    id: "q3",
    tag: "שאלה 1-3",
    question: "שני גופים טעונים מושכים זה את זה. אילו שתי מסקנות מתוך דף התרגילים נכונות?",
    options: [
      "ג׳ (לאחד עודף אלקטרונים ולשני חוסר אלקטרונים) ו-ו׳ (אחד חיובי והשני שלילי)",
      "א׳ (לשניהם עודף אלקטרונים) ו-ה׳ (שניהם שליליים)",
      "ב׳ (לשניהם חסרים אלקטרונים) ו-ד׳ (שניהם חיוביים)",
      "רק סעיף ד׳ נכון",
    ],
    correct: 0,
    explanation: [
      <>משיכה מתרחשת בין מטענים הפוכים: <MathLtr>q<sub>1</sub> · q<sub>2</sub> &lt; 0</MathLtr>.</>,
      <>עודף אלקטרונים = שלילי (<MathInline>-</MathInline>), חוסר אלקטרונים = חיובי (<MathInline>+</MathInline>).</>,
    ],
  },
  {
    id: "q4",
    tag: "שאלה 1-4",
    question: "מה כולל קטיון מימן, ומה קורה כאשר אטום א׳ מוסר אלקטרון לאטום ב׳ במערכת סגורה?",
    options: [
      "קטיון מימן כולל פרוטון אחד בלבד; א׳ הופך לקטיון, ב׳ לאניון והמטען הכולל נשמר",
      "קטיון מימן כולל אלקטרון אחד; שני האטומים הופכים לקטיונים",
      "קטיון מימן כולל פרוטון ונייטרון; המטען הכולל הופך לשלילי",
      "קטיון מימן כולל פרוטון ואלקטרון; קטיון ואניון דוחים זה את זה",
    ],
    correct: 0,
    explanation: [
      <><MathLtr>H (1p<sup>+</sup>, 1e<sup>-</sup>) - 1e<sup>-</sup> ⇒ H<sup>+</sup></MathLtr> (פרוטון אחד בלבד).</>,
      <>במעבר אלקטרון: <MathLtr>Q<sub>total</sub> = (+e) + (-e) = 0</MathLtr> (המטען הכולל נשמר).</>,
    ],
  },
  {
    id: "q5",
    tag: "שאלה 1-5",
    question: <>באטום המימן, המרחק הממוצע בין האלקטרון לפרוטון הוא <MathInline>5.3 × 10⁻¹¹ m</MathInline>. מהו כוח המשיכה החשמלי ביניהם?</>,
    options: [
      <MathLtr key="o1">8.2 × 10<sup>-8</sup> N</MathLtr>,
      <MathLtr key="o2">4.35 × 10<sup>-18</sup> N</MathLtr>,
      <MathLtr key="o3">2.304 × 10<sup>-28</sup> N</MathLtr>,
      <MathLtr key="o4">9 × 10<sup>9</sup> N</MathLtr>,
    ],
    correct: 0,
    explanation: [
      <MathLtr key="e1">
        F = <Frac num={<>9 × 10<sup>9</sup> · (1.6 × 10<sup>-19</sup>)<sup>2</sup></>} den={<>(5.3 × 10<sup>-11</sup>)<sup>2</sup></>} /> = <Frac num={<>2.304 × 10<sup>-28</sup></>} den={<>2.809 × 10<sup>-21</sup></>} /> ≈ 8.2 × 10<sup>-8</sup> N
      </MathLtr>,
    ],
  },
  {
    id: "q6",
    tag: "שאלה 1-6",
    question: "שני מטענים זהים בני קולון אחד נדחים זה מזה בכוח של ניוטון אחד. מהו המרחק ביניהם?",
    options: [
      <MathLtr key="o1">94,868.3 m</MathLtr>,
      <MathLtr key="o2">9 × 10<sup>9</sup> m</MathLtr>,
      <MathLtr key="o3">30,000 m</MathLtr>,
      <MathLtr key="o4">1 m</MathLtr>,
    ],
    correct: 0,
    explanation: [
      <MathLtr key="e1">
        r = <Sqrt><Frac num={<>9 × 10<sup>9</sup> · 1 · 1</>} den="1" /></Sqrt> = <Sqrt>9 × 10<sup>9</sup></Sqrt> ≈ 94,868.3 m
      </MathLtr>,
    ],
  },
  {
    id: "q7",
    tag: "שאלה 1-7",
    question: <>מטען בן <MathInline>5 × 10⁻⁶ C</MathInline> המרוחק <MathInline>5 cm</MathInline> ממטען Q נדחה ממנו בכוח של <MathInline>7.2 N</MathInline>. מהו גודלו וסימנו של Q?</>,
    options: [
      <><MathLtr>+4 × 10<sup>-7</sup> C</MathLtr> (חיובי)</>,
      <><MathLtr>-4 × 10<sup>-7</sup> C</MathLtr> (שלילי)</>,
      <><MathLtr>+4 × 10<sup>-3</sup> C</MathLtr> (חיובי)</>,
      <><MathLtr>+1.6 × 10<sup>-5</sup> C</MathLtr> (חיובי)</>,
    ],
    correct: 0,
    explanation: [
      <>דחייה ממטען חיובי ⟹ <MathLtr>Q &gt; 0</MathLtr>. המרה: <MathLtr>r = 0.05 m</MathLtr>.</>,
      <MathLtr key="e2">
        |Q| = <Frac num={<>7.2 · (0.05)<sup>2</sup></>} den={<>9 × 10<sup>9</sup> · 5 × 10<sup>-6</sup></>} /> = <Frac num="0.018" den={<>4.5 × 10<sup>4</sup></>} /> = +4 × 10<sup>-7</sup> C
      </MathLtr>,
    ],
  },
  {
    id: "q8",
    tag: "שאלה 1-8",
    question: <>מטען של <MathInline>-1 C</MathInline> במרחק <MathInline>3 m</MathInline> ממטען של <MathInline>+0.5 C</MathInline>. מהו הכוח ביניהם במרחק 3 m ובמרחק כפול (6 m)?</>,
    options: [
      <><MathLtr>5 × 10<sup>8</sup> N</MathLtr> (משיכה), ובמרחק כפול <MathLtr>1.25 × 10<sup>8</sup> N</MathLtr></>,
      <><MathLtr>5 × 10<sup>8</sup> N</MathLtr> (דחייה), ובמרחק כפול <MathLtr>2.5 × 10<sup>8</sup> N</MathLtr></>,
      <><MathLtr>1.5 × 10<sup>9</sup> N</MathLtr> (משיכה), ובמרחק כפול <MathLtr>3.75 × 10<sup>8</sup> N</MathLtr></>,
      <><MathLtr>5 × 10<sup>8</sup> N</MathLtr> (משיכה), ובמרחק כפול <MathLtr>5 × 10<sup>8</sup> N</MathLtr></>,
    ],
    correct: 0,
    explanation: [
      <>במרחק 3 m: <MathLtr>F<sub>1</sub> = <Frac num={<>9 × 10<sup>9</sup> · 1 · 0.5</>} den={<>3<sup>2</sup></>} /> = 5 × 10<sup>8</sup> N</MathLtr> (משיכה).</>,
      <>במרחק 6 m (כפול): <MathLtr>F<sub>2</sub> = <Frac num={<>5 × 10<sup>8</sup></>} den="4" /> = 1.25 × 10<sup>8</sup> N</MathLtr>.</>,
    ],
  },
  {
    id: "q9",
    tag: "שאלה 1-9",
    question: <>כוח חשמלי של <MathInline>5 N</MathInline> פועל על מטען בוחן של <MathInline>2 × 10⁻⁴ C</MathInline>. מה גודל השדה החשמלי בנקודה?</>,
    options: [
      <MathLtr key="o1">2.5 × 10<sup>4</sup> N/C</MathLtr>,
      <MathLtr key="o2">1 × 10<sup>-3</sup> N/C</MathLtr>,
      <MathLtr key="o3">2.5 × 10<sup>-4</sup> N/C</MathLtr>,
      <MathLtr key="o4">10 × 10<sup>4</sup> N/C</MathLtr>,
    ],
    correct: 0,
    explanation: [
      <MathLtr key="e1">
        E = <Frac num="F" den="q" /> = <Frac num="5" den={<>2 × 10<sup>-4</sup></>} /> = 2.5 × 10<sup>4</sup> <Frac num="N" den="C" />
      </MathLtr>,
    ],
  },
  {
    id: "q10",
    tag: "שאלה 1-10",
    question: <>מטען <MathInline>Q = +20 × 10⁻⁶ C</MathInline> נמצא בנקודה X באיור 1-9. מהי עוצמת השדה בנקודה D (מרחק 15 m), ומה ישתנה אם <MathInline>Q = -20 × 10⁻⁶ C</MathInline>?</>,
    options: [
      <><MathLtr>800 N/C</MathLtr> החוצה ימינה; עבור מטען שלילי הגודל נשאר <MathInline>800 N/C</MathInline> אך הכיוון מתהפך פנימה שמאלה</>,
      <><MathLtr>1,800 N/C</MathLtr> החוצה ימינה; עבור מטען שלילי הכוח מתאפס</>,
      <><MathLtr>7,200 N/C</MathLtr> פנימה שמאלה; עבור מטען שלילי הגודל מוכפל</>,
      <><MathLtr>800 N/C</MathLtr> פנימה שמאלה; עבור מטען שלילי הכיוון החוצה ימינה</>,
    ],
    correct: 0,
    explanation: [
      <MathLtr key="e1">
        E<sub>D</sub> = <Frac num={<>9 × 10<sup>9</sup> · 20 × 10<sup>-6</sup></>} den={<>15<sup>2</sup></>} /> = <Frac num="180,000" den="225" /> = 800 <Frac num="N" den="C" />
      </MathLtr>,
      "עבור מטען חיובי השדה פונה החוצה מ-X (ימינה), ועבור שלילי הגודל זהה אך הכיוון פנימה אל X (שמאלה).",
    ],
  },
];

const HEBREW_LETTERS = ["א׳", "ב׳", "ג׳", "ד׳"] as const;

export function ChargesFieldsTutor({
  initialTab = "formulas",
}: {
  initialTab?: ChapterTutorTab;
} = {}) {
  const [activeTab, setActiveTab] = useState<ChapterTutorTab>(initialTab);
  const [animRunning, setAnimRunning] = useState(true);
  const [ex10PreviewSign, setEx10PreviewSign] = useState<1 | -1>(1);
  const [pendingScrollExId, setPendingScrollExId] = useState<ExerciseId | null>(null);

  // Simulator 1: Atom & Ion Builder
  const [simProtons, setSimProtons] = useState(8);
  const [simElectrons, setSimElectrons] = useState(8);
  const simParticlesRef = useRef<ElectronParticle[]>([]);

  // Simulator 2: Coulomb's Law
  const [simQ1, setSimQ1] = useState(-4);
  const [simQ2, setSimQ2] = useState(4);
  const [simR, setSimR] = useState(2);

  // Simulator 3: Electric Field (Exercise 1-10)
  const [simFieldSign, setSimFieldSign] = useState<1 | -1>(1);
  const [simSelectedPoint, setSimSelectedPoint] = useState<FieldPointId>("D");

  // Quiz answers synced via SSR-safe external store
  const progress = useElectricalTheoryProgress();
  const quizAnswers = progress.answersByChapter.electrostatics;

  // Canvas & exercise card refs
  const formulaCanvasesRef = useRef<Map<FormulaAnimKey, HTMLCanvasElement>>(new Map());
  const notebookCanvasesRef = useRef<Map<ExerciseId, HTMLCanvasElement>>(new Map());
  const exerciseArticlesRef = useRef<Map<ExerciseId, HTMLElement>>(new Map());
  const labCanvas1Ref = useRef<HTMLCanvasElement | null>(null);
  const labCanvas2Ref = useRef<HTMLCanvasElement | null>(null);
  const labCanvas3Ref = useRef<HTMLCanvasElement | null>(null);

  const animStateRef = useRef({
    activeTab,
    animRunning,
    ex10PreviewSign,
    simProtons,
    simElectrons,
    simQ1,
    simQ2,
    simR,
    simFieldSign,
    simSelectedPoint,
  });

  useEffect(() => {
    animStateRef.current = {
      activeTab,
      animRunning,
      ex10PreviewSign,
      simProtons,
      simElectrons,
      simQ1,
      simQ2,
      simR,
      simFieldSign,
      simSelectedPoint,
    };
  }, [
    activeTab,
    animRunning,
    ex10PreviewSign,
    simProtons,
    simElectrons,
    simQ1,
    simQ2,
    simR,
    simFieldSign,
    simSelectedPoint,
  ]);

  // Handle smooth scroll after switching from Formulas -> Notebook
  useEffect(() => {
    if (activeTab !== "notebook" || !pendingScrollExId) return;
    const rafId = window.requestAnimationFrame(() => {
      const target = exerciseArticlesRef.current.get(pendingScrollExId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setPendingScrollExId(null);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activeTab, pendingScrollExId]);

  // Unified 60fps animation loop (error-guarded)
  useEffect(() => {
    let rafId = 0;
    let animTime = 0;
    let lastTs = 0;

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;

      const cur = animStateRef.current;
      if (cur.animRunning) {
        animTime += Math.min(dt, 0.05);
      }

      try {
        if (cur.activeTab === "formulas") {
          formulaCanvasesRef.current.forEach((canvas, key) => {
            renderFormulaCanvas(key, canvas, animTime);
          });
        } else if (cur.activeTab === "notebook") {
          notebookCanvasesRef.current.forEach((canvas, id) => {
            renderNotebookCanvas(id, canvas, animTime, cur.ex10PreviewSign);
          });
        } else if (cur.activeTab === "lab") {
          if (labCanvas1Ref.current) {
            renderAtomLabCanvas(
              labCanvas1Ref.current,
              animTime,
              cur.simProtons,
              cur.simElectrons,
              simParticlesRef.current,
            );
          }
          if (labCanvas2Ref.current) {
            renderCoulombLabCanvas(
              labCanvas2Ref.current,
              animTime,
              cur.simQ1,
              cur.simQ2,
              cur.simR,
            );
          }
          if (labCanvas3Ref.current) {
            renderFieldLabCanvas(
              labCanvas3Ref.current,
              animTime,
              cur.simFieldSign,
              cur.simSelectedPoint,
            );
          }
        }
      } catch {
        // Animation guard ensures rendering errors never disrupt UI responsiveness
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const ionResult = useMemo(
    () => calculateIonCharge(simProtons, simElectrons),
    [simProtons, simElectrons],
  );

  const coulombResult = useMemo(
    () => calculateCoulombForce(simQ1, simQ2, simR),
    [simQ1, simQ2, simR],
  );

  const fieldPointResult = useMemo(
    () => getExercise10PointResult(simSelectedPoint, simFieldSign),
    [simSelectedPoint, simFieldSign],
  );

  const quizSummary = useMemo(() => scoreChargesFieldsQuiz(quizAnswers), [quizAnswers]);

  const ionColor =
    ionResult.kind === "cation"
      ? "#e11d48"
      : ionResult.kind === "anion"
        ? "#0284c7"
        : "#059669";

  function jumpToExercise(exId: ExerciseId) {
    if (activeTab === "notebook") {
      const target = exerciseArticlesRef.current.get(exId);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setPendingScrollExId(exId);
    setActiveTab("notebook");
  }

  function modifySimElectrons(delta: number) {
    setSimElectrons((prev) => {
      const next = prev + delta;
      if (next < 2 || next > 12) return prev;
      simParticlesRef.current.push({
        dir: delta > 0 ? "in" : "out",
        prog: 0,
        angle: Math.random() * Math.PI * 2,
      });
      return next;
    });
  }

  function modifySimProtons(delta: number) {
    setSimProtons((prev) => {
      const next = prev + delta;
      if (next < 4 || next > 10) return prev;
      return next;
    });
  }

  function selectQuizAnswer(qId: string, optIdx: number) {
    recordElectricalTheoryAnswer("electrostatics", qId, optIdx);
  }

  function resetQuiz() {
    clearElectricalTheoryChapter("electrostatics");
  }

  return (
    <section
      className={styles.tutorRoot}
      dir="rtl"
      aria-label="לומדת תורת החשמל: מטענים, כוחות ושדות (תרגילים 1-1 עד 1-10)"
    >
      {/* HEADER & 4-TAB BAR */}
      <div className={styles.topHeader}>
        <div className={styles.headerTopRow}>
          <div className={styles.brandTitle}>
            <span>⚡ לומדת תורת החשמל: מטענים, כוחות ושדות</span>
            <span className={styles.brandBadge}>תרגילים 1-1 עד 1-10</span>
          </div>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={`${styles.animToggleBtn} ${!animRunning ? styles.animTogglePaused : ""}`}
              onClick={() => setAnimRunning((r) => !r)}
              aria-pressed={!animRunning}
            >
              <span>{animRunning ? "⏸️" : "▶️"}</span>
              <span>{animRunning ? "השהה הנפשות" : "הפעל הנפשות"}</span>
            </button>
            <div className={styles.scorePill}>
              <span>
                ציון במבחן:{" "}
                <span className={styles.scoreVal}>
                  {quizSummary.score} / {quizSummary.total}
                </span>
              </span>
              <button
                type="button"
                onClick={resetQuiz}
                className={`${styles.actionBtn} ${styles.actionBtnSecondary} ${styles.actionBtnSmall}`}
              >
                איפוס
              </button>
            </div>
          </div>
        </div>

        <div className={styles.navTabs} role="tablist" aria-label="מצבי למידה במטענים ושדות">
          <div className={styles.stationRow}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "analogy"}
              className={`${styles.tabBtn} ${activeTab === "analogy" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("analogy")}
            >
              <span className={styles.stepNumBadge}>1</span>
              <span>💡 הבנה באנלוגיה</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "formulas"}
              className={`${styles.tabBtn} ${activeTab === "formulas" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("formulas")}
            >
              <span className={styles.stepNumBadge}>2</span>
              <span>📐 דף נוסחאות וקבועים</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "bank"}
              className={`${styles.tabBtn} ${activeTab === "bank" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("bank")}
            >
              <span className={styles.stepNumBadge}>3</span>
              <span>📝 בנק 50 תרגילים מדורגים</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "quiz"}
              className={`${styles.tabBtn} ${activeTab === "quiz" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("quiz")}
            >
              <span className={styles.stepNumBadge}>4</span>
              <span>🎯 תרגול ומבחן מסכם</span>
            </button>
          </div>

          <div className={styles.extraToolsRow}>
            <span className={styles.extraToolsLabel}>עזרי העמקה לפרק:</span>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "four-steps"}
              className={`${styles.tabBtn} ${styles.tabBtnExtra} ${activeTab === "four-steps" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("four-steps")}
            >
              <span>🔤 תרגול 4 צעדים (אותיות ← נוסחה)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "notebook"}
              className={`${styles.tabBtn} ${styles.tabBtnExtra} ${activeTab === "notebook" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("notebook")}
            >
              <span>📓 מחברת פתרונות (1-1 עד 1-10)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "lab"}
              className={`${styles.tabBtn} ${styles.tabBtnExtra} ${activeTab === "lab" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("lab")}
            >
              <span>🔬 מעבדת הנפשות אינטראקטיבית</span>
            </button>
          </div>
        </div>
      </div>

      {/* BODY */}
      <div className={styles.bodyContainer}>
        {/* TAB 0: INTERACTIVE ANALOGY LAB */}
        {activeTab === "analogy" && (
          <TopicAnalogyLab
            chapterId="electrostatics"
            animRunning={animRunning}
            onGoToFormulas={() => setActiveTab("formulas")}
            onGoToBank={() => setActiveTab("bank")}
          />
        )}

        {/* TAB: 50 GRADED EXERCISES BANK */}
        {activeTab === "bank" && (
          <TopicExerciseBankPanel chapterId="electrostatics" />
        )}

        {/* TAB 1: FORMULAS & CONSTANTS */}
        {activeTab === "formulas" && (
          <div>
            {/* QUICK DECISION MAP */}
            <div className={styles.notebookSheet} style={{ borderRightColor: "#0284c7" }}>
              <div className={styles.nbHeader}>
                <span className={styles.nbBadgeNum} style={{ background: "#0284c7" }}>
                  מפת החלטות
                </span>
                <h3 className={styles.nbTitle}>איך יודעים איזו נוסחה לבחור בתרגיל?</h3>
                <span className={styles.nbTopicTag}>מדריך זיהוי מהיר</span>
              </div>
              <p style={{ fontSize: "0.95rem", color: "#334155", margin: 0 }}>
                כשקוראים שאלה בתורת החשמל, מזהים את <strong>הנתונים ומילות המפתח</strong> בשאלה
                ובוחרים מיד את הנוסחה המתאימה:
              </p>
              <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 8 }}>
                <button
                  type="button"
                  className={`${styles.actionBtn} ${styles.actionBtnTeal}`}
                  onClick={() => setActiveTab("analogy")}
                >
                  💡 חדש בנושא? הבן קודם דרך אנלוגיה חיה מהחיים ←
                </button>
                <button
                  type="button"
                  className={styles.actionBtn}
                  onClick={() => setActiveTab("bank")}
                >
                  📝 בנק 50 תרגילים מדורגים לפי רמת קושי ←
                </button>
                <button
                  type="button"
                  className={`${styles.actionBtn} ${styles.actionBtnLight}`}
                  onClick={() => setActiveTab("four-steps")}
                >
                  🔤 תרגול 4 צעדים (מצא את האותיות) ←
                </button>
              </div>
              <div className={styles.decisionGrid}>
                <div className={styles.decisionCard} style={{ borderTopColor: "#0d9488" }}>
                  <div className={styles.decisionQ}>
                    1. נתונים פרוטונים ואלקטרונים, ושואלים מה המטען Q?
                  </div>
                  <div className={styles.decisionEq}>
                    <MathLtr>Q = ± ΔN · e</MathLtr>
                  </div>
                  <div className={styles.decisionMeta}>
                    מתאים לשאלות: <strong>1-1, 1-2, 1-4</strong>
                  </div>
                </div>
                <div className={styles.decisionCard} style={{ borderTopColor: "#0284c7" }}>
                  <div className={styles.decisionQ}>
                    2. נתונים 2 מטענים ומרחק, ושואלים על כוח (משיכה/דחייה)?
                  </div>
                  <div className={styles.decisionEq}>
                    <MathLtr>
                      F = <Frac num="k · |q₁| · |q₂|" den="r²" />
                    </MathLtr>
                  </div>
                  <div className={styles.decisionMeta}>
                    מתאים לשאלות: <strong>1-5, 1-6, 1-7, 1-8</strong>
                  </div>
                </div>
                <div className={styles.decisionCard} style={{ borderTopColor: "#d97706" }}>
                  <div className={styles.decisionQ}>
                    3. נתון מטען בוחן q והכוח F שפועל עליו, ושואלים מה השדה E?
                  </div>
                  <div className={styles.decisionEq}>
                    <MathLtr>
                      E = <Frac num="F" den="q" />
                    </MathLtr>
                  </div>
                  <div className={styles.decisionMeta}>
                    מתאים לשאלה: <strong>1-9</strong>
                  </div>
                </div>
                <div className={styles.decisionCard} style={{ borderTopColor: "#e11d48" }}>
                  <div className={styles.decisionQ}>
                    4. נתון מטען מקור אחד Q ומרחק r לנקודה, ושואלים מה השדה E?
                  </div>
                  <div className={styles.decisionEq}>
                    <MathLtr>
                      E = <Frac num="k · |Q|" den="r²" />
                    </MathLtr>
                  </div>
                  <div className={styles.decisionMeta}>
                    מתאים לשאלה: <strong>1-10</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* CONSTANTS & UNIT CONVERSIONS TABLE */}
            <div className={styles.notebookSheet} style={{ borderRightColor: "#0d9488" }}>
              <div className={styles.nbHeader}>
                <span className={styles.nbBadgeNum} style={{ background: "#0d9488" }}>
                  קבועים והמרות
                </span>
                <h3 className={styles.nbTitle}>טבלת קבועים פיזיקליים והמרות יחידות חובה</h3>
                <span className={styles.nbTopicTag}>מתוך דף הנוסחאות</span>
              </div>
              <div className={styles.tableScroll}>
                <table className={styles.dataTable}>
                  <thead>
                    <tr>
                      <th>שם הקבוע / ההמרה</th>
                      <th>סימון</th>
                      <th>ערך מספרי ויחידות</th>
                      <th>הסבר והערת שימוש</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <strong>המטען היסודי (האלמנטרי)</strong>
                      </td>
                      <td>
                        <MathLtr>e</MathLtr>
                      </td>
                      <td>
                        <MathLtr>
                          1.6 × 10<sup>-19</sup> C
                        </MathLtr>
                      </td>
                      <td>
                        גודל המטען של פרוטון אחד (<MathInline>+e</MathInline>) או אלקטרון אחד (
                        <MathInline>-e</MathInline>). לנייטרון מטען <MathInline>0</MathInline>.
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <strong>כמות מטענים יסודיים ב-1 קולון</strong>
                      </td>
                      <td>
                        <MathLtr>1 C</MathLtr>
                      </td>
                      <td>
                        <MathLtr>
                          6.24 × 10<sup>18</sup> · e
                        </MathLtr>
                      </td>
                      <td>
                        קולון אחד הוא כמות עצומה של <MathInline>6.24 × 10¹⁸</MathInline> פרוטונים
                        או אלקטרונים.
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <strong>קבוע קולון (בריק ובאוויר)</strong>
                      </td>
                      <td>
                        <MathLtr>k</MathLtr>
                      </td>
                      <td>
                        <MathLtr>
                          9 × 10<sup>9</sup>{" "}
                          <Frac num={<>N·m<sup>2</sup></>} den={<>C<sup>2</sup></>} />
                        </MathLtr>
                      </td>
                      <td>מופיע בחוק קולון ובנוסחת השדה של מטען נקודתי.</td>
                    </tr>
                    <tr>
                      <td>
                        <strong>המרת סנטימטרים למטרים</strong>
                      </td>
                      <td>
                        <MathLtr>cm → m</MathLtr>
                      </td>
                      <td>
                        <MathLtr>
                          1 cm = 10<sup>-2</sup> m = 0.01 m
                        </MathLtr>
                      </td>
                      <td>
                        מחלקים ב-100! לדוגמה בתרגיל 1-7: <MathInline>5 cm = 0.05 m</MathInline>.
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <strong>המרת מיקרו-קולון לקולון</strong>
                      </td>
                      <td>
                        <MathLtr>μC → C</MathLtr>
                      </td>
                      <td>
                        <MathLtr>
                          1 μC = 10<sup>-6</sup> C
                        </MathLtr>
                      </td>
                      <td>
                        האות היוונית <MathInline>μ</MathInline> (מיקרו) פירושה מיליונית (
                        <MathInline>10⁻⁶</MathInline>). לדוגמה:{" "}
                        <MathInline>20 μC = 20 × 10⁻⁶ C</MathInline>.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4 DETAILED FORMULA CARDS */}
            {FORMULAS_DATA.map((f) => (
              <article
                key={f.id}
                className={styles.notebookSheet}
                style={{ borderRightColor: f.color }}
              >
                <div className={styles.nbHeader}>
                  <span className={styles.nbBadgeNum} style={{ background: f.color }}>
                    {f.badge}
                  </span>
                  <h3 className={styles.nbTitle}>{f.title}</h3>
                  <span className={styles.nbTopicTag}>{f.unit}</span>
                </div>

                <div className={styles.formulaBanner}>
                  <div className={styles.formulaBannerLeft}>
                    <div className={styles.formulaMainEq}>{f.eq}</div>
                    <div>
                      <div className={styles.formulaIsolatedLabel}>בידוד נעלמים שימושי במחברת:</div>
                      <div className={styles.formulaIsolatedVal}>{f.isolated}</div>
                    </div>
                  </div>
                  <div className={`${styles.canvasStage} ${styles.formulaCanvasWrap}`}>
                    <canvas
                      className={styles.animCanvas}
                      width={300}
                      height={82}
                      aria-label={f.title}
                      ref={(el) => {
                        if (el) {
                          formulaCanvasesRef.current.set(f.animKey, el);
                        } else {
                          formulaCanvasesRef.current.delete(f.animKey);
                        }
                      }}
                    />
                  </div>
                </div>

                <div className={styles.formulaCols}>
                  <div className={styles.infoBox}>
                    <div className={styles.infoBoxHeading}>📖 מהי הנוסחה ומה היא מתארת?</div>
                    <p className={styles.infoBoxText}>{f.meaning}</p>
                    <div className={styles.infoBoxHeading}>🔤 פירוש כל סמל ויחידת מידה:</div>
                    <ul className={styles.symbolsList}>
                      {f.symbols.map((sym, idx) => (
                        <li key={idx}>• {sym}</li>
                      ))}
                    </ul>
                  </div>

                  <div className={styles.infoBox}>
                    <div className={styles.infoBoxHeading}>
                      🎯 מתי משתמשים בנוסחה זו? (זיהוי בשאלה)
                    </div>
                    <p className={styles.infoBoxText}>{f.when}</p>
                    <div className={styles.infoBoxHeading}>
                      🔗 לחץ לצפייה בפתרון מלא של תרגילים מתאימים:
                    </div>
                    <div className={styles.btnRow} style={{ marginTop: 6 }}>
                      {f.exercises.map((exId) => (
                        <button
                          key={exId}
                          type="button"
                          className={`${styles.actionBtn} ${styles.actionBtnLight}`}
                          onClick={() => jumpToExercise(exId)}
                        >
                          עבור לפתרון שאלה {exId} ←
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={styles.pitfallAlert}>⚠️ {f.pitfall}</div>
              </article>
            ))}
          </div>
        )}

        {/* TAB 2: ANIMATED NOTEBOOK */}
        {activeTab === "notebook" && (
          <div>
            <div className={styles.filterBar}>
              <span className={styles.filterLabel}>קפיצה מהירה לתרגיל:</span>
              {EXERCISES.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  className={styles.exChip}
                  onClick={() => jumpToExercise(ex.id)}
                >
                  {ex.id}
                </button>
              ))}
            </div>

            {EXERCISES.map((ex) => (
              <article
                key={ex.id}
                id={`ex-${ex.id}`}
                className={styles.notebookSheet}
                ref={(el) => {
                  if (el) {
                    exerciseArticlesRef.current.set(ex.id, el);
                  } else {
                    exerciseArticlesRef.current.delete(ex.id);
                  }
                }}
              >
                <div className={styles.nbHeader}>
                  <span className={styles.nbBadgeNum}>שאלה {ex.id}</span>
                  <h3 className={styles.nbTitle}>{ex.title}</h3>
                  <span className={styles.nbTopicTag}>{ex.topic}</span>
                </div>

                <div className={styles.nbStatement}>
                  <div className={styles.nbStatementLabel}>נוסח השאלה מדף התרגילים:</div>
                  <div className={styles.nbStatementText}>״{ex.statement}״</div>
                </div>

                <div className={styles.nbApproach}>
                  <strong>💡 איך ניגשים לתרגיל?</strong> {ex.approach}
                </div>

                <div className={styles.nbGrid}>
                  <div className={styles.nbBox}>
                    <div className={styles.nbBoxTitle}>
                      <span>📋 נתונים והמחשה ויזואלית</span>
                    </div>
                    <ul className={styles.givenList}>
                      {ex.given.map((item, idx) => (
                        <li key={idx} className={styles.givenItem}>
                          {item}
                        </li>
                      ))}
                    </ul>
                    <div className={styles.canvasStage}>
                      <div className={styles.canvasCaptionBar}>
                        <span>
                          <span
                            className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`}
                          />
                          {ex.animCaption}
                        </span>
                        {ex.id === "1-10" && (
                          <span className={styles.miniSwitchGroup}>
                            <button
                              type="button"
                              className={`${styles.miniSwitchBtn} ${ex10PreviewSign > 0 ? styles.miniSwitchBtnActive : ""}`}
                              onClick={() => setEx10PreviewSign(1)}
                            >
                              +Q (סעיף א׳)
                            </button>
                            <button
                              type="button"
                              className={`${styles.miniSwitchBtn} ${ex10PreviewSign < 0 ? styles.miniSwitchBtnActive : ""}`}
                              onClick={() => setEx10PreviewSign(-1)}
                            >
                              -Q (סעיף ב׳)
                            </button>
                          </span>
                        )}
                      </div>
                      <canvas
                        className={styles.animCanvas}
                        width={380}
                        height={175}
                        aria-label={ex.animCaption}
                        ref={(el) => {
                          if (el) {
                            notebookCanvasesRef.current.set(ex.id, el);
                          } else {
                            notebookCanvasesRef.current.delete(ex.id);
                          }
                        }}
                      />
                    </div>
                  </div>

                  <div className={styles.nbBox}>
                    <div className={styles.nbBoxTitle}>
                      <span>✍️ פתרון מלא שלב אחר שלב במחברת</span>
                    </div>
                    {ex.steps.map((st, idx) => (
                      <div key={idx} className={styles.stepBlock}>
                        <div className={styles.stepLabel}>{st.label}</div>
                        <div className={styles.eqLine}>{st.content}</div>
                      </div>
                    ))}

                    <div className={styles.finalAnswerBox}>
                      <span className={styles.finalAnswerLabel}>✅ תשובה סופית:</span>
                      <span className={styles.finalAnswerVal}>{ex.finalAnswer}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* TAB 3: INTERACTIVE 60FPS ANIMATION LABS */}
        {activeTab === "lab" && (
          <div>
            {/* SIMULATOR 1: ATOM & ION BUILDER */}
            <section className={styles.simCard}>
              <div className={styles.simHeader}>
                <h3 className={styles.simTitle}>
                  ⚛️ סימולטור 1: בונה האטום והיון (הנפשת כניסת ויציאת אלקטרונים)
                </h3>
                <p className={styles.simSub}>
                  הוסף או הסר אלקטרונים ופרוטונים כדי לראות כיצד נוצרים קטיון (+) ואניון (-) וכיצד
                  מחושב המטען Q:
                </p>
              </div>
              <div className={styles.simGrid}>
                <div className={styles.controlPanel}>
                  <div style={{ fontWeight: 800, fontSize: "0.98rem" }}>
                    פרוטונים בגרעין: <span style={{ color: "#e11d48" }}>{simProtons} (+)</span>{" "}
                    &nbsp;|&nbsp; אלקטרונים במעטפת:{" "}
                    <span style={{ color: "#0284c7" }}>{simElectrons} (-)</span>
                  </div>
                  <div className={styles.btnRow}>
                    <button
                      type="button"
                      className={styles.actionBtn}
                      onClick={() => modifySimElectrons(1)}
                    >
                      ➕ הוסף אלקטרון (-)
                    </button>
                    <button
                      type="button"
                      className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                      onClick={() => modifySimElectrons(-1)}
                    >
                      ➖ הסר אלקטרון (-)
                    </button>
                  </div>
                  <div className={styles.btnRow}>
                    <button
                      type="button"
                      className={`${styles.actionBtn} ${styles.actionBtnTeal}`}
                      onClick={() => modifySimProtons(1)}
                    >
                      ➕ הוסף פרוטון (+)
                    </button>
                    <button
                      type="button"
                      className={`${styles.actionBtn} ${styles.actionBtnTeal}`}
                      onClick={() => modifySimProtons(-1)}
                    >
                      ➖ הסר פרוטון (+)
                    </button>
                    <button
                      type="button"
                      className={`${styles.actionBtn} ${styles.actionBtnSecondary}`}
                      onClick={() => {
                        setSimProtons(8);
                        setSimElectrons(8);
                      }}
                    >
                      איפוס לחמצן נייטרלי
                    </button>
                  </div>
                  <div className={styles.readoutBox} style={{ borderColor: ionColor }}>
                    <div style={{ color: ionColor, fontSize: "1.02rem", marginBottom: 5 }}>
                      סיווג: {ionResult.label}
                    </div>
                    <div>
                      מטען כולל:{" "}
                      <MathLtr>
                        Q ={" "}
                        {ionResult.diff === 0 ? (
                          "0"
                        ) : (
                          <>
                            {ionResult.diff > 0
                              ? `+${ionResult.chargeScaled1e19.toFixed(1)}`
                              : ionResult.chargeScaled1e19.toFixed(1)}{" "}
                            × 10<sup>-19</sup>
                          </>
                        )}{" "}
                        C
                      </MathLtr>
                    </div>
                  </div>
                </div>

                <div className={styles.canvasStage}>
                  <div className={styles.canvasCaptionBar}>
                    <span>
                      <span
                        className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`}
                      />
                      הנפשה חיה — אלקטרונים עודפים מודגשים בכתום
                    </span>
                  </div>
                  <canvas
                    ref={labCanvas1Ref}
                    className={styles.animCanvas}
                    width={440}
                    height={250}
                    aria-label="סימולטור בונה האטום והיון"
                  />
                </div>
              </div>
            </section>

            {/* SIMULATOR 2: COULOMB'S LAW */}
            <section className={styles.simCard}>
              <div className={styles.simHeader}>
                <h3 className={styles.simTitle}>
                  🧲 סימולטור 2: מעבדת חוק קולון (תרגילים 1-5 עד 1-8)
                </h3>
                <p className={styles.simSub}>
                  שנה את גודל המטענים ואת המרחק ביניהם כדי לראות את כוח המשיכה או הדחייה ואת ההצבה
                  בנוסחה:
                </p>
              </div>
              <div className={styles.simGrid}>
                <div className={styles.controlPanel}>
                  <div className={styles.sliderRow}>
                    <label>
                      <span>
                        מטען שמאלי <MathInline>q₁</MathInline>:
                      </span>
                      <MathLtr>{simQ1} μC</MathLtr>
                    </label>
                    <input
                      type="range"
                      min={-10}
                      max={10}
                      step={1}
                      value={simQ1}
                      onChange={(e) => setSimQ1(Number(e.target.value))}
                    />
                  </div>
                  <div className={styles.sliderRow}>
                    <label>
                      <span>
                        מטען ימני <MathInline>q₂</MathInline>:
                      </span>
                      <MathLtr>{simQ2} μC</MathLtr>
                    </label>
                    <input
                      type="range"
                      min={-10}
                      max={10}
                      step={1}
                      value={simQ2}
                      onChange={(e) => setSimQ2(Number(e.target.value))}
                    />
                  </div>
                  <div className={styles.sliderRow}>
                    <label>
                      <span>
                        המרחק <MathInline>r</MathInline> במטרים:
                      </span>
                      <MathLtr>{simR} m</MathLtr>
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={6}
                      step={1}
                      value={simR}
                      onChange={(e) => setSimR(Number(e.target.value))}
                    />
                  </div>
                  <div className={styles.readoutBox}>
                    <div
                      style={{
                        color:
                          coulombResult.interaction === "attraction" ? "#0d9488" : "#d97706",
                        marginBottom: 7,
                      }}
                    >
                      סוג הכוח: {coulombResult.label}
                    </div>
                    <div>
                      <MathLtr>
                        F ={" "}
                        <Frac
                          num={
                            <>
                              9 × 10<sup>9</sup> · |{simQ1}×10<sup>-6</sup>| · |{simQ2}×10
                              <sup>-6</sup>|
                            </>
                          }
                          den={
                            <>
                              {simR}
                              <sup>2</sup>
                            </>
                          }
                        />{" "}
                        = {coulombResult.forceNewtons.toFixed(4)} N
                      </MathLtr>
                    </div>
                  </div>
                </div>

                <div className={styles.canvasStage}>
                  <div className={styles.canvasCaptionBar}>
                    <span>
                      <span
                        className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`}
                      />
                      הנפשת משיכה ודחייה לפי חוק קולון
                    </span>
                  </div>
                  <canvas
                    ref={labCanvas2Ref}
                    className={styles.animCanvas}
                    width={440}
                    height={230}
                    aria-label="סימולטור חוק קולון"
                  />
                </div>
              </div>
            </section>

            {/* SIMULATOR 3: ELECTRIC FIELD (EXERCISE 1-10) */}
            <section className={styles.simCard}>
              <div className={styles.simHeader}>
                <h3 className={styles.simTitle}>
                  ⚡ סימולטור 3: שדה חשמלי באיור 1-9 (תרגיל 1-10 סעיפים א׳ ו-ב׳)
                </h3>
                <p className={styles.simSub}>
                  החלף בין מטען חיובי לשלילי ובחר נקודת מדידה כדי לראות את גלי השדה ואת החישוב
                  המדויק:
                </p>
              </div>
              <div className={styles.simGrid}>
                <div className={styles.controlPanel}>
                  <div className={styles.btnRow}>
                    <button
                      type="button"
                      className={`${styles.actionBtn} ${simFieldSign > 0 ? styles.actionBtnDanger : styles.actionBtnSecondary}`}
                      onClick={() => setSimFieldSign(1)}
                    >
                      סעיף א׳: <MathInline>Q = +20 × 10⁻⁶ C</MathInline>
                    </button>
                    <button
                      type="button"
                      className={`${styles.actionBtn} ${simFieldSign < 0 ? "" : styles.actionBtnSecondary}`}
                      onClick={() => setSimFieldSign(-1)}
                    >
                      סעיף ב׳: <MathInline>Q = -20 × 10⁻⁶ C</MathInline>
                    </button>
                  </div>
                  <div className={styles.btnRow}>
                    <span style={{ fontWeight: 800, fontSize: "0.9rem" }}>בחר נקודה:</span>
                    {FIELD_POINT_IDS.map((pt) => (
                      <button
                        key={pt}
                        type="button"
                        className={`${styles.exChip} ${simSelectedPoint === pt ? styles.exChipActive : ""}`}
                        onClick={() => setSimSelectedPoint(pt)}
                      >
                        נקודה {pt}
                      </button>
                    ))}
                  </div>
                  <div className={styles.readoutBox}>
                    <div style={{ fontWeight: 900, color: "#0284c7", marginBottom: 5 }}>
                      נקודה {fieldPointResult.pointId} (מרחק{" "}
                      <MathLtr>r = {fieldPointResult.distanceM} m</MathLtr>):
                    </div>
                    <div style={{ marginBottom: 5 }}>
                      <MathLtr>
                        E<sub>{fieldPointResult.pointId}</sub> ={" "}
                        <Frac
                          num={
                            <>
                              9 × 10<sup>9</sup> · 20 × 10<sup>-6</sup>
                            </>
                          }
                          den={
                            <>
                              {fieldPointResult.distanceM}
                              <sup>2</sup>
                            </>
                          }
                        />{" "}
                        = {fieldPointResult.formattedMagnitude} <Frac num="N" den="C" />
                      </MathLtr>
                    </div>
                    <div>
                      כיוון השדה: <strong>{fieldPointResult.directionLabel}</strong>
                    </div>
                  </div>
                </div>

                <div className={styles.canvasStage}>
                  <div className={styles.canvasCaptionBar}>
                    <span>
                      <span
                        className={`${styles.liveDot} ${!animRunning ? styles.liveDotPaused : ""}`}
                      />
                      פולסי שדה חשמלי (הנקודה הנבחרת מודגשת בצהוב)
                    </span>
                  </div>
                  <canvas
                    ref={labCanvas3Ref}
                    className={styles.animCanvas}
                    width={440}
                    height={250}
                    aria-label="סימולטור שדה חשמלי באיור 1-9"
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 4: INTERACTIVE 10-QUESTION QUIZ */}
        {activeTab === "quiz" && (
          <div>
            <div className={`${styles.filterBar} ${styles.filterBarBetween}`}>
              <div>
                <strong>🎯 מבחן תרגול מסכם (תרגילים 1-1 עד 1-10):</strong>{" "}
                <span style={{ color: "#475569", fontSize: "0.9rem" }}>
                  בחר תשובה וקבל מיד פתרון מלא בכתיב מחברת.
                </span>
              </div>
              <div style={{ fontWeight: 800, color: "#0284c7" }}>
                נענו: {quizSummary.answeredCount} / {quizSummary.total} &nbsp;|&nbsp; ציון:{" "}
                {quizSummary.percentage}%
              </div>
            </div>

            {QUIZ_QUESTIONS.map((q, index) => {
              const userPick = quizAnswers[q.id];
              const isAnswered = userPick !== undefined;
              const isCorrect = userPick === q.correct;

              return (
                <div key={q.id} className={styles.quizCard}>
                  <div className={styles.quizQHeader}>
                    <span className={styles.quizTag}>
                      {q.tag} (שאלה {index + 1} מתוך {QUIZ_QUESTIONS.length})
                    </span>
                    {isAnswered && (
                      <span
                        style={{
                          fontWeight: 900,
                          color: isCorrect ? "#059669" : "#e11d48",
                        }}
                      >
                        {isCorrect ? "✓ תשובה נכונה!" : "✗ תשובה שגויה"}
                      </span>
                    )}
                  </div>
                  <div className={styles.quizQuestion}>{q.question}</div>
                  <div className={styles.optionsGrid}>
                    {q.options.map((opt, idx) => {
                      let cls = styles.optBtn;
                      if (isAnswered) {
                        if (idx === q.correct) cls = `${styles.optBtn} ${styles.optBtnCorrect}`;
                        else if (idx === userPick) cls = `${styles.optBtn} ${styles.optBtnWrong}`;
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          className={cls}
                          disabled={isAnswered}
                          onClick={() => selectQuizAnswer(q.id, idx)}
                        >
                          <span className={styles.optLetter}>{HEBREW_LETTERS[idx]}</span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`${styles.feedbackPanel} ${isCorrect ? styles.feedbackCorrect : styles.feedbackWrong}`}
                    >
                      <div
                        className={styles.feedbackStatus}
                        style={{ color: isCorrect ? "#065f46" : "#9f1239" }}
                      >
                        {isCorrect
                          ? "✅ כל הכבוד! הנה דרך הפתרון המלאה במחברת:"
                          : "❌ לא נורא! בדוק את דרך הפתרון המלאה במחברת:"}
                      </div>
                      <div className={styles.feedbackSteps}>
                        {q.explanation.map((line, i) => (
                          <div key={i} className={styles.eqLine}>
                            {line}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {/* TAB: 4-STEP PRACTICE */}
        {activeTab === "four-steps" && (
          <FourStepPracticePanel chapterId="electrostatics" />
        )}
      </div>
    </section>
  );
}
