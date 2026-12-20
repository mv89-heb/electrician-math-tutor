/* =========================================================================
   PRACTICAL ISRAELI WIRING SIMULATOR ENGINE (לוח דירתי, דוד דו-קוטבי ומנוע 3~)
   Pure deterministic circuit evaluator using Israeli standard conductor colors:
     L1 Brown (#92400e), L2 Orange (#f97316), L3 Black (#334155),
     N Blue (#2563eb), PE Yellow-Green (#eab308).
   ========================================================================= */

export type WiringScenarioId = "home-rcd-socket" | "boiler-dp" | "three-phase-motor";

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

  // three-phase-motor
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
