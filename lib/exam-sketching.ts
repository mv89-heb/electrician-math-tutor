/* =========================================================================
   EXAM SKETCHING TRAINER ("ציור מהיר של 10 שניות לפני הפתרון")
   Teaches licensed-electrician & electrical-theory students how to convert
   word problems into clean exam draft sketches before touching a calculator.
   ========================================================================= */

export type SketchTemplateId =
  | "coulomb-vectors"
  | "dc-circuit"
  | "power-triangle"
  | "ac-impedance"
  | "three-phase-yd"
  | "fault-loop-lt"
  | "cable-voltage-drop"
  | "contactor-ladder";

export type SketchStep = {
  stepNumber: 1 | 2 | 3;
  titleHe: string;
  actionHe: string;
  secondsHint: string;
};

export type SketchCheckQuestion = {
  promptHe: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanationHe: string;
};

export type SketchTemplateDef = {
  id: SketchTemplateId;
  number: number;
  shortTitleHe: string;
  titleHe: string;
  categoryHe: string;
  icon: string;
  sampleProblemHe: string;
  givensYellowHe: string;
  unknownPinkHe: string;
  steps: [SketchStep, SketchStep, SketchStep];
  visualInsightHe: string;
  commonMistakeHe: string;
  formulaAnchorLtr: string;
  checkQuestion: SketchCheckQuestion;
};

export const EXAM_SKETCH_TEMPLATES: readonly SketchTemplateDef[] = [
  {
    id: "coulomb-vectors",
    number: 1,
    shortTitleHe: "כוחות ושדות (חצים)",
    titleHe: "1. שרטוט ציר כוחות ושדות (חוק קולון)",
    categoryHe: "תורת החשמל • פרק 1",
    icon: "➡️",
    sampleProblemHe:
      "מטען חיובי q₁ = +4 µC ומטען שלילי q₂ = -9 µC מונחים במרחק 30 cm זה מזה. מה כיוון הכוח הפועל על q₂, ולאיזה כיוון פונה השדה החשמלי באמצע הדרך ביניהם?",
    givensYellowHe: "q₁ = +4 µC, q₂ = -9 µC, r = 0.30 m (המרנו ס״מ למטר!)",
    unknownPinkHe: "כיוון כוח המשיכה על q₂ וכיוון השדה השקול E באמצע",
    steps: [
      {
        stepNumber: 1,
        titleHe: "צייר קו ישר ושני עיגולים עם + ו-−",
        actionHe: "שרטט קו אופקי (ציר X), סמן משמאל עיגול (+) ומימין עיגול (−) ונקודת אמצע P.",
        secondsHint: "3 שניות",
      },
      {
        stepNumber: 2,
        titleHe: "הלבש מרחקים במטרים בלבד",
        actionHe: "כתוב מתחת לקו 0.15 m ו-0.15 m (סך הכל r = 0.30 m) — לא משאירים ס״מ על הטיוטה!",
        secondsHint: "3 שניות",
      },
      {
        stepNumber: 3,
        titleHe: "צייר חצי שדה מ-+ החוצה ואל − פנימה",
        actionHe: "בנקודה P: חץ E₁ יוצא מ-+ ימינה, וחץ E₂ נמשך אל − גם ימינה ← מיד רואים ששני החצים באותו כיוון ולכן מחברים!",
        secondsHint: "4 שניות",
      },
    ],
    visualInsightHe:
      "בלי שרטוט 50% מהנבחנים מחסרים בטעות את השדות בגלל המינוס של q₂. בשרטוט רואים בעין ששני החצים פונים ימינה ← E_tot = E₁ + E₂!",
    commonMistakeHe: "להציב את המינוס של q₂ בתוך נוסחת קולון במקום לקבוע כיוון לפי חץ בשרטוט.",
    formulaAnchorLtr: "E = k·|Q|/r²  |  E_tot = E₁ + E₂",
    checkQuestion: {
      promptHe: "התבונן בחצים בנקודה P שבאמצע בין (+q₁) לשלילי (−q₂). איך מחשבים את השדה השקול?",
      options: [
        "מחברים E₁ + E₂ כי שני החצים פונים לאותו כיוון (ימינה)",
        "מחסרים E₁ − E₂ כי אחד המטענים שלילי",
        "עושים פיתגורס √(E₁² + E₂²)",
      ],
      correctIndex: 0,
      explanationHe: "בול! שדה יוצא ממטען חיובי ונכנס למטען שלילי — לכן באמצע ביניהם שני החצים ימינה ומחברים אותם.",
    },
  },
  {
    id: "dc-circuit",
    number: 2,
    shortTitleHe: "מעגל DC טורי/מקבילי",
    titleHe: "2. הפיכת בעיה מילולית לסכימת DC נקייה",
    categoryHe: "תורת החשמל • פרקים 2–3",
    icon: "🔋",
    sampleProblemHe:
      "למקור מתח 24V מחובר נגד R₁ = 4 Ω בטור עם זוג נגדים R₂ = 6 Ω ו-R₃ = 12 Ω המחוברים במקביל. מצא את הזרם הכללי ואת המתח על R₁.",
    givensYellowHe: "U = 24 V, R₁ = 4 Ω (טורי), R₂ = 6 Ω ∥ R₃ = 12 Ω",
    unknownPinkHe: "I_tot (זרם כללי) ו-U₁ (מפל מתח על R₁)",
    steps: [
      {
        stepNumber: 1,
        titleHe: "צייר מלבן מעגל: מקור משמאל וענפים מימין",
        actionHe: "סמן מקור U משמאל, שרטט את R₁ על הקו העליון ואז פיצול לשני ענפים מקביליים R₂ ו-R₃.",
        secondsHint: "4 שניות",
      },
      {
        stepNumber: 2,
        titleHe: "הקף בעיגול את המקביל לצמצום (R₂₃)",
        actionHe: "צייר ענן/מסגרת סביב R₂ ∥ R₃ וכתוב מעליה R₂₃ = (6×12)/(6+12) = 4 Ω.",
        secondsHint: "3 שניות",
      },
      {
        stepNumber: 3,
        titleHe: "סמן חץ זרם I_tot שיוצא מ-+ המקור",
        actionHe: "מיד רואים מעגל טורי פשוט של 4 Ω + 4 Ω = 8 Ω ← I_tot = 24/8 = 3 A ← U₁ = 3×4 = 12 V!",
        secondsHint: "3 שניות",
      },
    ],
    visualInsightHe:
      "הקפת הקבוצה המקבילית בשרטוט הופכת שאלת ״מעורב״ מפחידה ל-2 נגדים בטור שרואים בראש תוך שנייה.",
    commonMistakeHe: "לחבר את 4 + 6 + 12 כאילו כולם בטור, או לשכוח שהמתח על R₂ ו-R₃ זהה.",
    formulaAnchorLtr: "R_23 = (R₂·R₃)/(R₂+R₃)  |  R_tot = R₁ + R_23",
    checkQuestion: {
      promptHe: "לאחר שצמצמנו את R₂ ∥ R₃ בשרטוט ל-4 Ω, מה הקשר בין הזרם ב-R₁ לזרם הכללי I_tot?",
      options: [
        "הזרם ב-R₁ שווה בדיוק לזרם הכללי I_tot כי הוא לפני הפיצול",
        "הזרם ב-R₁ הוא חצי מהזרם הכללי",
        "אין קשר — תלוי במתח על R₃",
      ],
      correctIndex: 0,
      explanationHe: "נכון! בשרטוט רואים מיד שכל הזרם שיוצא מהמקור עובר דרך R₁ לפני הצומת.",
    },
  },
  {
    id: "power-triangle",
    number: 3,
    shortTitleHe: "משולש הספקים (cos φ)",
    titleHe: "3. שרטוט משולש הספקים ושיפור מקדם הספק",
    categoryHe: "תורת החשמל • פרק 8 + רישוי",
    icon: "📐",
    sampleProblemHe:
      "מפעל צורך הספק פעיל P = 40 kW במקדם הספק cos φ₁ = 0.6 השראתי. איזה הספק ריאקטיבי של סוללת קבלים Q_C נדרש כדי לשפר ל-cos φ₂ = 0.95?",
    givensYellowHe: "P = 40 kW (קבוע!), cos φ₁ = 0.6, cos φ₂ = 0.95",
    unknownPinkHe: "Q_C (הספק קבלים ב-kVAr)",
    steps: [
      {
        stepNumber: 1,
        titleHe: "צייר משולש ישר-זווית עם בסיס אופקי P",
        actionHe: "בסיס תחתון אופקי = P = 40 kW (לא משתנה כשמוסיפים קבלים!). אנך מימין כלפי מעלה = Q₁.",
        secondsHint: "3 שניות",
      },
      {
        stepNumber: 2,
        titleHe: "צייר את הקו החדש (הנמוך יותר) S₂ ו-Q₂",
        actionHe: "שרטט יתר נמוך יותר מאותו קודקוד שמאלי עם זווית קטנה יותר φ₂ ← הגובה החדש הוא Q₂.",
        secondsHint: "3 שניות",
      },
      {
        stepNumber: 3,
        titleHe: "סמן בחץ יורד את ההפרש Q_C = Q₁ − Q₂",
        actionHe: "הפער האנכי בין הקצה העליון Q₁ לקצה התחתון Q₂ הוא בדיוק Q_C! מהטריגונומטריה: Q = P·tan φ.",
        secondsHint: "4 שניות",
      },
    ],
    visualInsightHe:
      "ברגע שרואים במשולש ש-P נשאר אותו בסיס ורק הגובה Q מתקצר מ-Q₁ ל-Q₂, לא צריך לשנן שום נוסחה — Q_C = P·(tan φ₁ − tan φ₂) קופצת מהציור!",
    commonMistakeHe: "להציב cos φ במקום tan φ, או לחשוב שהקבל מקטין את ההספק הפעיל P (הוא מקטין רק את Q ואת S!).",
    formulaAnchorLtr: "Q_C = P · (tan φ₁ − tan φ₂)  |  S = P / cos φ",
    checkQuestion: {
      promptHe: "לפי משולש ההספקים ששרטטנו, איזה גודל נשאר קבוע לחלוטין לאחר חיבור סוללת הקבלים?",
      options: [
        "ההספק הפעיל P (הבסיס האופקי של המשולש)",
        "ההספק המדומה S (היתר)",
        "זרם הקו I_L",
      ],
      correctIndex: 0,
      explanationHe: "מדויק! קבל אידיאלי אינו צורך הספק פעיל, לכן P נשאר קבוע, Q קטן, היתר S מתקצר וזרם הקו יורד.",
    },
  },
  {
    id: "ac-impedance",
    number: 4,
    shortTitleHe: "משולש עכבות RLC",
    titleHe: "4. שרטוט משולש עכבות (R, X_L, X_C, Z)",
    categoryHe: "תורת החשמל • פרק 5",
    icon: "〰️",
    sampleProblemHe:
      "במעגל RLC טורי מחוברים נגד R = 6 Ω, סליל בעל X_L = 14 Ω וקבל בעל X_C = 6 Ω. חשב את העכבה הכוללת Z ואת אופי המעגל.",
    givensYellowHe: "R = 6 Ω, X_L = 14 Ω (למעלה +), X_C = 6 Ω (למטה −)",
    unknownPinkHe: "Z (היתר) ואופי המעגל (השראתי/קיבולי)",
    steps: [
      {
        stepNumber: 1,
        titleHe: "צייר חץ ימינה עבור R = 6 Ω",
        actionHe: "ההתנגדות האוהמית תמיד אופקית ימינה על ציר הממשי.",
        secondsHint: "2 שניות",
      },
      {
        stepNumber: 2,
        titleHe: "צייר X_L כלפי מעלה ו-X_C כלפי מטה",
        actionHe: "חץ X_L = 14 Ω למעלה, חץ X_C = 6 Ω למטה ← מיד רואים שהם מקזזים זה את זה ונשאר X = 8 Ω למעלה!",
        secondsHint: "4 שניות",
      },
      {
        stepNumber: 3,
        titleHe: "סגור יתר Z והפעל פיתגורס (6-8-10!)",
        actionHe: "מחברים מהראשית לקצה (6, 8): משולש 6-8-10 קלאסי ← Z = 10 Ω ואופי השראתי כי החץ למעלה!",
        secondsHint: "4 שניות",
      },
    ],
    visualInsightHe:
      "ברגע שמציירים X_L למעלה ו-X_C למטה, לעולם לא תתבלבל בין חיבור וקטורי (פיתגורס) לחיבור רגיל, ומיד תראה מי מנצח (סליל או קבל) ומתי יש תהודה (X_L = X_C)!",
    commonMistakeHe: "לחבר Z = R + X_L + X_C בחיבור חשבוני רגיל — טעות קטלנית בזרם חילופין!",
    formulaAnchorLtr: "Z = √(R² + (X_L − X_C)²)  |  cos φ = R / Z",
    checkQuestion: {
      promptHe: "בשרטוט העכבות, מה קורה כשהחץ העליון X_L שווה בדיוק לחץ התחתון X_C?",
      options: [
        "היגבים מתאפסים (תהודה): Z = R (מינימלית) ו-cos φ = 1",
        "העכבה Z שווה לאפס והזרם אינסופי",
        "המעגל הופך לקיבולי טהור",
      ],
      correctIndex: 0,
      explanationHe: "בול! כשהחצים האנכיים מתבטלים נשארת רק הרגל האופקית R — זו בדיוק תופעת התהודה הטורית.",
    },
  },
  {
    id: "three-phase-yd",
    number: 5,
    shortTitleHe: "תלת-פאזי Y מול Δ",
    titleHe: "5. שרטוט חיבור כוכב (Y) מול משולש (Δ)",
    categoryHe: "תורת החשמל • פרק 6 + מנועים",
    icon: "🔺",
    sampleProblemHe:
      "שלושה גופי חימום זהים של 40 Ω מחוברים לרשת 400V/230V — פעם בכוכב (Y) ופעם במשולש (Δ). מהו המתח על כל גוף חימום ומה היחס בין ההספקים?",
    givensYellowHe: "R_ph = 40 Ω, U_L = 400 V (בין שתי פאזות), U_ph = 230 V (בין פאזה לאפס)",
    unknownPinkHe: "U על כל נגד בכל חיבור, ויחס P_Δ / P_Y",
    steps: [
      {
        stepNumber: 1,
        titleHe: "צייר צורת Y מימין וצורת Δ משמאל",
        actionHe: "3 קווים הנפגשים בנקודת כוכב (N) לעומת משולש סגור עם 3 צלעות בין L1, L2, L3.",
        secondsHint: "3 שניות",
      },
      {
        stepNumber: 2,
        titleHe: "רשום 400V בין כל זוג פאזות חיצוני",
        actionHe: "במשולש (Δ) כל נגד יושב ישירות בין שתי פאזות ← מקבל 400V! בכוכב (Y) כל נגד יושב בין פאזה למרכז N ← מקבל 230V!",
        secondsHint: "4 שניות",
      },
      {
        stepNumber: 3,
        titleHe: "סמן זרם קו מול זרם פאזה בצומת",
        actionHe: "ב-Y אין פיצול בצלע ← I_L = I_ph. ב-Δ הזרם מתפצל בקודקוד ← I_L = √3·I_ph, ולכן P_Δ = 3 · P_Y!",
        secondsHint: "3 שניות",
      },
    ],
    visualInsightHe:
      "הציור של Y מול Δ חוסך 100% מהבלבול איפה שמים √3: רואים בעיניים איפה הנגד מחובר בין 2 פאזות (400V) ואיפה למרכז (230V).",
    commonMistakeHe: "להציב 400V על סליל בחיבור כוכב, או לשכוח שבהתנעת Y/Δ הזרם והמומנט קטנים פי 3 (ולא פי √3).",
    formulaAnchorLtr: "Y: U_ph=230V, I_L=I_ph  |  Δ: U_ph=400V, I_L=√3·I_ph  |  P_Δ = 3·P_Y",
    checkQuestion: {
      promptHe: "מבט מהיר בשרטוט של Δ (משולש): בין אילו הדקים יושב כל סליל של מנוע?",
      options: [
        "ישירות בין שתי פאזות (מתח קווי 400V)",
        "בין פאזה לאפס (מתח פאזי 230V)",
        "בין פאזה להארקה PE",
      ],
      correctIndex: 0,
      explanationHe: "נכון! במשולש אין נקודת אפס — כל צלע מחוברת ישירות בין שתי פאזות (400V), ולכן הזרם וההספק גדולים פי 3 מכוכב.",
    },
  },
  {
    id: "fault-loop-lt",
    number: 6,
    shortTitleHe: "לולאת תקלה (TT / איפוס)",
    titleHe: "6. מעקב בעיפרון אחר לולאת תקלה (LT)",
    categoryHe: "רישוי חשמלאי מוסמך • הארקות",
    icon: "🛡️",
    sampleProblemHe:
      "במתקן המוגן בהארקת הגנה (TT) התנגדות הארקת השיטה R_s = 2 Ω, הארקת ההגנה R_E = 4 Ω והתנגדות הכבלים זניחה. חשב את זרם הקצר I_k ומתח המגע.",
    givensYellowHe: "U_ph = 230 V, R_s = 2 Ω (בשנאי), R_E = 4 Ω (במבנה)",
    unknownPinkHe: "Z_LT, זרם קצר I_k, והאם מא״ז C16A יקפוץ מיידית?",
    steps: [
      {
        stepNumber: 1,
        titleHe: "צייר משמאל שנאי (סליל + הארקה R_s) ומימין מכשיר מתכתי",
        actionHe: "שרטט שני קווים: פאזה (L) למעלה אל גוף המכשיר, והאדמה (או PEN באיפוס) למטה.",
        secondsHint: "4 שניות",
      },
      {
        stepNumber: 2,
        titleHe: "סמן X אדום של קצר בין הפאזה לגוף המכשיר",
        actionHe: "צייר חץ אדום שיוצא מהשנאי ← עובר בפאזה ← קופץ לגוף ← יורד דרך R_E לאדמה ← חוזר דרך R_s לשנאי!",
        secondsHint: "3 שניות",
      },
      {
        stepNumber: 3,
        titleHe: "חבר את כל הנגדים שבדרך בטור!",
        actionHe: "ב-TT הלולאה עוברת בטור דרך R_E + R_s = 6 Ω ← I_k = 230/6 = 38.3 A (קטן מ-160A של C16A! חייבים פחת או איפוס).",
        secondsHint: "3 שניות",
      },
    ],
    visualInsightHe:
      "העברת העיפרון בלולאה סגורה מראה מיד למה באיפוס (TN-C-S) הלולאה מתכתית ולכן Z_LT נמוכה ו-I_k ענק, בעוד ב-TT האדמה נכנסת בטור ומגבילה את זרם הקצר.",
    commonMistakeHe: "לחבר את R_E ו-R_s במקביל במקום בטור, או לשכוח שבלוח מתכת בודקים LT לפי המבטח שלפני הלוח!",
    formulaAnchorLtr: "Z_LT(TT) ≈ R_L + R_PE + R_E + R_s  |  I_k = 230V / Z_LT",
    checkQuestion: {
      promptHe: "כשעוקבים בעיפרון אחרי לולאת התקלה במתקן TT, איך מחוברות R_E (במבנה) ו-R_s (בשנאי)?",
      options: [
        "בטור אחת אחרי השנייה (Z_LT = R_E + R_s + R_cables)",
        "במקביל זו לזו",
        "רק R_E משתתפת בלולאה",
      ],
      correctIndex: 0,
      explanationHe: "בול! זרם התקלה חייב לרדת דרך R_E לאדמה ולעלות חזרה לנקודת הכוכב של השנאי דרך R_s — מעגל טורי סגור.",
    },
  },
  {
    id: "cable-voltage-drop",
    number: 7,
    shortTitleHe: "קו הזנה ומפל מתח",
    titleHe: "7. שרטוט חד-קווי לתכנון כבל ומפל מתח (ΔU%)",
    categoryHe: "רישוי חשמלאי מוסמך • כבלים",
    icon: "🔌",
    sampleProblemHe:
      "מלוח ראשי מזינים לוח משנה תלת-פאזי במרחק 50 מ׳ בכבל נחושת 4×10 ממ״ר לזרם 32 A (cos φ = 0.9). בדוק האם מפל המתח עומד בתקנה.",
    givensYellowHe: "3~, U = 400 V, L = 50 m, S = 10 mm², γ = 56, I = 32 A, cos φ = 0.9",
    unknownPinkHe: "ΔU (וולט) ו-ΔU% (חייב להיות ≤ 5% לכוח או ≤ 3% לתאורה)",
    steps: [
      {
        stepNumber: 1,
        titleHe: "צייר מלבן לוח ← קו אופקי ← עיגול עומס",
        actionHe: "שרטוט חד-קווי של 3 שניות: משמאל ״לוח 400V״, קו ישר עם 3 לוכסנים (/// = תלת-פאזי), מימין ״עומס 32A״.",
        secondsHint: "3 שניות",
      },
      {
        stepNumber: 2,
        titleHe: "רשום מעל הקו את פרמטרי הכבל ומתחתיו את העומס",
        actionHe: "מעל הכבל: Cu 10mm², L = 50m (כיוון אחד!). מתחת: 3~ → מקדם √3 (אם 1~ → מקדם 2!).",
        secondsHint: "3 שניות",
      },
      {
        stepNumber: 3,
        titleHe: "סמן חץ ירידת מתח ΔU מ-400V אל U_load",
        actionHe: "מציבים ΔU = (√3·32·50·0.9)/(56·10) = 4.45 V ← באחוזים: 4.45/400 = 1.11% (תקין בהחלט!).",
        secondsHint: "4 שניות",
      },
    ],
    visualInsightHe:
      "הלוכסנים על הקו החד-קווי (// לחד-פאזי מול /// לתלת-פאזי) מזכירים מיד אם לשים 2 או √3 במונה ואם לחלק ב-230V או ב-400V!",
    commonMistakeHe: "להכפיל את האורך L פי 2 גם בתלת-פאזי, או לחלק ΔU תלת-פאזי ב-230V במקום ב-400V.",
    formulaAnchorLtr: "ΔU_3~ = (√3·I·L·cos φ)/(γ·S)  |  ΔU% = (ΔU/400)·100%",
    checkQuestion: {
      promptHe: "בשרטוט חד-קווי של מעגל תלת-פאזי (///) באורך 50 מ׳, מה המקדם במונה ובאיזה מתח מחלקים לאחוזים?",
      options: [
        "מקדם √3 במונה ומחלקים במתח הקווי 400V",
        "מקדם 2 במונה ומחלקים ב-230V",
        "מקדם 3 במונה ומחלקים ב-400V",
      ],
      correctIndex: 0,
      explanationHe: "מדויק! לחד-פאזי (//) משתמשים ב-2 ומחלקים ב-230V; לתלת-פאזי (///) משתמשים ב-√3 ומחלקים ב-400V.",
    },
  },
  {
    id: "contactor-ladder",
    number: 8,
    shortTitleHe: "סולם פיקוד קונטקטור",
    titleHe: "8. שרטוט סולם פיקוד Start/Stop והחזקה עצמית",
    categoryHe: "רישוי • מנועים, פיקוד ו-PLC",
    icon: "⚙️",
    sampleProblemHe:
      "שרטט מעגל פיקוד להפעלת מנוע עם לחצן הפעלה (Start), לחצן עצירה (Stop), הגנת עומס יתר תרמית (OL) ומגע עזר להחזקה עצמית (KM1).",
    givensYellowHe: "פאזה L לפיקוד, OL (95–96 NC), Stop (NC), Start (NO), סליל KM1 (A1–A2)",
    unknownPinkHe: "איפה מחברים את מגע ההחזקה העצמית (13–14 NO) כדי שהמנוע ימשיך לעבוד אחרי עזיבת Start?",
    steps: [
      {
        stepNumber: 1,
        titleHe: "צייר קו פאזה למעלה וקו אפס למטה (או סולם אנכי)",
        actionHe: "שרטט שני פסים אופקיים (L למעלה, N למטה) — כל ענף פיקוד יורד מלמעלה למטה בסדר לוגי.",
        secondsHint: "3 שניות",
      },
      {
        stepNumber: 2,
        titleHe: "שרטט בטור את כל מנתקי הבטיחות (NC) לפני Start",
        actionHe: "מלמעלה למטה בטור: נתיך פיקוד → אוברלוד 95-96 (NC) → לחצן Stop (NC) → לחצן Start (NO) → סליל KM1 (A1-A2) → אפס N.",
        secondsHint: "4 שניות",
      },
      {
        stepNumber: 3,
        titleHe: "חבר מגע עזר KM1 (13-14 NO) במקביל ל-Start בלבד!",
        actionHe: "כשלוחצים Start הסליל נדרך וסוגר את 13-14. עוזבים Start — הזרם עוקף דרך 13-14! לוחצים Stop — הכל מתנתק!",
        secondsHint: "3 שניות",
      },
    ],
    visualInsightHe:
      "בשרטוט סולם רואים מיד למה Stop חייב להיות בטור לפני ההסתעפות ולמה 13-14 חייב להיות במקביל ל-Start בלבד (ולא במקביל ל-Stop!).",
    commonMistakeHe: "לחבר את ההחזקה העצמית 13-14 במקביל גם ל-Stop — ואז לחצן העצירה לא יעצור את המנוע!",
    formulaAnchorLtr: "L → Fuse → OL(95-96 NC) → Stop(NC) → [Start(NO) ∥ KM1(13-14)] → KM1(A1-A2) → N",
    checkQuestion: {
      promptHe: "מה יקרה אם נחבר בטעות את מגע ההחזקה העצמית KM1 (13-14) במקביל ל-Stop ול-Start יחד?",
      options: [
        "לחצן ה-Stop לא יצליח לעצור את המנוע כי 13-14 יעקוף אותו!",
        "המנוע לא ידלק כלל",
        "יהיה קצר ישיר בין פאזה לאפס",
      ],
      correctIndex: 0,
      explanationHe: "בול! שרטוט הסולם חושף את התקלה מיד: Stop ו-OL חייבים להיות בטור מעל הפיצול כדי שיוכלו לנתק תמיד.",
    },
  },
];

export function getSketchTemplateById(id: SketchTemplateId): SketchTemplateDef {
  return EXAM_SKETCH_TEMPLATES.find((t) => t.id === id) ?? EXAM_SKETCH_TEMPLATES[0]!;
}
