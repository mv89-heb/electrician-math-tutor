/* =========================================================================
   LICENSED ELECTRICIAN (חשמלאי מוסמך) SMART FLASHCARDS ENGINE
   32 essential threshold values, regulations, colors, IP/IK, ANSI, PV & EV
   with 3-box Leitner spaced-repetition mastery tracking.
   ========================================================================= */

export type FlashcardCategoryId =
  | "earthing"
  | "wet-ip"
  | "cables"
  | "tests"
  | "motors-ansi"
  | "pv-ev"
  | "interpretations"
  | "sketching";

export type FlashcardItem = {
  id: string;
  category: FlashcardCategoryId;
  categoryLabel: string;
  front: string;
  back: string;
  hint: string;
};

export const FLASHCARD_CATEGORIES: readonly { id: FlashcardCategoryId; label: string; icon: string }[] = [
  { id: "earthing", label: "הארקות ו-LT", icon: "🛡️" },
  { id: "wet-ip", label: "חדר רטוב ו-IP/IK", icon: "🛁" },
  { id: "cables", label: "כבלים, צבעים ומפל מתח", icon: "🔌" },
  { id: "tests", label: "בדיקות מתקן ומגר", icon: "📟" },
  { id: "motors-ansi", label: "מנועים, LSI ו-ANSI", icon: "⚙️" },
  { id: "pv-ev", label: "PV סולארי ו-EV", icon: "☀️" },
  { id: "interpretations", label: "ועדת הפירושים", icon: "📜" },
  { id: "sketching", label: "כללי שרטוט מהיר", icon: "✏️" },
];

export const LICENSED_FLASHCARDS: readonly FlashcardItem[] = [
  // 1. Earthing & LT (6)
  {
    id: "fc-earth-1",
    category: "earthing",
    categoryLabel: "הארקות ו-LT",
    front: "מהי התנגדות האלקטרודה המרבית המותרת בהארקת הגנה (TT) לעומת איפוס (TN-C-S)?",
    back: "TT (הארקת הגנה): עד 5 Ω | TN-C-S (איפוס): עד 20 Ω.",
    hint: "ב-TT זרם התקלה חוזר דרך האדמה, לכן הדרישה מחמירה יותר פי 4.",
  },
  {
    id: "fc-earth-2",
    category: "earthing",
    categoryLabel: "הארקות ו-LT",
    front: "מהו תחום הסמכות של חשמלאי מוסמך לתכנון וביצוע?",
    back: "מתקני מתח נמוך (50V–1,000V AC) עד עוצמת זרם של 3 × 80 A.",
    hint: "מעל 3×80A מותר לו רק ביצוע לפי תוכנית מאושרת של טכנאי/הנדסאי/מהנדס.",
  },
  {
    id: "fc-earth-3",
    category: "earthing",
    categoryLabel: "הארקות ו-LT",
    front: "לוח מתכת לעומת לוח מבודד (סוג II) — לפי איזה מבטח בודקים LT?",
    back: "לוח מתכת: לפי המבטח המזין שלפני הלוח | לוח מבודד: לפי המבטחים היוצאים מהלוח.",
    hint: "קצר פאזה לגוף לוח מתכתי חייב להקפיץ את המבטח שלמעלה.",
  },
  {
    id: "fc-earth-4",
    category: "earthing",
    categoryLabel: "הארקות ו-LT",
    front: "האם מותר לשלב באותו מבנה גם TT וגם איפוס (TN-C-S)?",
    back: "אסור בהחלט! כדי למנוע הפרשי פוטנציאלים מסוכנים בין חלקים מתכתיים במבנה.",
    hint: "באותו מבנה קיימת שיטת הגנה אחת ואחידה.",
  },
  {
    id: "fc-earth-5",
    category: "earthing",
    categoryLabel: "הארקות ו-LT",
    front: "מהי הגדרת מתח נמוך מאוד (מנ״מ / ELV) ב-AC וב-DC?",
    back: "עד 50V AC או עד 120V DC (ללא אדוות).",
    hint: "באזור 0 בחדר אמבטיה מחמירים ל-SELV עד 12V AC בלבד.",
  },
  {
    id: "fc-earth-6",
    category: "earthing",
    categoryLabel: "הארקות ו-LT",
    front: "מהו המינימום לשטח חתך מוליך הארקה ראשי (מפה״פ לאלקטרודה / טבעת גישור)?",
    back: "במתקן ביתי עם הארקת יסוד: נחושת מבודדת 10 ממ״ר לפחות (או 16 ממ״ר חשוף/משווה לפי התקנה), ואיפוס PEN מינימום 10 ממ״ר נחושת.",
    hint: "מוליך PEN אסור שיהיה קטן מ-10 ממ״ר נחושת (או 16 ממ״ר אלומיניום).",
  },

  // 2. Wet Rooms & IP/IK (6)
  {
    id: "fc-wet-1",
    category: "wet-ip",
    categoryLabel: "חדר רטוב ו-IP/IK",
    front: "מהם הגבולות המדויקים של אזור 1 ואזור 2 בחדר אמבטיה?",
    back: "אזור 1: מעל האגן עד גובה 2.25 מ׳ | אזור 2: רצועה של 0.60 מ׳ אופקית מאזור 1 ועד גובה 2.25 מ׳.",
    hint: "זכור את זוג המספרים: 2.25 מטר גובה, 0.60 מטר רוחב.",
  },
  {
    id: "fc-wet-2",
    category: "wet-ip",
    categoryLabel: "חדר רטוב ו-IP/IK",
    front: "מהי דרגת ה-IP והמתח המותר באזור 0 בחדר אמבטיה?",
    back: "IPX7 (טבילה במים) ומתח SELV עד 12V AC בלבד (ספק מחוץ לאזורים 0–2).",
    hint: "אזור 0 הוא תוך האמבטיה עצמה שבה יש מים בפועל.",
  },
  {
    id: "fc-wet-3",
    category: "wet-ip",
    categoryLabel: "חדר רטוב ו-IP/IK",
    front: "מהי דרגת ה-IP המזערית באזורים 1 ו-2 בחדר אמבטיה?",
    back: "IPX4 (הגנה מהתזת מים מכל כיוון; בסילוני שטיפה — IPX5).",
    hint: "ושקעי 230V רגילים מותרים רק מאזור 3 והלאה עם פחת 30mA.",
  },
  {
    id: "fc-wet-4",
    category: "wet-ip",
    categoryLabel: "חדר רטוב ו-IP/IK",
    front: "באיזה עומק מינימלי בקיר מותר להעביר קו זר מאחורי אזורים 0–2 בחדר אמבטיה?",
    back: "בעומק העולה על 5 ס״מ מתחת לפני הקיר המוגן.",
    hint: "בעומק קטן מ-5 ס״מ מותר להעביר רק קווים המשרתים ציוד שבאותו אזור.",
  },
  {
    id: "fc-wet-5",
    category: "wet-ip",
    categoryLabel: "חדר רטוב ו-IP/IK",
    front: "מה המשמעות של דירוג IP65 ודירוג IK08?",
    back: "IP65: אטום לגמרי לאבק (6) + מוגן מסילוני מים (5) | IK08: עמיד להלם מכני של 5 ג׳אול.",
    hint: "נפוץ מאוד בעמדות טעינה EV וציוד חוץ/PV.",
  },
  {
    id: "fc-wet-6",
    category: "wet-ip",
    categoryLabel: "חדר רטוב ו-IP/IK",
    front: "מה ההבדל בין מידור Form 3b ל-Form 4b בלוחות חשמל (IEC 61439-2)?",
    back: "בשניהם פסי צבירה ויחידות מופרדים; ב-Form 4b גם הדקי היציאה מופרדים זה מזה ובתא נפרד משלהם (רמת המידור הגבוהה ביותר).",
    hint: "Form 1 = ללא הפרדה כלל; Form 4b = הפרדה מלאה של הכול.",
  },

  // 3. Cables, Colors & Voltage Drop (6)
  {
    id: "fc-cab-1",
    category: "cables",
    categoryLabel: "כבלים, צבעים ומפל מתח",
    front: "מהו מפל המתח המרבי המותר בתאורה לעומת מעגלי כוח?",
    back: "תאורה: עד 3% | כוח ושקעים: עד 5%.",
    hint: "במתח 230V: 3% ≈ 6.9V, ו-5% ≈ 11.5V.",
  },
  {
    id: "fc-cab-2",
    category: "cables",
    categoryLabel: "כבלים, צבעים ומפל מתח",
    front: "מהו תנאי תיאום ההגנות הבסיסי בין זרם תכנון, מבטח וכבל?",
    back: "Ib ≤ In ≤ I'z (זרם תכנון ≤ זרם נקוב מבטח ≤ זרם מתמיד מתוקן של הכבל).",
    hint: "I'z מחושב ע״י הכפלת Iz במקדמי תיקון לטמפרטורה וקיבוץ מעגלים.",
  },
  {
    id: "fc-cab-3",
    category: "cables",
    categoryLabel: "כבלים, צבעים ומפל מתח",
    front: "מהם צבעי הבידוד התקניים של מוליכים בישראל (L1, L2, L3, N, PE)?",
    back: "L1 חום | L2 כתום (או חום-כתום) | L3 שחור (או חום-שחור) | N כחול | PE צהוב-ירוק.",
    hint: "צהוב-ירוק מותר אך ורק למוליך הארקה!",
  },
  {
    id: "fc-cab-4",
    category: "cables",
    categoryLabel: "כבלים, צבעים ומפל מתח",
    front: "מהו שטח החתך המזערי התקני לכבל אלומיניום במתקן, ולמעגל שקעים 16A מנחושת?",
    back: "אלומיניום: מינימום 16 ממ״ר | מעגל 16A נחושת: מינימום 2.5 ממ״ר (1.5 ממ״ר מוגבל ל-10A).",
    hint: "שאלת בסיס חוזרת במבחני תכנון קווים.",
  },
  {
    id: "fc-cab-5",
    category: "cables",
    categoryLabel: "כבלים, צבעים ומפל מתח",
    front: "מהו קבוע הקצר האדיאבטי k של נחושת XLPE (90°C) לעומת נחושת PVC (70°C)?",
    back: "נחושת XLPE: k = 143 | נחושת PVC: k = 115 (אלומיניום XLPE: 94).",
    hint: "נוסחת קצר אדיאבטי: S ≥ Ik · √t / k.",
  },
  {
    id: "fc-cab-6",
    category: "cables",
    categoryLabel: "כבלים, צבעים ומפל מתח",
    front: "איזה מפסק חובה להתקין עבור דוד חשמלי (מחמם מים)?",
    back: "מפסק דו-קוטבי (DP) המנתק בו-זמנית גם את הפאזה (L) וגם את האפס (N), עם נורת ביקורת.",
    hint: "כולל הגנת פחת 30mA בלוח.",
  },

  // 4. Tests & Megger (5)
  {
    id: "fc-tst-1",
    category: "tests",
    categoryLabel: "בדיקות מתקן ומגר",
    front: "מהי התנגדות הבידוד המזערית במגר (500V DC) למתקן חדש לעומת מתקן קיים?",
    back: "מתקן חדש: ≥ 1.5 MΩ | מתקן קיים (ישן): ≥ 0.25 MΩ.",
    hint: "חובה לנתק מתח ראשי וצרכנים רגישים לפני בדיקת 500V DC!",
  },
  {
    id: "fc-tst-2",
    category: "tests",
    categoryLabel: "בדיקות מתקן ומגר",
    front: "מהם זמני הניתוק התקניים של מפסק מגן 30mA בבדיקת 0.5×, 1× ו-5× IΔn?",
    back: "0.5× (15mA): אסור שינתק | 1× (30mA): עד 300 ms | 5× (150mA): עד 40 ms.",
    hint: "זכור: 300ms ב-1× ו-40ms ב-5×.",
  },
  {
    id: "fc-tst-3",
    category: "tests",
    categoryLabel: "בדיקות מתקן ומגר",
    front: "כיצד מחשבים זרם קצר צפוי (Ik) מתוך מדידת עכבת לולאת תקלה (Z_LT)?",
    back: "Ik = Uph / Z_LT = 230V / Z_LT.",
    hint: "מוודאים ש-Ik גבוה מסף הניתוק המגנטי של המבטח.",
  },
  {
    id: "fc-tst-4",
    category: "tests",
    categoryLabel: "בדיקות מתקן ומגר",
    front: "באיזה מצב מותר לבצע בדיקת התנגדות בידוד (מגר)?",
    back: "רק במתקן מנותק לחלוטין ממתח (LOTO) ולאחר בדיקת היעדר מתח!",
    hint: "המגר מזריק 500V DC ויכול להיהרס או לגרום לקצר במתקן חי.",
  },
  {
    id: "fc-tst-5",
    category: "tests",
    categoryLabel: "בדיקות מתקן ומגר",
    front: "מהם זרמי הניתוק המגנטי של מא״זים באופייני B, C ו-D?",
    back: "אופיין B: 3–5×In | אופיין C: 5–10×In | אופיין D: 10–20×In.",
    hint: "אופיין C נפוץ בשקעים ותאורה; D במנועים ושנאים בעלי זרם התנעה גבוה.",
  },

  // 5. Motors, LSI & ANSI (5)
  {
    id: "fc-mot-1",
    category: "motors-ansi",
    categoryLabel: "מנועים, LSI ו-ANSI",
    front: "מהם קודי ההגנה התקניים ANSI 49, 50 ו-51?",
    back: "49 — עומס יתר תרמי | 50 — קצר מיידי (מגנטי) | 51 — זרם יתר מושהה.",
    hint: "מופיעים תכופות בסכמות לוחות והגנת מנועים.",
  },
  {
    id: "fc-mot-2",
    category: "motors-ansi",
    categoryLabel: "מנועים, LSI ו-ANSI",
    front: "מהן נוסחאות כוונון מתגי DIP במפסק אלקטרוני (L ו-S)?",
    back: "L (תרמי): I1 = In · (0.4 + ΣL) | S (מגנטי): I2 = In · ΣS | תנאי חובה: Ik ≥ I2.",
    hint: "לעולם אל תשכח להוסיף את הבסיס 0.4 בחישוב I1!",
  },
  {
    id: "fc-mot-3",
    category: "motors-ansi",
    categoryLabel: "מנועים, LSI ו-ANSI",
    front: "פי כמה מקטינה התנעת כוכב–משולש (Y/Δ) את זרם ההתנעה ואת מומנט ההתנעה?",
    back: "מקטינה פי 3 את זרם הקו ואת מומנט ההתנעה (לעומת התנעה ישירה במשולש).",
    hint: "מתאימה למנועים שתוכננו לעבוד במשולש ב-400V (תווית 400V Δ / 690V Y).",
  },
  {
    id: "fc-mot-4",
    category: "motors-ansi",
    categoryLabel: "מנועים, LSI ו-ANSI",
    front: "כיצד הופכים כיוון סיבוב של מנוע השראה תלת-פאזי?",
    back: "מחליפים בין שתי פאזות כלשהן (למשל L1 ו-L2) בהדקי המנוע או המגען.",
    hint: "החלפת 2 פאזות הופכת את כיוון השדה המגנטי המסתובב.",
  },
  {
    id: "fc-mot-5",
    category: "motors-ansi",
    categoryLabel: "מנועים, LSI ו-ANSI",
    front: "מהו מקדם הגדלת הזרם לכבל ומבטח של סוללת קבלים לשיפור cos φ?",
    back: "לפחות 1.43 × In (בגלל הרמוניות, סטיות קיבול ועליות מתח רשת).",
    hint: "I_design = 1.43 · I_n,C.",
  },

  // 6. PV Solar & EV Charging (4)
  {
    id: "fc-pv-1",
    category: "pv-ev",
    categoryLabel: "PV סולארי ו-EV",
    front: "האם ניתוק המפסק הראשי (AC) של הבית מנטרל את המתח בפאנלים הסולאריים (PV)?",
    back: "לא! צד ה-DC נשאר חי ומסוכן בכל שעות האור — חובה מפסק ניתוק DC ייעודי ושילוט 'הזנה כפולה'.",
    hint: "בנוסף חובה הגנת Anti-Islanding בממיר ו-SPD בצד DC ו-AC.",
  },
  {
    id: "fc-pv-2",
    category: "pv-ev",
    categoryLabel: "PV סולארי ו-EV",
    front: "איזה מפסק מגן (פחת) נדרש עבור עמדת טעינה לרכב חשמלי (EV Mode 3)?",
    back: "פחת Type B או פחת Type A משולב גלאי זליגת DC של 6 mA (RDC-DD).",
    hint: "פחת Type A רגיל עלול להתעוור מזליגת DC חלקה מעל 6mA!",
  },
  {
    id: "fc-pv-3",
    category: "pv-ev",
    categoryLabel: "PV סולארי ו-EV",
    front: "מה תפקיד אות ה-CP (Control Pilot) וניהול העומסים (DLM) בעמדת טעינה EV?",
    back: "אות PWM רציף בין העמדה לרכב שמוודא חיבור תקין ומווסת את זרם הטעינה לפי צריכת הבית (CT) כדי למנוע קפיצת הראשי.",
    hint: "חיוני במיוחד בחיבורים ביתיים של 3×25A.",
  },
  {
    id: "fc-pv-4",
    category: "pv-ev",
    categoryLabel: "PV סולארי ו-EV",
    front: "מדוע אסור להוציא הארקה מאופסת (TN-C-S) מלוח דירה אל חניה פתוחה מרוחקת?",
    back: "במקרה של ניתוק מוליך PEN ברשת, גוף הרכב יקבל מתח מסוכן ביחס לאדמה המקומית מחוץ לתחום השוואת הפוטנציאלים.",
    hint: "בחניון משותף חובה גם לחצן חירום לניתוק מרכזי והגנה מכנית (IK).",
  },

  // 7. Interpretations Committee & Deep Regulations (+16 cards)
  {
    id: "fc-ic-1",
    category: "interpretations",
    categoryLabel: "ועדת הפירושים",
    front: "האם מותר להוציא מוליך הארקה ממבנה מאופס (TN-C-S) לעמוד תאורה או עמדת טעינה במרחק 15 מ׳?",
    back: "אסור! אין להוציא איפוס מחוץ להשפעת הארקת היסוד — יש לעבור להגנת TT מקומית + פחת או שנאי מבדל.",
    hint: "הפרש פוטנציאלים בין PEN של המבנה לאדמה המקומית יוצר סכנת חישמול.",
  },
  {
    id: "fc-ic-2",
    category: "interpretations",
    categoryLabel: "ועדת הפירושים",
    front: "האם מותר לבצע גישור שני בין אפס (N) להארקה (PE) בלוח משנה כדי לשפר LT?",
    back: "אסור בהחלט! איפוס מתבצע בנקודה אחת בלבד בכניסת המבנה לפני הפחת.",
    hint: "גישור שני יוצר זרמי עבודה במוליכי הארקה ומקפיץ מפסקי פחת.",
  },
  {
    id: "fc-ic-3",
    category: "interpretations",
    categoryLabel: "ועדת הפירושים",
    front: "מהו רדיוס אזור 1 במקלחון פתוח ללא אגנית וללא מחיצה קבועה?",
    back: "1.20 מטר אופקית מנקודת יציאת המים (ראש המקלחת) ועד גובה 2.25 מטר.",
    hint: "כשאין אגנית — אין אזור 0, ואזור 1 מתרחב ל-1.20 מ׳.",
  },
  {
    id: "fc-ic-4",
    category: "interpretations",
    categoryLabel: "ועדת הפירושים",
    front: "בבניין שבו כל צנרת המים היא פלסטיק (PEX/SP), מה עדיין חייבים לחבר לפה״פ?",
    back: "את הארקת היסוד וכל שירות מתכתי זר (קונסטרוקציית פלדה, צנרת גז מתכתית, מובילי מיזוג מתכתיים).",
    hint: "צנרת פלסטיק אינה מוליכה — אבל הארקת יסוד היא חובה בכל מבנה חדש.",
  },
  {
    id: "fc-ic-5",
    category: "interpretations",
    categoryLabel: "ועדת הפירושים",
    front: "מהי דרגת המידור הגבוהה ביותר בלוחות חשמל לפי IEC 61439-2 ומה היא מפרידה?",
    back: "Form 4b — מפרידה פסי צבירה מיחידות תפקודיות, יחידות זו מזו, וכל הדקי יציאה בתאים נפרדים.",
    hint: "Form 1 = ללא הפרדה; Form 4b = הפרדה מלאה כולל תאי הדקים.",
  },
  {
    id: "fc-ic-6",
    category: "interpretations",
    categoryLabel: "ועדת הפירושים",
    front: "מה ההבדל בין דירוג IP לדירוג IK על לוח חשמל?",
    back: "IP = הגנה מחדירת מוצקים/אבק ומים (IEC 60529) | IK = הגנה מפני הלם/פגיעה מכנית בג׳אול (IEC 62262).",
    hint: "IK08 = עמידות להלם של 5J; IK10 = 20J (הגבוה ביותר).",
  },
  {
    id: "fc-ic-7",
    category: "interpretations",
    categoryLabel: "ועדת הפירושים",
    front: "מהו כלל האורך המרבי למוליכי החיבור של מגן ברקים (SPD) והיכן מחברים אותו?",
    back: "אורך כולל קצר מ-0.5 מטר (קצר וישר!), ומחובר לפני פחת 30mA כדי למנוע קפיצות שווא.",
    hint: "בזרם ברק השראות מוליך ארוך מוסיפה אלפי וולטים של מפל מתח.",
  },
  {
    id: "fc-ic-8",
    category: "interpretations",
    categoryLabel: "ועדת הפירושים",
    front: "מהן שתי דרישות הזמן העיקריות בבדיקת מפסק פחת 30mA תקין?",
    back: "ב-0.5×IΔn (15mA) אסור שיפעל | ב-1×IΔn (30mA) ניתוק ≤ 300ms | ב-5×IΔn (150mA) ניתוק ≤ 40ms.",
    hint: "זכור: חצי זרם = לא קופץ; זרם מלא = ≤300ms; פי 5 = ≤40ms.",
  },
  {
    id: "fc-ic-9",
    category: "interpretations",
    categoryLabel: "ועדת הפירושים",
    front: "מתי חובה להתקין מפסק שירות (מנתק מקומי) ננעל ליד מנוע חשמלי?",
    back: "כאשר לוח החשמל המזין אינו בטווח ראייה ישיר מהמנוע (למשל על גג או בחדר מכונות נפרד).",
    hint: "מונע הפעלה בשוגג בזמן עבודת תחזוקה על המנוע.",
  },
  {
    id: "fc-ic-10",
    category: "interpretations",
    categoryLabel: "ועדת הפירושים",
    front: "מדוע אסור להשתמש במא״ז AC רגיל כמנתק לצד ה-DC של מערכת סולארית (PV)?",
    back: "זרם DC אינו חוצה את האפס ולכן הקשת החשמלית אינה כבית — חובה מנתק DC ייעודי עם תאי כיבוי קשת.",
    hint: "ב-50Hz AC הזרם מתאפס 100 פעמים בשנייה; ב-DC הקשת מתמשכת וגורמת לשריפה.",
  },
  {
    id: "fc-ic-11",
    category: "interpretations",
    categoryLabel: "ועדת הפירושים",
    front: "מהי הגנת Anti-Islanding במתקן PV סולארי?",
    back: "ניתוק מיידי ואוטומטי של המהפך מהרשת ברגע שמתרחשת הפסקת חשמל ברשת חח״י.",
    hint: "מגן על עובדי חח״י המטפלים בקו מפני הזנה חוזרת לא צפויה.",
  },
  {
    id: "fc-ic-12",
    category: "interpretations",
    categoryLabel: "ועדת הפירושים",
    front: "מה תפקיד אות ה-PP (Proximity Pilot) בכבל טעינה לרכב חשמלי (Mode 3)?",
    back: "זיהוי חיבור הכבל וקידוד הזרם המקסימלי שהכבל מסוגל לשאת (באמצעות נגד בין PP ל-PE).",
    hint: "CP = תקשורת PWM וזרם העמדה; PP = זיהוי הכבל וכושר ההולכה שלו.",
  },
  {
    id: "fc-ic-13",
    category: "motors-ansi",
    categoryLabel: "מנועים, LSI ו-ANSI",
    front: "מדוע חובה נעילה הדדית (Interlock) בין מגען כוכב (KM2) למגען משולש (KM3)?",
    back: "אם שניהם ייסגרו יחד ייווצר קצר תלת-פאזי ישיר בין L1-L2-L3 דרך גשר הכוכב!",
    hint: "מבצעים גם נעילה חשמלית (מגעי NC מוצלבים) וגם נעילה מכנית + הפסקת 50ms.",
  },
  {
    id: "fc-ic-14",
    category: "motors-ansi",
    categoryLabel: "מנועים, LSI ו-ANSI",
    front: "איפה מחברים את מגע ההחזקה העצמית KM1 (13–14 NO) במעגל Start/Stop?",
    back: "במקביל ללחצן Start בלבד (אחרי לחצן Stop ואחרי מגע האוברלוד 95–96 NC).",
    hint: "אם תחבר אותו במקביל ל-Stop, לחצן העצירה לא יעבוד!",
  },
  {
    id: "fc-ic-15",
    category: "cables",
    categoryLabel: "כבלים, צבעים ומפל מתח",
    front: "כיצד מחברים לחצנים של תאורת חדר מדרגות עם ממסר צעד / אוטומט מדרגות?",
    back: "כל לחצני הקומות מחוברים במקביל זה לזה על מוליך הפאזה; האפס (N) מחובר רציף לנורות ולסליל.",
    hint: "חיבור בטור היה מחייב ללחוץ בכל הקומות באותו רגע!",
  },
  {
    id: "fc-ic-16",
    category: "tests",
    categoryLabel: "בדיקות מתקן ומגר",
    front: "מדוע מנתקים SPD וציוד אלקטרוני לפני בדיקת מגר (500V DC)?",
    back: "מתח 500V DC פורץ את ה-SPD (נותן קריאת בידוד כוזבת) ועלול להרוס כרטיסים אלקטרוניים.",
    hint: "אם המגר מראה קצר פתאומי בלוח חדש — בדוק אם שכחת לנתק את ה-SPD!",
  },

  // 8. Quick Exam Sketching Rules (+12 cards -> 60 TOTAL!)
  {
    id: "fc-sk-1",
    category: "sketching",
    categoryLabel: "כללי שרטוט מהיר",
    front: "בשאלות כוחות ושדות (חוק קולון), איך שרטוט של 3 שניות מונע טעות סימן?",
    back: "מציירים ציר, מטענים (+/−) וחצי שדה (יוצא מ-+ ונכנס ל-−) — ורואים בעין אם מחברים או מחסרים בלי להציב מינוס בנוסחה!",
    hint: "אף פעם לא מציבים מינוס ב-|q| — את הכיוון קובע רק החץ בשרטוט.",
  },
  {
    id: "fc-sk-2",
    category: "sketching",
    categoryLabel: "כללי שרטוט מהיר",
    front: "מה הדבר הראשון שמציירים בשאלת שיפור מקדם הספק (cos φ₁ ← cos φ₂)?",
    back: "משולש הספקים ישר-זווית עם בסיס אופקי קבוע P, וגובה שמתקצר מ-Q₁ ל-Q₂ ← רואים מיד Q_C = Q₁ − Q₂.",
    hint: "P הוא הבסיס הקבוע! הקבל מקטין רק את הגובה Q ואת היתר S.",
  },
  {
    id: "fc-sk-3",
    category: "sketching",
    categoryLabel: "כללי שרטוט מהיר",
    front: "איך משרטטים משולש עכבות RLC כך שלא נתבלבל בין סליל לקבל?",
    back: "R אופקי ימינה, X_L חץ כלפי מעלה (+), X_C חץ כלפי מטה (−), והיתר Z נסגר בפיתגורס.",
    hint: "חץ נטו למעלה = אופי השראתי; חץ נטו למטה = קיבולי; אפס = תהודה!",
  },
  {
    id: "fc-sk-4",
    category: "sketching",
    categoryLabel: "כללי שרטוט מהיר",
    front: "איך מציירים סכימה חד-קווית למפל מתח כדי לא לטעות בין מקדם 2 למקדם √3?",
    back: "מסמנים // (2 לוכסנים) לחד-פאזי ← מקדם 2 ומחלקים ב-230V; מסמנים /// (3 לוכסנים) לתלת-פאזי ← מקדם √3 ומחלקים ב-400V.",
    hint: "הלוכסנים על הקו פותרים את הטעות הכי נפוצה במפל מתח.",
  },
  {
    id: "fc-sk-5",
    category: "sketching",
    categoryLabel: "כללי שרטוט מהיר",
    front: "איך עוקבים בעיפרון אחר לולאת תקלה (LT) בשאלת TT מול איפוס?",
    back: "מתחילים משנאי חח״י ← פאזה L ← קצר X לגוף ← יורדים ל-PE/אדמה (R_E) ← חוזרים לשנאי (R_s) — כל הרכיבים בטור!",
    hint: "ב-TT האדמה (R_E + R_s) נכנסת בטור; באיפוס הלולאה מתכתית ונמוכה מאוד.",
  },
  {
    id: "fc-sk-6",
    category: "sketching",
    categoryLabel: "כללי שרטוט מהיר",
    front: "איך שרטוט של Y מול Δ חוסך בלבול היכן שמים √3?",
    back: "בציור Δ כל סליל יושב ישירות בין 2 פאזות (400V); בציור Y כל סליל יושב בין פאזה למרכז N (230V).",
    hint: "מהציור רואים מיד למה הספק משולש גדול פי 3 מכוכב (P_Δ = 3·P_Y).",
  },
  {
    id: "fc-sk-7",
    category: "sketching",
    categoryLabel: "כללי שרטוט מהיר",
    front: "מה הטריק המהיר בשרטוט מעגל DC ״מעורב״ (טורי + מקבילי)?",
    back: "מקיפים במסגרת מקווקוות את הקבוצה המקבילית, כותבים מעליה את R השקול שלה, ומקבלים מעגל טורי פשוט!",
    hint: "צמצום ויזואלי שלב-אחר-שלב מונע 90% מטעויות חיבור נגדים.",
  },
  {
    id: "fc-sk-8",
    category: "sketching",
    categoryLabel: "כללי שרטוט מהיר",
    front: "מה כותבים על השרטוט מיד בשלב 2 (עוד לפני הנוסחה)?",
    back: "את כל הנתונים כבר אחרי המרת SI (מטרים במקום ס״מ, שניות במקום דקות, אמפר במקום mA) + סימן שאלה על המבוקש.",
    hint: "אם כתבת 0.05m על השרטוט במקום 5cm, לא תיפול במלכודת היחידות!",
  },
  {
    id: "fc-sk-9",
    category: "sketching",
    categoryLabel: "כללי שרטוט מהיר",
    front: "בשרטוט חדר רטוב, אילו 3 מספרים רושמים מיד על החתך?",
    back: "גובה 2.25 מ׳ (קצה אזור 1 ו-2), רוחב 0.60 מ׳ (אזור 2), ועוד 2.40 מ׳ (אזור 3).",
    hint: "בלי מספרים על השרטוט קל להתבלבל בין 2.25 מ׳ גובה ל-2.40 מ׳ רוחב אזור 3.",
  },
  {
    id: "fc-sk-10",
    category: "sketching",
    categoryLabel: "כללי שרטוט מהיר",
    front: "איך משרטטים שאלת שנאי (יחס השנאה N₁/N₂) בלי להפוך מונה ומכנה?",
    back: "שני סלילים עם ליבה במרכז: צד שמאל (ראשוני: U₁, I₁, N₁) מול צד ימין (משני: U₂, I₂, N₂) — מתח ישר ליחס הליפופים וזרם הפוך!",
    hint: "מתח גבוה = זרם נמוך (כי S = U₁·I₁ = U₂·I₂ נשמר!).",
  },
  {
    id: "fc-sk-11",
    category: "sketching",
    categoryLabel: "כללי שרטוט מהיר",
    front: "מה מסמנים בשרטוט סולם של מעגל פיקוד (Ladder Diagram) כדי לאתר תקלות מהר?",
    back: "פאזה L למעלה, אפס N למטה, כל מגעי הניתוק NC (אוברלוד, חירום, Stop) בטור בראש הענף לפני ה-Start.",
    hint: "אם משהו מחובר מעל הפיצול — הוא שולט ועוצר את הכל!",
  },
  {
    id: "fc-sk-12",
    category: "sketching",
    categoryLabel: "כללי שרטוט מהיר",
    front: "מהי ״בדיקת 3 השניות״ שעושים בסוף השרטוט לפני שמחשבים במחשבון?",
    back: "בודקים סדר גודל וכיוון: האם הזרם יגדל או יקטן? האם ΔU% סביר (<5%)? האם הכוח משיכה או דחייה?",
    hint: "היגיון פיזיקלי על השרטוט תופס טעויות הקלדה במחשבון מיד!",
  },
];

export type FlashcardStatus = "new" | "review" | "mastered";

export type FlashcardsProgressState = {
  version: 1;
  statusById: Record<string, FlashcardStatus>;
  updatedAt: number;
};

export const FLASHCARDS_STORAGE_KEY = "sparky-flashcards-v1";

export function emptyFlashcardsProgress(): FlashcardsProgressState {
  return { version: 1, statusById: {}, updatedAt: 0 };
}

export function parseFlashcardsProgress(raw: string | null): FlashcardsProgressState {
  if (!raw) return emptyFlashcardsProgress();
  try {
    const parsed = JSON.parse(raw) as Partial<FlashcardsProgressState>;
    if (parsed.version !== 1 || !parsed.statusById || typeof parsed.statusById !== "object") {
      return emptyFlashcardsProgress();
    }
    const clean: Record<string, FlashcardStatus> = {};
    for (const [k, v] of Object.entries(parsed.statusById)) {
      if (v === "new" || v === "review" || v === "mastered") {
        clean[k] = v;
      }
    }
    return {
      version: 1,
      statusById: clean,
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0,
    };
  } catch {
    return emptyFlashcardsProgress();
  }
}

export function summarizeFlashcards(state: FlashcardsProgressState): {
  total: number;
  mastered: number;
  review: number;
  remaining: number;
  percentage: number;
} {
  const total = LICENSED_FLASHCARDS.length;
  let mastered = 0;
  let review = 0;
  for (const card of LICENSED_FLASHCARDS) {
    const st = state.statusById[card.id];
    if (st === "mastered") mastered += 1;
    else if (st === "review") review += 1;
  }
  const remaining = Math.max(0, total - mastered);
  const percentage = total === 0 ? 0 : Math.round((mastered / total) * 100);
  return { total, mastered, review, remaining, percentage };
}

/**
 * Orders a deck for spaced-repetition study: "review" cards first, then "new",
 * then "mastered" so struggling threshold values appear immediately.
 */
export function buildOrderedFlashcardDeck(
  state: FlashcardsProgressState,
  category: FlashcardCategoryId | "all" = "all",
): FlashcardItem[] {
  const filtered =
    category === "all"
      ? [...LICENSED_FLASHCARDS]
      : LICENSED_FLASHCARDS.filter((c) => c.category === category);

  const rank = (id: string): number => {
    const st = state.statusById[id] ?? "new";
    if (st === "review") return 0;
    if (st === "new") return 1;
    return 2;
  };

  return filtered.sort((a, b) => rank(a.id) - rank(b.id));
}
