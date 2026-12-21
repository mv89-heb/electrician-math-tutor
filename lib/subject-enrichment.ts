/* =========================================================================
   COMPREHENSIVE SUBJECT ENRICHMENT FOR ALL 17 SUBJECTS (54 UNITS)
   Adds Licensed Electrician (חשמלאי מוסמך) formulas/standards, real field
   case studies, common exam pitfalls, 2 interactive bonus drill questions,
   and direct remediation lab links to every single subject unit page.
   ========================================================================= */

export type BonusPracticeQuestion = {
  id: string;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
};

export type SubjectEnrichment = {
  subjectId: string;
  examRelevance: string;
  keyFormulas: { label: string; expr: string }[];
  fieldCaseStudy: string;
  commonPitfall: string;
  recommendedLabLabel: string;
  recommendedLabHref: string;
  bonusQuestions: [BonusPracticeQuestion, BonusPracticeQuestion];
};

export const SUBJECT_ENRICHMENTS: Record<string, SubjectEnrichment> = {
  mathematics: {
    subjectId: "mathematics",
    examRelevance: "בסיס חובה לכל חישוב במבחן הרישוי: המרות SI, בידוד נעלמים, שורשים ואחוזי נצילות/מפל מתח.",
    keyFormulas: [
      { label: "המרות תחיליות SI", expr: "1 k = 10³ | 1 m = 10⁻³ | 1 μ = 10⁻⁶" },
      { label: "אחוז סטייה / מפל מתח", expr: "Δ% = (ΔX / X_ref) × 100%" },
      { label: "טריגונומטריה (cos φ)", expr: "P = S · cos φ | Q = S · sin φ" },
    ],
    fieldCaseStudy: "במדידת צריכה של מנוע תלת-פאזי נרשמו 12.5 A בלוח ו-850 mA בסליל פיקוד — לפני סכימה חייבים להמיר את 850 mA ל-0.85 A.",
    commonPitfall: "הצבת ס״מ במקום מטרים בנוסחת מפל מתח או מיקרופאראד במקום פאראד בנוסחת X_C — טעות של פי 100 או פי מיליון!",
    recommendedLabLabel: "📐 פתח נוסחאון וטבלת תחיליות SI",
    recommendedLabHref: "/exam-prep?tab=formulas",
    bonusQuestions: [
      {
        id: "math-b1",
        question: "כמה אוהם הם 4.7 kΩ?",
        options: ["470 Ω", "4,700 Ω", "0.0047 Ω"],
        correctIndex: 1,
        explanation: "התחילית קילו (k) משמעה כפול 1,000, ולכן 4.7 × 1,000 = 4,700 Ω.",
      },
      {
        id: "math-b2",
        question: "במנוע תלת-פאזי S = 10 kVA ו-cos φ = 0.8. מהו ההספק הפעיל P?",
        options: ["8 kW", "12.5 kW", "6 kW"],
        correctIndex: 0,
        explanation: "P = S · cos φ = 10 · 0.8 = 8 kW.",
      },
    ],
  },
  physics: {
    subjectId: "physics",
    examRelevance: "מסביר את הפיזיקה מאחורי אלקטרוסטטיקה, שדה חשמלי, אנרגיה תרמית (דוד מים) והשראה אלקטרומגנטית בשנאים.",
    keyFormulas: [
      { label: "חוק קולון", expr: "F = k · |q₁| · |q₂| / r²" },
      { label: "חום מים בדוד", expr: "Q = m · c · ΔT (c = 4,186 J/kg·°C)" },
      { label: "כוח לורנץ / השראה", expr: "F = B · I · L | e = N · ΔΦ / Δt" },
    ],
    fieldCaseStudy: "חימום 50 ליטר מים בדוד חשמלי ב-40°C דורש כ-8.37 MJ של אנרגיה תרמית — בגוף חימום 2.5 kW זה לוקח כשעה.",
    commonPitfall: "שכחת העלאת המרחק r בריבוע במכנה בחוק קולון ובשדה חשמלי, או בלבול בין אנרגיה (J / kWh) להספק (W).",
    recommendedLabLabel: "⚡ כניסה ללומדת תורת החשמל (9 פרקים)",
    recommendedLabHref: "/electrical-theory",
    bonusQuestions: [
      {
        id: "phy-b1",
        question: "אם מכפילים את המרחק בין שני מטענים פי 2, מה קורה לכוח החשמלי ביניהם?",
        options: ["קטן פי 2", "קטן פי 4", "גדל פי 4"],
        correctIndex: 1,
        explanation: "הכוח הפוך לריבוע המרחק (1/r²), ולכן הכפלת המרחק מקטינה את הכוח פי 2² = 4.",
      },
      {
        id: "phy-b2",
        question: "כמה ג׳אול (J) שווה 1 kWh אחד?",
        options: ["3,600 J", "1,000,000 J", "3,600,000 J (3.6 MJ)"],
        correctIndex: 2,
        explanation: "1 kWh = 1,000 W × 3,600 s = 3.6 × 10⁶ J.",
      },
    ],
  },
  "technical-english": {
    subjectId: "technical-english",
    examRelevance: "קריאת לוחיות ציוד, דפי נתונים (Datasheets), מפסקים (LSI/RCD/SPD) ותקני IEC באנגלית בשטח ובבחינה.",
    keyFormulas: [
      { label: "קיצורי הגנה", expr: "MCB / MCCB / RCD (IΔn) / SPD / LOTO" },
      { label: "דירוגי מפסק", expr: "In (Rated) | Icu (Breaking) | Ue (Voltage)" },
      { label: "סימוני פיקוד", expr: "NO (Normally Open) | NC (Normally Closed)" },
    ],
    fieldCaseStudy: "על מפסק כתוב Icu = 10 kA, In = 32 A, Curve C — משמעות הדבר שהוא עמיד לניתוק קצר עד 10,000 A ומנתק מגנטית ב-5–10×In.",
    commonPitfall: "בלבול בין מגע NO (פתוח במצב מנוחה) ל-NC (סגור במצב מנוחה — חובה בלחצן עצירת חירום STOP!).",
    recommendedLabLabel: "🎛️ תרגל כוונון מפסק אלקטרוני LSI",
    recommendedLabHref: "/exam-prep?tab=visuals",
    bonusQuestions: [
      {
        id: "eng-b1",
        question: "מה מציין הסימון IΔn = 30 mA על גבי ממסר פחת (RCD)?",
        options: ["זרם עבודה מרבי 30A", "זרם זליגה נומינלי לניתוק (30 מיליאמפר)", "מתח הפעלה 30V"],
        correctIndex: 1,
        explanation: "IΔn הוא זרם הדלף (Residual Current) הנומינלי שבו ממסר הפחת מתוכנן לנתק להגנה מפני חישמול.",
      },
      {
        id: "eng-b2",
        question: "איזה סוג מגע משמש תמיד ללחצן עצירה / חירום (Emergency Stop)?",
        options: ["NC (סגור במנוחה — ניתוק בטוח)", "NO (פתוח במנוחה)", "מגע הארקה"],
        correctIndex: 0,
        explanation: "לחצן עצירה מחובר כ-NC כך שגם במקרה של נתק בחוט הפיקוד המכונה תיעצר מיד (Fail-Safe).",
      },
    ],
  },
  "electrical-theory": {
    subjectId: "electrical-theory",
    examRelevance: "ליבת בחינת הרישוי! חוק אוהם, קירכהוף, תלות טמפרטורה α, AC/RLC, מערכות תלת-פאזיות Y/Δ ושיפור cos φ.",
    keyFormulas: [
      { label: "אוהם ותלות טמפ׳", expr: "V = I · R | R_T = R₂₀ · [1 + α(T − 20)]" },
      { label: "תלת-פאזי סימטרי", expr: "P = √3 · U_L · I_L · cos φ (U_L = 400V)" },
      { label: "קבל תיקון cos φ", expr: "Q_C = P · (tan φ₁ − tan φ₂) | I_cab ≥ 1.43·I_n" },
    ],
    fieldCaseStudy: "במפעל עם עומס השראתי (מנועים) שגורם ל-cos φ = 0.72, הוספת סוללת קבלים משפרת ל-0.95 ומקטינה משמעותית את זרם הקו והפסדי החום בכבלים.",
    commonPitfall: "בלבול בין מתח קווי (400V) למתח פאזי (230V) בחישוב הספק או מפל מתח תלת-פאזי.",
    recommendedLabLabel: "⚡ פתח את לומדת תורת החשמל (77 תרגילים)",
    recommendedLabHref: "/electrical-theory",
    bonusQuestions: [
      {
        id: "et-b1",
        question: "במערכת תלת-פאזית בישראל (400V/230V), מהו המתח על כל סליל בחיבור כוכב (Y) לעומת משולש (Δ)?",
        options: ["בכוכב 230V ובמשולש 400V", "בכוכב 400V ובמשולש 230V", "בשניהם 400V"],
        correctIndex: 0,
        explanation: "בכוכב הסליל בין פאזה לאפס (230V); במשולש הסליל בין שתי פאזות (400V).",
      },
      {
        id: "et-b2",
        question: "בתהודה טורית במעגל RLC, מה מתקיים בין X_L ל-X_C?",
        options: ["X_L = 0", "X_L = X_C והעכבה מינימלית (Z = R)", "הזרם שווה לאפס"],
        correctIndex: 1,
        explanation: "בתדר התהודה f₀ ההיגבים מבטלים זה את זה (X_L = X_C), ולכן Z = R והזרם מקסימלי.",
      },
    ],
  },
  "industrial-electronics": {
    subjectId: "industrial-electronics",
    examRelevance: "יישור AC→DC, ספקי כוח, ווסתי תדר (VFD), הרמוניות וזליגות DC (המשפיעות ישירות על בחירת פחת Type A/B!).",
    keyFormulas: [
      { label: "מתח שיא מול RMS", expr: "V_peak = √2 · V_rms ≈ 1.414 · V_rms" },
      { label: "קבוע זמן טעינת RC", expr: "τ = R · C | טעינה מלאה ≈ 5τ" },
      { label: "תדר גליות בגשר מלא", expr: "f_ripple = 2 · f_grid = 100 Hz" },
    ],
    fieldCaseStudy: "בווסת תדר (VFD) או במטען רכב חשמלי, מעגל היישור הפנימי עלול ליצור זליגת DC חלקה — ולכן פחת Type AC רגיל עלול שלא להגיב!",
    commonPitfall: "הנחה שמתח DC אחרי יישור וקבל סינון שווה ל-V_rms — בפועל הקבל נטען קרוב ל-V_peak = √2 · V_rms!",
    recommendedLabLabel: "🚗 פתח סימולטור זליגת 6mA DC ועמדת EV",
    recommendedLabHref: "/exam-prep?tab=visuals",
    bonusQuestions: [
      {
        id: "ie-b1",
        question: "מהו מתח השיא (Peak) בקירוב של רשת 230V RMS?",
        options: ["230V", "325V", "400V"],
        correctIndex: 1,
        explanation: "V_peak = 230 × √2 ≈ 325V.",
      },
      {
        id: "ie-b2",
        question: "לאחר כמה קבועי זמן (τ = R·C) נחשב קבל בטעינת DC כטעון כמעט במלואו (99.3%)?",
        options: ["1τ", "3τ", "5τ"],
        correctIndex: 2,
        explanation: "ב-1τ הקבל מגיע ל-63.2%, וב-5τ מגיע ל-99.3% ממתח המקור.",
      },
    ],
  },
  "electrical-machines": {
    subjectId: "electrical-machines",
    examRelevance: "שנאים (יחס השנאה, זרם קצר Isc), מנועי השראה (מהירות סינכרונית, החלקה, התנעת כוכב-משולש, היפוך פאזות וקודי ANSI).",
    keyFormulas: [
      { label: "מהירות סינכרונית (50Hz)", expr: "n_s = (60 · f) / p | s = (n_s − n) / n_s" },
      { label: "זרם קצר משני בשנאי", expr: "I_sc = (I_n · 100) / u_k%" },
      { label: "קודי ANSI למנועים", expr: "49 תרמי | 50 קצר מיידי | 51 זרם יתר מושהה" },
    ],
    fieldCaseStudy: "מנוע 4 קטבים (p=2) ברשת 50Hz מסתובב במהירות סינכרונית 1,500 סל״ד ובעומס ב-1,440 סל״ד (החלקה 4%). להפיכת כיוון סיבוב מחליפים 2 פאזות.",
    commonPitfall: "חלוקת 60·f במספר הקטבים הכולל (4) במקום במספר *זוגות* הקטבים (p=2) — טעות קלאסית שמחלקת את הסל״ד ב-2!",
    recommendedLabLabel: "⚙️ תרגל חיווט והיפוך כיוון מנוע תלת-פאזי",
    recommendedLabHref: "/exam-prep?tab=wiring",
    bonusQuestions: [
      {
        id: "em-b1",
        question: "מהי המהירות הסינכרונית של מנוע השראה בעל 2 זוגות קטבים (4 קטבים) ברשת 50Hz?",
        options: ["3,000 סל״ד", "1,500 סל״ד", "1,000 סל״ד"],
        correctIndex: 1,
        explanation: "n_s = (60 × 50) / 2 = 1,500 סל״ד.",
      },
      {
        id: "em-b2",
        question: "פי כמה קטנים זרם ההתנעה והמומנט בהתנעת כוכב–משולש (Y/Δ) לעומת התנעה ישירה במשולש?",
        options: ["פי 3", "פי √3", "פי 2"],
        correctIndex: 0,
        explanation: "בכוכב המתח על כל סליל קטן פי √3, ולכן זרם הקו והמומנט קטנים פי (√3)² = 3.",
      },
    ],
  },
  "electrical-installations": {
    subjectId: "electrical-installations",
    examRelevance: "ליבת תקנות החשמל: שיטות הגנה TT / TN-C-S, פחת 30mA, חדר רטוב (0–3), לוחות חשמל (מתכת מול מבודד), PV ו-EV.",
    keyFormulas: [
      { label: "אלקטרודת הארקה", expr: "TT: R_E ≤ 5 Ω | TN-C-S: R_E ≤ 20 Ω" },
      { label: "חדר רטוב (אמבטיה)", expr: "H = 2.25 m | אזור 2 = 0.60 m | IPX4/IPX7" },
      { label: "בדיקת פחת 30mA", expr: "1×IΔn ≤ 300 ms | 5×IΔn ≤ 40 ms" },
    ],
    fieldCaseStudy: "בדירת מגורים עם הארקת יסוד ואיפוס TN-C-S אסור להוציא כבל הארקה מאופס לחניה פתוחה מחוץ להשפעת השוואת הפוטנציאלים של המבנה.",
    commonPitfall: "בדיקת LT ללוח מתכתי מול המא״זים היוצאים במקום מול המבטח המזין שלפני הלוח!",
    recommendedLabLabel: "🛁 פתח את 6 מעבדות השטח המונפשות",
    recommendedLabHref: "/exam-prep?tab=visuals",
    bonusQuestions: [
      {
        id: "ei-b1",
        question: "מהי ההתנגדות המרבית המותרת של אלקטרודת הארקה בשיטת TT לעומת TN-C-S?",
        options: ["TT עד 5Ω, TN-C-S עד 20Ω", "TT עד 20Ω, TN-C-S עד 5Ω", "שתיהן עד 10Ω"],
        correctIndex: 0,
        explanation: "ב-TT זרם התקלה חוזר דרך האדמה ולכן נדרשת התנגדות אלקטרודה נמוכה יותר (≤ 5Ω) לעומת איפוס (≤ 20Ω).",
      },
      {
        id: "ei-b2",
        question: "איזה מפסק נדרש בחוק עבור דוד חימום מים?",
        options: ["מפסק חד-קוטבי רגיל", "מפסק דו-קוטבי (L+N) עם נורת ביקורת", "אין צורך במפסק ליד הדוד"],
        correctIndex: 1,
        explanation: "תקנות החשמל מחייבות מפסק דו-קוטבי המנתק בו-זמנית פאזה ואפס, עם נורת סימון.",
      },
    ],
  },
  "installation-design": {
    subjectId: "installation-design",
    examRelevance: "תכנון מעגלים עד 3×80A (סמכות חשמלאי מוסמך), בחירת שטח חתך כבל ב-3 קריטריונים, מפל מתח, מקדמי תיקון ומידור Form.",
    keyFormulas: [
      { label: "תיאום הגנות", expr: "I_b ≤ I_n ≤ I'_z = I_z · K_T · K_g" },
      { label: "מפל מתח מותר", expr: "תאורה ≤ 3% | כוח ≤ 5%" },
      { label: "קצר אדיאבטי", expr: "S ≥ (I_k · √t) / k (Cu XLPE: k=143)" },
    ],
    fieldCaseStudy: "במעגל תאורת חוץ ארוך (80 מטר, 10A) חתך 1.5 ממ״ר מספיק לזרם, אך גורם למפל מתח מעל 3% — לכן מפל המתח הוא הגורם הקובע ומעלים לחתך 4 ממ״ר.",
    commonPitfall: "שכחת מינימום תקני: 2.5 ממ״ר למעגלי שקעים 16A נחושת, ו-16 ממ״ר מינימום לכבל אלומיניום.",
    recommendedLabLabel: "🔌 פתח מחשבון שטח חתך כבל תלת-קריטריוני",
    recommendedLabHref: "/exam-prep?tab=cable",
    bonusQuestions: [
      {
        id: "id-b1",
        question: "מהו שטח החתך המזערי המותר לכבל אלומיניום במתקן חשמל?",
        options: ["4 ממ״ר", "10 ממ״ר", "16 ממ״ר"],
        correctIndex: 2,
        explanation: "על פי תקנות החשמל, חתך מינימלי למוליכי אלומיניום במתקן הוא 16 ממ״ר.",
      },
      {
        id: "id-b2",
        question: "מהו זרם החיבור המרבי שבו רשאי חשמלאי מוסמך לתכנן ולבצע מתקן עצמאית?",
        options: ["3 × 40 A", "3 × 80 A", "3 × 160 A"],
        correctIndex: 1,
        explanation: "סמכות התכנון והביצוע העצמאית של חשמלאי מוסמך במתח נמוך היא עד 3 × 80 A.",
      },
    ],
  },
  "practical-electrical-work": {
    subjectId: "practical-electrical-work",
    examRelevance: "חיווט מעשי בצבעי תקן ישראלי, הידוק הדקים, שרוולי סופיות, ניתוק בטוח (LOTO) וזיהוי תקלות שדה אמיתיות.",
    keyFormulas: [
      { label: "צבעי פאזות (ישראל)", expr: "L1 חום | L2 כתום | L3 שחור" },
      { label: "אפס והארקה", expr: "N כחול | PE צהוב-ירוק (אסור לשימוש אחר!)" },
      { label: "כלל אצבע פחת", expr: "כל L ו-N של מעגל חייבים לעבור דרך אותו פחת" },
    ],
    fieldCaseStudy: "טכנאי חיבר שקע חדש ללוח דירתי והפחת קפץ מיד עם הדלקת קומקום — הבדיקה גילתה שמוליך האפס חובר לפס אפס שלפני הפחת במקום לאחריו.",
    commonPitfall: "גישור אפס להארקה בתוך שקע ('איפוס מקומי') — אסור לחלוטין, מקפיץ פחת ויוצר סכנת חישמול קטלנית!",
    recommendedLabLabel: "⚡ פתח סימולטור חיווט מעשי אינטראקטיבי",
    recommendedLabHref: "/exam-prep?tab=wiring",
    bonusQuestions: [
      {
        id: "pw-b1",
        question: "מה יקרה אם נחבר פאזה ממא״ז שאחרי הפחת ואפס מפס אפס שלפני הפחת?",
        options: ["השקע יעבוד כרגיל", "ממסר הפחת יקפוץ מיד עם הפעלת צרכן", "רק הנורה בלוח תיכבה"],
        correctIndex: 1,
        explanation: "הזרם נכנס דרך הפחת אך אינו חוזר דרכו — נוצר הפרש זרמים מעל 30mA והפחת מנתק מיד.",
      },
      {
        id: "pw-b2",
        question: "האם מותר להשתמש במוליך צהוב-ירוק כפאזה חוזרת של תאורה אם מלפפים עליו איזולירבנד?",
        options: ["מותר אם מסמנים בטוש", "אסור בהחלט בכל מצב!", "מותר רק במעגלי 10A"],
        correctIndex: 1,
        explanation: "תקנות החשמל אוסרות לחלוטין כל שימוש במוליך צהוב-ירוק לכל מטרה שאינה הארקה.",
      },
    ],
  },
  "control-switching": {
    subjectId: "control-switching",
    examRelevance: "מעגלי הפעלה/עצירה, החזקה עצמית (KM1), נעילה הדדית (Interlock) להיפוך כיוון, טיימרים והגנות מנוע.",
    keyFormulas: [
      { label: "מספור מגעי פיקוד", expr: "13–14 (NO) | 21–22 (NC) | A1–A2 (סליל)" },
      { label: "הגנה תרמית (אוברלואד)", expr: "95–96 (NC לטור פיקוד) | 97–98 (NO לתקלה)" },
      { label: "עיקרון נעילה", expr: "מגע NC של KM1 בטור לסליל KM2 (ולהפך)" },
    ],
    fieldCaseStudy: "במעגל הפיכת כיוון של שער חשמלי, היעדר נעילה הדדית (חשמלית + מכנית) בין מגען ימין למגען שמאל יגרום לקצר בין-פאזי חמור ברגע ששני הלחצנים יילחצו יחד.",
    commonPitfall: "חיבור מגע ההחזקה העצמית בטור ללחצן ההפעלה במקום במקביל אליו — המנוע ייעצר ברגע שעוזבים את הכפתור!",
    recommendedLabLabel: "⚙️ פתח מעבדות פיקוד ומנוע תלת-פאזי",
    recommendedLabHref: "/labs",
    bonusQuestions: [
      {
        id: "cs-b1",
        question: "כיצד מחובר מגע העזר להחזקה עצמית (KM1 NO 13–14) ביחס ללחצן ההפעלה (START)?",
        options: ["במקביל ללחצן ההפעלה", "בטור ללחצן ההפעלה", "במקביל לסליל המגען"],
        correctIndex: 0,
        explanation: "המגע מחובר במקביל ללחצן START כדי לשמור על רציפות הזרם לסליל גם לאחר שחרור הלחצן.",
      },
      {
        id: "cs-b2",
        question: "מה תפקידו של מגע 95–96 (NC) בממסר התרמי (Overload)?",
        options: ["להדליק את המנוע מהר יותר", "לנתק את מעגל הפיקוד בעת עומס יתר מתמשך", "להפוך כיוון סיבוב"],
        correctIndex: 1,
        explanation: "בעת התחממות המנוע מגע 95–96 נפתח, מנתק את סליל המגען ומגן על המנוע משריפה.",
      },
    ],
  },
  plc: {
    subjectId: "plc",
    examRelevance: "אוטומציה תעשייתית: מחזור סריקה (קלט → תוכנית → פלט), דיאגרמות Ladder, טיימרים (TON/TOF), מונים וניפוי תקלות.",
    keyFormulas: [
      { label: "מחזור סריקה (Scan)", expr: "Read Inputs → Execute Ladder → Write Outputs" },
      { label: "שערים לוגיים", expr: "AND (טורי) | OR (מקבילי) | NOT (מגע NC)" },
      { label: "טיימרים נפוצים", expr: "TON (השהיית הפעלה) | TOF (השהיית כיבוי)" },
    ],
    fieldCaseStudy: "במסוע אריזה חיישן קצה (I0.0) ולחצן הפעלה (I0.1) מחוברים בטור (AND) להפעלת מנוע (Q0.0), עם טיימר TON של 3 שניות לפני הפעלת בוכנה.",
    commonPitfall: "כתיבה לאותה יציאה (Double Coil) בשתי שורות Ladder שונות — רק השורה האחרונה בסריקה קובעת את מצב היציאה!",
    recommendedLabLabel: "🖥️ פתח סימולטור PLC אינטראקטיבי",
    recommendedLabHref: "/subjects/plc/plc-simulation",
    bonusQuestions: [
      {
        id: "plc-b1",
        question: "מהו הסדר הנכון של מחזור הסריקה (Scan Cycle) בבקר מתוכנת?",
        options: ["עדכון יציאות → קריאת כניסות → הרצת תוכנית", "קריאת כניסות → הרצת תוכנית → עדכון יציאות", "הרצת תוכנית בלבד"],
        correctIndex: 1,
        explanation: "ה-PLC קורא את כל הכניסות לזיכרון, מריץ את תוכנית ה-Ladder ומעדכן בסוף המחזור את כל היציאות.",
      },
      {
        id: "plc-b2",
        question: "כיצד מיוצג תנאי OR בדיאגרמת סולם (Ladder)?",
        options: ["שני מגעים בחיבור מקבילי", "שני מגעים בחיבור טורי", "סליל ללא מגעים"],
        correctIndex: 0,
        explanation: "בחיבור מקבילי מספיק שאחד הענפים ייסגר כדי להזין את הסליל — זו בדיוק פעולת OR.",
      },
    ],
  },
  "electrical-measurements": {
    subjectId: "electrical-measurements",
    examRelevance: "סדר בדיקות מתקן חובה: רציפות PE → מגר בידוד (500V DC) → לולאת תקלה LT → פחת 30mA + שימוש נכון ברב-מודד וצבת.",
    keyFormulas: [
      { label: "מגר בידוד (500V DC)", expr: "מתקן חדש ≥ 1.5 MΩ | קיים ≥ 0.25 MΩ" },
      { label: "לולאת תקלה (LT)", expr: "I_k = 230 V / Z_LT" },
      { label: "חיבור מדידה", expr: "וולטמטר במקביל | אמפרמטר בטור (או צבת)" },
    ],
    fieldCaseStudy: "לפני חיבור לוח חדש לרשת חח״י, החשמלאי מנתק את הראשי, בודק רציפות PE (≤0.2Ω) ומבצע בדיקת מגר 500V DC לוודא שאין פגיעה בבידוד הכבלים.",
    commonPitfall: "חיבור רב-מודד במצב אמפרמטר (A) במקביל לשקע 230V — יוצר קצר ישיר ומפוצץ את הפיוז של המכשיר!",
    recommendedLabLabel: "🧪 פתח סימולטור בדיקת מתקן + מולטימטר",
    recommendedLabHref: "/exam-prep?tab=visuals",
    bonusQuestions: [
      {
        id: "meas-b1",
        question: "באיזה מצב חייב להיות המתקן בזמן בדיקת התנגדות בידוד במגר (500V DC)?",
        options: ["מחובר למתח 230V", "מנותק לחלוטין ממתח + בדיקת היעדר מתח", "רק מפסק התאורה סגור"],
        correctIndex: 1,
        explanation: "מגר מזריק 500V DC משלו — חובה לעבוד אך ורק במתקן מנותק לחלוטין ממתח!",
      },
      {
        id: "meas-b2",
        question: "מדוע מודדים זרם גבוה בצבת זרם (Clamp Meter) על מוליך אחד בלבד ולא על כבל שלם (L+N)?",
        options: ["כי השדות המגנטיים של L ו-N מבטלים זה את זה והצבת תראה 0A", "כי הכבל עבה מדי", "כי צבת מודדת רק מתח"],
        correctIndex: 0,
        explanation: "הזרם ההולך ב-L והחוזר ב-N שווים ומנוגדים בכיוונם, ולכן השדה הכולל סביב שניהם מתאפס.",
      },
    ],
  },
  "technical-reporting": {
    subjectId: "technical-reporting",
    examRelevance: "כתיבת דו״ח בדיקת מתקן, תיעוד ערכי מגר/LT/פחת, סימון לוחות (מקרא מעגלים) ותיעוד תקינות לפני מסירה.",
    keyFormulas: [
      { label: "שדות חובה בדו״ח", expr: "תאריך | דגם מכשיר וכיול | ערך + יחידה | Pass/Fail" },
      { label: "שילוט חובה בלוח", expr: "מקרא מעגלים מלא | אזהרת הזנה כפולה (PV)" },
    ],
    fieldCaseStudy: "בבדיקת מסירה של לוח משנה, תיעוד מסודר של כל מעגל (מא״ז, חתך כבל, LT, בידוד וזמן ניתוק פחת) מגן משפטית על החשמלאי ומקל על תחזוקה עתידית.",
    commonPitfall: "רישום מספרים ללא יחידות ('בידוד: 2' במקום '2.0 MΩ ב-500V DC') או היעדר שילוט מעגלים קריא בלוח.",
    recommendedLabLabel: "📊 צפה ביומן המבחנים והדפסת דו״חות",
    recommendedLabHref: "/exam-prep?tab=journal",
    bonusQuestions: [
      {
        id: "tr-b1",
        question: "איזה פרט קריטי חייב להופיע בדו״ח מדידת בידוד מלבד הערך המספרי?",
        options: ["צבע הקיר בחדר", "מתח הבדיקה (500V DC), יחידת MΩ ותעודת כיול המכשיר", "שם הקבלן הכללי בלבד"],
        correctIndex: 1,
        explanation: "ללא מתח בדיקה, יחידות וכיול תקף של מכשיר המדידה, תוצאת הבדיקה אינה קבילה טכנית.",
      },
      {
        id: "tr-b2",
        question: "מה נדרש לציין באופן קבוע וברור על גבי כל לוח חשמל תקני?",
        options: ["מקרא מעגלים מדויק התואם לכל מבטח + אזהרות מתח", "מספר תעודת הזהות של הדייר", "תוכנית אדריכלית מלאה"],
        correctIndex: 0,
        explanation: "תקנות הלוחות מחייבות סימון ברור ועמיד של כל מעגל ומבטח כדי לאפשר ניתוק מהיר ובטוח.",
      },
    ],
  },
  safety: {
    subjectId: "safety",
    examRelevance: "כללי זהב לבטיחות בחשמל (5 כללי הבטיחות / LOTO), ציוד מגן אישי (PPE), זרמי התחשמלות והצלה בטוחה.",
    keyFormulas: [
      { label: "5 כללי הזהב (LOTO)", expr: "1.ניתוק 2.נעילה ושילוט 3.בדיקת היעדר מתח 4.הארקה/קיצור 5.תיחום" },
      { label: "סף סכנת התחשמלות", expr: "30 mA (פחת) | > 50V AC מסוכן ביבש | 12V באזור 0" },
    ],
    fieldCaseStudy: "לפני החלפת מא״ז בלוח משנה, החשמלאי מוריד את המפסק הראשי, נועל במנעול LOTO ותולה שלט 'אין להפעיל — עבודה בקו', ורק לאחר בדיקת היעדר מתח מתחיל לעבוד.",
    commonPitfall: "הסתמכות על כך ש'מישהו אמר שהוריד את המפסק' מבלי לבדוק בעצמך היעדר מתח במכשיר בדוק (שיטת חי-מת-חי)!",
    recommendedLabLabel: "🃏 שנן כללי בטיחות וערכי סף בכרטיסיות",
    recommendedLabHref: "/exam-prep?tab=flashcards",
    bonusQuestions: [
      {
        id: "saf-b1",
        question: "מהי בדיקת 'חי–מת–חי' בעבודה בטוחה בחשמל?",
        options: [
          "בדיקת תקינות הבוחן על מקור חי → בדיקת היעדר מתח בקו המנותק → בדיקה חוזרת על מקור חי",
          "הדלקה וכיבוי של המפסק 3 פעמים",
          "בדיקה עם טסטר זול בלבד",
        ],
        correctIndex: 0,
        explanation: "שיטת חי–מת–חי מוודאת שהמכשיר עצמו לא תקול ולא הטעה אותך לחשוב שהקו מת.",
      },
      {
        id: "saf-b2",
        question: "מה הפעולה הראשונה כשמזהים אדם המתחשמל ממכשיר ביתי?",
        options: ["למשוך אותו מיד בידיים חשופות", "לנתק את מקור המתח (מפסק ראשי/פחת) לפני מגע", "לשפוך עליו מים"],
        correctIndex: 1,
        explanation: "מגע ישיר בנפגע שעדיין תחת מתח יחשמל גם את המחלץ — תמיד מנתקים קודם את המתח!",
      },
    ],
  },
  "smart-home": {
    subjectId: "smart-home",
    examRelevance: "הפרדת מתח נמוך ממתח נמוך מאוד (KNX / בקרים), מודולי ממסרים בלוח, וניהול עומסים חכם (DLM).",
    keyFormulas: [
      { label: "הפרדת מתחים בתעלה", expr: "הפרדה פיזית או בידוד ל-230V/400V בין כוח לתקשורת" },
      { label: "ניהול עומס חכם", expr: "I_EV + I_house ≤ I_main (באמצעות CT)" },
    ],
    fieldCaseStudy: "בהתקנת לוח בית חכם KNX, מוליכי ה-Bus (מתח נמוך מאוד 29V DC) נשמרים מופרדים פיזית מהפאזות (230V) וכל מעגלי הכוח נשארים מוגנים במא״זים ופחת תקניים.",
    commonPitfall: "השחלת כבל תקשורת/פיקוד דק באותו צינור עם מוליכי 230V ללא רמת בידוד תואמת למתח הגבוה ביותר בצינור.",
    recommendedLabLabel: "🚗 פתח סימולטור ניהול עומסים חכם (DLM)",
    recommendedLabHref: "/exam-prep?tab=visuals",
    bonusQuestions: [
      {
        id: "sh-b1",
        question: "מה התנאי להעברת כבל תקשורת/בקרה בקרבת מוליכי 230V באותה תעלה?",
        options: ["מחיצת הפרדה פיזית או בידוד של כבל הבקרה המאושר למתח הגבוה ביותר", "אין כל הגבלה", "עטיפה בנייר דבק"],
        correctIndex: 0,
        explanation: "תקנות החשמל מחייבות הפרדה פיזית או התאמת רמת הבידוד למתח הגבוה ביותר בתעלה.",
      },
      {
        id: "sh-b2",
        question: "האם מערכת בית חכם מחליפה את מפסקי המגן (פחת) והמא״זים התקניים בלוח?",
        options: ["כן, הבקר מגן מפני קצר", "לא! ההגנות האלקטרומכניות התקניות בלוח נשארות חובה מלאה", "רק בתאורה"],
        correctIndex: 1,
        explanation: "בקרי בית חכם מבצעים מיתוג ונוחות בלבד — לעולם אינם מחליפים הגנת קצר, עומס יתר או פחת 30mA.",
      },
    ],
  },
  "renewable-energy": {
    subjectId: "renewable-energy",
    examRelevance: "הנחיות מינהל החשמל למתקני PV סולאריים ועמדות EV: בטיחות DC חי, SPD, Anti-Islanding ושילוט הזנה כפולה.",
    keyFormulas: [
      { label: "צד DC סולארי", expr: "V_oc(cold) > V_oc(25°C) | מפסק ניתוק DC + SPD" },
      { label: "הגנה בהפסקת רשת", expr: "Anti-Islanding (ניתוק אוטומטי של הממיר)" },
    ],
    fieldCaseStudy: "בטמפרטורת בוקר קרה בחורף מתח המעגל הפתוח (Voc) של שרשרת פאנלים עולה מעל הערך הנקוב ב-25°C — חובה לחשב זאת כדי לא לשרוף את כניסת ה-DC של הממיר.",
    commonPitfall: "הנחה שניתוק מפסק ה-AC בלוח הראשי מנטרל את הגג — צד ה-DC נשאר במתח מסוכן של מאות וולטים כל עוד יש אור יום!",
    recommendedLabLabel: "📘 פתח תקציר הנחיות PV סולארי ו-EV",
    recommendedLabHref: "/exam-prep?tab=regs",
    bonusQuestions: [
      {
        id: "re-b1",
        question: "מה קורה למתח ה-DC של פאנל פוטו־וולטאי (Voc) ביום קר במיוחד לעומת יום חם?",
        options: ["עולה בקור ויורד בחום", "יורד בקור ועולה בחום", "אינו תלוי בטמפרטורה"],
        correctIndex: 0,
        explanation: "לפאנלים סולאריים מקדם טמפרטורה שלילי למתח — בקור המתח עולה, ולכן מתכננים לפי טמפרטורת המינימום!",
      },
      {
        id: "re-b2",
        question: "מה מטרת מנגנון Anti-Islanding בממיר סולארי מחובר רשת?",
        options: ["להמשיך להזין את הרחוב בהפסקת חשמל", "לנתק מיד את הממיר בהפסקת רשת חח״י למניעת חישמול צוותי תיקון", "להגדיל את ההספק בלילה"],
        correctIndex: 1,
        explanation: "Anti-Islanding מונע מהממיר להזין מתח אחורה לקו רשת שנותק לתיקון.",
      },
    ],
  },
  "first-aid-height-work": {
    subjectId: "first-aid-height-work",
    examRelevance: "עבודה בגובה מעל 2 מטר (חובת הסמכה ורתמה), עבודה בסולמות מבודדים (פיברגלס ולא אלומיניום!) וטיפול ראשוני בהתחשמלות.",
    keyFormulas: [
      { label: "סף עבודה בגובה", expr: "מעל 2.0 m ← חובת אישור עבודה בגובה וציוד מגן" },
      { label: "סולם לעבודת חשמל", expr: "סולם מבודד (פיברגלס) בלבד — לעולם לא אלומיניום!" },
    ],
    fieldCaseStudy: "בהתקנת גופי תאורה במחסן בגובה 3.5 מטר, החשמלאי משתמש בבמת הרמה/סולם פיברגלס מבודד, רתמת בטיחות מאושרת ונועל את מעגל התאורה לפני העלייה.",
    commonPitfall: "עלייה על סולם אלומיניום מוליך בעבודה ליד קווי חשמל או מעל 2 מטר ללא אישור עבודה בגובה בתוקף.",
    recommendedLabLabel: "📘 פתח תקציר בטיחות ותקנות החשמל",
    recommendedLabHref: "/exam-prep?tab=regs",
    bonusQuestions: [
      {
        id: "fh-b1",
        question: "מאיזה גובה עבודה מוגדרת בישראל 'עבודה בגובה' המחייבת הדרכה והסמכה תקפה?",
        options: ["מעל 1 מטר", "מעל 2 מטר", "מעל 5 מטר"],
        correctIndex: 1,
        explanation: "לפי תקנות הבטיחות בעבודה, כל עבודה שבה העובד עלול ליפול לעומק העולה על 2 מטר היא עבודה בגובה.",
      },
      {
        id: "fh-b2",
        question: "איזה סוג סולם מתאים לסביבת עבודות חשמל?",
        options: ["סולם אלומיניום קל", "סולם מבודד מפיברגלס (חומר לא מוליך)", "סולם ברזל מרותך"],
        correctIndex: 1,
        explanation: "סולם פיברגלס אינו מוליך חשמל ומונע סגירת מעגל חשמלי דרך העובד והסולם לאדמה.",
      },
    ],
  },
};

export function getSubjectEnrichment(subjectId: string): SubjectEnrichment | undefined {
  return SUBJECT_ENRICHMENTS[subjectId];
}
