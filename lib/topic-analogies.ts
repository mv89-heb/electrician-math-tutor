import type { ElectricalTheoryChapterId } from "./electrical-theory-progress";

export type AnalogyMappingRow = {
  electricalSymbol: string;
  electricalNameHe: string;
  electricalUnitHe: string;
  analogyCounterpartHe: string;
  effectWhenDoubledHe: string;
};

export type AnalogySliderSpec = {
  id: string;
  electricalLabelHe: string;
  analogyLabelHe: string;
  symbol: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
};

export type AnalogyIntuitionCheck = {
  questionHe: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanationHe: string;
};

export type TopicAnalogyDefinition = {
  chapterId: ElectricalTheoryChapterId;
  topicNumber: number;
  stageHe: string;
  topicTitleHe: string;
  analogyEmoji: string;
  analogyTitleHe: string;
  analogyShortHe: string;
  taglineHe: string;
  storyHe: string;
  subtopicsHe: string[];
  mappings: AnalogyMappingRow[];
  limitsHe: string[];
  intuitionCheck: AnalogyIntuitionCheck;
  controls: [AnalogySliderSpec, AnalogySliderSpec];
};

export type AnalogyLiveState = {
  formulaLtr: string;
  electricalSummaryHe: string;
  analogySummaryHe: string;
  insightHe: string;
  primaryMetricValue: number;
  primaryMetricUnit: string;
  /** 0..1 normalized intensity used by the 60fps canvas animation */
  intensity: number;
  /** Secondary 0..1 visual parameter (e.g. width, phase angle, gear ratio, foam ratio) */
  secondaryRatio: number;
};

export const TOPIC_ANALOGIES: Record<ElectricalTheoryChapterId, TopicAnalogyDefinition> = {
  electrostatics: {
    chapterId: "electrostatics",
    topicNumber: 1,
    stageHe: "שלב א׳ • יסודות החשמל וזרם ישר",
    topicTitleHe: "מטענים, כוחות ושדות (אלקטרוסטטיקה)",
    analogyEmoji: "⛵",
    analogyTitleHe: "רוח במפרש ופנס במרחק (אנלוגיית השדה והכוח)",
    analogyShortHe: "רוח במפרש + פנס מתפזר",
    taglineHe: "השדה החשמלי הוא כמו עוצמת הרוח במגרש — והמטען הוא גודל המפרש שמרגיש את הדחיפה.",
    storyHe:
      "דמיינו מאוורר ענק שיוצר רוח סביבו (זהו השדה החשמלי E). הרוח קיימת במרחב גם כשאין שם אף אחד. ברגע שנציב מפרש (מטען בוחן q), הרוח דוחפת אותו בכוח F = q·E: מפרש גדול פי 2 ירגיש דחיפה חזקה פי 2! בנוסף, ככל שמתרחקים מהמאוורר או מפנס מאיר, העוצמה מתפזרת על שטח כדור שגדל בריבוע המרחק — לכן הכפלת המרחק r פי 2 מחלישה את הכוח פי 4 (1/r²).",
    subtopicsHe: [
      "מבנה האטום, יונים ומטען יסודי (Q = ±ΔN·e)",
      "חוק קולון וכוח בין מטענים (F = k·q₁·q₂/r²)",
      "שדה חשמלי ממטען נקודתי ומכוח (E = F/q, E = k·Q/r²)",
      "סופרפוזיציה של שדות וכוחות ונקודת אפס",
    ],
    mappings: [
      {
        electricalSymbol: "Q / q",
        electricalNameHe: "מטען חשמלי",
        electricalUnitHe: "קולון (C)",
        analogyCounterpartHe: "גודל המפרש (או עוצמת המגנט)",
        effectWhenDoubledHe: "הכוח F מוכפל פי 2 באותו שדה.",
      },
      {
        electricalSymbol: "E",
        electricalNameHe: "עוצמת שדה חשמלי",
        electricalUnitHe: "N/C (או V/m)",
        analogyCounterpartHe: "עוצמת הרוח בנקודה (קיימת גם בלי מפרש)",
        effectWhenDoubledHe: "כל מטען שיונח שם יידחף בכוח כפול.",
      },
      {
        electricalSymbol: "F",
        electricalNameHe: "כוח אלקטרוסטטי",
        electricalUnitHe: "ניוטון (N)",
        analogyCounterpartHe: "עוצמת הדחיפה או המשיכה בפועל על המפרש",
        effectWhenDoubledHe: "תוצאה ישירה מהכפלת מטען או הכפלת שדה.",
      },
      {
        electricalSymbol: "r",
        electricalNameHe: "מרחק בין מטענים",
        electricalUnitHe: "מטר (m)",
        analogyCounterpartHe: "מרחק מהפנס / המאוורר",
        effectWhenDoubledHe: "הכוח והשדה צונחים פי 4 (בגלל r² במכנה)!",
      },
    ],
    limitsHe: [
      "לרוח יש כיוון אחד, בעוד שמטענים קיימים בשני סוגים (+ ו-−) שיוצרים גם משיכה וגם דחייה.",
      "שדה חשמלי פועל גם בריק מוחלט ללא אוויר — בניגוד לרוח שזקוקה לחלקיקי אוויר.",
    ],
    intuitionCheck: {
      questionHe: "הרחקנו שני מטענים למרחק גדול פי 3 מהמרחק המקורי. מה יקרה לכוח הדחייה ביניהם לפי אנלוגיית הפנס המתפזר?",
      options: [
        "יקטן פי 9 (כי 3² = 9)",
        "יקטן פי 3 בלבד",
        "יישאר זהה כי המטענים לא השתנו",
      ],
      correctIndex: 0,
      explanationHe: "בדיוק! האנרגיה/השפעה מתפזרת במרחב ביחס הפוך לריבוע המרחק (1/r²), ולכן פי 3 במרחק משמעותו פי 9 פחות כוח.",
    },
    controls: [
      {
        id: "charge",
        electricalLabelHe: "מטען בוחן (q)",
        analogyLabelHe: "גודל המפרש",
        symbol: "q",
        unit: "µC",
        min: 1,
        max: 10,
        step: 1,
        defaultValue: 4,
      },
      {
        id: "distance",
        electricalLabelHe: "מרחק מהמקור (r)",
        analogyLabelHe: "מרחק מהמאוורר",
        symbol: "r",
        unit: "m",
        min: 1,
        max: 5,
        step: 0.5,
        defaultValue: 2,
      },
    ],
  },

  "ohms-law": {
    chapterId: "ohms-law",
    topicNumber: 2,
    stageHe: "שלב א׳ • יסודות החשמל וזרם ישר",
    topicTitleHe: "מתח, זרם, התנגדות וחוק אוהם",
    analogyEmoji: "🚰",
    analogyTitleHe: "מערכת מים בלחץ: משאבה, צינור וברז",
    analogyShortHe: "משאבת מים, לחץ וצינור",
    taglineHe: "מתח הוא הלחץ שדוחף, התנגדות היא צרות הצינור, וזרם הוא כמות המים שעוברת בכל שנייה.",
    storyHe:
      "דמיינו מעגל מים סגור עם משאבה וצינור. המשאבה יוצרת הפרש לחץ (זהו המתח U בוולט) שדוחף את המים קדימה. כמות המים שזורמת בצינור בכל שנייה היא הזרם I באמפר. הצינור עצמו מקשה על המים לעבור — ככל שהוא ארוך יותר (L), צר יותר (שטח חתך A קטן) או מחוספס מבפנים (התנגדות סגולית ρ גבוהה), כך ההתנגדות R גדולה יותר והזרם יורד: I = U / R.",
    subtopicsHe: [
      "זרם חשמלי כקצב מעבר מטען (I = Q / t)",
      "חוק אוהם (U = I·R) ומוליכות (G = 1/R)",
      "התנגדות מוליך (R = ρ·L/A) וצפיפות זרם (J = I/A)",
      "השפעת טמפרטורה על התנגדות (R_T = R₀·[1 + α·ΔT])",
    ],
    mappings: [
      {
        electricalSymbol: "U",
        electricalNameHe: "מתח חשמלי",
        electricalUnitHe: "וולט (V)",
        analogyCounterpartHe: "לחץ המשאבה / הפרש גובה בין מיכלים",
        effectWhenDoubledHe: "באותו צינור (R קבוע) — ספיקת המים (I) מוכפלת פי 2.",
      },
      {
        electricalSymbol: "I",
        electricalNameHe: "זרם חשמלי",
        electricalUnitHe: "אמפר (A)",
        analogyCounterpartHe: "ספיקת המים בצינור (ליטר לשנייה)",
        effectWhenDoubledHe: "מעביר פי 2 מטען בכל שנייה (ופי 4 חום בכבל!).",
      },
      {
        electricalSymbol: "R",
        electricalNameHe: "התנגדות חשמלית",
        electricalUnitHe: "אוהם (Ω)",
        analogyCounterpartHe: "צרות הצינור, אורכו והחיכוך בדפנות",
        effectWhenDoubledHe: "באותו לחץ (U קבוע) — הזרם I יורד לחצי!",
      },
      {
        electricalSymbol: "A / S",
        electricalNameHe: "שטח חתך כבל",
        electricalUnitHe: "ממ״ר (mm²)",
        analogyCounterpartHe: "קוטר/רוחב הצינור",
        effectWhenDoubledHe: "ההתנגדות R יורדת לחצי — המים עוברים הרבה יותר בקלות.",
      },
    ],
    limitsHe: [
      "אם חותכים צינור מים — המים נשפכים החוצה; אם מנתקים חוט חשמל — הזרם פשוט נעצר ל-0 (אין נזילה לאוויר).",
      "מים נעים במהירות של מטרים לשנייה, בעוד שדחף השדה החשמלי עובר כמעט במהירות האור (למרות שהאלקטרונים עצמם זוחלים לאט).",
    ],
    intuitionCheck: {
      questionHe: "החלפנו כבל הזנה צר (1.5 ממ״ר) בכבל עבה יותר (3 ממ״ר) באותו אורך ובאותו מתח. מה קרה להתנגדות הכבל לפי אנלוגיית הצינור?",
      options: [
        "ההתנגדות ירדה לחצי — כמו להרחיב צינור פי 2",
        "ההתנגדות הוכפלה פי 2 כי יש יותר נחושת",
        "ההתנגדות לא השתנתה כי האורך זהה",
      ],
      correctIndex: 0,
      explanationHe: "צינור רחב פי 2 מאפשר מעבר קל פי 2 — ההתנגדות עומדת ביחס הפוך לשטח החתך (R = ρ·L/A).",
    },
    controls: [
      {
        id: "voltage",
        electricalLabelHe: "מתח המקור (U)",
        analogyLabelHe: "לחץ המשאבה",
        symbol: "U",
        unit: "V",
        min: 12,
        max: 240,
        step: 12,
        defaultValue: 120,
      },
      {
        id: "resistance",
        electricalLabelHe: "התנגדות הצרכן (R)",
        analogyLabelHe: "צרות הברז/צינור",
        symbol: "R",
        unit: "Ω",
        min: 5,
        max: 60,
        step: 5,
        defaultValue: 20,
      },
    ],
  },

  "dc-circuits": {
    chapterId: "dc-circuits",
    topicNumber: 3,
    stageHe: "שלב א׳ • יסודות החשמל וזרם ישר",
    topicTitleHe: "מעגלי זרם ישר (DC) וחוקי קירכהוף",
    analogyEmoji: "🛣️",
    analogyTitleHe: "כביש אגרה וקופות בסופר (טורי מול מקבילי)",
    analogyShortHe: "נתיבי אגרה וקופות בסופר",
    taglineHe: "טורי = מחסומים בזה אחר זה באותו נתיב; מקבילי = פתיחת קופות נוספות שמקטינות את הפקק!",
    storyHe:
      "חשבו על יציאה מסופרמרקט עמוס. אם שמים 3 קופות בטור (אחת אחרי השנייה באותו מעבר) — כל קונה חייב לעבור דרך כולן, הזרם זהה בכולן, והעיכוב הכולל הוא הסכום (R_T = R₁ + R₂ + R₃). אבל אם פותחים קופות במקביל זו לצד זו — הקונים מתפצלים בין הנתיבים, התור זורם מהר יותר וההתנגדות הכוללת תמיד קטנה מהקופה המהירה ביותר! בצומת (חוק קירכהוף KCL): מספר המכוניות שנכנסות לצומת שווה בדיוק למספר היוצאות.",
    subtopicsHe: [
      "חיבור טורי ומחלק מתח (U_k = U·R_k/R_T)",
      "חיבור מקבילי ומחלק זרם (I₁ = I·R₂/(R₁+R₂))",
      "מעגלים מעורבים (טורי-מקבילי) וחוקי קירכהוף (KCL/KVL)",
      "מקור ממשי (כא״מ E והתנגדות פנימית r), גשר ויטסטון וחיבור סוללות",
    ],
    mappings: [
      {
        electricalSymbol: "טורי",
        electricalNameHe: "חיבור טורי",
        electricalUnitHe: "R_T = ΣR",
        analogyCounterpartHe: "כמה מחסומי בידוק בזה אחר זה באותו כביש",
        effectWhenDoubledHe: "הוספת נגד בטור תמיד מגדילה את R_T ומקטינה את הזרם.",
      },
      {
        electricalSymbol: "מקבילי",
        electricalNameHe: "חיבור מקבילי",
        electricalUnitHe: "1/R_T = Σ(1/R)",
        analogyCounterpartHe: "פתיחת נתיבים/קופות נוספות במקביל",
        effectWhenDoubledHe: "הוספת עוד נתיב מקבילי תמיד מקטינה את R_T ומגדילה את I_T!",
      },
      {
        electricalSymbol: "KCL",
        electricalNameHe: "חוק הזרמים של קירכהוף",
        electricalUnitHe: "ΣI_in = ΣI_out",
        analogyCounterpartHe: "צומת כבישים — מכוניות לא נעלמות בצומת",
        effectWhenDoubledHe: "הזרם שמתפצל לענפים תמיד מסתכם חזרה לזרם הראשי.",
      },
      {
        electricalSymbol: "E, r",
        electricalNameHe: "כא״מ והתנגדות פנימית",
        electricalUnitHe: "U = E − I·r",
        analogyCounterpartHe: "משאבה שבתוכה יש מסנן צר שגוזל קצת לחץ כשיש זרימה חזקה",
        effectWhenDoubledHe: "ככל שהעומס מושך יותר זרם I, מתח ההדקים U יורד יותר.",
      },
    ],
    limitsHe: [
      "בסופרמרקט כל קונה בוחר קופה בצורה חופשית, בעוד שזרם חשמלי מתפצל במדויק ביחס הפוך להתנגדות (ענף עם חצי התנגדות מקבל פי 2 זרם).",
      "בחיבור מקבילי אם ענף אחד נשרף (נתק), שאר הענפים ממשיכים לעבוד רגיל עם אותו מתח.",
    ],
    intuitionCheck: {
      questionHe: "חיברנו נגד של 100 Ω במקביל לנגד של 10 Ω. מה חייב להיות נכון לגבי ההתנגדות השקולה R_T לפי אנלוגיית הקופות בסופר?",
      options: [
        "חייבת להיות קטנה מ-10 Ω (כי פתחנו עוד מסלול מקביל)",
        "תהיה 110 Ω (הסכום של שניהם)",
        "תהיה הממוצע שלהם — 55 Ω",
      ],
      correctIndex: 0,
      explanationHe: "נכון מאוד! גם פתיחת קופה איטית נוספת (100 Ω) ליד קופה מהירה (10 Ω) רק עוזרת לתור לזוז מהר יותר — לכן R_T ≈ 9.09 Ω < 10 Ω.",
    },
    controls: [
      {
        id: "r2",
        electricalLabelHe: "ענף מקבילי שני (R₂)",
        analogyLabelHe: "רוחב הנתיב השני",
        symbol: "R₂",
        unit: "Ω",
        min: 5,
        max: 60,
        step: 5,
        defaultValue: 20,
      },
      {
        id: "branches",
        electricalLabelHe: "מספר ענפים מקבילים זהים",
        analogyLabelHe: "מספר קופות פתוחות",
        symbol: "n",
        unit: "ענפים",
        min: 1,
        max: 6,
        step: 1,
        defaultValue: 2,
      },
    ],
  },

  "power-energy": {
    chapterId: "power-energy",
    topicNumber: 4,
    stageHe: "שלב ב׳ • הספק, זרם חילופין ותלת־פאזי",
    topicTitleHe: "הספק, אנרגיה, חום ונצילות",
    analogyEmoji: "🚗",
    analogyTitleHe: "מנוע רכב, מד מהירות ומיכל דלק",
    analogyShortHe: "מהירות הרכב מול סך הדלק",
    taglineHe: "הספק (W) הוא קצב העבודה ברגע זה; אנרגיה (kWh) היא סך העבודה לאורך זמן; נצילות היא כמה לא הלך לחום.",
    storyHe:
      "הרבה תלמידים מתבלבלים בין הספק (P) לאנרגיה (W). חשבו על רכב נוסע: מד המהירות או קצב צריכת הדלק ברגע זה הוא ההספק (וואט/קילו-וואט). לעומת זאת, סך הדלק שנשרף מהיציאה ועד ההגעה הוא האנרגיה (kWh — מה שמונה החשמל סופר!). אם נהג לוחץ גז כפול ומכפיל את הזרם בכבל פי 2, החיכוך/חום בכבל קופץ פי 4 (I²·R)! והנצילות η אומרת איזה אחוז מהדלק באמת סובב את הגלגלים ולא התבזבז כחום במנוע.",
    subtopicsHe: [
      "הספק חשמלי (P = U·I = I²·R = U²/R)",
      "אנרגיה חשמלית (W = P·t), המרה kWh ↔ Joule ועלות חשמל",
      "חוק ג׳אול והפסדי חימום בכבלים (Q = I²·R·t)",
      "נצילות מנועים ומערכות בטור (η = P_out/P_in) וחימום מים בדוד",
    ],
    mappings: [
      {
        electricalSymbol: "P",
        electricalNameHe: "הספק חשמלי",
        electricalUnitHe: "וואט (W) / kW",
        analogyCounterpartHe: "כוח המנוע / קצב שריפת הדלק ברגע זה",
        effectWhenDoubledHe: "המכשיר עובד בקצב כפול (מחמם מים בחצי הזמן).",
      },
      {
        electricalSymbol: "W",
        electricalNameHe: "אנרגיה (עבודה)",
        electricalUnitHe: "kWh / ג׳אול (J)",
        analogyCounterpartHe: "סך הדלק במיכל שנצרך בכל הנסיעה",
        effectWhenDoubledHe: "חשבון החשמל עבור אותה פעולה מוכפל פי 2.",
      },
      {
        electricalSymbol: "I²·R",
        electricalNameHe: "הפסדי חום (ג׳אול)",
        electricalUnitHe: "וואט (W)",
        analogyCounterpartHe: "חום צמיגים וחיכוך אוויר שגדל בריבוע המהירות",
        effectWhenDoubledHe: "הכפלת הזרם I פי 2 מגדילה את הפסדי החום בכבל פי 4!",
      },
      {
        electricalSymbol: "η",
        electricalNameHe: "נצילות",
        electricalUnitHe: "% (או 0–1)",
        analogyCounterpartHe: "אחוז הדלק שהפך לתנועה ולא לחום אגזוז",
        effectWhenDoubledHe: "נצילות גבוהה יותר ← פחות זרם נצרך מהרשת לאותה עבודה.",
      },
    ],
    limitsHe: [
      "בדוד מים או בתנור ספירלה — החום הוא העבודה המועילה (ולכן הנצילות התרמית קרובה ל-100%), בניגוד למנוע חשמלי שבו חום הוא בזבוז.",
      "נצילות לעולם לא יכולה לעלות על 100% (η ≤ 1), ולכן תמיד P_in ≥ P_out.",
    ],
    intuitionCheck: {
      questionHe: "קומקום של 2,000 W פועל 15 דקות, ונורה של 100 W פועלת 5 שעות. מי צרך יותר אנרגיה (kWh) בחשבון החשמל?",
      options: [
        "שניהם צרכו בדיוק אותו דבר — 0.5 kWh!",
        "הקומקום צרך פי 20 יותר כי ההספק שלו פי 20",
        "הנורה צרכה יותר כי היא עבדה הרבה יותר שעות",
      ],
      correctIndex: 0,
      explanationHe: "בול! אנרגיה = הספק × זמן: 2 kW × 0.25 h = 0.5 kWh, וגם 0.1 kW × 5 h = 0.5 kWh. מכונית מהירה לרגע צורכת כמו איטית לזמן ארוך!",
    },
    controls: [
      {
        id: "current",
        electricalLabelHe: "זרם בכבל (I)",
        analogyLabelHe: "מהירות הנסיעה",
        symbol: "I",
        unit: "A",
        min: 5,
        max: 40,
        step: 5,
        defaultValue: 15,
      },
      {
        id: "efficiency",
        electricalLabelHe: "נצילות המנוע (η)",
        analogyLabelHe: "יעילות ניצול הדלק",
        symbol: "η",
        unit: "%",
        min: 50,
        max: 95,
        step: 5,
        defaultValue: 85,
      },
    ],
  },

  "ac-circuits": {
    chapterId: "ac-circuits",
    topicNumber: 5,
    stageHe: "שלב ב׳ • הספק, זרם חילופין ותלת־פאזי",
    topicTitleHe: "זרם חילופין (AC), היגבים ועכבה",
    analogyEmoji: "🪚",
    analogyTitleHe: "מסור דו-כיווני + צעידה ב-90° (פיתגורס)",
    analogyShortHe: "מסור דו-כיווני + צעידה ב-90°",
    taglineHe: "זרם חילופין חותך כמו מסור קדימה-ואחורה; סליל וקבל פועלים בזווית 90° לנגד — ולכן מחברים בפיתגורס!",
    storyHe:
      "איך זרם שמשנה כיוון 50 פעמים בשנייה (AC) עדיין מדליק מנורה ומחמם מים? בדיוק כמו מסור ידני שזז קדימה ואחורה — בשני הכיוונים הוא עושה עבודה! במעגל AC יש 3 סוגי 'מכשולים': נגד R הוא חיכוך רגיל; סליל (X_L) הוא גלגל תנופה כבד שמתעקש לא לשנות כיוון (ככל שהתדר גבוה יותר, קשה יותר לנענע אותו); קבל (X_C) הוא קפיץ אלסטי. מכיוון שהסליל והקבל לא פועלים באותו זמן עם הנגד אלא בהסטת 90°, חיבור R ו-X הוא כמו הליכה מזרחה ואז צפונה — התוצאה היא האלכסון Z = √(R² + X²)!",
    subtopicsHe: [
      "גל סינוס, תדר, זמן מחזור (T = 1/f) וערכי שיא/אפקטיבי (RMS)",
      "היגב השראתי של סליל (X_L = 2πfL) והיגב קיבולי של קבל (X_C = 1/2πfC)",
      "עכבה במעגלי RL, RC, RLC (Z = √(R² + (X_L−X_C)²)) וזווית פאזה",
      "הספקים ב-AC (P, Q, S), כופל הספק (cos φ) ותדר תהודה (f₀)",
    ],
    mappings: [
      {
        electricalSymbol: "f (50 Hz)",
        electricalNameHe: "תדר הרשת",
        electricalUnitHe: "הרץ (Hz)",
        analogyCounterpartHe: "50 תנועות מלאות קדימה-ואחורה של המסור בכל שנייה",
        effectWhenDoubledHe: "X_L מוכפל פי 2 (קשה יותר לנענע גלגל תנופה), X_C יורד לחצי!",
      },
      {
        electricalSymbol: "X_L",
        electricalNameHe: "היגב השראתי (סליל)",
        electricalUnitHe: "אוהם (Ω)",
        analogyCounterpartHe: "גלגל תנופה כבד שמתנגד לשינוי מהיר בכיוון התנועה",
        effectWhenDoubledHe: "ב-DC (תדר 0) הוא לא מפריע כלל; בתדר גבוה הוא כמעט חוסם!",
      },
      {
        electricalSymbol: "X_C",
        electricalNameHe: "היגב קיבולי (קבל)",
        electricalUnitHe: "אוהם (Ω)",
        analogyCounterpartHe: "קפיץ/ממברנה אלסטית שחוסמת זרימה קבועה אך מעבירה תנודות",
        effectWhenDoubledHe: "ב-DC חוסם לגמרי (נתק); בתדר גבוה מעביר זרם בקלות.",
      },
      {
        electricalSymbol: "Z",
        electricalNameHe: "עכבה כוללת",
        electricalUnitHe: "אוהם (Ω)",
        analogyCounterpartHe: "אלכסון ההליכה מזרחה (R) וצפונה/דרומה (X_L − X_C)",
        effectWhenDoubledHe: "בתהודה (X_L = X_C) הצפון והדרום מתקזזים — נשאר רק R!",
      },
    ],
    limitsHe: [
      "סליל וקבל אידיאליים לא הופכים אנרגיה לחום — הם רק 'משאילים' אנרגיה מהרשת ומחזירים לה בכל רבע מחזור.",
      "העכבה Z לעולם אינה R + X_L (בגלל זווית 90°), אלא אם X = 0.",
    ],
    intuitionCheck: {
      questionHe: "במעגל RL טורי יש נגד R = 30 Ω וסליל X_L = 40 Ω. מהי העכבה Z לפי אנלוגיית הצעידה מזרחה וצפונה?",
      options: [
        "50 Ω — כי האלכסון של משולש 30-40 הוא 50 (פיתגורס)",
        "70 Ω — פשוט מחברים 30 + 40",
        "10 Ω — מחסרים 40 − 30",
      ],
      correctIndex: 0,
      explanationHe: "מצוין! הליכה של 30 מטר מזרחה ו-40 מטר צפונה משאירה אותך במרחק √(30² + 40²) = 50 מטר בקו אווירי.",
    },
    controls: [
      {
        id: "rOhm",
        electricalLabelHe: "התנגדות (R)",
        analogyLabelHe: "צעדים מזרחה (חיכוך)",
        symbol: "R",
        unit: "Ω",
        min: 10,
        max: 80,
        step: 10,
        defaultValue: 30,
      },
      {
        id: "xOhm",
        electricalLabelHe: "היגב נטו (X_L − X_C)",
        analogyLabelHe: "צעדים צפונה (תנופה)",
        symbol: "X",
        unit: "Ω",
        min: 0,
        max: 80,
        step: 10,
        defaultValue: 40,
      },
    ],
  },

  "three-phase": {
    chapterId: "three-phase",
    topicNumber: 6,
    stageHe: "שלב ב׳ • הספק, זרם חילופין ותלת־פאזי",
    topicTitleHe: "מערכות תלת־פאזיות (כוכב Y / משולש Δ)",
    analogyEmoji: "⚙️",
    analogyTitleHe: "3 בוכנות / 3 פועלים בדחיפה רציפה ב-120°",
    analogyShortHe: "3 בוכנות מתוזמנות ב-120°",
    taglineHe: "שלוש פאזות דוחפות בתורות חלקות בלי רגעים מתים; כוכב מחלק מתח (÷√3), משולש נותן פי 3 הספק!",
    storyHe:
      "חשבו על רכיבה על אופניים עם דוושה אחת בלבד (חד-פאזי): בכל סיבוב יש רגעים שבהם אין דחיפה והכוח מגמגם. במערכת תלת-פאזית יש 3 פועלים (L1, L2, L3) שדוחפים את הציר בתזמון מדויק של 120° זה מזה — הדחיפה חלקה ורציפה 100% מהזמן! כאשר העומס מאוזן, שלוש הדחיפות מתאזנות במרכז ולכן בקו האפס (N) זורם 0 A! בחיבור כוכב (Y) כל סליל מקבל רק 230 V (מתח פאזי = 400/√3), ואילו במשולש (Δ) כל סליל מקבל מלוא 400 V ולכן ההספק גדל בדיוק פי 3!",
    subtopicsHe: [
      "יחסי מתח וזרם בחיבור כוכב (Y): U_L = √3·U_ph, I_L = I_ph",
      "יחסי מתח וזרם בחיבור משולש (Δ): U_L = U_ph, I_L = √3·I_ph",
      "הספק תלת-פאזי (P = √3·U_L·I_L·cos φ) ומנועים 3~",
      "מעבר כוכב ↔ משולש (יחס 1:3) וזרם באפס בעומס מאוזן/לא מאוזן",
    ],
    mappings: [
      {
        electricalSymbol: "120°",
        electricalNameHe: "הפרש פאזה תלת-פאזי",
        electricalUnitHe: "מעלות (°)",
        analogyCounterpartHe: "3 בוכנות שדוחפות בתורות שוות במעגל (360° ÷ 3)",
        effectWhenDoubledHe: "מאפשר סיבוב חלק במנוע ושיווי משקל של 0 A באפס.",
      },
      {
        electricalSymbol: "Y (כוכב)",
        electricalNameHe: "חיבור כוכב",
        electricalUnitHe: "U_ph = U_L / √3",
        analogyCounterpartHe: "שני קפיצים שמחלקים ביניהם את המתח (התנעה רכה)",
        effectWhenDoubledHe: "מוריד את המתח על כל סליל ל-230 V ואת ההספק לשליש!",
      },
      {
        electricalSymbol: "Δ (משולש)",
        electricalNameHe: "חיבור משולש",
        electricalUnitHe: "I_L = √3 · I_ph",
        analogyCounterpartHe: "כל בוכנה מחוברת ישירות למלוא הלחץ (400 V — עבודה מלאה)",
        effectWhenDoubledHe: "מעלה זרם קו והספק פי 3 לעומת כוכב באותו צרכן!",
      },
      {
        electricalSymbol: "I_N",
        electricalNameHe: "זרם במוליך האפס",
        electricalUnitHe: "אמפר (A)",
        analogyCounterpartHe: "חבל במרכז משיכת חבל ב-3 כיוונים שווים",
        effectWhenDoubledHe: "אם כולם מושכים שווה (עומס מאוזן) — המרכז לא זז (I_N = 0 A).",
      },
    ],
    limitsHe: [
      "יחס √3 (≈ 1.732) נובע מהזווית 120° בין הפאזות — לא סתם ממוצע חשבוני (400 V ≠ 2 × 230 V, אלא √3 × 230 V!).",
      "בעומס לא מאוזן (למשל פאזה אחת ריקה) או בהרמוניות שלישיות, במוליך האפס כן יזרום זרם משמעותי.",
    ],
    intuitionCheck: {
      questionHe: "גוף חימום תלת-פאזי הפיק 3 kW בחיבור כוכב (Y). העברנו אותו לחיבור משולש (Δ) באותה רשת 400 V. מה יהיה ההספק החדש?",
      options: [
        "9 kW — בדיוק פי 3!",
        "5.2 kW — פי √3 בלבד",
        "3 kW — נשאר זהה כי זו אותה רשת",
      ],
      correctIndex: 0,
      explanationHe: "מדויק! במשולש המתח על כל ענף עולה פי √3, לכן הזרם בכל ענף עולה פי √3, וההספק (U²/R) עולה פי (√3)² = 3! זו הסיבה שמתנעים כוכב-משולש מתחילים בכוכב (שליש זרם).",
    },
    controls: [
      {
        id: "zPhase",
        electricalLabelHe: "עכבת פאזה (Z_ph)",
        analogyLabelHe: "עומס על כל בוכנה",
        symbol: "Z_ph",
        unit: "Ω",
        min: 10,
        max: 50,
        step: 5,
        defaultValue: 20,
      },
      {
        id: "modeDelta",
        electricalLabelHe: "חיבור: 0=כוכב (Y), 1=משולש (Δ)",
        analogyLabelHe: "מצב התנעה (Y) ↔ עבודה מלאה (Δ)",
        symbol: "Y/Δ",
        unit: "",
        min: 0,
        max: 1,
        step: 1,
        defaultValue: 0,
      },
    ],
  },

  transients: {
    chapterId: "transients",
    topicNumber: 7,
    stageHe: "שלב ג׳ • מעברים, תכנון ומגנטיות",
    topicTitleHe: "תופעות מעבר RC / RL (קבוע זמן τ)",
    analogyEmoji: "🪣",
    analogyTitleHe: "מילוי דלי דרך צינור צר (RC) והאצת קרונית כבדה (RL)",
    analogyShortHe: "מילוי דלי מים דרך ברז צר",
    taglineHe: "קבל מתמלא כמו דלי מים דרך ברז צר — בהתחלה מהר, ובסוף לאט; אחרי 5τ התהליך נחשב גמור!",
    storyHe:
      "דמיינו מיכל מים בלחץ קבוע שממלא דלי (הקבל C) דרך צינור צר (הנגד R). בהתחלה הדלי ריק, הפרש הלחץ מקסימלי והמים פורצים בשיא הזרם (I₀ = U/R). ככל שהדלי מתמלא, מפלס המים עולה, הפרש הלחץ קטן והמילוי מאט בצורה אקספוננציאלית! הזמן שלוקח להגיע ל-63.2% הוא קבוע הזמן τ = R·C. דלי גדול פי 2 (C) או צינור צר פי 2 (R) יכפילו את זמן המילוי! בסליל (RL), ההשראות L מתנהגת כמו משקל של קרונית רכבת — אי אפשר לשנות את המהירות (הזרם) בבת אחת, ו-τ = L/R.",
    subtopicsHe: [
      "קבוע זמן במעגלי RC (τ = R·C) ו-RL (τ = L/R) וכלל 5τ",
      "טעינת ופריקת קבל (u_C(t), i(t)) וזרם התחלתי I₀ = U/R",
      "עליית ודעיכת זרם בסליל (i_L(t)) והתנהגות ב-t=0 וב-t=∞",
      "אנרגיה אגורה בשדה חשמלי (W_C = ½CU²) ובשדה מגנטי (W_L = ½LI²)",
    ],
    mappings: [
      {
        electricalSymbol: "C",
        electricalNameHe: "קיבול הקבל",
        electricalUnitHe: "פאראד (F / µF)",
        analogyCounterpartHe: "נפח הדלי (כמה מים נכנסים לכל ס״מ גובה)",
        effectWhenDoubledHe: "דלי גדול פי 2 לוקח פי 2 זמן למלא (τ מוכפל) ואוגר פי 2 אנרגיה.",
      },
      {
        electricalSymbol: "R",
        electricalNameHe: "נגד הטעינה",
        electricalUnitHe: "אוהם (Ω / kΩ)",
        analogyCounterpartHe: "צרות הברז/הצינור שמגביל את המילוי",
        effectWhenDoubledHe: "ב-RC מגדיל את τ פי 2; ב-RL דווקא מקטין את τ לחצי (τ = L/R)!",
      },
      {
        electricalSymbol: "τ (טאו)",
        electricalNameHe: "קבוע זמן",
        electricalUnitHe: "שניות (s)",
        analogyCounterpartHe: "הזמן למילוי 63.2% מהדלי (או ריקון ל-36.8%)",
        effectWhenDoubledHe: "זמן ההתייצבות המלא (5τ) מוכפל פי 2.",
      },
      {
        electricalSymbol: "L",
        electricalNameHe: "השראות הסליל",
        electricalUnitHe: "הנרי (H / mH)",
        analogyCounterpartHe: "מסת/כובד קרונית שמתנגדת לשינוי פתאומי במהירות",
        effectWhenDoubledHe: "לוקח פי 2 זמן להאיץ את הזרם בסליל (τ = L/R).",
      },
    ],
    limitsHe: [
      "במציאות דלי מים מפסיק להתמלא לגמרי, בעוד שמבחינה מתמטית עקומת 1 − e^(−t/τ) רק מתקרבת ל-100% — אך מעשית ב-5τ (99.3%) המעגל נחשב במצב מתמיד.",
      "ניתוק פתאומי של סליל זורם (כמו עצירה פתאומית של קרונית כבדה) יוצר קפיצת מתח עצומה (ניצוץ) — לכן שמים דיודת הגנה!",
    ],
    intuitionCheck: {
      questionHe: "קבל ריק מחובר דרך נגד R = 1 kΩ למקור 10 V. ברגע הסגירה (t = 0), מה המתח על הקבל ומה הזרם?",
      options: [
        "המתח על הקבל 0 V (הדלי ריק!) והזרם בשיאו: 10 mA",
        "המתח על הקבל כבר 10 V והזרם 0 A",
        "המתח 5 V והזרם 5 mA",
      ],
      correctIndex: 0,
      explanationHe: "בול! ברגע t=0 הדלי ריק לחלוטין (u_C = 0 V), לכן כל הלחץ של המקור (10 V) נופל על הברז (R) והזרימה בשיאה: I₀ = 10/1000 = 10 mA.",
    },
    controls: [
      {
        id: "rKohm",
        electricalLabelHe: "נגד טעינה (R)",
        analogyLabelHe: "צרות הברז",
        symbol: "R",
        unit: "kΩ",
        min: 1,
        max: 20,
        step: 1,
        defaultValue: 5,
      },
      {
        id: "cUf",
        electricalLabelHe: "קיבול קבל (C)",
        analogyLabelHe: "נפח הדלי",
        symbol: "C",
        unit: "µF",
        min: 50,
        max: 500,
        step: 50,
        defaultValue: 200,
      },
    ],
  },

  "power-factor-drop": {
    chapterId: "power-factor-drop",
    topicNumber: 8,
    stageHe: "שלב ג׳ • מעברים, תכנון ומגנטיות",
    topicTitleHe: "שיפור כופל הספק (cos φ), מפל מתח ותבנין",
    analogyEmoji: "🍺",
    analogyTitleHe: "כוס הבירה (P, Q, S) + צינור השקיה ארוך (ΔU)",
    analogyShortHe: "כוס בירה (נוזל/קצף) + צינור ארוך",
    taglineHe: "הספק פעיל הוא הבירה, ההיגבי הוא הקצף, ומפל מתח הוא אובדן הלחץ לאורך צינור השקיה ארוך מדי.",
    storyHe:
      "האנלוגיה המפורסמת ביותר בהנדסת חשמל: כוס בירה! הנוזל שאתם שותים הוא ההספק הפעיל P (kW — העבודה האמיתית). הקצף למעלה הוא ההספק ההיגבי Q (kVAr — נחוץ לשדה המגנטי במנועים, אבל לא מבצע עבודה). סך כל נפח הכוס (נוזל + קצף) הוא ההספק המדומה S (kVA — מה שהכבל והשנאי חייבים לסחוב!). כופל הספק cos φ הוא היחס בין הבירה לכל הכוס: שיפור כופל הספק עם קבלים מקטין את הקצף, מקטין את הזרם בכבל וחוסך קנסות! ובצינור השקיה ארוך וצר (כבל הזנה), הלחץ בקצה יורד — זהו מפל המתח ΔU% (בתקנות ישראל: עד 3% בתאורה / 5% בכוח).",
    subtopicsHe: [
      "משולש ההספקים (S² = P² + Q²) ושיפור כופל הספק (Q_c = P·(tan φ₁ − tan φ₂))",
      "חישוב קיבול קבל נדרש לשיפור cos φ (C = Q_c / (2πfU²))",
      "מפל מתח בקו חד-פאזי (פקטור 2) ובקו תלת-פאזי (פקטור √3) ואחוז מפל ΔU%",
      "בחירת שטח חתך מינימלי לפי מפל מתח + שקול תבנין (U_th, R_th) והמרת Δ↔Y",
    ],
    mappings: [
      {
        electricalSymbol: "P (kW)",
        electricalNameHe: "הספק פעיל",
        electricalUnitHe: "קילו-וואט (kW)",
        analogyCounterpartHe: "הבירה עצמה בכוס (העבודה המועילה)",
        effectWhenDoubledHe: "שיפור cos φ משאיר את P קבוע — רק מקטין את הקצף והזרם!",
      },
      {
        electricalSymbol: "Q (kVAr)",
        electricalNameHe: "הספק היגבי",
        electricalUnitHe: "קילו-וואר (kVAr)",
        analogyCounterpartHe: "הקצף שתופס מקום בכוס (ובכבל)",
        effectWhenDoubledHe: "סוללת קבלים 'מורידה את הקצף' ומשחררת מקום בלוח.",
      },
      {
        electricalSymbol: "S (kVA)",
        electricalNameHe: "הספק מדומה",
        electricalUnitHe: "קילו-וולט-אמפר (kVA)",
        analogyCounterpartHe: "גודל הכוס כולה (גודל השנאי והמפסק הראשי)",
        effectWhenDoubledHe: "ככל ש-cos φ עולה ל-0.95+, נדרשת 'כוס' קטנה יותר לאותה עבודה.",
      },
      {
        electricalSymbol: "ΔU%",
        electricalNameHe: "מפל מתח בכבל",
        electricalUnitHe: "אחוז (%)",
        analogyCounterpartHe: "נפילת לחץ מים בקצה צינור השקיה ארוך וצר",
        effectWhenDoubledHe: "הכפלת שטח החתך A חותכת את מפל המתח לחצי!",
      },
    ],
    limitsHe: [
      "בכוס בירה הנוזל והקצף מתחברים בחיבור רגיל, אך בחשמל S = √(P² + Q²) (פיתגורס, לא P + Q!).",
      "לא כדאי לשפר cos φ מעל 1 (פיצוי יתר קיבולי) כי אז המתח עולה ועלולה להיווצר תהודה מזיקה.",
    ],
    intuitionCheck: {
      questionHe: "מפעל צורך P = 100 kW עם cos φ = 0.7 והתקין קבלים ששיפרו ל-cos φ = 0.95. מה קרה לזרם בכבל הראשי (לפי אנלוגיית כוס הבירה)?",
      options: [
        "הזרם ירד משמעותית (כי יש הרבה פחות 'קצף' בכבל לאותה בירה)",
        "הזרם עלה כי הוספנו עוד רכיבים (קבלים)",
        "הזרם לא השתנה כי המכונות עובדות באותו P = 100 kW",
      ],
      correctIndex: 0,
      explanationHe: "בדיוק! הזרם ירד בכ-26% (מ-206 A ל-152 A), כך שהכבל מתחמם פחות (הפסדים ירדו בכ-45%!) והמפעל נמנע מקנס חח״י.",
    },
    controls: [
      {
        id: "cosPhi",
        electricalLabelHe: "כופל הספק (cos φ)",
        analogyLabelHe: "אחוז הבירה בכוס",
        symbol: "cos φ",
        unit: "",
        min: 0.6,
        max: 0.98,
        step: 0.02,
        defaultValue: 0.72,
      },
      {
        id: "cableArea",
        electricalLabelHe: "שטח חתך הכבל (A)",
        analogyLabelHe: "קוטר צינור ההשקיה",
        symbol: "A",
        unit: "mm²",
        min: 1.5,
        max: 16,
        step: 0.5,
        defaultValue: 4,
      },
    ],
  },

  electromagnetism: {
    chapterId: "electromagnetism",
    topicNumber: 9,
    stageHe: "שלב ג׳ • מעברים, תכנון ומגנטיות",
    topicTitleHe: "אלקטרומגנטיות, פאראדיי ושנאי",
    analogyEmoji: "🚲",
    analogyTitleHe: "תיבת הילוכים באופניים + רוח דרך חלון",
    analogyShortHe: "הילוכים באופניים + רוח בחלון",
    taglineHe: "שטף מגנטי הוא כמות הרוח שעוברת דרך חלון; שנאי הוא תיבת הילוכים שממירה מתח בזרם בלי לאבד הספק.",
    storyHe:
      "דמיינו שאתם רוכבים באופניים בעלייה: מעבירים להילוך נמוך (כוח) — הגלגל מסתובב לאט יותר (מתח נמוך יותר), אבל יש לכם הרבה יותר כוח דחיפה (זרם גבוה יותר!). הספק הרגליים שלכם נשאר זהה! כך בדיוק עובד שנאי אידיאלי: יחס הכריכות N₁/N₂ הוא יחס ההילוכים. הורדת מתח פי 5 מעלה את הזרם פי 5 (U₁·I₁ = U₂·I₂). והשטף המגנטי Φ = B·A הוא כמו כמות האוויר שעוברת דרך חלון בשטח A כשעוצמת הרוח היא B. שינוי מהיר בשטף משרה מתח (חוק פאראדיי) — וכל מנוע/גנרטור עובד על העיקרון הזה!",
    subtopicsHe: [
      "שטף מגנטי (Φ = B·A) וצפיפות שטף (טסלה ↔ וובר, המרת cm²→m²)",
      "כוח לורנץ על מוליך נושא זרם (F = B·I·L·sin α) ועקרון המנוע",
      "חוק פאראדיי-לנץ וכא״מ מושרה (e = N·ΔΦ/Δt, e = B·L·v)",
      "שנאי אידיאלי וממשי (U₁/U₂ = N₁/N₂ = I₂/I₁, נצילות ושנאי הספק)",
    ],
    mappings: [
      {
        electricalSymbol: "Φ = B·A",
        electricalNameHe: "שטף מגנטי",
        electricalUnitHe: "וובר (Wb)",
        analogyCounterpartHe: "סך האוויר שעובר דרך חלון בגודל A ברוח B",
        effectWhenDoubledHe: "חלון גדול פי 2 או רוח חזקה פי 2 מכפילים את השטף.",
      },
      {
        electricalSymbol: "F = B·I·L",
        electricalNameHe: "כוח לורנץ (מנוע)",
        electricalUnitHe: "ניוטון (N)",
        analogyCounterpartHe: "דחיפת דוושה בסיבוב מנוע חשמלי",
        effectWhenDoubledHe: "זרם כפול במנוע יוצר מומנט/כוח כפול.",
      },
      {
        electricalSymbol: "a = N₁/N₂",
        electricalNameHe: "יחס השנאה בשנאי",
        electricalUnitHe: "ללא יחידות",
        analogyCounterpartHe: "יחס גלגלי השיניים (הילוכים) באופניים",
        effectWhenDoubledHe: "שנאי מוריד 10:1 מקטין מתח פי 10 ומגדיל זרם פי 10!",
      },
      {
        electricalSymbol: "e = N·ΔΦ/Δt",
        electricalNameHe: "חוק פאראדיי (השראה)",
        electricalUnitHe: "וולט (V)",
        analogyCounterpartHe: "דינמו של אופניים — ככל שפדלים מהר יותר, האור חזק יותר",
        effectWhenDoubledHe: "שינוי מהיר פי 2 בשטף יוצר מתח מושרה כפול (ולכן שנאי לא עובד ב-DC!).",
      },
    ],
    limitsHe: [
      "תיבת הילוכים באופניים מעבירה כוח גם במהירות קבועה איטית מאוד, אבל שנאי עובד אך ורק בזרם חילופין (AC) כי צריך שטף משתנה (ΔΦ/Δt ≠ 0)!",
      "שנאי לעולם אינו 'מייצר' אנרגיה — הוא רק ממיר שילוב של מתח×זרם (ובהפסדים אמיתיים P₂ = η·P₁).",
    ],
    intuitionCheck: {
      questionHe: "שנאי אידיאלי מוריד מתח מ-230 V ל-23 V (יחס 10:1). אם בצד המשני (23 V) מחובר עומס שצורך 10 A, מה הזרם בצד הראשוני (230 V) לפי אנלוגיית ההילוכים?",
      options: [
        "1 A בלבד — כי המתח גבוה פי 10 ולכן הזרם נמוך פי 10",
        "100 A — כי היחס הוא 10:1",
        "10 A — אותו זרם בשני הצדדים",
      ],
      correctIndex: 0,
      explanationHe: "בול! ההספק נשמר: 23 V × 10 A = 230 W ← לכן בצד של 230 V נדרש רק 230 W / 230 V = 1 A!",
    },
    controls: [
      {
        id: "turnsRatio",
        electricalLabelHe: "יחס כריכות (N₁ : N₂)",
        analogyLabelHe: "יחס ההילוכים באופניים",
        symbol: "a",
        unit: ":1",
        min: 1,
        max: 10,
        step: 1,
        defaultValue: 5,
      },
      {
        id: "primaryCurrent",
        electricalLabelHe: "זרם בראשוני (I₁)",
        analogyLabelHe: "קצב סיבוב הפדלים",
        symbol: "I₁",
        unit: "A",
        min: 1,
        max: 10,
        step: 1,
        defaultValue: 2,
      },
    ],
  },
};

export const TOPIC_ANALOGY_LIST: readonly TopicAnalogyDefinition[] = [
  TOPIC_ANALOGIES.electrostatics,
  TOPIC_ANALOGIES["ohms-law"],
  TOPIC_ANALOGIES["dc-circuits"],
  TOPIC_ANALOGIES["power-energy"],
  TOPIC_ANALOGIES["ac-circuits"],
  TOPIC_ANALOGIES["three-phase"],
  TOPIC_ANALOGIES.transients,
  TOPIC_ANALOGIES["power-factor-drop"],
  TOPIC_ANALOGIES.electromagnetism,
];

/**
 * Computes deterministic live physics & analogy state for any topic's interactive
 * dual-view canvas based on its two slider values.
 */
export function computeAnalogyLiveState(
  chapterId: ElectricalTheoryChapterId,
  valA: number,
  valB: number,
): AnalogyLiveState {
  switch (chapterId) {
    case "electrostatics": {
      const qUc = Math.max(1, valA);
      const rM = Math.max(0.5, valB);
      const qSourceUc = 10;
      const forceMn = (8.99 * qSourceUc * qUc) / (rM * rM); // in mN
      const intensity = Math.min(1, forceMn / 400);
      return {
        formulaLtr: `F = k · (q₁·q₂) / r² = ${forceMn.toFixed(1)} mN`,
        electricalSummaryHe: `מטען בוחן q = ${qUc} µC במרחק r = ${rM} m מרגיש כוח של ${forceMn.toFixed(1)} mN`,
        analogySummaryHe: `מפרש בגודל ${qUc} במרחק ${rM} מ׳ מהמאוורר מקבל דחיפה יחסית ל-1/${(rM * rM).toFixed(2)}`,
        insightHe:
          rM >= 3
            ? "שמו לב: התרחקות קטנה מפילה את הכוח דרמטית בגלל הריבוע במכנה (1/r²)!"
            : "קרוב למקור, השדה צפוף מאוד והדחיפה על המפרש חזקה במיוחד.",
        primaryMetricValue: Number(forceMn.toFixed(1)),
        primaryMetricUnit: "mN",
        intensity,
        secondaryRatio: (rM - 1) / 4,
      };
    }

    case "ohms-law": {
      const u = Math.max(1, valA);
      const r = Math.max(1, valB);
      const i = u / r;
      const intensity = Math.min(1, i / 25);
      return {
        formulaLtr: `I = U / R = ${u} / ${r} = ${i.toFixed(2)} A`,
        electricalSummaryHe: `מתח U = ${u} V על התנגדות R = ${r} Ω מזרים I = ${i.toFixed(2)} A`,
        analogySummaryHe: `משאבה בלחץ ${u} דרך צינור בהתנגדות ${r} דוחפת ספיקה של ${i.toFixed(2)} ליטר/שנייה`,
        insightHe:
          i > 12
            ? "הלחץ גבוה והצינור רחב — הזרימה מהירה מאוד (בחשמל: נדרש כבל עבה יותר!)."
            : i < 2
              ? "הצינור צר מאוד ביחס ללחץ — רק זרזיף חלש מצליח לעבור."
              : "שיווי משקל קלאסי של חוק אוהם: הגדלת הלחץ מגדילה זרימה, הצרת הצינור חונקת אותה.",
        primaryMetricValue: Number(i.toFixed(2)),
        primaryMetricUnit: "A",
        intensity,
        secondaryRatio: 1 - (r - 5) / 55,
      };
    }

    case "dc-circuits": {
      const rEach = Math.max(1, valA);
      const branches = Math.max(1, Math.round(valB));
      const rTotal = rEach / branches;
      const u = 120;
      const iTotal = u / rTotal;
      return {
        formulaLtr: `R_T = ${rEach} / ${branches} = ${rTotal.toFixed(2)} Ω  |  I_T = ${iTotal.toFixed(1)} A`,
        electricalSummaryHe: `${branches} ענפים של ${rEach} Ω במקביל נותנים R_T = ${rTotal.toFixed(2)} Ω וזרם כולל ${iTotal.toFixed(1)} A`,
        analogySummaryHe: `פתחנו ${branches} קופות פתוחות במקביל — התור (ההתנגדות) קטן פי ${branches}!`,
        insightHe:
          branches >= 4
            ? "ככל שפותחים יותר ענפים במקביל, ההתנגדות הכוללת צונחת והזרם הראשי בכבל ההזנה מזנק!"
            : "בחיבור מקבילי כל ענף מקבל את מלוא המתח, וכל ענף נוסף רק מקל על הזרימה הכוללת.",
        primaryMetricValue: Number(rTotal.toFixed(2)),
        primaryMetricUnit: "Ω",
        intensity: Math.min(1, iTotal / 60),
        secondaryRatio: branches / 6,
      };
    }

    case "power-energy": {
      const i = Math.max(1, valA);
      const etaPct = Math.max(10, Math.min(100, valB));
      const rCable = 0.5;
      const pLoss = i * i * rCable;
      const pIn = 230 * i;
      const pOut = pIn * (etaPct / 100);
      return {
        formulaLtr: `P_loss = I²·R = ${i}²·0.5 = ${pLoss.toFixed(0)} W  |  P_out = ${(pOut / 1000).toFixed(2)} kW`,
        electricalSummaryHe: `זרם ${i} A בנצילות ${etaPct}%: הספק מועיל ${(pOut / 1000).toFixed(2)} kW והפסד חום בכבל ${pLoss.toFixed(0)} W`,
        analogySummaryHe: `${etaPct}% מהדלק מניע את הגלגלים ו-${100 - etaPct}% הופך לחום; חום הכבל גדל בריבוע המהירות!`,
        insightHe:
          i >= 25
            ? "זהירות! כשהזרם גבוה, הפסדי I²·R מזנקים בריבוע — לכן מקטינים זרם בעזרת מתח גבוה."
            : "שילוב של זרם מבוקר ונצילות גבוהה שומר על מערכת קרירה וחסכונית.",
        primaryMetricValue: Number(pLoss.toFixed(0)),
        primaryMetricUnit: "W",
        intensity: Math.min(1, pLoss / 800),
        secondaryRatio: etaPct / 100,
      };
    }

    case "ac-circuits": {
      const r = Math.max(1, valA);
      const x = Math.max(0, valB);
      const z = Math.hypot(r, x);
      const cosPhi = r / z;
      const phiDeg = (Math.atan2(x, r) * 180) / Math.PI;
      return {
        formulaLtr: `Z = √(${r}² + ${x}²) = ${z.toFixed(1)} Ω  |  cos φ = ${cosPhi.toFixed(2)} (φ = ${phiDeg.toFixed(0)}°)`,
        electricalSummaryHe: `התנגדות R = ${r} Ω והיגב X = ${x} Ω נותנים עכבה Z = ${z.toFixed(1)} Ω בזווית ${phiDeg.toFixed(0)}°`,
        analogySummaryHe: `הליכה ${r} מ׳ מזרחה ו-${x} מ׳ צפונה ← מרחק בקו אווירי ${z.toFixed(1)} מ׳ (לא ${r + x}!)`,
        insightHe:
          x === 0
            ? "מצב תהודה (X = 0)! אין הסטת פאזה, cos φ = 1 והעכבה שווה בדיוק ל-R."
            : `שימו לב ש-${z.toFixed(1)} Ω קטן מהסכום הפשוט ${r + x} Ω בזכות זווית ה-90°!`,
        primaryMetricValue: Number(z.toFixed(1)),
        primaryMetricUnit: "Ω",
        intensity: Math.min(1, z / 115),
        secondaryRatio: phiDeg / 90,
      };
    }

    case "three-phase": {
      const zPh = Math.max(1, valA);
      const isDelta = Math.round(valB) === 1;
      const uLine = 400;
      const uPh = isDelta ? uLine : uLine / Math.sqrt(3);
      const iPh = uPh / zPh;
      const iLine = isDelta ? iPh * Math.sqrt(3) : iPh;
      const pKw = (Math.sqrt(3) * uLine * iLine) / 1000;
      return {
        formulaLtr: isDelta
          ? `Δ: U_ph = 400 V, I_L = √3·I_ph = ${iLine.toFixed(1)} A  |  P = ${pKw.toFixed(2)} kW`
          : `Y: U_ph = 231 V, I_L = I_ph = ${iLine.toFixed(1)} A  |  P = ${pKw.toFixed(2)} kW`,
        electricalSummaryHe: `חיבור ${isDelta ? "משולש (Δ)" : "כוכב (Y)"} עם Z_ph = ${zPh} Ω: זרם קו ${iLine.toFixed(1)} A, הספק ${pKw.toFixed(2)} kW`,
        analogySummaryHe: isDelta
          ? "משולש (Δ): 3 הבוכנות מקבלות מלוא הלחץ (400 V) — פי 3 יותר הספק מכוכב!"
          : "כוכב (Y): מצב התנעה רך — כל בוכנה מקבלת רק 231 V (שליש הספק וזרם).",
        insightHe: isDelta
          ? "במעבר מכוכב למשולש באותו צרכן, גם זרם הקו וגם ההספק קופצים בדיוק פי 3!"
          : "בחיבור כוכב זרם הקו שווה לזרם הפאזי — אידיאלי להתנעה רכה של מנועים.",
        primaryMetricValue: Number(pKw.toFixed(2)),
        primaryMetricUnit: "kW",
        intensity: Math.min(1, pKw / 48),
        secondaryRatio: isDelta ? 1 : 0.33,
      };
    }

    case "transients": {
      const rKohm = Math.max(0.5, valA);
      const cUf = Math.max(10, valB);
      const tau = rKohm * 1000 * (cUf * 1e-6); // seconds
      const fullTime = 5 * tau;
      return {
        formulaLtr: `τ = R · C = ${rKohm} kΩ · ${cUf} µF = ${tau.toFixed(2)} s  |  5τ = ${fullTime.toFixed(1)} s`,
        electricalSummaryHe: `קבוע הזמן τ = ${tau.toFixed(2)} שניות (63.2% טעינה), טעינה מלאה (99.3%) אחרי ${fullTime.toFixed(1)} שניות`,
        analogySummaryHe: `דלי בנפח ${cUf} µF דרך ברז בצרות ${rKohm} kΩ יתמלא כמעט לגמרי תוך ${fullTime.toFixed(1)} שניות`,
        insightHe:
          tau >= 3
            ? "טעינה איטית מאוד — מעולה למעגלי השהיה (טיימר) וסינון."
            : "טעינה זריזה — הדלי קטן או הברז פתוח לרווחה.",
        primaryMetricValue: Number(tau.toFixed(2)),
        primaryMetricUnit: "s",
        intensity: Math.min(1, tau / 10),
        secondaryRatio: Math.min(1, cUf / 500),
      };
    }

    case "power-factor-drop": {
      const cosPhi = Math.max(0.5, Math.min(0.99, valA));
      const area = Math.max(1.5, valB);
      const pKw = 10;
      const sKva = pKw / cosPhi;
      const qKvar = Math.sqrt(Math.max(0, sKva * sKva - pKw * pKw));
      const iA = (sKva * 1000) / (Math.sqrt(3) * 400);
      // 3-phase 50m copper cable drop %
      const deltaU = (Math.sqrt(3) * 0.0175 * 50 * iA * cosPhi) / area;
      const deltaPct = (deltaU / 400) * 100;
      return {
        formulaLtr: `P = 10 kW, Q = ${qKvar.toFixed(1)} kVAr, S = ${sKva.toFixed(1)} kVA  |  ΔU% = ${deltaPct.toFixed(2)}%`,
        electricalSummaryHe: `זרם קו ${iA.toFixed(1)} A בכבל 50 מ׳ (${area} ממ״ר): מפל מתח ${deltaPct.toFixed(2)}%`,
        analogySummaryHe: `בכוס הבירה: ${Math.round(cosPhi * 100)}% בירה ו-${Math.round((qKvar / sKva) * 100)}% קצף; צינור ${area} ממ״ר מאבד ${deltaPct.toFixed(2)}% לחץ`,
        insightHe:
          deltaPct > 3
            ? "מפל המתח מעל 3%! הגדילו את שטח החתך (צינור רחב יותר) או שפרו את cos φ."
            : "מפל המתח תקין (מתחת ל-3%) וכוס הבירה מנוצלת היטב!",
        primaryMetricValue: Number(deltaPct.toFixed(2)),
        primaryMetricUnit: "%",
        intensity: Math.min(1, deltaPct / 6),
        secondaryRatio: cosPhi,
      };
    }

    case "electromagnetism": {
      const ratio = Math.max(1, valA);
      const i1 = Math.max(1, valB);
      const u1 = 230;
      const u2 = u1 / ratio;
      const i2 = i1 * ratio;
      const powerW = u1 * i1;
      return {
        formulaLtr: `U₂ = 230 / ${ratio} = ${u2.toFixed(1)} V  |  I₂ = ${i1} · ${ratio} = ${i2.toFixed(0)} A  |  P = ${powerW} W`,
        electricalSummaryHe: `שנאי מוריד ${ratio}:1 ממיר ${u1} V / ${i1} A ל-${u2.toFixed(1)} V / ${i2.toFixed(0)} A (הספק קבוע ${powerW} W)`,
        analogySummaryHe: `הילוך כוח ${ratio}:1 באופניים: מהירות (מתח) יורדת פי ${ratio}, כוח (זרם) עולה פי ${ratio}!`,
        insightHe: "הספק הכניסה תמיד שווה להספק היציאה בשנאי אידיאלי — מה שמפסידים במתח, מרוויחים בזרם!",
        primaryMetricValue: Number(u2.toFixed(1)),
        primaryMetricUnit: "V",
        intensity: Math.min(1, i2 / 80),
        secondaryRatio: ratio / 10,
      };
    }
  }
}
