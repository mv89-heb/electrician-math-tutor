export type CharacterId = "volt" | "ampere" | "ohm" | "capacitor" | "inductor" | "rcd";

export type ElectricCharacter = {
  id: CharacterId;
  symbol: string;
  nameHe: string;
  nicknameHe: string;
  emoji: string;
  color: string;
  bgSoft: string;
  roleHe: string;
  catchphraseHe: string;
};

export const ELECTRIC_CHARACTERS: ElectricCharacter[] = [
  {
    id: "volt",
    symbol: "U",
    nameHe: "וולט",
    nicknameHe: "הדוחף החזק",
    emoji: "💪",
    color: "#f59e0b",
    bgSoft: "#fffbeb",
    roleHe: "דוחף את האלקטרונים קדימה בתוך החוט — כמו לחץ מים בצינור.",
    catchphraseHe: "״ככל שאני דוחף חזק יותר — יותר חברים רצים קדימה!״",
  },
  {
    id: "ampere",
    symbol: "I",
    nameHe: "אמפר",
    nicknameHe: "הרץ המהיר",
    emoji: "🏃",
    color: "#0284c7",
    bgSoft: "#f0f9ff",
    roleHe: "כמות האלקטרונים שרצים בחוט בכל שנייה — הוא זה שמדליק את הנורה (או מחמם את הכבל!).",
    catchphraseHe: "״אני רץ מהר! רק תיזהרו לא להעמיס עליי יותר מדי בחוט דק!״",
  },
  {
    id: "ohm",
    symbol: "R",
    nameHe: "אוהם",
    nicknameHe: "השוער החונק",
    emoji: "🛑",
    color: "#e11d48",
    bgSoft: "#fff1f2",
    roleHe: "לוחץ על החוט ומפריע לאמפר לרוץ — ככל שאוהם גדול יותר, הזרם קטן יותר.",
    catchphraseHe: "״לא עוברים כל כך מהר! אני שומר שהנורה לא תישרף!״",
  },
  {
    id: "capacitor",
    symbol: "C",
    nameHe: "קבל",
    nicknameHe: "הדלי האוגר",
    emoji: "🪣",
    color: "#0d9488",
    bgSoft: "#f0fdfa",
    roleHe: "אוגר אנרגיה מהר, משחרר כשצריך, ובכוס הבירה של AC — הוא מוריד את הקצף (משפר cos φ)!",
    catchphraseHe: "״הזרם נכנס אליי ראשון — ורק אח״כ המתח עולה!״",
  },
  {
    id: "inductor",
    symbol: "L",
    nameHe: "סליל",
    nicknameHe: "הגלגל הכבד",
    emoji: "🎡",
    color: "#7c3aed",
    bgSoft: "#f5f3ff",
    roleHe: "שונא שינויים פתאומיים! כמו גלגל תנופה כבד — קודם דוחפים (מתח), ורק אח״כ הוא זז (זרם).",
    catchphraseHe: "״אל תאיצו בי! אני אוהב יציבות וקצב קבוע!״",
  },
  {
    id: "rcd",
    symbol: "RCD",
    nameHe: "פחת",
    nicknameHe: "השומר עם המאזניים",
    emoji: "🛡️",
    color: "#059669",
    bgSoft: "#ecfdf5",
    roleHe: "סופר כל אמפר שנכנס וכל אמפר שחוזר. אם ברחו 30mA לאדמה (דרך אדם!) — קופץ ומנתק מיד!",
    catchphraseHe: "״נכנס 10A וחזר רק 9.97A? שריקה! מנתק מיד ומציל חיים!״",
  },
];

export type MissionId =
  | "ohm-bulb"
  | "heat-cable"
  | "rcd-shower"
  | "beer-cosphi"
  | "star-delta-motor"
  | "bess-battery";

export type MissionBridgeQuiz = {
  questionHe: string;
  options: [string, string, string, string];
  correctIndex: number;
  sparkyWinHe: string;
  sparkyNudgeHe: string;
};

export type PlaygroundMission = {
  id: MissionId;
  order: number;
  emoji: string;
  titleHe: string;
  subtitleHe: string;
  goalHe: string;
  characters: CharacterId[];
  sparkyIntroHe: string;
  bridgeQuiz: MissionBridgeQuiz;
};

export const PLAYGROUND_MISSIONS: PlaygroundMission[] = [
  {
    id: "ohm-bulb",
    order: 1,
    emoji: "💡",
    titleHe: "הדלק את הנורה בלי לשרוף אותה!",
    subtitleHe: "חוק אוהם (וולט, אמפר ואוהם)",
    goalHe: "כוונו את וולט (U) ואוהם (R) כך שזרם אמפר (I) יהיה בדיוק בין 2.0A ל-3.0A — הנורה מאירה מושלם בלי להישרף!",
    characters: ["volt", "ampere", "ohm"],
    sparkyIntroHe: "שחקו חופשי עם הסליידרים! נסו אפילו לשרוף את הנורה בכוונה כדי לראות מה אוהם עושה 😉",
    bridgeQuiz: {
      questionHe: "ראיתם מה קרה כשאוהם לחץ חזק יותר? ועכשיו לשאלת מבחן אמיתית: מעגל ב-230V עם נגד 46Ω — כמה זרם זורם?",
      options: ["5 A", "10 A", "0.2 A", "184 A"],
      correctIndex: 0,
      sparkyWinHe: "בול!! 230 ÷ 46 = 5A. ראיתם? ברגע שמכירים את וולט ואוהם, הנוסחה נהיית משחק ילדים!",
      sparkyNudgeHe: "כמעט! זוכרים את אוּרִי? וולט (230) תמיד למעלה, ואוהם (46) למטה ← מחלקים 230 ב-46!",
    },
  },
  {
    id: "heat-cable",
    order: 2,
    emoji: "🔥",
    titleHe: "הצל את הכבל מהתחממות!",
    subtitleHe: "חוק ה-\"פי 4\" (P = I²·R) ושטח חתך",
    goalHe: "עומס הבית צורך 20A! בחרו כבל עבה מספיק או הורידו זרם כך שהפסד החום יישאר מתחת ל-25W והכבל יהיה ירוק ובטוח.",
    characters: ["ampere", "ohm"],
    sparkyIntroHe: "שימו לב לטריק: כשמכפילים את הזרם פי 2, החום קופץ פי 4! נסו להעלות זרם ולראות את הכבל מאדים!",
    bridgeQuiz: {
      questionHe: "שאלת זהב שחוזרת בכל מבחן: אם הזרם בכבל הוכפל פי 2, פי כמה גדלים הפסדי החום בכבל?",
      options: ["פי 2", "פי 4", "פי 8", "לא משתנים"],
      correctIndex: 1,
      sparkyWinHe: "אלופים!! P = I²·R ← שתיים בריבוע זה 4! עכשיו לא תיפלו על זה לעולם.",
      sparkyNudgeHe: "חצי שנייה מחשבה: חום הוא I כפול I (בריבוע!). אז 2 × 2 = ?",
    },
  },
  {
    id: "rcd-shower",
    order: 3,
    emoji: "🛡️",
    titleHe: "הצל את האיש במקלחת!",
    subtitleHe: "ממסר פחת (30mA) והגנה בפני חישמול",
    goalHe: "העלו את זליגת המים עד שתראו מתי פחת השומר קופץ (מעל 30mA), ובחרו הגנה נכונה כדי להחזיר את הבית לבטוח!",
    characters: ["rcd", "ampere"],
    sparkyIntroHe: "פחת יושב עם מאזניים: כל אמפר שיוצא חייב לחזור! תראו מה קורה כש-35mA בורחים לאדמה...",
    bridgeQuiz: {
      questionHe: "בבדיקת ממסר פחת 30mA תקין: מה חייב לקרות כשמזרימים חצי זרם (15mA) לעומת זרם מלא (30mA)?",
      options: [
        "ב-15mA לא קופץ, וב-30mA חייב לקפוץ!",
        "חייב לקפוץ כבר ב-5mA",
        "קופץ רק אם הזרם מגיע ל-300mA",
        "קופץ רק אם אין הארקה",
      ],
      correctIndex: 0,
      sparkyWinHe: "מדויק!! חצי זרם = לא קופץ (כדי שלא יהיו קפיצות שווא), זרם מלא = חייב לקפוץ ולהציל חיים!",
      sparkyNudgeHe: "רמז מספארקי: פחת של 30mA לא אמור לקפוץ מכל שטות קטנה (חצי זרם), אבל בזרם המלא הוא חייב לנתק!",
    },
  },
  {
    id: "beer-cosphi",
    order: 4,
    emoji: "🍺",
    titleHe: "הורד את הקצף מהבירה!",
    subtitleHe: "שיפור גורם הספק (cos φ) בעזרת קבל",
    goalHe: "המפעל שותה 60kW בירה עם המון קצף (cos φ = 0.65)! הוסיפו קבל-דלי (kVAr) עד שהקצף יורד ו-cos φ מגיע לפחות ל-0.92!",
    characters: ["capacitor", "inductor"],
    sparkyIntroHe: "מנועים (סלילים) יוצרים מלא קצף מיותר בכוס. קבל-דלי שואב את הקצף ומפנה מקום בכבלים!",
    bridgeQuiz: {
      questionHe: "מפעל מתקין סוללת קבלים לשיפור cos φ מ-0.7 ל-0.95. מה קורה לזרם שזורם בכבל ההזנה הראשי?",
      options: [
        "הזרם יורד והכבל עובד קר ויעיל יותר",
        "הזרם עולה פי 2",
        "ההספק הפעיל (P) נעלם",
        "התדר עולה ל-100Hz",
      ],
      correctIndex: 0,
      sparkyWinHe: "פצצה!! פחות קצף בכוס = פחות זרם מבוזבז בכבלים, פחות הפסדי חום ובלי קנס מחברת החשמל!",
      sparkyNudgeHe: "תזכרו את כוס הבירה: כשמורידים קצף מיותר, הכבל סוחב פחות עומס כולל — אז הזרם יורד או עולה?",
    },
  },
  {
    id: "star-delta-motor",
    order: 5,
    emoji: "⚙️",
    titleHe: "התנע מנוע כבד בלי להקפיץ את הלוח!",
    subtitleHe: "כוכב (Y) מול משולש (Δ) — פי 3!",
    goalHe: "התחילו בהתנעה עדינה בכוכב (Y) כדי להגיע ל-80% מהירות בלי להקפיץ את המא״ז, ואז העבירו למשולש (Δ) לעבודה מלאה (פי 3 כוח)!",
    characters: ["volt", "ampere", "inductor"],
    sparkyIntroHe: "אם מתניעים ישר במשולש — זרם ההתנעה קופץ פי 3 ומקפיץ את המפסק! תנסו ותראו בעצמכם 😄",
    bridgeQuiz: {
      questionHe: "שאלת 8.1 קלאסית: מנוע 100A מותנע בכוכב-משולש, והממסר התרמי מותקן על ענף הפאזה (בטור לסליל). לאיזה זרם מכיילים אותו?",
      options: ["100 A", "58 A (כלומר 100 ÷ √3)", "173 A", "33 A"],
      correctIndex: 1,
      sparkyWinHe: "אש!! במשולש זרם הקו מתפצל לשני סלילים ← בכל סליל זורם רק 58% (100 ÷ 1.73 = 58A)!",
      sparkyNudgeHe: "זוכרים את השטיק? בתוך ענף הסליל במשולש זורם רק חלק מהזרם: מחלקים ב-1.73 (√3)!",
    },
  },
  {
    id: "bess-battery",
    order: 6,
    emoji: "🔋",
    titleHe: "נהל סוללת ענק BESS (חדש 8.1!)",
    subtitleHe: "קצב פריקה C-rate וזמן עבודה",
    goalHe: "יש לכם סוללת 100 kWh. כוונו את קצב ה-C-rate כך שהסוללה תספק בדיוק 50 kW ותחזיק שעתיים שלמות!",
    characters: ["capacitor", "volt"],
    sparkyIntroHe: "הסוד של C-rate הכי קל בעולם: שעות עבודה = 1 חלקי C! תשחקו עם הסליידר ותראו את השעון קופץ!",
    bridgeQuiz: {
      questionHe: "שאלה 1094/1097 במאגר 8.1: סוללת אגירה (BESS) של 200 kWh פועלת בקצב פריקה 0.5C. מה ההספק וכמה זמן תחזיק?",
      options: [
        "100 kW למשך שעתיים",
        "400 kW למשך חצי שעה",
        "50 kW למשך 4 שעות",
        "200 kW למשך שעה אחת",
      ],
      correctIndex: 0,
      sparkyWinHe: "מדהים!! 200 × 0.5 = 100 kW, והזמן הוא 1 ÷ 0.5 = שעתיים! תראו איך שאלה חדשה של 8.1 נפתרת ב-3 שניות.",
      sparkyNudgeHe: "טיפ מספארקי: הספק = קיבולת × C (כלומר 200 × 0.5), וזמן = 1 ÷ C (כלומר 1 ÷ 0.5)!",
    },
  },
];

export const PLAYGROUND_STORAGE_KEY = "sparky-playground-progress-v1";
export const PLAYGROUND_EVENT = "sparky-playground-progress-change";

export type PlaygroundProgress = {
  completedMissionIds: MissionId[];
  solvedBridgeIds: MissionId[];
};

export const EMPTY_PLAYGROUND_PROGRESS: PlaygroundProgress = {
  completedMissionIds: [],
  solvedBridgeIds: [],
};

export function parsePlaygroundProgress(raw: string | null): PlaygroundProgress {
  if (!raw) return EMPTY_PLAYGROUND_PROGRESS;
  try {
    const parsed = JSON.parse(raw) as Partial<PlaygroundProgress>;
    const valid = new Set<MissionId>(PLAYGROUND_MISSIONS.map((m) => m.id));
    const completedMissionIds = Array.isArray(parsed.completedMissionIds)
      ? parsed.completedMissionIds.filter((id): id is MissionId => valid.has(id as MissionId))
      : [];
    const solvedBridgeIds = Array.isArray(parsed.solvedBridgeIds)
      ? parsed.solvedBridgeIds.filter((id): id is MissionId => valid.has(id as MissionId))
      : [];
    return {
      completedMissionIds: [...new Set(completedMissionIds)],
      solvedBridgeIds: [...new Set(solvedBridgeIds)],
    };
  } catch {
    return EMPTY_PLAYGROUND_PROGRESS;
  }
}

export function evaluateOhmMission(voltage: number, resistance: number) {
  const current = voltage / Math.max(1, resistance);
  if (current < 1.95) {
    return {
      current,
      status: "low" as const,
      sparkyHe: `עדיין חלש מדי (${current.toFixed(1)}A) — הנורה בקושי דולקת! תן לוולט לדחוף יותר או שחרר קצת את אוהם.`,
    };
  }
  if (current > 3.05) {
    return {
      current,
      status: "burnt" as const,
      sparkyHe: `אופס! ${current.toFixed(1)}A זה חזק מדי והנורה נשרפה 💥! תבקש מאוהם ללחוץ יותר על הצינור או תוריד קצת וולט.`,
    };
  }
  return {
    current,
    status: "win" as const,
    sparkyHe: `יש!! ${current.toFixed(2)}A — אור מושלם! וולט ואוהם באיזון מנצח 🎉`,
  };
}

export function evaluateHeatMission(current: number, areaMm2: number) {
  // 25m copper twin cable (loop length = 50m), rho = 0.0175
  const rCable = (0.0175 * 50) / Math.max(0.5, areaMm2);
  const wattsLost = current * current * rCable;
  const safe = wattsLost <= 25;
  return {
    rCable,
    wattsLost,
    safe,
    sparkyHe: safe
      ? `מעולה!! רק ${wattsLost.toFixed(1)}W חום — הכבל קריר ובטוח לחלוטין! ❄️`
      : `חם מדי!! ${wattsLost.toFixed(0)}W חום בכבל 🔥 (זוכרים? I²×R!). עבו את הכבל או הורידו זרם מתחת ל-25W!`,
  };
}

export function evaluateCosPhiMission(pKw: number, capKvar: number) {
  // Initial cosPhi = 0.65 -> tanPhi1 ≈ 1.169
  const qInitial = pKw * 1.169;
  const qNet = Math.max(0, qInitial - capKvar);
  const sKva = Math.hypot(pKw, qNet);
  const cosPhi = sKva > 0 ? pKw / sKva : 1;
  const win = cosPhi >= 0.92;
  return {
    qInitial,
    qNet,
    sKva,
    cosPhi,
    win,
    sparkyHe: win
      ? `לחיים!! הורדת את הקצף ל-cos φ = ${cosPhi.toFixed(2)}! חברת החשמל מרוצה והכבל עובד קל 🍺✨`
      : `עדיין יש הרבה קצף (cos φ = ${cosPhi.toFixed(2)}). תוסיף עוד קצת קבל-דלי עד שנגיע ל-0.92!`,
  };
}

export function evaluateBessMission(capacityKwh: number, cRate: number) {
  const powerKw = capacityKwh * cRate;
  const hours = cRate > 0 ? 1 / cRate : 0;
  const win = Math.abs(powerKw - 50) < 0.5 && Math.abs(hours - 2) < 0.05;
  return {
    powerKw,
    hours,
    win,
    sparkyHe: win
      ? `בול פגיעה!! 0.5C = 50 kW למשך שעתיים שלמות! 🔋🎉`
      : `כרגע: ${powerKw.toFixed(0)} kW למשך ${hours.toFixed(2)} שעות. טיפ: זמן = 1 ÷ C, אנחנו רוצים שעתיים!`,
  };
}
