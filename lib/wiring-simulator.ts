/* =========================================================================
   PRACTICAL ISRAELI WIRING SIMULATOR ENGINE (לוח דירתי, דוד דו-קוטבי ומנוע 3~)
   Pure deterministic circuit evaluator using Israeli standard conductor colors:
     L1 Brown (#92400e), L2 Orange (#f97316), L3 Black (#334155),
     N Blue (#2563eb), PE Yellow-Green (#eab308).
   ========================================================================= */

export type WiringScenarioId =
  | "home-rcd-socket"
  | "boiler-dp"
  | "three-phase-motor"
  | "contactor-start-stop"
  | "star-delta-starter"
  | "staircase-impulse"
  | "panel-spd-type-a";

export type WireColorId = "L1-brown" | "L2-orange" | "L3-black" | "N-blue" | "PE-yellow-green";

export type WireSpec = {
  id: WireColorId;
  label: string;
  hex: string;
  stripeHex?: string;
};

export const ISRAELI_WIRE_COLORS: Record<WireColorId, WireSpec> = {
  "L1-brown": { id: "L1-brown", label: "L1 חום (פאזה)", hex: "#92400e" },
  "L2-orange": { id: "L2-orange", label: "L2 כתום (פאזה 2)", hex: "#f97316" },
  "L3-black": { id: "L3-black", label: "L3 שחור (פאזה 3)", hex: "#334155" },
  "N-blue": { id: "N-blue", label: "N כחול (אפס)", hex: "#2563eb" },
  "PE-yellow-green": {
    id: "PE-yellow-green",
    label: "PE צהוב-ירוק (הארקה)",
    hex: "#eab308",
    stripeHex: "#16a34a",
  },
};

export type WiringConnectionSlot = {
  id: string;
  label: string;
  options: { id: string; label: string; wireColor: WireColorId }[];
  correctOptionId: string;
};

export type WiringScenarioDef = {
  id: WiringScenarioId;
  title: string;
  subtitle: string;
  regulationRef: string;
  slots: WiringConnectionSlot[];
  defaultSelections: Record<string, string>;
  commonFaultSelections: Record<string, string>;
};

export const WIRING_SCENARIOS: readonly WiringScenarioDef[] = [
  {
    id: "home-rcd-socket",
    title: "1. חיווט לוח דירתי חד-פאזי (ראשי → פחת 30mA → מא״ז 16A → שקע)",
    subtitle: "חבר נכון את פאזת השקע, מוליך האפס (אחרי הפחת!) ואת מוליך ההארקה מפס PE.",
    regulationRef: "תקנות החשמל — לוחות ומעגלים סופיים (צבעים תקניים ופחת 30mA)",
    slots: [
      {
        id: "socket-L",
        label: "הדק פאזה בשקע (L)",
        options: [
          { id: "from-mcb", label: "מיציאת מא״ז C16A (חום)", wireColor: "L1-brown" },
          { id: "from-n-bar", label: "מפס האפס N (כחול — שגוי!)", wireColor: "N-blue" },
          { id: "direct-main", label: "ישירות לפני הפחת (עוקף פחת!)", wireColor: "L1-brown" },
        ],
        correctOptionId: "from-mcb",
      },
      {
        id: "socket-N",
        label: "הדק אפס בשקע (N)",
        options: [
          { id: "from-rcd-n", label: "מפס אפס אחרי הפחת (כחול)", wireColor: "N-blue" },
          { id: "before-rcd-n", label: "מפס אפס לפני הפחת (יקפיץ פחת!)", wireColor: "N-blue" },
          { id: "from-mcb-short", label: "מיציאת מא״ז C16A (קצר ישיר!)", wireColor: "L1-brown" },
        ],
        correctOptionId: "from-rcd-n",
      },
      {
        id: "socket-PE",
        label: "הדק הארקה בשקע (PE)",
        options: [
          { id: "from-pe-bar", label: "מפס הארקות ראשי PE (צהוב-ירוק)", wireColor: "PE-yellow-green" },
          { id: "disconnected", label: "לא מחובר (נתק הארקה מסוכן!)", wireColor: "PE-yellow-green" },
          { id: "bridge-n", label: "מגושר לאפס בשקע (איפוס אסור בשקע!)", wireColor: "N-blue" },
        ],
        correctOptionId: "from-pe-bar",
      },
    ],
    defaultSelections: {
      "socket-L": "from-mcb",
      "socket-N": "from-rcd-n",
      "socket-PE": "from-pe-bar",
    },
    commonFaultSelections: {
      "socket-L": "from-mcb",
      "socket-N": "before-rcd-n",
      "socket-PE": "from-pe-bar",
    },
  },
  {
    id: "boiler-dp",
    title: "2. חיווט דוד חימום מים עם מפסק דו-קוטבי (DP)",
    subtitle: "ודא שהמפסק מנתק בו-זמנית גם פאזה (L) וגם אפס (N), ושגוף הדוד מאורק ישירות.",
    regulationRef: "תקנות החשמל — מתקן חימום מים (ניתוק דו-קוטבי + פחת 30mA)",
    slots: [
      {
        id: "boiler-L",
        label: "הזנת פאזה לגוף החימום (L)",
        options: [
          { id: "dp-L", label: "דרך קוטב 1 במפסק דו-קוטבי (חום)", wireColor: "L1-brown" },
          { id: "direct-L", label: "ישירות מהמא״ז בלי מפסק (אסור!)", wireColor: "L1-brown" },
        ],
        correctOptionId: "dp-L",
      },
      {
        id: "boiler-N",
        label: "הזנת אפס לגוף החימום (N)",
        options: [
          { id: "dp-N", label: "דרך קוטב 2 במפסק דו-קוטבי (כחול)", wireColor: "N-blue" },
          { id: "bypass-N", label: "ישירות מפס האפס (מפסק חד-קוטבי — לא תקני!)", wireColor: "N-blue" },
        ],
        correctOptionId: "dp-N",
      },
      {
        id: "boiler-PE",
        label: "הארקת גוף הדוד המתכתי (PE)",
        options: [
          { id: "pe-direct", label: "מוליך צהוב-ירוק רציף מפס PE (ללא ניתוק במפסק)", wireColor: "PE-yellow-green" },
          { id: "pe-switched", label: "דרך מפסק הדוד (אסור לנתק הארקה!)", wireColor: "PE-yellow-green" },
        ],
        correctOptionId: "pe-direct",
      },
    ],
    defaultSelections: {
      "boiler-L": "dp-L",
      "boiler-N": "dp-N",
      "boiler-PE": "pe-direct",
    },
    commonFaultSelections: {
      "boiler-L": "dp-L",
      "boiler-N": "bypass-N",
      "boiler-PE": "pe-direct",
    },
  },
  {
    id: "three-phase-motor",
    title: "3. חיווט מנוע השראה תלת-פאזי (L1/L2/L3 + PE) והיפוך כיוון סיבוב",
    subtitle: "חבר את 3 הפאזות להדקי U/V/W, ונסה להחליף בין שתי פאזות כדי להפוך את כיוון הסיבוב!",
    regulationRef: "מכונות חשמל — שדה מגנטי מסתובב והארקת גוף מנוע",
    slots: [
      {
        id: "motor-U",
        label: "הדק U במנוע",
        options: [
          { id: "L1", label: "פאזה L1 (חום)", wireColor: "L1-brown" },
          { id: "L2", label: "פאזה L2 (כתום)", wireColor: "L2-orange" },
        ],
        correctOptionId: "L1",
      },
      {
        id: "motor-V",
        label: "הדק V במנוע",
        options: [
          { id: "L2", label: "פאזה L2 (כתום)", wireColor: "L2-orange" },
          { id: "L1", label: "פאזה L1 (חום)", wireColor: "L1-brown" },
        ],
        correctOptionId: "L2",
      },
      {
        id: "motor-W",
        label: "הדק W במנוע",
        options: [
          { id: "L3", label: "פאזה L3 (שחור)", wireColor: "L3-black" },
          { id: "open", label: "מנותק (עבודה על 2 פאזות — יישרף!)", wireColor: "L3-black" },
        ],
        correctOptionId: "L3",
      },
      {
        id: "motor-PE",
        label: "הארקת שלדת המנוע (PE)",
        options: [
          { id: "pe-ok", label: "מוליך הארקה צהוב-ירוק לשלדה", wireColor: "PE-yellow-green" },
          { id: "pe-missing", label: "ללא הארקה (סכנת חישמול!)", wireColor: "PE-yellow-green" },
        ],
        correctOptionId: "pe-ok",
      },
    ],
    defaultSelections: {
      "motor-U": "L1",
      "motor-V": "L2",
      "motor-W": "L3",
      "motor-PE": "pe-ok",
    },
    commonFaultSelections: {
      "motor-U": "L2",
      "motor-V": "L1",
      "motor-W": "L3",
      "motor-PE": "pe-ok",
    },
  },
  {
    id: "contactor-start-stop",
    title: "4. מעגל פיקוד קונטקטור (Start / Stop + החזקה עצמית + אוברלוד)",
    subtitle: "חבר נכון את הגנת העומס התרמית (OL 95–96), לחצן העצירה (Stop) ומגע ההחזקה העצמית (KM1 13–14).",
    regulationRef: "פיקוד ובקרה — מעגל החזקה עצמית והגנת עומס יתר תרמית (ANSI 49)",
    slots: [
      {
        id: "ctrl-ol",
        label: "מגע אוברלוד תרמי (OL)",
        options: [
          { id: "ol-nc-series", label: "מגע NC (95–96) בטור בראש מעגל הפיקוד", wireColor: "L1-brown" },
          { id: "ol-bypassed", label: "מגושר / עוקף את 95–96 (אין הגנה למנוע!)", wireColor: "L1-brown" },
        ],
        correctOptionId: "ol-nc-series",
      },
      {
        id: "ctrl-latch",
        label: "מגע עזר להחזקה עצמית (KM1 13–14 NO)",
        options: [
          { id: "parallel-start-only", label: "במקביל ללחצן Start בלבד (אחרי Stop)", wireColor: "L2-orange" },
          { id: "parallel-stop-start", label: "במקביל ל-Stop ול-Start יחד (Stop לא יעצור!)", wireColor: "L2-orange" },
          { id: "no-latch", label: "לא מחובר (המנוע יעבוד רק בזמן לחיצה)", wireColor: "L3-black" },
        ],
        correctOptionId: "parallel-start-only",
      },
      {
        id: "ctrl-coil-n",
        label: "הדק A2 של סליל הקונטקטור KM1",
        options: [
          { id: "coil-to-n", label: "למוליך האפס N (כחול — סוגר מעגל 230V)", wireColor: "N-blue" },
          { id: "coil-to-pe", label: "לפס ההארקה PE (אסור! יקפיץ פחת!)", wireColor: "PE-yellow-green" },
        ],
        correctOptionId: "coil-to-n",
      },
    ],
    defaultSelections: {
      "ctrl-ol": "ol-nc-series",
      "ctrl-latch": "parallel-start-only",
      "ctrl-coil-n": "coil-to-n",
    },
    commonFaultSelections: {
      "ctrl-ol": "ol-nc-series",
      "ctrl-latch": "parallel-stop-start",
      "ctrl-coil-n": "coil-to-n",
    },
  },
  {
    id: "star-delta-starter",
    title: "5. התנעת מנוע כוכב-משולש (Y/Δ) עם נעילה הדדית (Interlock)",
    subtitle: "ודא נעילה חשמלית בין מגען הכוכב (KM2) למגען המשולש (KM3) וחיבור טיימר השהיה למניעת קצר בין-פאזי!",
    regulationRef: "מכונות חשמל — התנעת Y/Δ (הפחתת זרם ומומנט התנעה פי 3)",
    slots: [
      {
        id: "yd-interlock",
        label: "נעילה חשמלית הדדית בין KM2 (כוכב) ל-KM3 (משולש)",
        options: [
          { id: "interlock-nc", label: "מגעי עזר NC מוצלבים בטור לסלילי KM2 ו-KM3", wireColor: "L2-orange" },
          { id: "no-interlock", label: "ללא נעילה הדדית (סכנת כניסה במקביל = קצר!)", wireColor: "L1-brown" },
        ],
        correctOptionId: "interlock-nc",
      },
      {
        id: "yd-timer",
        label: "מגע טיימר החלפה T1 (כוכב ← משולש)",
        options: [
          { id: "timer-delay", label: "השהיה 5–8 שניות + הפסקת מעבר 50ms לפני Δ", wireColor: "L1-brown" },
          { id: "timer-instant", label: "מיידי ללא השהיה (מתחיל ישר במשולש — זרם התנעה מלא)", wireColor: "L3-black" },
        ],
        correctOptionId: "timer-delay",
      },
      {
        id: "yd-pe",
        label: "הארקת המנוע וגוף הלוח (PE)",
        options: [
          { id: "yd-pe-ok", label: "מוליך PE רציף לשלדת המנוע ולדלת הלוח", wireColor: "PE-yellow-green" },
          { id: "yd-pe-open", label: "ללא הארקה לשלדת המנוע", wireColor: "PE-yellow-green" },
        ],
        correctOptionId: "yd-pe-ok",
      },
    ],
    defaultSelections: {
      "yd-interlock": "interlock-nc",
      "yd-timer": "timer-delay",
      "yd-pe": "yd-pe-ok",
    },
    commonFaultSelections: {
      "yd-interlock": "no-interlock",
      "yd-timer": "timer-delay",
      "yd-pe": "yd-pe-ok",
    },
  },
  {
    id: "staircase-impulse",
    title: "6. תאורת חדר מדרגות — ממסר צעד / אוטומט מדרגות",
    subtitle: "חבר את לחצני הקומות במקביל להדק הפיקוד, את יציאת הנורות (L') ואת האפס ישירות לנורות ולממסר.",
    regulationRef: "מתקני תאורה — פיקוד ממסר צעד (Impulse Relay) וחיבור לחצנים במקביל",
    slots: [
      {
        id: "stair-buttons",
        label: "חיבור לחצני הקומות (1, 2, 3)",
        options: [
          { id: "btn-parallel", label: "במקביל זה לזה בין פאזה L להדק פיקוד A1", wireColor: "L2-orange" },
          { id: "btn-series", label: "בטור זה לזה (שגוי — צריך ללחוץ ב-3 קומות יחד!)", wireColor: "L2-orange" },
        ],
        correctOptionId: "btn-parallel",
      },
      {
        id: "stair-lamp-L",
        label: "הזנת פאזה חוזרת לנורות המדרגות (L')",
        options: [
          { id: "from-relay-out", label: "מיציאת מגע הממסר (הדק 2 / L') אל הנורות", wireColor: "L1-brown" },
          { id: "direct-phase", label: "מפאזה קבועה ישירות (האור יישאר דולק תמיד!)", wireColor: "L1-brown" },
        ],
        correctOptionId: "from-relay-out",
      },
      {
        id: "stair-N",
        label: "חיבור מוליך האפס (N)",
        options: [
          { id: "n-direct", label: "ישירות לנורות ולהדק A2 של הממסר (כחול)", wireColor: "N-blue" },
          { id: "n-switched", label: "ממותג דרך לחצן הקומה (לא תקני ומסוכן!)", wireColor: "N-blue" },
        ],
        correctOptionId: "n-direct",
      },
    ],
    defaultSelections: {
      "stair-buttons": "btn-parallel",
      "stair-lamp-L": "from-relay-out",
      "stair-N": "n-direct",
    },
    commonFaultSelections: {
      "stair-buttons": "btn-series",
      "stair-lamp-L": "from-relay-out",
      "stair-N": "n-direct",
    },
  },
  {
    id: "panel-spd-type-a",
    title: "7. לוח תלת-פאזי עם מגן ברקים (SPD Type 1+2) ופחת סוג A",
    subtitle: "חבר את מגן מתח היתר (SPD) לפני הפחת עם מבטח גיבוי ומוליכי חיבור קצרים (≤ 0.5 מ׳) לפס PE!",
    regulationRef: "תקנות החשמל — הגנה בפני מתחי יתר (SPD) וכלל אורך מוליכים ≤ 0.5 מ׳",
    slots: [
      {
        id: "spd-location",
        label: "מיקום חיבור ה-SPD ביחס למפסק המגן (פחת)",
        options: [
          { id: "before-rcd", label: "במקביל להזנה לפני הפחת (מונע ניתוקי שווא בסופת ברקים)", wireColor: "L1-brown" },
          { id: "after-rcd", label: "אחרי פחת 30mA (זרם הברק ל-PE יקפיץ את הפחת!)", wireColor: "L1-brown" },
        ],
        correctOptionId: "before-rcd",
      },
      {
        id: "spd-lead-len",
        label: "אורך מוליכי החיבור של ה-SPD לפאזה ולפס PE",
        options: [
          { id: "lead-short", label: "קצר וישר ככל האפשר (סה״כ ≤ 0.5 מטר, שטח חתך ≥ 6–16 ממ״ר)", wireColor: "PE-yellow-green" },
          { id: "lead-long", label: "ארוך ומפותל (1.8 מטר — מפל מתח השראתי יהרוס את ההגנה!)", wireColor: "PE-yellow-green" },
        ],
        correctOptionId: "lead-short",
      },
      {
        id: "spd-backup",
        label: "הגנת גיבוי ל-SPD (Backup Fuse / MCB)",
        options: [
          { id: "backup-ok", label: "מחובר דרך מבטח גיבוי מתאים לפי הוראות היצרן", wireColor: "L3-black" },
          { id: "backup-none", label: "ללא מבטח גיבוי מתאים על הזנה של 160A (סכנת שריפה בכשל!)", wireColor: "L3-black" },
        ],
        correctOptionId: "backup-ok",
      },
    ],
    defaultSelections: {
      "spd-location": "before-rcd",
      "spd-lead-len": "lead-short",
      "spd-backup": "backup-ok",
    },
    commonFaultSelections: {
      "spd-location": "after-rcd",
      "spd-lead-len": "lead-short",
      "spd-backup": "backup-ok",
    },
  },
];

export type WiringVerdictStatus = "ok-cw" | "ok-ccw" | "rcd-trip" | "short-circuit" | "safety-fault";

export type WiringEvaluation = {
  status: WiringVerdictStatus;
  passed: boolean;
  headline: string;
  diagnosis: string;
  motorDirection?: "cw" | "ccw" | "stopped";
};

export function evaluateWiringScenario(
  scenarioId: WiringScenarioId,
  selections: Record<string, string>,
): WiringEvaluation {
  if (scenarioId === "home-rcd-socket") {
    const l = selections["socket-L"];
    const n = selections["socket-N"];
    const pe = selections["socket-PE"];

    if (l === "from-mcb" && n === "from-mcb-short") {
      return {
        status: "short-circuit",
        passed: false,
        headline: "💥 קצר ישיר! המא״ז C16A קפץ מיידית",
        diagnosis: "חיברת גם את הדק L וגם את הדק N ליציאת המא״ז. יש לחבר את N לפס האפס שאחרי הפחת (מוליך כחול).",
      };
    }
    if (l === "from-n-bar") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "⚠️ אין מתח בשקע — פאזה חוברה לפס האפס",
        diagnosis: "הדק הפאזה (L) בשקע חייב להגיע מיציאת מא״ז C16A (מוליך חום) ולא מפס האפס.",
      };
    }
    if (n === "before-rcd-n" || l === "direct-main") {
      return {
        status: "rcd-trip",
        passed: false,
        headline: "⚡ מפסק המגן (פחת 30mA) קפץ מיד עם חיבור עומס!",
        diagnosis:
          "הזרם שנכנס דרך הפאזה אינו חוזר דרך אותו פחת (כי האפס או הפאזה עקפו את הפחת) ← הפרש זרמים > 30mA והפחת מנתק!",
      };
    }
    if (pe === "bridge-n") {
      return {
        status: "rcd-trip",
        passed: false,
        headline: "⛔ תקלה חמורה: איפוס מקומי בשקע אסור ומקפיץ פחת!",
        diagnosis:
          "אסור בהחלט לגשר בין אפס להארקה בתוך שקע או אחרי מפסק המגן! חלק מהזרם בורח להארקה והפחת קופץ + סכנת חישמול.",
      };
    }
    if (pe === "disconnected") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "⛔ ליקוי בטיחות חמור: שקע ללא הארקה (PE מנותק)",
        diagnosis: "השקע עובד אך חסר הגנה בפני חישמול. חובה לחבר מוליך צהוב-ירוק רציף מפס ההארקות בלוח.",
      };
    }
    return {
      status: "ok-cw",
      passed: true,
      headline: "✅ חיווט תקני ומאושר! 230V יציב ומוגן פחת 30mA",
      diagnosis: "פאזה חומה מהמא״ז, אפס כחול אחרי הפחת והארקה צהוב-ירוק מפס PE — עומד במלואו בתקנות החשמל.",
    };
  }

  if (scenarioId === "boiler-dp") {
    const l = selections["boiler-L"];
    const n = selections["boiler-N"];
    const pe = selections["boiler-PE"];

    if (pe === "pe-switched") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "⛔ אסור בהחלט לנתק מוליך הארקה (PE) דרך מפסק!",
        diagnosis: "מוליך הארקה (צהוב-ירוק) חייב להיות רציף תמיד מפס ההארקות אל גוף הדוד — לעולם לא ממתגים הארקה.",
      };
    }
    if (l === "direct-L") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "⛔ ליקוי: הדוד מוזן ישירות ללא מפסק ניתוק",
        diagnosis: "חובה להעביר את פאזת ההזנה דרך קוטב 1 של מפסק דו-קוטבי תקני עם נורת ביקורת.",
      };
    }
    if (n === "bypass-N") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "⚠️ לא תקני: מפסק חד-קוטבי (האפס לא מנותק!)",
        diagnosis:
          "לפי תקנות החשמל בישראל, לדוד חימום מים חובה להתקין מפסק דו-קוטבי (DP) המנתק גם את הפאזה וגם את האפס בו-זמנית.",
      };
    }
    return {
      status: "ok-cw",
      passed: true,
      headline: "✅ חיווט דוד תקני! ניתוק דו-קוטבי (L + N) והארקה רציפה",
      diagnosis: "המפסק מנתק פאזה ואפס יחד, והארקת גוף הדוד מחוברת רציף לפס PE ללא מיתוג.",
    };
  }

  if (scenarioId === "three-phase-motor") {
    const u = selections["motor-U"];
    const v = selections["motor-V"];
    const w = selections["motor-W"];
    const pe = selections["motor-PE"];

    if (pe === "pe-missing") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "⛔ סכנת חישמול: שלדת המנוע אינה מאורקת!",
        diagnosis: "אסור להפעיל מנוע מתכתי ללא מוליך הארקה צהוב-ירוק המחובר לשלדה.",
        motorDirection: "stopped",
      };
    }
    if (w === "open") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "🔥 תקלת חוסר פאזה (Single Phasing) — המנוע יתחמם ויישרף!",
        diagnosis: "הדק W מנותק! המנוע מנסה לעבוד על 2 פאזות בלבד וההגנה התרמית (ANSI 49) חייבת לנתק אותו.",
        motorDirection: "stopped",
      };
    }
    if (u === v) {
      return {
        status: "short-circuit",
        passed: false,
        headline: "⚠️ אותה פאזה חוברה לשני הדקים — אין שדה מסתובב תקין",
        diagnosis: "חובה להזין 3 פאזות שונות (L1, L2, L3) להדקי U, V, W. בחר פאזות שונות ל-U ול-V.",
        motorDirection: "stopped",
      };
    }
    if (u === "L2" && v === "L1" && w === "L3") {
      return {
        status: "ok-ccw",
        passed: true,
        headline: "✅ תקני! המנוע מסתובב נגד כיוון השעון (CCW — היפוך 2 פאזות)",
        diagnosis: "החלפת L1 ו-L2 הפכה את סדר הפאזות ולכן את כיוון השדה המגנטי המסתובב! השלדה מאורקת כחוק.",
        motorDirection: "ccw",
      };
    }
    return {
      status: "ok-cw",
      passed: true,
      headline: "✅ תקני! המנוע מסתובב עם כיוון השעון (CW — סדר פאזות L1-L2-L3)",
      diagnosis: "3 פאזות מאוזנות + הארקת שלדה תקינה. נסה להחליף בין U ל-V כדי לצפות בהיפוך כיוון הסיבוב!",
      motorDirection: "cw",
    };
  }

  if (scenarioId === "contactor-start-stop") {
    const ol = selections["ctrl-ol"];
    const latch = selections["ctrl-latch"];
    const coilN = selections["ctrl-coil-n"];

    if (coilN === "coil-to-pe") {
      return {
        status: "rcd-trip",
        passed: false,
        headline: "⚡ מפסק הפחת קפץ! אסור להשתמש בהארקה (PE) כחזור לסליל",
        diagnosis: "הדק A2 של סליל הקונטקטור חייב להתחבר למוליך האפס (N כחול) ולא לפס ההארקה PE.",
      };
    }
    if (ol === "ol-bypassed") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "🔥 ליקוי בטיחות: אוברלוד תרמי (95–96) מגושר — המנוע ללא הגנת עומס יתר!",
        diagnosis: "מגע NC 95–96 של ממסר העומס התרמי חייב להיות בטור בראש מעגל הפיקוד כדי לנתק את KM1 בעומס יתר.",
      };
    }
    if (latch === "parallel-stop-start") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "⛔ תקלה חמורה בפיקוד: לחצן העצירה (Stop) לא עוצר את המנוע!",
        diagnosis:
          "חיברת את מגע ההחזקה העצמית KM1 (13–14) במקביל גם ל-Stop! יש לחבר את 13–14 במקביל ללחצן Start בלבד, אחרי Stop.",
      };
    }
    if (latch === "no-latch") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "⚠️ אין החזקה עצמית — המנוע מפסיק ברגע שעוזבים את Start",
        diagnosis: "חבר מגע עזר פתוח KM1 (13–14 NO) במקביל ללחצן Start כדי שהסליל יחזיק את עצמו לאחר עזיבת הלחצן.",
      };
    }
    return {
      status: "ok-cw",
      passed: true,
      headline: "✅ מעגל פיקוד תקני! Start מפעיל, KM1 (13–14) מחזיק, ו-Stop/OL מנתקים מיד",
      diagnosis: "סדר טורי תקני: L → OL(95-96 NC) → Stop(NC) → [Start ∥ KM1 13-14] → סליל KM1(A1-A2) → N.",
    };
  }

  if (scenarioId === "star-delta-starter") {
    const interlock = selections["yd-interlock"];
    const timer = selections["yd-timer"];
    const pe = selections["yd-pe"];

    if (interlock === "no-interlock") {
      return {
        status: "short-circuit",
        passed: false,
        headline: "💥 קצר תלת-פאזי אלים! מגען כוכב (KM2) ומשולש (KM3) נכנסו יחד!",
        diagnosis:
          "בלי נעילה חשמלית הדדית (מגעי NC מוצלבים) ובנוסף נעילה מכנית, סגירה חופפת של KM2 ו-KM3 מקצרת את שלוש הפאזות ישירות!",
      };
    }
    if (pe === "yd-pe-open") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "⛔ סכנת חישמול: שלדת מנוע ההתנעה אינה מאורקת!",
        diagnosis: "חובה לחבר מוליך הארקה צהוב-ירוק רציף לשלדת המנוע ולדלת לוח הפיקוד.",
      };
    }
    if (timer === "timer-instant") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "⚠️ אין השהיית כוכב — המנוע מתניע ישירות במשולש (זרם התנעה ×6–×7)!",
        diagnosis: "טיימר T1 חייב להחזיק את המנוע בכוכב (Y) למשך 5–8 שניות (זרם מופחת פי 3) ואז לעבור למשולש (Δ) עם הפסקת מעבר קצרה.",
      };
    }
    return {
      status: "ok-cw",
      passed: true,
      headline: "✅ התנעת כוכב-משולש (Y/Δ) תקנית! נעילה הדדית פעילה והתנעה רכה (1/3 זרם)",
      diagnosis: "KM1+KM2 פועלים בכוכב, טיימר T1 מעביר בבטחה ל-KM1+KM3 במשולש דרך נעילה הדדית NC והארקה רציפה.",
    };
  }

  if (scenarioId === "staircase-impulse") {
    const btns = selections["stair-buttons"];
    const lampL = selections["stair-lamp-L"];
    const n = selections["stair-N"];

    if (n === "n-switched") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "⛔ לא תקני ומסוכן: מיתוג מוליך האפס (N) משאיר פאזה חיה בבית הנורה!",
        diagnosis: "לפי תקנות החשמל ממתגים תמיד את מוליך הפאזה בלבד; מוליך האפס הכחול מחובר רציף לנורות ולהדק A2.",
      };
    }
    if (btns === "btn-series") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "⚠️ טעות חיבור: הלחצנים מחוברים בטור — התאורה לא נדלקת מקומה אחת!",
        diagnosis: "חובה לחבר את כל לחצני הקומות במקביל זה לזה, כך שכל לחיצה בכל קומה שולחת פולס לממסר הצעד.",
      };
    }
    if (lampL === "direct-phase") {
      return {
        status: "safety-fault",
        passed: false,
        headline: "⚠️ הנורות מחוברות לפאזה קבועה — התאורה דולקת קבוע ללא כיבוי!",
        diagnosis: "הזנת הפאזה לנורות חייבת לצאת מהדק המגע הממותג של ממסר הצעד / אוטומט המדרגות.",
      };
    }
    return {
      status: "ok-cw",
      passed: true,
      headline: "✅ תאורת מדרגות תקנית! כל לחצן בכל קומה מפעיל את הממסר ומדליק את כל הנורות",
      diagnosis: "לחצנים במקביל על הפאזה, פאזה חוזרת מהממסר לנורות ואפס רציף — חיבור נקי, בטיחותי ותקני.",
    };
  }

  // panel-spd-type-a
  const loc = selections["spd-location"];
  const len = selections["spd-lead-len"];
  const backup = selections["spd-backup"];

  if (loc === "after-rcd") {
    return {
      status: "rcd-trip",
      passed: false,
      headline: "⚡ מפסק הפחת קפץ בעת פריקת ברק! ה-SPD חובר אחרי הפחת",
      diagnosis:
        "כשמגן הברקים פורק זרם נחשול אל פס ה-PE אחרי מפסק המגן, הפחת מזהה זליגה לאדמה ומנתק את כל הלוח. יש לחבר SPD לפני הפחת (או אחרי פחת סלקטיבי S).",
    };
  }
  if (len === "lead-long") {
    return {
      status: "safety-fault",
      passed: false,
      headline: "⚠️ הגנת הברקים אינה יעילה! מוליכי ה-SPD ארוכים מדי (> 0.5 מ׳)",
      diagnosis:
        "בעת פגיעת ברק (di/dt עצום) כל מטר מוליך מוסיף ~1kV של מפל מתח השראתי! חובה לשמור על אורך חיבור כולל קצר מ-0.5 מטר.",
    };
  }
  if (backup === "backup-none") {
    return {
      status: "safety-fault",
      passed: false,
      headline: "🔥 ליקוי בטיחות: חסר מבטח גיבוי מתאים ל-SPD — סכנת שריפה בסוף חייו!",
      diagnosis: "יש להתקין נתיך או מא״ז גיבוי בהתאם לטבלת יצרן ה-SPD כאשר המבטח הראשי גדול מהערך המותר.",
    };
  }
  return {
    status: "ok-cw",
    passed: true,
    headline: "✅ לוח מוגן ברקים (SPD Type 1+2) תקני! מחובר לפני פחת עם מוליכים ≤ 0.5 מ׳",
    diagnosis: "מיקום נכון לפני הפחת, מוליכי חיבור קצרים וישרים ל-PE ומבטח גיבוי מתאים — הגנה מלאה על ציוד אלקטרוני בלוח.",
  };
}
