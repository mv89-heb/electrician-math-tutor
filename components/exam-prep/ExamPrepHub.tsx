"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import {
  buildMockExam,
  buildQuick10,
  buildTopicSimulation,
  evaluateExamSession,
  generateDynamicLicensingQuestions,
  LICENSING_QUESTION_BANK,
  LICENSING_TOPICS,
  PASSING_PERCENTAGE,
  summarizeExamJournal,
  type ExamAttemptRecord,
  type ExamModeKind,
  type LicensingQuestion,
  type LicensingTopicId,
  type TopicSimulationFilter,
} from "../../lib/licensing-exam";
import {
  LICENSING_DIFFICULTY_META,
  LICENSING_TOPIC_ANALOGIES,
} from "../../lib/licensing-v81-analogies";
import {
  appendExamAttempt,
  clearExamJournal,
  useExamJournal,
} from "../../lib/exam-journal-store";
import {
  calculateCableSizing,
  type CableSizingInput,
  type ConductorMaterial,
  type InstallMethod,
  type InsulationType,
  type LoadUsage,
} from "../../lib/cable-sizing";
import { Frac, MathLtr, Sqrt } from "../electrical-theory/MathMarkup";
import { getRemediationLinkForTopic } from "../../lib/readiness";
import {
  ElectronicBreakerLsiCanvas,
  IpIkGuideCanvas,
  PanelFormsCanvas,
  WetRoomZonesCanvas,
} from "./FieldReferenceCanvases";
import {
  EvDlmChargingCanvas,
  InstallationInspectionCanvas,
} from "./AdvancedFieldLabs";
import { LICENSED_FLASHCARDS } from "../../lib/flashcards";
import { INTERPRETATION_RULINGS } from "../../lib/interpretations-committee";
import { ExamCheatSheetPanel } from "./ExamCheatSheetPanel";
import { FlashcardsDeck } from "./FlashcardsDeck";
import { SingleLinePanelBuilder } from "./SingleLinePanelBuilder";
import { SketchingTrainerLab } from "./SketchingTrainerLab";
import { WiringSimulatorLab } from "./WiringSimulatorLab";
import { ExamScratchpad } from "../ExamScratchpad";
import { SpeakButton } from "../SpeakButton";
import { getLicensingMistakeQuestions } from "../../lib/study-experience";
import {
  trackLicensingAnswerInMistakeBank,
  useMistakeBank,
} from "../../lib/study-experience-store";
import styles from "./ExamPrepHub.module.css";

type ExamPrepTab =
  | "sims"
  | "journal"
  | "sketch"
  | "panel"
  | "flashcards"
  | "wiring"
  | "cable"
  | "visuals"
  | "formulas"
  | "regs";

function parseTabParam(raw: string | null): ExamPrepTab {
  if (
    raw === "sims" ||
    raw === "journal" ||
    raw === "sketch" ||
    raw === "panel" ||
    raw === "flashcards" ||
    raw === "wiring" ||
    raw === "cable" ||
    raw === "visuals" ||
    raw === "formulas" ||
    raw === "regs"
  ) {
    return raw;
  }
  return "sims";
}

type ActiveExamSession = {
  mode: ExamModeKind;
  label: string;
  questions: LicensingQuestion[];
  currentIndex: number;
  answers: Record<string, number>;
  flagged: Record<string, boolean>;
  instantCheck: boolean;
  timeLimitSec: number | null;
  startedAt: number;
  finishedRecord: ExamAttemptRecord | null;
};

type FormulaItem = {
  id: string;
  category: string;
  title: string;
  equation: ReactNode;
  tip: string;
  keywords: string;
};

const FORMULA_BOOKLET_ITEMS: FormulaItem[] = [
  {
    id: "dc-temp",
    category: "תורת החשמל — DC וטמפרטורה",
    title: "התנגדות מוליך ותלות בטמפרטורה",
    equation: (
      <MathLtr>
        R = ρ · <Frac num="L" den="S" /> &nbsp;|&nbsp; R<sub>T</sub> = R<sub>20</sub> · [1 + α · (T − 20°C)]
      </MathLtr>
    ),
    tip: "לנחושת: ρ ≈ 0.0178 Ω·mm²/m, α ≈ 0.004 1/°C. לאלומיניום: ρ ≈ 0.0285 Ω·mm²/m. חימום מעלה את התנגדות המוליך!",
    keywords: "התנגדות טמפרטורה נחושת אלומיניום אלפא שטח חתך אורך",
  },
  {
    id: "voltage-drop",
    category: "תכנון קווים — מפל מתח",
    title: "מפל מתח חד-פאזי ותלת-פאזי (3% תאורה / 5% כוח)",
    equation: (
      <MathLtr>
        ΔU<sub>1~</sub> = <Frac num="2 · I · L · cos φ" den="γ · S" /> &nbsp;|&nbsp; ΔU<sub>3~</sub> ={" "}
        <Frac num="√3 · I · L · cos φ" den="γ · S" />
      </MathLtr>
    ),
    tip: "מוליכות סגולית γ: נחושת ≈ 56 m/(Ω·mm²), אלומיניום ≈ 35 m/(Ω·mm²). בחישוב באחוזים: ΔU% = (ΔU / U) × 100%.",
    keywords: "מפל מתח 3% 5% תאורה כוח חד פאזי תלת פאזי כבל",
  },
  {
    id: "cable-coord",
    category: "תכנון קווים — העמסה ותיאום הגנות",
    title: "זרם מתמיד, מקדמי תיקון וקצר אדיאבטי",
    equation: (
      <MathLtr>
        I<sub>b</sub> ≤ I<sub>n</sub> ≤ I&apos;<sub>z</sub> = I<sub>z</sub> · K<sub>T</sub> · K<sub>g</sub> &nbsp;|&nbsp; S ≥{" "}
        <Frac num={<>I<sub>k</sub> · <Sqrt>t</Sqrt></>} den="k" />
      </MathLtr>
    ),
    tip: "קבוע k לקצר: נחושת XLPE=143, נחושת PVC=115, אלומיניום XLPE=94. חתך מזערי לכבל אלומיניום במתקן: 16 ממ״ר.",
    keywords: "העמסה מקדמי תיקון קצר אדיאבטי Ib In Iz XLPE PVC",
  },
  {
    id: "earthing-lt",
    category: "הארקות ולולאת תקלה (LT)",
    title: "זרם קצר בלולאת תקלה, אלקטרודות ולוחות",
    equation: (
      <MathLtr>
        I<sub>k</sub> = <Frac num="Uph (230V)" den="Z_LT" /> &nbsp;|&nbsp; R<sub>E (TT)</sub> ≤ 5 Ω &nbsp;|&nbsp; R<sub>E (TN-C-S)</sub> ≤ 20 Ω
      </MathLtr>
    ),
    tip: "לוח מתכת: בודקים LT לפי המבטח המזין שלפני הלוח! לוח מבודד (סוג II): לפי המבטחים היוצאים. בהגנת TT/איפוס נדרש ניתוק מהיר בתוך 5 שניות (ובמעגלים סופיים 0.4s).",
    keywords: "הארקה איפוס TT TN-C-S 5 אוהם 20 אוהם LT לולאת תקלה לוח מתכת מבודד",
  },
  {
    id: "breaker-lsi",
    category: "מפסקי זרם והגנות (LSI & ANSI)",
    title: "כוונון מפסק אלקטרוני (DIP) וקודי ANSI",
    equation: (
      <MathLtr>
        I<sub>1</sub> = I<sub>n</sub> · (0.4 + ΣL) &nbsp;|&nbsp; I<sub>2</sub> = I<sub>n</sub> · ΣS &nbsp;|&nbsp; I<sub>k</sub> ≥ I<sub>2</sub>
      </MathLtr>
    ),
    tip: "קודי ANSI נפוצים: 49 = עומס יתר תרמי, 50 = קצר מיידי (מגנטי), 51 = זרם יתר מושהה. יש לוודא שזרם הקצר הצפוי Ik גדול מ-I2!",
    keywords: "מפסק אלקטרוני LSI DIP כוונון ANSI 49 50 51 תרמי מגנטי",
  },
  {
    id: "ac-power-pf",
    category: "זרם חילופין ושיפור מקדם הספק",
    title: "משולש הספקים, קבל תיקון ומקדם 1.43 לקבלים",
    equation: (
      <MathLtr>
        Q<sub>C</sub> = P · (tan φ<sub>1</sub> − tan φ<sub>2</sub>) &nbsp;|&nbsp; C ={" "}
        <Frac num="Q_C" den="2π · f · U²" /> &nbsp;|&nbsp; I<sub>cable,C</sub> ≥ 1.43 · I<sub>n,C</sub>
      </MathLtr>
    ),
    tip: "כאשר משפרים cos φ בעזרת סוללת קבלים, בוחרים כבל ומבטח לזרם של לפחות 1.43×In בגלל הרמוניות ועליות מתח.",
    keywords: "מקדם הספק קבל QC הרמוניות 1.43 cos phi משולש הספקים",
  },
  {
    id: "three-phase",
    category: "מערכות תלת-פאזיות (Y / Δ)",
    title: "מתחים, זרמים והספק תלת-פאזי סימטרי",
    equation: (
      <MathLtr>
        Y: U<sub>L</sub> = √3 · U<sub>ph</sub> , I<sub>L</sub> = I<sub>ph</sub> &nbsp;|&nbsp; Δ: U<sub>L</sub> = U<sub>ph</sub> , I<sub>L</sub> = √3 · I<sub>ph</sub> &nbsp;|&nbsp; P = √3 · U<sub>L</sub> · I<sub>L</sub> · cos φ
      </MathLtr>
    ),
    tip: "ברשת הישראלית: מתח קווי UL = 400V, מתח פאזי Uph = 230V. בהתנעת כוכב-משולש זרם ההתנעה והמומנט קטנים פי 3!",
    keywords: "תלת פאזי כוכב משולש 400V 230V התנעה הספק",
  },
  {
    id: "transformers-motors",
    category: "שנאים ומנועי השראה",
    title: "יחס השנאה, זרם קצר שנאי ומהירות סינכרונית",
    equation: (
      <MathLtr>
        <Frac num="U1" den="U2" /> = <Frac num="N1" den="N2" /> = <Frac num="I2" den="I1" /> &nbsp;|&nbsp; I<sub>sc</sub> ={" "}
        <Frac num="I_n · 100" den="u_k%" /> &nbsp;|&nbsp; n<sub>s</sub> = <Frac num="60 · f" den="p" />
      </MathLtr>
    ),
    tip: "בתדר 50Hz: זוג קטבים אחד (p=1) ← 3,000 סל״ד; שני זוגות (p=2) ← 1,500 סל״ד; שלושה זוגות (p=3) ← 1,000 סל״ד. החלקה s = (ns − n)/ns.",
    keywords: "שנאי זרם קצר uk מנוע מהירות סינכרונית סלד החלקה 50Hz",
  },
  {
    id: "resonance-rc",
    category: "קבלים, סלילים ותהודה",
    title: "היגבים, קבוע זמן RC ותדר תהודה",
    equation: (
      <MathLtr>
        X<sub>L</sub> = 2πfL &nbsp;|&nbsp; X<sub>C</sub> = <Frac num="1" den="2πfC" /> &nbsp;|&nbsp; f<sub>0</sub> ={" "}
        <Frac num="1" den={<>2π · <Sqrt>L · C</Sqrt></>} /> &nbsp;|&nbsp; τ = R · C
      </MathLtr>
    ),
    tip: "בתהודה טורית XL = XC, העכבה מינימלית (Z = R) והזרם מקסימלי. בטעינת קבל DC לאחר 5τ הקבל נחשב טעון במלואו (99.3%).",
    keywords: "קבל סליל היגב תהודה קבוע זמן RC RLC",
  },
  {
    id: "energy-eff",
    category: "אנרגיה, נצילות וסוללות",
    title: "עבודה, חום ג׳אול, נצילות ומקור מעשי",
    equation: (
      <MathLtr>
        W = P · t &nbsp;|&nbsp; η = <Frac num="P_out" den="P_in" /> &nbsp;|&nbsp; U = E − I · r<sub>i</sub> &nbsp;|&nbsp; 1 kWh = 3.6 × 10<sup>6</sup> J
      </MathLtr>
    ),
    tip: "במקור מתח מעשי הספק מרבי לעומס מתקבל כאשר RL = ri (ואז הנצילות 50%). בחיבור תאים בטור המתח גדל; במקביל הקיבול (Ah) וכושר הזרם גדלים.",
    keywords: "אנרגיה נצילות חום קוטש סוללה כאמ התנגדות פנימית",
  },
];

const SI_PREFIXES = [
  { name: "טרה (Tera)", sym: "T", pow: "10¹²", example: "1 TW" },
  { name: "גיגה (Giga)", sym: "G", pow: "10⁹", example: "1 GΩ" },
  { name: "מגה (Mega)", sym: "M", pow: "10⁶", example: "1 MΩ (בדיקת בידוד)" },
  { name: "קילו (Kilo)", sym: "k", pow: "10³", example: "1 kW = 1,000 W" },
  { name: "מילי (Milli)", sym: "m", pow: "10⁻³", example: "30 mA = 0.03 A (פחת)" },
  { name: "מיקרו (Micro)", sym: "μ", pow: "10⁻⁶", example: "10 μF = 10⁻⁵ F" },
  { name: "ננו (Nano)", sym: "n", pow: "10⁻⁹", example: "100 nF" },
  { name: "פיקו (Pico)", sym: "p", pow: "10⁻¹²", example: "47 pF" },
] as const;

type RegSummaryCard = {
  id: string;
  title: string;
  tag: string;
  bullets: string[];
  officialNote: string;
  keywords: string;
};

const REGULATION_CARDS: RegSummaryCard[] = [
  {
    id: "scope-80a",
    title: "⚖️ סמכויות חשמלאי מוסמך (עד 3 × 80 A)",
    tag: "חוק החשמל ורישיונות",
    bullets: [
      "רשאי לערוך תוכניות ולבצע עבודות במתקני מתח נמוך (50V–1,000V AC) עד עוצמת זרם של 3 × 80 A.",
      "רשאי לבצע עבודות במתקנים גדולים מ-3 × 80 A לפי תוכנית מאושרת של בעל רישיון מתאים (טכנאי/הנדסאי/מהנדס).",
      "אינו רשאי לחתום על דו״ח בדיקת מתקן כבודק (נדרש רישיון חשמלאי-בודק מסוג 1/2/3).",
      "חובת עבודה במתקן מנותק, נעול ומשולט (LOTO) ובדיקת היעדר מתח לפני מגע.",
    ],
    officialNote: "מקור: חוק החשמל תשי״ד–1954 ותקנות החשמל (רישיונות).",
    keywords: "סמכויות 80A רישיון מוסמך תכנון ביצוע בודק מתח נמוך",
  },
  {
    id: "earthing-summary",
    title: "🛡️ הארקות, איפוס (TN-C-S) ומפסק מגן 30 mA",
    tag: "הגנה בפני חישמול",
    bullets: [
      "מבנה חדש עם הארקת יסוד (טבעת גישור + פה״פ): מוגן באיפוס TN-C-S בכפוף לעמידה בתנאי האיפוס (RE ≤ 20 Ω).",
      "הארקת הגנה TT: אין גישור אפס-הארקה בלוח, ונדרשת התנגדות אלקטרודה RE ≤ 5 Ω.",
      "אסור לשלב TT ו-TN-C-S באותו מבנה (למניעת הפרשי פוטנציאלים מסוכנים) ואסור להוציא איפוס מחוץ לתחום השוואת הפוטנציאלים.",
      "מפסק מגן 30 mA (פחת) משלים הגנה במתקני מגורים וחובה בכל מעגלי חדר רטוב ושקעים.",
    ],
    officialNote: "מקור: תקנות החשמל (הארקות ואמצעי הגנה בפני חישמול).",
    keywords: "הארקה איפוס TN-C-S TT פהפ 5 אוהם 20 אוהם פחת 30mA",
  },
  {
    id: "wet-rooms-summary",
    title: "🛁 תקנות חדרים רטובים ומקלחות (אזורים 0–3)",
    tag: "מתקן בחדר אמבטיה",
    bullets: [
      "אזור 0 (תוך האגן): IPX7 ומתח SELV עד 12V AC בלבד (שנאי מחוץ לאזורים 0–2).",
      "אזור 1 (עד גובה 2.25 מ׳ מעל האגן) ואזור 2 (רצועת 0.60 מ׳): IPX4 מינימום, אסורים שקעים רגילים.",
      "אזור 3 (מעבר ל-0.60 מ׳ מאזור 2): מותרים שקעים ומפסקים מוגנים ע״י פחת 30 mA. לוח חשמל אסור בחדר אמבטיה.",
      "אין להעביר קווים זרים דרך אזורים 0–2 בעומק קטן מ-5 ס״מ מהטיח.",
    ],
    officialNote: "מקור: תקנות החשמל (התקנת מתקן חשמלי בחדר אמבטיה).",
    keywords: "חדר רטוב אמבטיה אזור 0 1 2 3 IPX4 IPX7 SELV 2.25 0.60",
  },
  {
    id: "pv-solar-summary",
    title: "☀️ הנחיות מתקן פוטו־וולטאי (PV סולארי)",
    tag: "הנחיות מינהל החשמל",
    bullets: [
      "צד ה-DC חי ומסוכן בכל שעות האור — גם כשהמפסק הראשי של הבית (AC) מנותק! נדרש מפסק ניתוק DC ייעודי.",
      "כבלי DC כפולי בידוד עמידי UV וטמפרטורה, ללא מגע בחלקים חדים ועם הגנת מתחי יתר (SPD) בצד DC ובצד AC.",
      "מניעת אי-הזנה (Anti-Islanding): הממיר חייב להתנתק אוטומטית בהפסקת רשת חח״י למניעת חישמול טכנאי רשת.",
      "שילוט אזהרה תקני ברור בלוח הראשי, ליד המונה ובצד ה-DC: 'זהירות — מתקן בעל הזנה כפולה / מתח DC חי'.",
    ],
    officialNote: "מקור: הנחיות מינהל החשמל להתקנת מתקן פוטו־וולטאי (gov.il).",
    keywords: "סולארי PV פוטו וולטאי DC ממיר SPD הזנה כפולה Anti-Islanding",
  },
  {
    id: "ev-charging-summary",
    title: "🚗 הנחיות התקנת עמדות טעינה לרכב חשמלי (EV)",
    tag: "הנחיות מינהל החשמל",
    bullets: [
      "טעינה קבועה במצב Mode 3 (תקע Type 2) בלבד על מעגל ייעודי ישיר מהלוח — לא משקע כוח משותף.",
      "הגנת פחת ייעודית: Type B או Type A משולב גלאי זליגת DC של 6 mA (למניעת עיוורון ליבת הפחת).",
      "תקשורת CP/PP מוודאת חיבור תקין ומאפשרת ניהול עומסים דינמי (DLM) בבית עם חיבור מוגבל (כגון 3×25A).",
      "זהירות באיפוס בחניה פתוחה מחוץ למבנה (איסור הוצאת TN-C-S ללא השוואת פוטנציאלים) + לחצן חירום והגנת IK בחניונים משותפים.",
    ],
    officialNote: "מקור: הנחיות מינהל החשמל להתקנת מערכת טעינה לרכב חשמלי (gov.il).",
    keywords: "רכב חשמלי EV עמדת טעינה Mode 3 Type B Type A 6mA DLM חניון",
  },
  {
    id: "tests-cables-summary",
    title: "📟 בדיקות מתקן, כבלים ולוחות חשמל",
    tag: "בדיקות שדה ולוחות",
    bullets: [
      "בדיקת בידוד (מגר): מתבצעת במתקן מנותק ממתח (500V DC במתח נמוך), התנגדות מזערית תקנית במתקן חדש ≥ 1.5 MΩ (ובמתקן קיים ≥ 0.25 MΩ).",
      "מדידת לולאת תקלה (LT): מאמתת שזרם הקצר יפעיל את המבטח המגנטי בזמן. בלוח מתכת — מול המבטח שלפני הלוח!",
      "סימון צבעים תקני בישראל: L1 חום, L2 כתום/חום-כתום, L3 שחור/חום-שחור, N כחול, PE צהוב-ירוק.",
      "בדיקת מפסק מגן: בדיקה מכנית בכפתור T + בדיקת מכשיר בזרם 1×IΔn (זמן ניתוק ≤ 300ms) ו-5×IΔn (≤ 40ms).",
    ],
    officialNote: "מקור: תקנות החשמל (העמסת מוליכים, לוחות ובדיקות מתקן).",
    keywords: "מגר בידוד LT לולאת תקלה צבעים חום כחול צהוב ירוק פחת בדיקה",
  },
];

function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ExamPrepHub() {
  const searchParams = useSearchParams();
  const rawTabParam = searchParams.get("tab");
  const [tabOverride, setTabOverride] = useState<{ fromUrl: string | null; tab: ExamPrepTab } | null>(null);
  const activeTab: ExamPrepTab =
    tabOverride && tabOverride.fromUrl === rawTabParam
      ? tabOverride.tab
      : parseTabParam(rawTabParam);

  const setActiveTab = (tab: ExamPrepTab) => {
    setTabOverride({ fromUrl: rawTabParam, tab });
  };

  // Exam Journal & Smart Mistake Bank (useSyncExternalStore)
  const journal = useExamJournal();
  const overview = useMemo(() => summarizeExamJournal(journal), [journal]);
  const mistakeBank = useMistakeBank();
  const mistakeQuestions = useMemo(
    () => getLicensingMistakeQuestions(mistakeBank.licensingIds),
    [mistakeBank.licensingIds],
  );
  const rawModeParam = searchParams.get("mode");
  const autoLaunchedModeRef = useRef<string | null>(null);

  // Active Exam Runner State (+ sessionStorage draft auto-save so refresh never loses a mock exam)
  const DRAFT_KEY = "sparky-active-exam-draft-v1";
  const [session, setSession] = useState<ActiveExamSession | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { session?: ActiveExamSession };
      if (parsed.session && !parsed.session.finishedRecord && Array.isArray(parsed.session.questions)) {
        return parsed.session;
      }
    } catch {
      return null;
    }
    return null;
  });
  const [elapsedSec, setElapsedSec] = useState(0);
  const [instantFeedbackPref, setInstantFeedbackPref] = useState(true);
  const [reviewFilter, setReviewFilter] = useState<"all" | "wrong" | "flagged">("all");
  const [topicDiffFilter, setTopicDiffFilter] = useState<TopicSimulationFilter>("all");
  const [openAnalogyTopicId, setOpenAnalogyTopicId] = useState<LicensingTopicId | null>(null);
  const [practiceFormat, setPracticeFormat] = useState<"mixed" | "mcq" | "open">("mixed");
  const [revealedOptionsMap, setRevealedOptionsMap] = useState<Record<string, boolean>>({});
  const [openRecallDrafts, setOpenRecallDrafts] = useState<Record<string, string>>({});
  const [showAnalogyHintInSession, setShowAnalogyHintInSession] = useState(false);
  const [formulaSubView, setFormulaSubView] = useState<"tricks" | "booklet">("tricks");

  const sessionRunning = Boolean(session && !session.finishedRecord);
  const sessionRef = useRef<ActiveExamSession | null>(session);
  useEffect(() => {
    sessionRef.current = session;
    try {
      if (session && !session.finishedRecord) {
        window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ session }));
      } else {
        window.sessionStorage.removeItem(DRAFT_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [session]);

  useEffect(() => {
    if (!sessionRunning) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        const cur = sessionRef.current;
        if (cur && !cur.finishedRecord && cur.timeLimitSec !== null && next >= cur.timeLimitSec) {
          const record = evaluateExamSession({
            mode: cur.mode,
            label: cur.label,
            questions: cur.questions,
            answers: cur.answers,
            durationSeconds: cur.timeLimitSec,
          });
          for (const q of cur.questions) {
            if (cur.answers[q.id] !== undefined) {
              trackLicensingAnswerInMistakeBank(q.id, cur.answers[q.id] === q.correctIndex);
            }
          }
          appendExamAttempt(record);
          setSession({ ...cur, finishedRecord: record });
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionRunning]);

  function startSession(
    mode: ExamModeKind,
    label: string,
    questions: LicensingQuestion[],
    timeLimitSec: number | null,
    instantCheck: boolean,
  ) {
    setElapsedSec(0);
    setReviewFilter("all");
    setRevealedOptionsMap({});
    setOpenRecallDrafts({});
    setShowAnalogyHintInSession(false);
    setSession({
      mode,
      label,
      questions,
      currentIndex: 0,
      answers: {},
      flagged: {},
      instantCheck,
      timeLimitSec,
      startedAt: Date.now(),
      finishedRecord: null,
    });
    setActiveTab("sims");
  }

  // Support direct links from Home & Exam-Eve: ?mode=mistakes or ?mode=quick10
  useEffect(() => {
    if (!rawModeParam || autoLaunchedModeRef.current === rawModeParam) return;
    if (sessionRef.current && !sessionRef.current.finishedRecord) return;

    const launch = (label: string, questions: LicensingQuestion[]) => {
      setElapsedSec(0);
      setReviewFilter("all");
      setRevealedOptionsMap({});
      setOpenRecallDrafts({});
      setShowAnalogyHintInSession(false);
      setSession({
        mode: "quick10",
        label,
        questions,
        currentIndex: 0,
        answers: {},
        flagged: {},
        instantCheck: true,
        timeLimitSec: null,
        startedAt: Date.now(),
        finishedRecord: null,
      });
      setTabOverride({ fromUrl: rawTabParam, tab: "sims" });
    };

    if (rawModeParam === "mistakes" && mistakeQuestions.length > 0) {
      autoLaunchedModeRef.current = rawModeParam;
      const t = window.setTimeout(() => {
        launch(`תרגול הטעויות שלי (${mistakeQuestions.length} שאלות)`, mistakeQuestions);
      }, 0);
      return () => window.clearTimeout(t);
    }
    if (rawModeParam === "quick10") {
      autoLaunchedModeRef.current = rawModeParam;
      const t = window.setTimeout(() => {
        launch("Quick 10 מאוזן (10 נושאים)", buildQuick10());
      }, 0);
      return () => window.clearTimeout(t);
    }
  }, [rawModeParam, rawTabParam, mistakeQuestions]);

  // Fast keyboard shortcuts while answering a question (1-4 pick option, H hint, Enter/ArrowLeft next)
  useEffect(() => {
    if (!sessionRunning) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const cur = sessionRef.current;
      if (!cur || cur.finishedRecord) return;
      const q = cur.questions[cur.currentIndex];
      if (!q) return;

      if (["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        const optIdx = Number(e.key) - 1;
        setRevealedOptionsMap((prev) => ({ ...prev, [q.id]: true }));
        setSession({
          ...cur,
          answers: { ...cur.answers, [q.id]: optIdx },
        });
        trackLicensingAnswerInMistakeBank(q.id, optIdx === q.correctIndex);
      } else if (e.key.toLowerCase() === "h") {
        e.preventDefault();
        setShowAnalogyHintInSession((v) => !v);
      } else if (
        (e.key === "ArrowLeft" || (e.key === "Enter" && cur.answers[q.id] !== undefined)) &&
        cur.currentIndex < cur.questions.length - 1
      ) {
        e.preventDefault();
        setShowAnalogyHintInSession(false);
        setSession({ ...cur, currentIndex: cur.currentIndex + 1 });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sessionRunning]);

  const finishSession = () => {
    if (!session || session.finishedRecord) return;
    for (const q of session.questions) {
      if (session.answers[q.id] !== undefined) {
        trackLicensingAnswerInMistakeBank(q.id, session.answers[q.id] === q.correctIndex);
      }
    }
    const record = evaluateExamSession({
      mode: session.mode,
      label: session.label,
      questions: session.questions,
      answers: session.answers,
      durationSeconds: Math.max(1, elapsedSec),
    });
    appendExamAttempt(record);
    setSession({ ...session, finishedRecord: record });
  };

  // Cable Sizing Calculator State
  const [cableInput, setCableInput] = useState<CableSizingInput>({
    phases: 3,
    material: "copper",
    insulation: "XLPE90",
    installMethod: "conduit-wall",
    loadUsage: "power",
    currentAmps: 25,
    lengthMeters: 35,
    cosPhi: 0.9,
    ambientTempC: 30,
    groupingFactor: 1,
    shortCircuitKa: 3,
    disconnectTimeSec: 0.1,
  });

  const cableResult = useMemo(() => calculateCableSizing(cableInput), [cableInput]);

  // Search filters for Formula Sheet & Regulations
  const [formulaQuery, setFormulaQuery] = useState("");
  const [regQuery, setRegQuery] = useState("");

  const filteredFormulas = useMemo(() => {
    const q = formulaQuery.trim().toLowerCase();
    if (!q) return FORMULA_BOOKLET_ITEMS;
    return FORMULA_BOOKLET_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tip.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );
  }, [formulaQuery]);

  const filteredRegs = useMemo(() => {
    const q = regQuery.trim().toLowerCase();
    if (!q) return REGULATION_CARDS;
    return REGULATION_CARDS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.bullets.some((b) => b.toLowerCase().includes(q)),
    );
  }, [regQuery]);

  const filteredRulings = useMemo(() => {
    const q = regQuery.trim().toLowerCase();
    if (!q) return INTERPRETATION_RULINGS;
    return INTERPRETATION_RULINGS.filter(
      (r) =>
        r.titleHe.toLowerCase().includes(q) ||
        r.topicHe.toLowerCase().includes(q) ||
        r.issueHe.toLowerCase().includes(q) ||
        r.rulingHe.toLowerCase().includes(q) ||
        r.examTipHe.toLowerCase().includes(q),
    );
  }, [regQuery]);

  const currentQuestion = session ? session.questions[session.currentIndex] : null;
  const remainingSec =
    session && session.timeLimitSec !== null
      ? Math.max(0, session.timeLimitSec - elapsedSec)
      : null;

  return (
    <main className={styles.pageWrap} dir="rtl">
      {/* HERO BANNER (auto-compacts during active quiz/exam for calm focus) */}
      <section className={`${styles.hero} ${session && activeTab === "sims" ? styles.heroCompact : ""}`}>
        <div className={styles.heroTop}>
          <span className={styles.badgePill}>🏅 מאגר משרד העבודה גרסה 8.1 • 500 שאלות • 10 נושאים</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                setFormulaSubView("tricks");
                setActiveTab("formulas");
              }}
            >
              🧠 שטיקים וזיכרון מהיר
            </button>
            <button
              type="button"
              className={styles.tealBtn}
              onClick={() =>
                startSession(
                  "quick10",
                  overview.weakTopics.length > 0 ? "Quick 10 ממוקד נושאים חלשים" : "Quick 10 מאוזן",
                  buildQuick10(overview.weakTopics.map((t) => t.topicId)),
                  null,
                  instantFeedbackPref,
                )
              }
            >
              ⚡ התחל Quick 10 עכשיו
            </button>
          </div>
        </div>

        <h1>מרכז ההכנה למבחן רישוי חשמלאי מוסמך (מאגר 8.1)</h1>
        {!(session && activeTab === "sims") && (
          <>
            <p className={styles.heroLead}>
              500 שאלות מדורגות ב-10 נושאים לפי מאגר משרד העבודה גרסה 8.1 (אוגוסט 2026), לימוד באמצעות אנלוגיות,
              תרגול גם-וגם (אמריקאיות + פתוח), Quick 10, מבחן מתוזמן, יומן מבחנים, 6 מעבדות שטח, סדנת שרטוט ובונה לוחות.
            </p>

            <div className={styles.heroStats}>
              <div className={styles.heroStat}>
                <strong dir="ltr">{LICENSING_QUESTION_BANK.length}</strong>
                <span>שאלות מותאמות מאגר 8.1 ב-10 נושאים</span>
              </div>
              <div className={styles.heroStat}>
                <strong dir="ltr">{overview.totalAttempts}</strong>
                <span>סימולציות ביומן שלך</span>
              </div>
              <div className={styles.heroStat}>
                <strong dir="ltr">{overview.totalAttempts > 0 ? `${overview.averagePercentage}%` : "—"}</strong>
                <span>ממוצע ציונים (עובר: {PASSING_PERCENTAGE}%)</span>
              </div>
              <div className={styles.heroStat}>
                <strong dir="ltr">{overview.weakTopics.length}</strong>
                <span>נושאים הדורשים חיזוק</span>
              </div>
            </div>
          </>
        )}
      </section>

      {/* ORGANIZED 2-GROUP NAVIGATION TABS */}
      <nav className={styles.tabsNav} role="tablist" aria-label="מדורי הכנה לרישוי">
        <div className={styles.tabGroupRow}>
          <span className={styles.tabGroupLabel}>📝 תרגול, מבחנים ועיון</span>
          <div className={styles.tabGroupButtons}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "sims"}
              className={`${styles.tabBtn} ${activeTab === "sims" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("sims")}
            >
              ⚡ Quick 10 וסימולציות
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "journal"}
              className={`${styles.tabBtn} ${activeTab === "journal" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("journal")}
            >
              📊 יומן מבחנים
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "flashcards"}
              className={`${styles.tabBtn} ${activeTab === "flashcards" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("flashcards")}
            >
              🃏 כרטיסיות שינון ({LICENSED_FLASHCARDS.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "formulas"}
              className={`${styles.tabBtn} ${activeTab === "formulas" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("formulas")}
            >
              📐 נוסחאון וטיפים
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "regs"}
              className={`${styles.tabBtn} ${activeTab === "regs" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("regs")}
            >
              📘 תקנות, PV ו-EV
            </button>
          </div>
        </div>

        <div className={styles.tabGroupRow}>
          <span className={styles.tabGroupLabel}>🛠️ מעבדות, שרטוט וחיווט</span>
          <div className={styles.tabGroupButtons}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "sketch"}
              className={`${styles.tabBtn} ${activeTab === "sketch" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("sketch")}
            >
              ✏️ למד לשרטט (8)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "panel"}
              className={`${styles.tabBtn} ${activeTab === "panel" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("panel")}
            >
              🏗️ בונה לוח חד-קווי
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "wiring"}
              className={`${styles.tabBtn} ${activeTab === "wiring" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("wiring")}
            >
              ⚡ סימולטור חיווט (7)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "cable"}
              className={`${styles.tabBtn} ${activeTab === "cable" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("cable")}
            >
              🔌 מחשבון שטח חתך
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "visuals"}
              className={`${styles.tabBtn} ${activeTab === "visuals" ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab("visuals")}
            >
              🛁 עזרים מונפשים
            </button>
          </div>
        </div>
      </nav>

      {/* ===================================================================
          TAB 1: QUICK 10, TOPIC SIMULATIONS & MOCK EXAM
         =================================================================== */}
      {activeTab === "sims" && (
        <section className={styles.card}>
          {!session ? (
            <>
              <div className={styles.cardHead}>
                <div>
                  <h2>סימולציות תרגול ומבחן מתוזמן — מאגר 8.1</h2>
                  <p>כל סימולציה נשמרת אוטומטית ביומן המבחנים האישי כדי לזהות חוזקות וחולשות.</p>
                </div>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", fontSize: "0.86rem", fontWeight: 800 }}>
                  <input
                    type="checkbox"
                    checked={instantFeedbackPref}
                    onChange={(e) => setInstantFeedbackPref(e.target.checked)}
                  />
                  הצג הסבר מיידי אחרי כל שאלה בתרגול
                </label>
              </div>

              <div className={styles.quickModesGrid}>
                <article className={styles.modeCard}>
                  <div>
                    <h3>⚡ Quick 10 מאוזן</h3>
                    <p>10 שאלות מהירות המכסות את כל 10 נושאי מאגר 8.1 — אידיאלי לחזרה יומית של 5 דקות.</p>
                  </div>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() =>
                      startSession("quick10", "Quick 10 מאוזן", buildQuick10(), null, instantFeedbackPref)
                    }
                  >
                    התחל Quick 10
                  </button>
                </article>

                <article className={styles.modeCard}>
                  <div>
                    <h3>🎯 Quick 10 לחיזוק חולשות</h3>
                    <p>
                      {overview.weakTopics.length > 0
                        ? `מתמקד אוטומטית ב-${overview.weakTopics.map((w) => w.shortTitle).join(", ")} (עד 6 שאלות ממוקדות + 4 חזרה).`
                        : "לאחר המבחן הראשון שלך, מצב זה ישלוף אוטומטית שאלות מהנושאים שבהם טעית."}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={styles.tealBtn}
                    onClick={() =>
                      startSession(
                        "quick10",
                        "Quick 10 חיזוק חולשות",
                        buildQuick10(overview.weakTopics.map((w) => w.topicId)),
                        null,
                        instantFeedbackPref,
                      )
                    }
                  >
                    תרגל נקודות חולשה
                  </button>
                </article>

                <article className={styles.modeCard}>
                  <div>
                    <h3>⏱️ מבחן סימולציה מתוזמן (30 שאלות)</h3>
                    <p>30 שאלות אקראיות מכל המאגר עם שעון עצר (45 דקות), סימון שאלות לבדיקה וציון בסיום כמו בבחינה אמיתית.</p>
                  </div>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() =>
                      startSession("mock", "מבחן סימולציה (30 שאלות)", buildMockExam(30), 45 * 60, false)
                    }
                  >
                    התחל מבחן מתוזמן
                  </button>
                </article>

                <article className={styles.modeCard}>
                  <div>
                    <h3>🧮 אימון חישובי אינסופי (מספרים חדשים)</h3>
                    <p>מחולל אוטומטית 10 שאלות חישוב עם נתונים חדשים בכל הפעלה: LT, מפל מתח, טמפרטורה α, כוונון LSI, קצר שנאי וקבלים ×1.43.</p>
                  </div>
                  <button
                    type="button"
                    className={styles.tealBtn}
                    onClick={() =>
                      startSession(
                        "dynamic-calc",
                        "אימון חישובי דינמי (10 שאלות)",
                        generateDynamicLicensingQuestions(10),
                        null,
                        instantFeedbackPref,
                      )
                    }
                  >
                    הגרל 10 שאלות חישוב חדשות
                  </button>
                </article>
              </div>

              {mistakeQuestions.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                    padding: "0.95rem 1.15rem",
                    marginBottom: "1rem",
                    borderRadius: 15,
                    border: "1.5px solid #fda4af",
                    background: "rgba(255, 241, 242, 0.7)",
                  }}
                >
                  <div>
                    <strong style={{ fontSize: "0.96rem", color: "#9f1239", display: "block" }}>
                      🎯 תרגול הטעויות שלי בלבד ({mistakeQuestions.length} שאלות ממתינות לתיקון)
                    </strong>
                    <span style={{ fontSize: "0.84rem", color: "#881337" }}>
                      כל שאלה שתענו עליה נכון תימחק אוטומטית מהרשימה! (כבר נסגרו {mistakeBank.resolvedCount} טעויות)
                    </span>
                  </div>
                  <button
                    type="button"
                    className={styles.dangerBtn}
                    onClick={() =>
                      startSession(
                        "quick10",
                        `תיקון הטעויות שלי (${mistakeQuestions.length} שאלות)`,
                        mistakeQuestions,
                        null,
                        true,
                      )
                    }
                  >
                    🎯 נקה עכשיו את הטעויות שלי ←
                  </button>
                </div>
              )}

              <div className={styles.cardHead} style={{ marginTop: "0.4rem" }}>
                <div>
                  <h2>🗂️ 10 נושאי מאגר משרד העבודה (גרסה 8.1 — אוגוסט 2026 · 500 שאלות)</h2>
                  <p>
                    בכל נושא בדיוק <strong>50 שאלות מדורגות</strong> לפי דרגות הבחינה (20 בסיסי/מוסמך ← 18 הנדסאים ← 12 מהנדסים) +{" "}
                    <strong>המחשה אינטואיטיבית באנלוגיה</strong> לפני התרגול.
                  </p>
                </div>
              </div>

              {/* DIFFICULTY & PRACTICE FORMAT BAR */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  padding: "12px 14px",
                  borderRadius: 14,
                  border: "1px solid rgba(148,163,184,0.35)",
                  marginBottom: 14,
                }}
              >
                <div className={styles.chipRow}>
                  <span style={{ fontSize: "0.82rem", fontWeight: 900 }}>🎯 סינון רמת קושי (עמ׳ 460 במאגר 8.1):</span>
                  {(
                    [
                      ["all", "📚 כל 50 השאלות (מדורג 1←3)"],
                      [1, "🟢 רמה 1: בסיסי / טכנאי-מוסמך (20)"],
                      [2, "🟠 רמה 2: הנדסאים ומהנדסים (18)"],
                      [3, "🔴 רמה 3: מהנדסים / מתקדם (12)"],
                      ["v81", "🆕 חדש בגרסה 8.1 (אוגוסט 2026)"],
                    ] as Array<[TopicSimulationFilter, string]>
                  ).map(([val, lbl]) => (
                    <button
                      key={String(val)}
                      type="button"
                      className={topicDiffFilter === val ? styles.primaryBtn : styles.chipBtn}
                      style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                      onClick={() => setTopicDiffFilter(val)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <div className={styles.chipRow}>
                  <span style={{ fontSize: "0.82rem", fontWeight: 900 }}>📝 שיטת תרגול (במבחן האמיתי: אמריקאיות):</span>
                  {(
                    [
                      ["mixed", "🔀 גם וגם (משולב אמריקאי + פתוח)"],
                      ["mcq", "☑️ שאלות אמריקאיות בלבד (כמו במבחן)"],
                      ["open", "✍️ תרגול פתוח (נסח תשובה ← חשוף אפשרויות)"],
                    ] as Array<["mixed" | "mcq" | "open", string]>
                  ).map(([fmt, lbl]) => (
                    <button
                      key={fmt}
                      type="button"
                      className={practiceFormat === fmt ? styles.tealBtn : styles.chipBtn}
                      style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                      onClick={() => setPracticeFormat(fmt)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {/* EXPANDED ANALOGY GUIDE DRAWER FOR SELECTED TOPIC */}
              {openAnalogyTopicId && (() => {
                const an = LICENSING_TOPIC_ANALOGIES[openAnalogyTopicId];
                const meta = LICENSING_TOPICS.find((t) => t.id === openAnalogyTopicId)!;
                return (
                  <section
                    aria-label={`המחשה באנלוגיה: ${meta.title}`}
                    style={{
                      border: "2px solid #0284c7",
                      borderRadius: 16,
                      padding: "16px 18px",
                      marginBottom: 16,
                      background: "rgba(2,132,199,0.06)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
                      <strong style={{ fontSize: "1.06rem" }}>
                        {an.emoji} הבנה באנלוגיה — נושא {an.orderNumber}: {an.analogyTitleHe}
                      </strong>
                      <button
                        type="button"
                        className={styles.chipBtn}
                        onClick={() => setOpenAnalogyTopicId(null)}
                      >
                        ✕ סגור
                      </button>
                    </div>
                    <p style={{ fontWeight: 800, margin: "0 0 6px 0", color: "#0369a1" }}>{an.taglineHe}</p>
                    <p style={{ margin: "0 0 12px 0", lineHeight: 1.65, fontSize: "0.92rem" }}>{an.storyHe}</p>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8, marginBottom: 10 }}>
                      {an.mappings.map((m) => (
                        <div
                          key={m.conceptHe}
                          style={{
                            border: "1px solid rgba(148,163,184,0.4)",
                            borderRadius: 10,
                            padding: "9px 11px",
                            fontSize: "0.84rem",
                          }}
                        >
                          <div style={{ fontWeight: 900, marginBottom: 2 }}>⚡ {m.conceptHe}</div>
                          <div style={{ opacity: 0.9, marginBottom: 3 }}>🌍 <strong>באנלוגיה:</strong> {m.analogyHe}</div>
                          <div style={{ color: "#0d9488", fontWeight: 700 }}>✓ {m.takeawayHe}</div>
                        </div>
                      ))}
                    </div>

                    <div style={{ fontSize: "0.84rem", marginBottom: 8 }}>
                      <strong>⚠️ גבול האנלוגיה:</strong> {an.limitHe}
                    </div>
                    <div style={{ fontSize: "0.83rem", marginBottom: 10 }}>
                      <strong>🆕 דגשים ממאגר 8.1 (אוגוסט 2026):</strong>{" "}
                      {an.v81HighlightsHe.join(" • ")}
                    </div>
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      onClick={() => {
                        const qs = buildTopicSimulation(openAnalogyTopicId, undefined, topicDiffFilter);
                        if (qs.length > 0) {
                          startSession(
                            "topic",
                            `נושא ${an.orderNumber}: ${meta.shortTitle}`,
                            qs,
                            null,
                            instantFeedbackPref,
                          );
                        }
                      }}
                    >
                      🚀 הבנתי את האנלוגיה — התחל לתרגל ({buildTopicSimulation(openAnalogyTopicId, undefined, topicDiffFilter).length} שאלות) ←
                    </button>
                  </section>
                );
              })()}

              <div className={styles.topicsGrid}>
                {LICENSING_TOPICS.map((topic, idx) => {
                  const stat = overview.topicSummaries.find((s) => s.topicId === topic.id);
                  const allTopicQs = LICENSING_QUESTION_BANK.filter((q) => q.topicId === topic.id);
                  const filteredQs =
                    topicDiffFilter === "all"
                      ? allTopicQs
                      : topicDiffFilter === "v81"
                        ? allTopicQs.filter((q) => q.isNewInV81)
                        : allTopicQs.filter((q) => (q.difficulty ?? 1) === topicDiffFilter);
                  const an = LICENSING_TOPIC_ANALOGIES[topic.id];
                  return (
                    <article key={topic.id} className={styles.topicCard}>
                      <div>
                        <div className={styles.topicCardTop}>
                          <span className={styles.topicIcon}>
                            {topic.icon} <small style={{ fontSize: "0.75rem", fontWeight: 900 }}>נושא {idx + 1}</small>
                          </span>
                          <span
                            className={`${styles.statusBadge} ${
                              stat?.status === "strong"
                                ? styles.statusStrong
                                : stat?.status === "weak"
                                  ? styles.statusWeak
                                  : stat?.status === "medium"
                                    ? styles.statusMedium
                                    : styles.statusUntested
                            }`}
                          >
                            {stat?.accuracy !== null && stat?.accuracy !== undefined ? `${stat.accuracy}%` : `${allTopicQs.length} שאלות`}
                          </span>
                        </div>
                        <h4>{topic.title}</h4>
                        <p>{topic.description}</p>
                        <div style={{ fontSize: "0.78rem", fontWeight: 700, opacity: 0.9, marginTop: 4 }}>
                          {an.emoji} אנלוגיה: {an.analogyTitleHe.split("(")[0].trim()}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                        <button
                          type="button"
                          className={styles.chipBtn}
                          style={{ flex: "1 1 110px", padding: "7px 8px", fontSize: "0.8rem" }}
                          onClick={() =>
                            setOpenAnalogyTopicId((prev) => (prev === topic.id ? null : topic.id))
                          }
                        >
                          {openAnalogyTopicId === topic.id ? "✓ אנלוגיה פתוחה" : "💡 למד באנלוגיה"}
                        </button>
                        <button
                          type="button"
                          className={styles.secondaryBtn}
                          style={{ flex: "1 1 120px", padding: "7px 10px", fontSize: "0.82rem" }}
                          disabled={filteredQs.length === 0}
                          onClick={() =>
                            startSession(
                              "topic",
                              `נושא ${idx + 1}: ${topic.shortTitle}`,
                              buildTopicSimulation(topic.id, undefined, topicDiffFilter),
                              null,
                              instantFeedbackPref,
                            )
                          }
                        >
                          תרגל ({filteredQs.length})
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          ) : session.finishedRecord ? (
            /* EXAM RESULT SUMMARY */
            <div>
              <div className={styles.examHeaderBar}>
                <div>
                  <strong style={{ fontSize: "1.1rem" }}>
                    {session.finishedRecord.passed ? "✅ עברת את הסימולציה בהצלחה!" : "📝 הסימולציה הסתיימה — מומלץ לחזק את הנושאים שטעית בהם"}
                  </strong>
                  <div style={{ fontSize: "0.86rem", color: "#cbd5e1", marginTop: "0.2rem" }}>
                    {session.label} · נשמר אוטומטית ביומן המבחנים האישי
                  </div>
                </div>
                <span className={styles.examTimer} dir="ltr">
                  {session.finishedRecord.score} / {session.finishedRecord.total} ({session.finishedRecord.percentage}%)
                </span>
              </div>

              <div className={styles.examFooter} style={{ marginBottom: "1.1rem", marginTop: 0 }}>
                <div className={styles.chipRow}>
                  <button type="button" className={styles.primaryBtn} onClick={() => setSession(null)}>
                    חזרה לבחירת סימולציה
                  </button>
                  <button type="button" className={styles.tealBtn} onClick={() => setActiveTab("journal")}>
                    📊 פתח יומן מבחנים אישי
                  </button>
                  <button type="button" className={styles.secondaryBtn} onClick={() => window.print()}>
                    🖨️ הדפס דו״ח תוצאות
                  </button>
                </div>
                <span style={{ fontSize: "0.86rem", fontWeight: 800, color: "#475569" }}>
                  זמן ביצוע: <span dir="ltr">{formatTimer(session.finishedRecord.durationSeconds)}</span>
                </span>
              </div>

              <div className={styles.chipRow} style={{ marginBottom: "0.85rem" }}>
                {(
                  [
                    ["all", `כל השאלות (${session.questions.length})`],
                    [
                      "wrong",
                      `רק שגויות (${session.questions.filter((q) => session.answers[q.id] !== q.correctIndex).length})`,
                    ],
                    [
                      "flagged",
                      `מסומנות לבדיקה (${session.questions.filter((q) => session.flagged[q.id]).length})`,
                    ],
                  ] as const
                ).map(([fId, lbl]) => (
                  <button
                    key={fId}
                    type="button"
                    className={`${styles.chipBtn} ${reviewFilter === fId ? styles.chipBtnActive : ""}`}
                    onClick={() => setReviewFilter(fId)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className={styles.refLabsStack}>
                {session.questions
                  .map((q, idx) => ({ q, idx }))
                  .filter(({ q }) => {
                    if (reviewFilter === "wrong") return session.answers[q.id] !== q.correctIndex;
                    if (reviewFilter === "flagged") return Boolean(session.flagged[q.id]);
                    return true;
                  })
                  .map(({ q, idx }) => {
                    const chosen = session.answers[q.id];
                    const ok = chosen === q.correctIndex;
                    const rem = getRemediationLinkForTopic(q.topicId);
                    return (
                      <div key={q.id} className={styles.topicBarRow}>
                        <div className={styles.topicBarHead}>
                          <span>
                            {ok ? "✅" : "❌"} שאלה {idx + 1}: {q.prompt}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.86rem", color: "#065f46", fontWeight: 800 }}>
                          תשובה נכונה: {q.options[q.correctIndex]}
                        </div>
                        {chosen !== undefined && !ok && (
                          <div style={{ fontSize: "0.85rem", color: "#9f1239", fontWeight: 700 }}>
                            התשובה שבחרת: {q.options[chosen]}
                          </div>
                        )}
                        <div style={{ fontSize: "0.85rem", color: "#334155", lineHeight: 1.5 }}>
                          <strong>הסבר:</strong> {q.explanation} <em>({q.reference})</em>
                        </div>
                        {!ok && (
                          <div>
                            <button
                              type="button"
                              className={styles.chipBtn}
                              onClick={() => {
                                const tabMatch = rem.href.split("tab=")[1];
                                setSession(null);
                                setActiveTab(parseTabParam(tabMatch ?? null));
                              }}
                            >
                              {rem.label} ←
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          ) : currentQuestion ? (
            /* ACTIVE QUESTION RUNNER */
            <div>
              <div className={styles.examHeaderBar}>
                <div>
                  <strong>{session.label}</strong>
                  <div style={{ fontSize: "0.82rem", color: "#cbd5e1" }}>
                    שאלה {session.currentIndex + 1} מתוך {session.questions.length} · נענו{" "}
                    {Object.keys(session.answers).length}
                  </div>
                </div>
                <div className={styles.chipRow}>
                  <span className={styles.examTimer} dir="ltr">
                    ⏱️ {remainingSec !== null ? formatTimer(remainingSec) : formatTimer(elapsedSec)}
                  </span>
                  <button type="button" className={styles.dangerBtn} onClick={() => setSession(null)}>
                    יציאה
                  </button>
                </div>
              </div>

              <div className={styles.qNavPills}>
                {session.questions.map((q, idx) => {
                  const isCurr = idx === session.currentIndex;
                  const isAns = session.answers[q.id] !== undefined;
                  const isFlag = Boolean(session.flagged[q.id]);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      className={[
                        styles.qPill,
                        isCurr ? styles.qPillCurrent : isAns ? styles.qPillAnswered : "",
                        isFlag ? styles.qPillFlagged : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => setSession({ ...session, currentIndex: idx })}
                      aria-label={`עבור לשאלה ${idx + 1}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className={styles.qPromptBox}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.78rem", fontWeight: 900, color: "#b45309" }}>
                      {LICENSING_TOPICS.find((t) => t.id === currentQuestion.topicId)?.title}
                    </span>
                    {currentQuestion.difficulty && (
                      <span
                        style={{
                          background: LICENSING_DIFFICULTY_META[currentQuestion.difficulty].color,
                          color: "#ffffff",
                          borderRadius: 999,
                          padding: "2px 9px",
                          fontSize: "0.72rem",
                          fontWeight: 800,
                        }}
                      >
                        {LICENSING_DIFFICULTY_META[currentQuestion.difficulty].labelHe}
                      </span>
                    )}
                    {currentQuestion.isNewInV81 && (
                      <span
                        style={{
                          background: "#0284c7",
                          color: "#ffffff",
                          borderRadius: 999,
                          padding: "2px 9px",
                          fontSize: "0.72rem",
                          fontWeight: 800,
                        }}
                      >
                        🆕 חדש 8.1
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                    {currentQuestion.analogyHint && session.mode !== "mock" && (
                      <button
                        type="button"
                        className={styles.chipBtn}
                        style={{ padding: "4px 10px", fontSize: "0.76rem" }}
                        onClick={() => setShowAnalogyHintInSession((v) => !v)}
                      >
                        💡 {showAnalogyHintInSession ? "הסתר אנלוגיה" : "רמז באנלוגיה"}
                      </button>
                    )}
                    <SpeakButton text={currentQuestion.prompt} label="הקרא שאלה" compact />
                  </div>
                </div>
                <h3>{currentQuestion.prompt}</h3>
                {showAnalogyHintInSession && currentQuestion.analogyHint && (
                  <div
                    style={{
                      marginTop: 8,
                      padding: "8px 12px",
                      borderRadius: 10,
                      borderRight: "4px solid #0284c7",
                      background: "rgba(2,132,199,0.09)",
                      fontSize: "0.86rem",
                      fontWeight: 700,
                    }}
                  >
                    {LICENSING_TOPIC_ANALOGIES[currentQuestion.topicId].emoji}{" "}
                    <strong>תחשוב על זה באנלוגיה:</strong> {currentQuestion.analogyHint}
                  </div>
                )}
              </div>

              <ExamScratchpad questionKey={currentQuestion.id} compact />

              {(() => {
                const useOpenRecall =
                  session.mode !== "mock" &&
                  session.answers[currentQuestion.id] === undefined &&
                  !revealedOptionsMap[currentQuestion.id] &&
                  (practiceFormat === "open" ||
                    (practiceFormat === "mixed" && session.currentIndex % 2 === 1));

                if (useOpenRecall) {
                  return (
                    <div
                      style={{
                        border: "1.5px dashed #0284c7",
                        borderRadius: 14,
                        padding: "14px 16px",
                        marginBottom: 14,
                        background: "rgba(2,132,199,0.05)",
                      }}
                    >
                      <div style={{ fontWeight: 900, fontSize: "0.9rem", marginBottom: 6 }}>
                        ✍️ תרגול פתוח (לפני האפשרויות האמריקאיות): נסחו תשובה או חישוב משלכם
                      </div>
                      <textarea
                        rows={2}
                        value={openRecallDrafts[currentQuestion.id] ?? ""}
                        onChange={(e) =>
                          setOpenRecallDrafts((prev) => ({
                            ...prev,
                            [currentQuestion.id]: e.target.value,
                          }))
                        }
                        placeholder="כתבו כאן בקצרה את התשובה או הדרך שלכם, ואז חשפו את 4 האפשרויות לבחירה ובדיקה..."
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: 10,
                          border: "1px solid #94a3b8",
                          fontFamily: "inherit",
                          fontSize: "0.92rem",
                          marginBottom: 10,
                        }}
                      />
                      <button
                        type="button"
                        className={styles.primaryBtn}
                        onClick={() =>
                          setRevealedOptionsMap((prev) => ({ ...prev, [currentQuestion.id]: true }))
                        }
                      >
                        👁️ חשוף את 4 האפשרויות האמריקאיות ובחור תשובה
                      </button>
                    </div>
                  );
                }

                return (
                  <div className={styles.optionsList}>
                    {currentQuestion.options.map((opt, idx) => {
                      const chosen = session.answers[currentQuestion.id];
                      const showInstant = session.instantCheck && chosen !== undefined;
                      const isCorrect = idx === currentQuestion.correctIndex;
                      const isSelected = chosen === idx;
                      const cls = showInstant
                        ? isCorrect
                          ? styles.optionCorrect
                          : isSelected
                            ? styles.optionWrong
                            : ""
                        : isSelected
                          ? styles.optionSelected
                          : "";
                      const letters = ["א׳", "ב׳", "ג׳", "ד׳"];
                      return (
                        <button
                          key={`${currentQuestion.id}-${idx}`}
                          type="button"
                          className={`${styles.optionBtn} ${cls}`}
                          onClick={() => {
                            setSession({
                              ...session,
                              answers: { ...session.answers, [currentQuestion.id]: idx },
                            });
                            trackLicensingAnswerInMistakeBank(
                              currentQuestion.id,
                              idx === currentQuestion.correctIndex,
                            );
                          }}
                        >
                          <span className={styles.optIndex}>{letters[idx]}</span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                );
              })()}

              {session.instantCheck && session.answers[currentQuestion.id] !== undefined && (
                <div className={styles.explanationBox} role="status" aria-live="polite">
                  <strong>
                    {session.answers[currentQuestion.id] === currentQuestion.correctIndex
                      ? "✅ תשובה נכונה! "
                      : "❌ שגוי — שים לב להסבר: "}
                  </strong>
                  {currentQuestion.explanation}
                  {currentQuestion.analogyHint && (
                    <div style={{ marginTop: "0.35rem", fontSize: "0.84rem", fontWeight: 700 }}>
                      💡 באנלוגיה: {currentQuestion.analogyHint}
                    </div>
                  )}
                  <div style={{ marginTop: "0.35rem", fontSize: "0.82rem", color: "#0369a1", fontWeight: 800 }}>
                    סימוכין: {currentQuestion.reference}
                  </div>
                  {session.answers[currentQuestion.id] !== currentQuestion.correctIndex && (() => {
                    const rem = getRemediationLinkForTopic(currentQuestion.topicId);
                    return (
                      <div style={{ marginTop: "0.55rem" }}>
                        <button
                          type="button"
                          className={styles.chipBtn}
                          onClick={() => {
                            const tabMatch = rem.href.split("tab=")[1];
                            setActiveTab(parseTabParam(tabMatch ?? null));
                          }}
                        >
                          {rem.label} ←
                        </button>
                      </div>
                    );
                  })()}
                </div>
              )}

              <div className={styles.examFooter}>
                <div className={styles.chipRow}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    disabled={session.currentIndex === 0}
                    onClick={() =>
                      setSession({ ...session, currentIndex: Math.max(0, session.currentIndex - 1) })
                    }
                  >
                    → הקודמת
                  </button>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() =>
                      setSession({
                        ...session,
                        flagged: {
                          ...session.flagged,
                          [currentQuestion.id]: !session.flagged[currentQuestion.id],
                        },
                      })
                    }
                  >
                    {session.flagged[currentQuestion.id] ? "🚩 מסומנת לבדיקה" : "🏳️ סמן לבדיקה"}
                  </button>
                  {session.currentIndex < session.questions.length - 1 && (
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      onClick={() =>
                        setSession({
                          ...session,
                          currentIndex: Math.min(session.questions.length - 1, session.currentIndex + 1),
                        })
                      }
                    >
                      הבאה ←
                    </button>
                  )}
                </div>

                <button type="button" className={styles.tealBtn} onClick={finishSession}>
                  ✅ סיים והגש ליומן המבחנים
                </button>
              </div>
            </div>
          ) : null}
        </section>
      )}

      {/* ===================================================================
          TAB 2: PERSONAL EXAM JOURNAL (STRENGTHS & WEAKNESSES)
         =================================================================== */}
      {activeTab === "journal" && (
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2>📊 יומן המבחנים האישי — חוזקות וחולשות לפי נושא</h2>
              <p>המערכת עוקבת אחרי כל ניסיון שלך ומסמנת אוטומטית נושאים חזקים (80%+) ונושאים לחיזוק (&lt;65%).</p>
            </div>
            {journal.attempts.length > 0 && (
              <button type="button" className={styles.dangerBtn} onClick={() => clearExamJournal()}>
                איפוס יומן מבחנים
              </button>
            )}
          </div>

          <div className={styles.kpiRow}>
            <div className={styles.kpiBox}>
              <strong dir="ltr">{overview.totalAttempts}</strong>
              <span>סימולציות שבוצעו</span>
            </div>
            <div className={styles.kpiBox}>
              <strong dir="ltr">{overview.totalAttempts ? `${overview.averagePercentage}%` : "—"}</strong>
              <span>ציון ממוצע</span>
            </div>
            <div className={styles.kpiBox}>
              <strong dir="ltr">{overview.totalAttempts ? `${overview.bestPercentage}%` : "—"}</strong>
              <span>ציון שיא</span>
            </div>
            <div className={styles.kpiBox}>
              <strong dir="ltr">
                {overview.passCount} / {overview.totalAttempts}
              </strong>
              <span>עמידה בציון עובר ({PASSING_PERCENTAGE}%)</span>
            </div>
          </div>

          <h3 style={{ margin: "0 0 0.7rem", fontSize: "1.02rem", fontWeight: 900 }}>
            פירוט שליטה ב-10 תחומי הרישוי (מאגר 8.1)
          </h3>
          <div className={styles.strengthGrid}>
            {overview.topicSummaries.map((topic) => {
              const barColor =
                topic.status === "strong"
                  ? "#10b981"
                  : topic.status === "medium"
                    ? "#f59e0b"
                    : topic.status === "weak"
                      ? "#f43f5e"
                      : "#94a3b8";
              const statusLabel =
                topic.status === "strong"
                  ? "חוזקה"
                  : topic.status === "medium"
                    ? "בדרך לשליטה"
                    : topic.status === "weak"
                      ? "דורש חיזוק"
                      : "טרם תורגל";
              const badgeCls =
                topic.status === "strong"
                  ? styles.statusStrong
                  : topic.status === "medium"
                    ? styles.statusMedium
                    : topic.status === "weak"
                      ? styles.statusWeak
                      : styles.statusUntested;

              return (
                <div key={topic.topicId} className={styles.topicBarRow}>
                  <div className={styles.topicBarHead}>
                    <span>
                      {topic.icon} {topic.title}
                    </span>
                    <span className={`${styles.statusBadge} ${badgeCls}`}>
                      {topic.accuracy !== null ? `${topic.accuracy}% · ${statusLabel}` : statusLabel}
                    </span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={styles.barFill}
                      style={{ width: `${topic.accuracy ?? 0}%`, backgroundColor: barColor }}
                    />
                  </div>
                  <div className={styles.topicBarFoot}>
                    <span>
                      נענו נכון: <strong dir="ltr">{topic.correct}/{topic.total}</strong>
                    </span>
                    <button
                      type="button"
                      className={styles.chipBtn}
                      onClick={() =>
                        startSession(
                          "topic",
                          `חיזוק: ${topic.shortTitle}`,
                          buildTopicSimulation(topic.topicId),
                          null,
                          true,
                        )
                      }
                    >
                      תרגל עכשיו ←
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <h3 style={{ margin: "0 0 0.6rem", fontSize: "1.02rem", fontWeight: 900 }}>היסטוריית מבחנים</h3>
          {journal.attempts.length === 0 ? (
            <div className={styles.topicBarRow}>
              <span>עדיין לא ביצעת סימולציות. התחל ב-Quick 10 כדי למלא את היומן האישי שלך!</span>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className={styles.historyTable}>
                <thead>
                  <tr>
                    <th>סימולציה</th>
                    <th>ציון</th>
                    <th>אחוז</th>
                    <th>סטטוס</th>
                    <th>זמן</th>
                  </tr>
                </thead>
                <tbody>
                  {journal.attempts.slice(0, 15).map((a) => (
                    <tr key={a.id}>
                      <td>{a.label}</td>
                      <td dir="ltr">
                        {a.score} / {a.total}
                      </td>
                      <td dir="ltr">{a.percentage}%</td>
                      <td>
                        <span className={`${styles.statusBadge} ${a.passed ? styles.statusStrong : styles.statusWeak}`}>
                          {a.passed ? "עבר ✓" : "לחיזוק"}
                        </span>
                      </td>
                      <td dir="ltr">{formatTimer(a.durationSeconds)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ===================================================================
          TAB 2B: SMART FLASHCARDS (32 THRESHOLD CARDS)
         =================================================================== */}
      {activeTab === "flashcards" && <FlashcardsDeck />}

      {/* ===================================================================
          TAB 2C: INTERACTIVE PRACTICAL WIRING SIMULATOR
         =================================================================== */}
      {activeTab === "wiring" && <WiringSimulatorLab />}

      {/* ===================================================================
          TAB 3: 3-CRITERION LV CABLE SIZING CALCULATOR
         =================================================================== */}
      {activeTab === "cable" && (
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2>🔌 מחשבון שטח חתך כבל במתח נמוך (3 קריטריונים במקביל)</h2>
              <p>
                בודק בו-זמנית: (1) העמסה ותיאום הגנות <span dir="ltr">Ib ≤ In ≤ Iz</span>, (2) מפל מתח מותר (<span dir="ltr">3%</span> תאורה / <span dir="ltr">5%</span> כוח),
                (3) עמידות תרמית בזרם קצר אדיאבטי <span dir="ltr">S ≥ Ik·√t / k</span>.
              </p>
            </div>
            <button type="button" className={styles.secondaryBtn} onClick={() => window.print()}>
              🖨️ הדפס חישוב
            </button>
          </div>

          <div className={styles.calcLayout}>
            <div className={styles.calcFormGrid}>
              <label className={styles.fieldLabel}>
                מערכת הזנה
                <select
                  value={cableInput.phases}
                  onChange={(e) => setCableInput({ ...cableInput, phases: Number(e.target.value) as 1 | 3 })}
                >
                  <option value={1}>חד-פאזי (230V)</option>
                  <option value={3}>תלת-פאזי (400V)</option>
                </select>
              </label>

              <label className={styles.fieldLabel}>
                חומר המוליך
                <select
                  value={cableInput.material}
                  onChange={(e) => setCableInput({ ...cableInput, material: e.target.value as ConductorMaterial })}
                >
                  <option value="copper">נחושת (Cu)</option>
                  <option value="aluminum">אלומיניום (Al — מינימום 16 ממ״ר)</option>
                </select>
              </label>

              <label className={styles.fieldLabel}>
                סוג בידוד
                <select
                  value={cableInput.insulation}
                  onChange={(e) => setCableInput({ ...cableInput, insulation: e.target.value as InsulationType })}
                >
                  <option value="XLPE90">XLPE 90°C (כבל ירוק N2XY)</option>
                  <option value="PVC70">PVC 70°C (מוליכים / NYY)</option>
                </select>
              </label>

              <label className={styles.fieldLabel}>
                שיטת התקנה
                <select
                  value={cableInput.installMethod}
                  onChange={(e) => setCableInput({ ...cableInput, installMethod: e.target.value as InstallMethod })}
                >
                  <option value="conduit-wall">בצינור בקיר / תעלה סגורה</option>
                  <option value="tray-air">על סולם / מגש מאוורר באוויר</option>
                  <option value="buried">טמון ישירות באדמה</option>
                </select>
              </label>

              <label className={styles.fieldLabel}>
                סוג עומס (גבול מפל מתח)
                <select
                  value={cableInput.loadUsage}
                  onChange={(e) => setCableInput({ ...cableInput, loadUsage: e.target.value as LoadUsage })}
                >
                  <option value="lighting">תאורה (עד 3%)</option>
                  <option value="power">כוח / שקעים / עמדת EV (עד 5%)</option>
                </select>
              </label>

              <label className={styles.fieldLabel}>
                זרם תכנון Ib [A]
                <input
                  type="number"
                  min={1}
                  max={200}
                  step={1}
                  dir="ltr"
                  value={cableInput.currentAmps}
                  onChange={(e) => setCableInput({ ...cableInput, currentAmps: Number(e.target.value) })}
                />
              </label>

              <label className={styles.fieldLabel}>
                אורך הקו L [m]
                <input
                  type="number"
                  min={1}
                  max={500}
                  step={1}
                  dir="ltr"
                  value={cableInput.lengthMeters}
                  onChange={(e) => setCableInput({ ...cableInput, lengthMeters: Number(e.target.value) })}
                />
              </label>

              <label className={styles.fieldLabel}>
                מקדם הספק (cos φ)
                <input
                  type="number"
                  min={0.5}
                  max={1}
                  step={0.05}
                  dir="ltr"
                  value={cableInput.cosPhi}
                  onChange={(e) => setCableInput({ ...cableInput, cosPhi: Number(e.target.value) })}
                />
              </label>

              <label className={styles.fieldLabel}>
                טמפרטורת סביבה [°C]
                <input
                  type="number"
                  min={10}
                  max={55}
                  step={5}
                  dir="ltr"
                  value={cableInput.ambientTempC}
                  onChange={(e) => setCableInput({ ...cableInput, ambientTempC: Number(e.target.value) })}
                />
              </label>

              <label className={styles.fieldLabel}>
                מקדם קיבוץ מעגלים (Kg)
                <select
                  value={cableInput.groupingFactor}
                  onChange={(e) => setCableInput({ ...cableInput, groupingFactor: Number(e.target.value) })}
                >
                  <option value={1}>מעגל בודד (1.00)</option>
                  <option value={0.8}>2 מעגלים צמודים (0.80)</option>
                  <option value={0.7}>3 מעגלים צמודים (0.70)</option>
                  <option value={0.65}>4 מעגלים צמודים (0.65)</option>
                  <option value={0.6}>5 מעגלים צמודים (0.60)</option>
                </select>
              </label>

              <label className={styles.fieldLabel}>
                זרם קצר צפוי Ik [kA]
                <input
                  type="number"
                  min={0.2}
                  max={25}
                  step={0.2}
                  dir="ltr"
                  value={cableInput.shortCircuitKa}
                  onChange={(e) => setCableInput({ ...cableInput, shortCircuitKa: Number(e.target.value) })}
                />
              </label>

              <label className={styles.fieldLabel}>
                זמן ניתוק מבטח t [s]
                <input
                  type="number"
                  min={0.01}
                  max={5}
                  step={0.02}
                  dir="ltr"
                  value={cableInput.disconnectTimeSec}
                  onChange={(e) => setCableInput({ ...cableInput, disconnectTimeSec: Number(e.target.value) })}
                />
              </label>
            </div>

            {/* RESULT PANEL */}
            <div className={styles.calcResultCard}>
              {cableResult.ok ? (
                <>
                  <div className={styles.calcHeadline}>
                    <div>
                      <div style={{ fontSize: "0.82rem", color: "#94a3b8", fontWeight: 700 }}>
                        שטח חתך תקני מומלץ
                      </div>
                      <div className={styles.bigSection} dir="ltr">
                        {cableResult.recommendedSectionMm2} mm²
                      </div>
                    </div>
                    <div style={{ textAlign: "left" }}>
                      <div style={{ fontSize: "0.82rem", color: "#94a3b8", fontWeight: 700 }}>מבטח מומלץ (In)</div>
                      <div style={{ fontSize: "1.45rem", fontWeight: 900, color: "#10b981" }} dir="ltr">
                        {cableResult.recommendedBreakerIn} A
                      </div>
                    </div>
                  </div>

                  <div className={styles.criteriaGrid}>
                    <div
                      className={`${styles.criterionCard} ${
                        cableResult.limitingCriterion === "ampacity" ? styles.criterionLimiting : ""
                      }`}
                    >
                      <span>1. זרם מתמיד (Iz)</span>
                      <strong dir="ltr">{cableResult.minSectionAmpacityMm2} mm²</strong>
                      <span dir="ltr">Iz = {cableResult.selectedCableIz} A</span>
                    </div>

                    <div
                      className={`${styles.criterionCard} ${
                        cableResult.limitingCriterion === "voltage-drop" ? styles.criterionLimiting : ""
                      }`}
                    >
                      <span>2. מפל מתח ({cableResult.maxAllowedDropPct}%)</span>
                      <strong dir="ltr">{cableResult.minSectionVoltageDropMm2} mm²</strong>
                      <span dir="ltr">
                        {cableResult.voltageDropV}V ({cableResult.voltageDropPct}%)
                      </span>
                    </div>

                    <div
                      className={`${styles.criterionCard} ${
                        cableResult.limitingCriterion === "short-circuit" ? styles.criterionLimiting : ""
                      }`}
                    >
                      <span>3. קצר אדיאבטי (k={cableResult.kShortCircuit})</span>
                      <strong dir="ltr">{cableResult.minSectionShortCircuitMm2} mm²</strong>
                      <span dir="ltr">
                        S ≥ Ik·√t / {cableResult.kShortCircuit}
                      </span>
                    </div>
                  </div>

                  <div style={{ fontSize: "0.86rem", color: "#cbd5e1", lineHeight: 1.6 }}>
                    <div>
                      <strong>גורם קובע (המחמיר מבין ה-3):</strong>{" "}
                      <span style={{ color: "#fbbf24", fontWeight: 900 }}>
                        {cableResult.limitingCriterion === "ampacity"
                          ? "זרם מתמיד והעמסה"
                          : cableResult.limitingCriterion === "voltage-drop"
                            ? "מפל מתח מותר"
                            : "עמידות תרמית בזרם קצר"}
                      </span>
                    </div>
                    <div>
                      <strong>תנאי תיאום הגנות:</strong>{" "}
                      <span dir="ltr" style={{ color: cableResult.breakerConditionSatisfied ? "#6ee7b7" : "#fda4af", fontWeight: 800 }}>
                        Ib ({cableResult.designCurrentIb}A) ≤ In ({cableResult.recommendedBreakerIn}A) ≤ I&apos;z ({cableResult.selectedCableIz}A){" "}
                        {cableResult.breakerConditionSatisfied ? "✓" : "✗"}
                      </span>
                    </div>
                    <div>
                      <strong>מקדם תיקון משולב (טמפ׳ × קיבוץ):</strong>{" "}
                      <span dir="ltr">
                        KT={cableResult.tempFactor} × Kg={cableInput.groupingFactor} = {cableResult.combinedFactor}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#94a3b8", marginTop: "0.35rem" }}>
                      * כלי עזר לימודי להכנה למבחני חשמלאי מוסמך. בתכנון שדה יש לאמת תמיד מול טבלאות תקנות החשמל המעודכנות ונתוני יצרן הכבל.
                    </div>
                  </div>
                </>
              ) : (
                <div style={{ color: "#fda4af", fontWeight: 800 }}>⚠️ {cableResult.error}</div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ===================================================================
          TAB 4: 6 INTERACTIVE ANIMATED FIELD REFERENCE CANVASES
         =================================================================== */}
      {activeTab === "visuals" && (
        <section className={styles.refLabsStack}>
          <InstallationInspectionCanvas />
          <EvDlmChargingCanvas />
          <WetRoomZonesCanvas />
          <IpIkGuideCanvas />
          <PanelFormsCanvas />
          <ElectronicBreakerLsiCanvas />
        </section>
      )}

      {/* ===================================================================
          TAB 5: SIMPLE EXAM TRICKS + EXTENDED FORMULA BOOKLET (PRINTABLE)
         =================================================================== */}
      {activeTab === "formulas" && (
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2>📐 נוסחאון מורחב וטיפים למבחן חשמלאי מוסמך</h2>
              <p>שטיקים בשפה הכי פשוטה שיש, 15 מספרי ברזל עם מצב בחינה עצמית, הנוסחאון המלא וטבלת תחיליות SI.</p>
            </div>
            <div className={styles.chipRow}>
              <button
                type="button"
                className={`${styles.chipBtn} ${formulaSubView === "tricks" ? styles.chipBtnActive : ""}`}
                onClick={() => setFormulaSubView("tricks")}
              >
                🧠 שטיקים ומספרי ברזל (הכי פשוט!)
              </button>
              <button
                type="button"
                className={`${styles.chipBtn} ${formulaSubView === "booklet" ? styles.chipBtnActive : ""}`}
                onClick={() => setFormulaSubView("booklet")}
              >
                📐 נוסחאון מלא ותחיליות SI
              </button>
              <button type="button" className={styles.secondaryBtn} onClick={() => window.print()}>
                🖨️ הדפס לכיס / PDF
              </button>
            </div>
          </div>

          {formulaSubView === "tricks" ? (
            <ExamCheatSheetPanel />
          ) : (
            <>
              <div style={{ marginBottom: "0.9rem" }}>
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder="סנן נוסחה (למשל: מפל מתח, LSI, שנאי, 5 אוהם)…"
                  value={formulaQuery}
                  onChange={(e) => setFormulaQuery(e.target.value)}
                />
              </div>

              <div className={styles.formulaGrid}>
                {filteredFormulas.map((item) => (
                  <article key={item.id} className={styles.formulaCard}>
                    <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#0369a1" }}>{item.category}</span>
                    <h3>{item.title}</h3>
                    <div className={styles.formulaEqRow}>{item.equation}</div>
                    <div className={styles.formulaTip}>💡 {item.tip}</div>
                  </article>
                ))}
              </div>

              <div style={{ marginTop: "1.35rem" }}>
                <h3 style={{ margin: "0 0 0.6rem", fontSize: "1.02rem", fontWeight: 900 }}>
                  טבלת תחיליות SI (מטרה ועד פיקו) — חובה להמרות יחידות במבחן
                </h3>
                <div style={{ overflowX: "auto" }}>
                  <table className={styles.siTable}>
                    <thead>
                      <tr>
                        <th>תחילית</th>
                        <th>סימול</th>
                        <th>חזקת 10</th>
                        <th>דוגמה בחשמל</th>
                      </tr>
                    </thead>
                    <tbody>
                      {SI_PREFIXES.map((p) => (
                        <tr key={p.sym}>
                          <td>{p.name}</td>
                          <td dir="ltr">{p.sym}</td>
                          <td dir="ltr">{p.pow}</td>
                          <td dir="ltr">{p.example}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {/* ===================================================================
          TAB 6: REGULATIONS, INTERPRETATIONS COMMITTEE, PV SOLAR & EV SUMMARY
         =================================================================== */}
      {activeTab === "sketch" && <SketchingTrainerLab />}

      {activeTab === "panel" && <SingleLinePanelBuilder />}

      {activeTab === "regs" && (
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2>📘 תקציר תקנות החשמל, ועדת הפירושים, PV סולארי ועמדות טעינה EV</h2>
              <p>נקודות מפתח מרוכזות להכנה למבחן חשמלאי מוסמך — כולל 12 פסיקות ועדת הפירושים שהכי חוזרות בבחינות.</p>
            </div>
            <input
              type="search"
              className={styles.searchInput}
              placeholder="חפש בתקנות ובוועדת הפירושים (למשל: איפוס, Type B, מקלחון, SPD, מגר)…"
              value={regQuery}
              onChange={(e) => setRegQuery(e.target.value)}
            />
          </div>

          <div className={styles.regGrid}>
            {filteredRegs.map((card) => (
              <article key={card.id} className={styles.regCard}>
                <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#0f766e" }}>{card.tag}</span>
                <h3>{card.title}</h3>
                <ul>
                  {card.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
                <small style={{ color: "#64748b", fontWeight: 700, marginTop: "0.25rem" }}>
                  {card.officialNote}
                </small>
              </article>
            ))}
          </div>

          <div style={{ marginTop: "1.6rem" }}>
            <h3 className={styles.rulingSectionTitle}>
              📜 פסיקות מפתח מוועדת הפירושים לחוק החשמל ({filteredRulings.length} מתוך {INTERPRETATION_RULINGS.length})
            </h3>
            <div className={styles.regGrid}>
              {filteredRulings.map((r) => (
                <article key={r.id} className={styles.regCard} style={{ borderTop: "3px solid #0284c7" }}>
                  <span style={{ fontSize: "0.76rem", fontWeight: 800, color: "#0369a1" }}>{r.topicHe}</span>
                  <h3>{r.titleHe}</h3>
                  <p className={styles.rulingIssue}>
                    <strong>הסוגיה:</strong> {r.issueHe}
                  </p>
                  <p className={styles.rulingBody}>
                    <strong>ההחלטה:</strong> {r.rulingHe}
                  </p>
                  <div
                    style={{
                      background: "#fefce8",
                      border: "1px solid #fde047",
                      borderRadius: 8,
                      padding: "0.45rem 0.65rem",
                      fontSize: "0.82rem",
                      fontWeight: 800,
                      color: "#854d0e",
                    }}
                  >
                    🎯 טיפ למבחן: {r.examTipHe}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
