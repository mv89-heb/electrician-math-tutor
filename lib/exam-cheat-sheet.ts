export type CheatSheetCategory = "calc" | "regs" | "exam-hacks";

export type SimpleTrickCard = {
  id: string;
  category: Exclude<CheatSheetCategory, "exam-hacks">;
  emoji: string;
  titleHe: string;
  memoryHookHe: string;
  likeIm5He: string;
  examExampleHe: string;
};

export type IronNumberRow = {
  id: string;
  topicHe: string;
  whenYouSeeHe: string;
  answerHe: string;
  dumbSimpleTrickHe: string;
  isV81?: boolean;
};

export type McqHackCard = {
  id: string;
  stepNum: number;
  emoji: string;
  titleHe: string;
  ruleHe: string;
  exampleHe: string;
};

/**
 * Ultra-simple, zero-jargon memory tricks ("ככה שכל אחד מבין ב-2 שניות")
 * tailored for the Israeli Electrician Licensing Exam & v8.1 (Aug 2026).
 */
export const SIMPLE_TRICK_CARDS: SimpleTrickCard[] = [
  {
    id: "trick-uri",
    category: "calc",
    emoji: "🔺",
    titleHe: "חוק אוהם — מילת הקסם: אוּרִי (U = R × I)",
    memoryHookHe: "U תמיד למעלה! רוצים U? כופלים. רוצים I או R? מחלקים ב-U.",
    likeIm5He:
      "תחשבו על צינור מים: U זה הלחץ בברז, I זה כמה מים יוצאים, R זה כמה הצינור צר וסתום. לחץ גבוה יותר = יותר מים. צינור צר יותר = פחות מים.",
    examExampleHe: "230V על נגד 23Ω? מכסים את I ← 230 ÷ 23 = 10A. נגמר!",
  },
  {
    id: "trick-pui-heat",
    category: "calc",
    emoji: "🔥",
    titleHe: "הספק וחום בכבל — מילת הקסם: פּוּי (P = U × I) ו\"חום בריבוע\"",
    memoryHookHe: "הכפלת את הזרם פי 2? החום בכבל קופץ פי 4! פי 3? קופץ פי 9!",
    likeIm5He:
      "חום בכבל זה I × I × R (זרם כפול עצמו). בגלל זה אם מעבירים כפול זרם באותו כבל, הוא לא מתחמם פי 2 אלא פי 4 — ויכול להישרף!",
    examExampleHe: "שאלה: הזרם בכבל עלה פי 2, מה קרה להפסדי החום? תשובה מיד: גדלו פי 4.",
  },
  {
    id: "trick-star-delta",
    category: "calc",
    emoji: "⭐",
    titleHe: "כוכב (Y) מול משולש (Δ) — הטריק של המספר 3",
    memoryHookHe: "במשולש יש 3 צלעות ← עוברים מכוכב למשולש? ההספק והזרם גדלים פי 3!",
    likeIm5He:
      "בכוכב כל סליל מקבל רק 230V (עדין, טוב להתנעה שקטה). במשולש כל סליל מקבל את כל ה-400V (כוח מלא = פי 3!). ובמספר 1.73 (√3): 400 זה פשוט 230 כפול 1.73.",
    examExampleHe: "מנוע צורך 3 kW בכוכב ← כמה יצרוך במשולש? 3 × 3 = 9 kW!",
  },
  {
    id: "trick-star-delta-thermal",
    category: "regs",
    emoji: "🎚️",
    titleHe: "כיול ממסר תרמי בהתנעת כוכב-משולש (חדש ב-8.1!)",
    memoryHookHe: "אם התרמי יושב על הפאזה ← מחלקים את הזרם ב-1.73 (או כופלים ב-0.58).",
    likeIm5He:
      "במשולש הזרם שמגיע מהרשת מתפצל ל-2 סלילים. לכן בתוך הענף של הסליל זורם רק 58% מהזרם הראשי. אם תכייל ל-100%, המנוע יישרף לפני שהתרמי יקפוץ!",
    examExampleHe: "מנוע 100A (שאלה 1098 ב-8.1)? תרמי על ענף הפאזה = 100 ÷ 1.73 ≈ 58A!",
  },
  {
    id: "trick-ac-lead-lag",
    category: "calc",
    emoji: "🏁",
    titleHe: "ב-AC: מי בא קודם — סליל או קבל?",
    memoryHookHe: "סליל = גלגל כבד (מתח לפני זרם) | קבל = דלי ריק (זרם לפני מתח).",
    likeIm5He:
      "כדי לסובב גלגל כבד (סליל) קודם דוחפים (מתח) ורק אח״כ הוא זז (זרם). כדי למלא דלי (קבל) קודם מים נכנסים (זרם) ורק אח״כ הגובה עולה (מתח).",
    examExampleHe: "מנוע (סליל) = זרם מפגר (השראי). קבל = זרם מקדים (קיבולי) — ולכן קבל מתקן מנוע!",
  },
  {
    id: "trick-beer-cosphi",
    category: "calc",
    emoji: "🍺",
    titleHe: "שיפור cos φ — אנלוגיית כוס הבירה + 4 מספרים ל-tan",
    memoryHookHe: "בירה = P (עבודה אמיתית) | קצף = Q (מבזבז מקום) | קבל = מוריד קצף!",
    likeIm5He:
      "בלי מחשבון מדעי, תזכרו רק 4 מספרים: cos 0.7 → tan≈1 | cos 0.8 → tan=0.75 | cos 0.9 → tan≈0.5 | cos 0.95 → tan≈0.33. פשוט מחסירים וכופלים בהספק P!",
    examExampleHe: "מ-cos 0.7 ל-0.9 למפעל 100kW? (1 − 0.5) × 100 ≈ 50 kVAr קבל!",
  },
  {
    id: "trick-motor-rpm",
    category: "calc",
    emoji: "🔄",
    titleHe: "מהירות מנוע (RPM) ב-2 שניות — פשוט חלקו 6000!",
    memoryHookHe: "ברשת 50Hz: מחלקים 6000 במספר הקטבים. זה הכול!",
    likeIm5He:
      "במקום לשבור את הראש עם נוסחאות: 2 קטבים = 3000 | 4 קטבים = 1500 | 6 קטבים = 1000 | 8 קטבים = 750. ואם זה מנוע אסינכרוני — תמיד קצת פחות (למשל 1450 במקום 1500).",
    examExampleHe: "מנוע 4 קטבים ב-50Hz? 6000 ÷ 4 = 1500 סל״ד (ובעומס כ-1440 סל״ד).",
  },
  {
    id: "trick-insulation-class",
    category: "regs",
    emoji: "🌡️",
    titleHe: "דרגות בידוד מנועים (שאלה 1112 ב-8.1) — קפיצות של 25°",
    memoryHookHe: "תזכרו רק שלוש אותיות מהסוף: B = 130° | F = 155° | H = 180° (+25° כל צעד!).",
    likeIm5He:
      "ככל שהאות יותר גבוהה, הבידוד סובל יותר חום בלי להימס. מ-B (130) מוסיפים 25 מקבלים F (155), מוסיפים עוד 25 מקבלים H (180)! (ולמטה: A=105, E=120).",
    examExampleHe: "שאלו מה הטמפרטורה של בידוד Class F? 130 + 25 = 155°C!",
  },
  {
    id: "trick-breakers-bcd",
    category: "regs",
    emoji: "⚡",
    titleHe: "אופייני מא״ז B / C / D — פשוט מכפילים ב-2!",
    memoryHookHe: "B = פי 5 | C = פי 10 | D = פי 20 (5 ← 10 ← 20!).",
    likeIm5He:
      "מא״ז B קופץ הכי מהר בקצר (תאורה/דירות, 5×In). מא״ז C הוא הסטנדרט בבית ובעסקים (10×In). מא״ז D נותן למנוע כבד \"לנשום\" בהתנעה (20×In).",
    examExampleHe: "מא״ז C16? זרם קצר לקפיצה מיידית = 10 × 16 = 160A. ולולאת תקלה: 230 ÷ 160 = 1.44Ω.",
  },
  {
    id: "trick-tau",
    category: "calc",
    emoji: "🪣",
    titleHe: "טעינת קבל (קבוע זמן τ) — חוק ה-1 וה-5",
    memoryHookHe: "אחרי 1τ = שני שליש מלא (63%) | אחרי 5τ = מלא לגמרי (100% / 99.3%)!",
    likeIm5He:
      "טעינת קבל היא כמו למלא דלי כשהברז נחלש לאט: ב-τ אחד הוא כבר ב-63% (ואם פורקים — נשאר 37%). אחרי 5τ נגמר הסיפור והקבל מלא או ריק לגמרי.",
    examExampleHe: "R=10kΩ, C=100μF? τ = R×C = 1 שנייה. מתי מלא לגמרי? אחרי 5 שניות!",
  },
  {
    id: "trick-bess-crate",
    category: "regs",
    emoji: "🔋",
    titleHe: "סוללות אגירה BESS (חדש ב-8.1!) — מה זה C-rate?",
    memoryHookHe: "שעות עבודה = 1 חלקי C! (חצי C = שעתיים, 2C = חצי שעה).",
    likeIm5He:
      "C-rate אומר כמה מהר הסוללה מתרוקנת. 1C = מתרוקנת בשעה אחת. 0.5C = איטית יותר ← שעתיים. 2C = מהירה כפליים ← חצי שעה!",
    examExampleHe: "סוללה 100 kWh בקצב 0.5C? עובדת 1÷0.5 = 2 שעות, וההספק הוא 100 × 0.5 = 50 kW!",
  },
  {
    id: "trick-third-harmonic",
    category: "regs",
    emoji: "🌊",
    titleHe: "הרמוניה שלישית (150Hz) באפס — הטריק של פי 3!",
    memoryHookHe: "זרם רגיל (50Hz) מתאפס באפס, אבל הרמוניה שלישית מתחברת פי 3!",
    likeIm5He:
      "3 פועלים מושכים ב-120° ← מבטלים זה את זה (0A באפס). אבל בקצב פי 3 (3×120° = 360°), שלושתם מושכים לאותו כיוון בדיוק! לכן האפס יכול להתחמם יותר מהפאזות!",
    examExampleHe: "יש 40A הרמוניה שלישית בכל פאזה מאוזנת? באפס זורם 3 × 40 = 120A!",
  },
];

export const IRON_NUMBERS_LIST: IronNumberRow[] = [
  {
    id: "num-earthing",
    topicHe: "הארקה",
    whenYouSeeHe: "התנגדות הארקת שיטה / הארקת מבנה (יסוד)",
    answerHe: "5 Ω (שיטה) • 20 Ω (מבנה)",
    dumbSimpleTrickHe: "5 אצבעות ביד (שיטה) • 20 אצבעות בידיים+רגליים (מבנה שלם)",
  },
  {
    id: "num-bathroom",
    topicHe: "חדר רטוב",
    whenYouSeeHe: "גבולות אזור 1 (גובה) ואזור 2 (רוחב)",
    answerHe: "גובה 2.25 מ׳ • רוחב 0.60 מ׳",
    dumbSimpleTrickHe: "2.25 = גובה דלת • 60 ס״מ = רוחב מכונת כביסה",
  },
  {
    id: "num-safe-voltage",
    topicHe: "בטיחות מתח",
    whenYouSeeHe: "מתח נמוך מאוד מותר (רגיל מול חדר רטוב/חקלאי)",
    answerHe: "50V AC / 120V DC (רטוב: 24V AC)",
    dumbSimpleTrickHe: "50 עובר ביבש — 24 עובר ברטוב!",
  },
  {
    id: "num-rcd",
    topicHe: "ממסר פחת",
    whenYouSeeHe: "זרם זליגה להגנת אדם + זמני קפיצה",
    answerHe: "30 mA • עד 300ms (וב-5× עד 40ms)",
    dumbSimpleTrickHe: "חצי זרם (15mA) אסור שיקפוץ — זרם מלא (30mA) חייב לקפוץ!",
  },
  {
    id: "num-ev-rcd",
    topicHe: "טעינת רכב EV",
    whenYouSeeHe: "איזה פחת חייב בעמדת EV? ומותר פחת משותף לעמדה כפולה?",
    answerHe: "Type A + 6mA DC (או Type B) • אסור פחת משותף!",
    dumbSimpleTrickHe: "לכל שקע EV פחת משלו — זליגת 6mA DC \"מעוורת\" פחת רגיל!",
    isV81: true,
  },
  {
    id: "num-vdrop",
    topicHe: "מפל מתח",
    whenYouSeeHe: "מפל מתח מקסימלי מותר בתקנות",
    answerHe: "3% לתאורה/סופי • 5% לכוח/כלל המתקן",
    dumbSimpleTrickHe: "3 קטן לאור, 5 גדול לכוח • חד-פאזי ×2, תלת-פאזי ×1.73",
  },
  {
    id: "num-megger",
    topicHe: "מגר (בידוד)",
    whenYouSeeHe: "מתח בדיקת מגר למתקן 230/400V וערך מינימום לחדש",
    answerHe: "500V DC • מינימום 1.5 MΩ (חדש)",
    dumbSimpleTrickHe: "500 וולט למתח נמוך — 1.5 מגה כדי לקבל \"עובר\"!",
  },
  {
    id: "num-cable-protect",
    topicHe: "הגנת כבל",
    whenYouSeeHe: "סדר הזרמים Ib, In, Iz וכלל ה-1.45",
    answerHe: "Ib ≤ In ≤ Iz וגם I2 ≤ 1.45·Iz",
    dumbSimpleTrickHe: "המא״ז (In) תמיד באמצע בין העומס (Ib) לבין מה שהכבל סוחב (Iz)!",
  },
  {
    id: "num-rho",
    topicHe: "התנגדות כבל",
    whenYouSeeHe: "התנגדות סגולית ρ של נחושת מול אלומיניום",
    answerHe: "נחושת 0.0175 • אלומיניום 0.028",
    dumbSimpleTrickHe: "תזכרו: \"נחושת 175, אלומיניום 280\" (ו-A ב-mm²!)",
  },
  {
    id: "num-agri-5y",
    topicHe: "חצרים חקלאיים",
    whenYouSeeHe: "כל כמה שנים חייבים בדיקת חשמלאי בודק בחצר חקלאית?",
    answerHe: "כל 5 שנים!",
    dumbSimpleTrickHe: "חקלאי = חמש (שתיהן מתחילות ב-ח׳!)",
    isV81: true,
  },
  {
    id: "num-license-80a",
    topicHe: "סמכות מוסמך",
    whenYouSeeHe: "עד איזה זרם מותר לחשמלאי מוסמך לתכנן ולבצע לבד?",
    answerHe: "עד 3 × 80 A (מתח נמוך)",
    dumbSimpleTrickHe: "מעשי = 40A • מוסמך = 80A • ראשי = 250A • טכנאי = 400A • הנדסאי = 630A",
  },
  {
    id: "num-transformers-parallel",
    topicHe: "שנאים במקביל",
    whenYouSeeHe: "3 תנאי חובה לחיבור שני שנאים במקביל",
    answerHe: "אותו יחס מתח + אותה קבוצת חיבורים + אותו Uk% (±10%)",
    dumbSimpleTrickHe: "שני אנשים מרימים ארון יחד: אותו גובה, אותו כיוון, אותו כוח!",
    isV81: true,
  },
  {
    id: "num-water-2024",
    topicHe: "מאגר מים תשפ״ד",
    whenYouSeeHe: "מרחק מאזור 0/1/2 בבריכה ומיגון ציוד מתחת למים",
    answerHe: "אזור 0: עד 12V AC / IPX8 • אזור 1: עד 2 מ׳ מהשפה",
    dumbSimpleTrickHe: "בתוך המים (0) רק 12V הכי בטוח ואטום לגמרי (IPX8)!",
    isV81: true,
  },
  {
    id: "num-copper-xlpe-pvc",
    topicHe: "טמפרטורת כבלים",
    whenYouSeeHe: "טמפרטורת עבודה מותרת ב-PVC מול XLPE",
    answerHe: "PVC = 70°C • XLPE = 90°C",
    dumbSimpleTrickHe: "XLPE זה ה-\"אקסטרה לארג׳\" — סוחב 20 מעלות יותר (90 במקום 70)!",
    isV81: true,
  },
  {
    id: "num-pv-switch",
    topicHe: "סולארי PV",
    whenYouSeeHe: "כמה מפסקי ניתוק חייבים בממיר סולארי?",
    answerHe: "2 מפסקים! גם בצד DC (פאנלים) וגם בצד AC (רשת)",
    dumbSimpleTrickHe: "כי המתח מגיע מ-2 כיוונים — מהשמש על הגג ומהרחוב!",
  },
];

export const MCQ_HACKS_LIST: McqHackCard[] = [
  {
    id: "hack-3-rounds",
    stepNum: 1,
    emoji: "🏃",
    titleHe: "חוק 3 הסיבובים — אל תיתקע על שאלה אחת!",
    ruleHe:
      "סיבוב 1: עונים מיד רק על מה שקל וברור (תקנות וזיהוי). שאלה ארוכה? מדלגים! סיבוב 2: חישובים בינוניים. סיבוב 3: קשות וניחוש חכם.",
    exampleHe: "ככה אוספים 50 נקודות קלות ב-30 הדקות הראשונות והלחץ נעלם לגמרי.",
  },
  {
    id: "hack-round-in-head",
    stepNum: 2,
    emoji: "🧮",
    titleHe: "עגל בראש לפני מחשבון — ופסול 2 תשובות ב-3 שניות!",
    ruleHe:
      "ברוב המבחנים האמריקאיים המסיחים טועים פי 10 או פי 2. עגל 230 ל-200 ו-1.73 ל-2 בראש כדי לדעת בערך מה התוצאה צריכה להיות.",
    exampleHe: "אם בראש יצא \"בערך 10A\" והתשובות הן 1A, 10.4A, 104A, 0.1A — ענית תוך 2 שניות בלי להתבלבל!",
  },
  {
    id: "hack-danger-words",
    stepNum: 3,
    emoji: "🚨",
    titleHe: "מילות המלכודת בתקנות — \"תמיד / לעולם לא / בלבד\"",
    ruleHe:
      "תשובה שאומרת \"תמיד אסור בכל מקרה\" היא כמעט תמיד שגויה! תשובה שאומרת \"מותר בתנאי שמתקיים X\" היא לרוב הנכונה.",
    exampleHe: "בתקנות החשמל כמעט לכל כלל יש תנאי בטיחות מדויק — חפש את התשובה המדויקת והזהירה.",
  },
  {
    id: "hack-units-first",
    stepNum: 4,
    emoji: "📏",
    titleHe: "לפני שלוחצים \"=\" — בודקים אותיות קטנות (m / k / μ)!",
    ruleHe:
      "80% מהטעויות בחישובים הן מילי (÷1000) וקילו (×1000). תמיד מתרגמים הכול ליחידות רגילות (V, A, Ω, W, m) לפני החישוב.",
    exampleHe: "30 mA זה 0.03 A! 2.5 kW זה 2,500 W! 200 cm זה 2 m!",
  },
  {
    id: "hack-10sec-sketch",
    stepNum: 5,
    emoji: "✏️",
    titleHe: "שרטוט קשקוש ב-10 שניות שווה 15 נקודות",
    ruleHe:
      "רואים מעגל טורי/מקבילי, כוכב-משולש, או לולאת תקלה? קשקשו 3 קווים על דף הטיוטה עם המספרים עליהם.",
    exampleHe: "העיניים רואות בשנייה מה בטור ומה במקביל — והמוח לא מתבלבל בנתונים.",
  },
  {
    id: "hack-never-blank",
    stepNum: 6,
    emoji: "✅",
    titleHe: "10 דקות אחרונות = אפס שאלות ריקות!",
    ruleHe:
      "אין הורדת נקודות על טעות במבחן האמריקאי! פסול 2 תשובות שנראות הזויות ובחר את ההגיונית ביותר מבין ה-2 שנשארו (50% סיכוי!).",
    exampleHe: "4 שאלות ריקות שמילאת בניחוש מושכל = עוד 2 תשובות נכונות שיכולות להעביר אותך מ-66 ל-72!",
  },
];
