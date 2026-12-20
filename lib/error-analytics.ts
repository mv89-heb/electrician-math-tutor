export type ErrorTag =
  | "unit_conversion"
  | "formula_selection"
  | "formula_isolation"
  | "sign_or_direction"
  | "calculation_or_power";

export type ErrorLogEntry = {
  id: string;
  tag: ErrorTag;
  chapterNumber: number;
  source: "four-step" | "mini-sim" | "full-exam-50";
  noteHe: string;
  timestamp: number;
};

export type ErrorTagMeta = {
  tag: ErrorTag;
  labelHe: string;
  shortHe: string;
  adviceHe: string;
  color: string;
};

export const ERROR_ANALYTICS_STORAGE_KEY = "sparky-error-analytics-v1";
export const ERROR_ANALYTICS_EVENT = "sparky-error-analytics-change";

export const ERROR_TAG_META: Record<ErrorTag, ErrorTagMeta> = {
  unit_conversion: {
    tag: "unit_conversion",
    labelHe: "המרות יחידות (cm / mm² / min / mA / µC / kW)",
    shortHe: "המרות יחידות",
    adviceHe: "הפעל את 'שיטת הצעד אחורה': תרגם מראש כל מספר ליחידת SI לפני שמתחילים להציב.",
    color: "#f59e0b",
  },
  formula_selection: {
    tag: "formula_selection",
    labelHe: "בחירת נוסחה / התאמת אותיות",
    shortHe: "בחירת נוסחה",
    adviceHe: "עשה סבב של 5 שאלות במצב 'נוסחאות בלבד' (בלי מחשבון) עם מרקור בשני צבעים.",
    color: "#0284c7",
  },
  formula_isolation: {
    tag: "formula_isolation",
    labelHe: "שינוי נושא נוסחה (בידוד הנעלם)",
    shortHe: "בידוד נעלם",
    adviceHe: "בדוק תמיד עם טכניקת המספרים הקלים (6 = 3 × 2) ובדיקת יחידות (למשל N/C או C/s).",
    color: "#8b5cf6",
  },
  sign_or_direction: {
    tag: "sign_or_direction",
    labelHe: "סימנים (+ / −), U_AB מול U_BA וכיוון",
    shortHe: "סימנים וכיוון",
    adviceHe: "צייר סקיצה של 3 שניות (חצים ונקודות) וזכור: U_BA = V_B − V_A, עודף אלקטרונים = שלילי.",
    color: "#ec4899",
  },
  calculation_or_power: {
    tag: "calculation_or_power",
    labelHe: "הקלדה במחשבון, סוגריים במכנה או חזקה (r² / √3)",
    shortHe: "חישוב וסוגריים",
    adviceHe: "השתמש בטריק Ans במחשבון: חשב קודם את המכנה ← '=', ואז מונה ÷ Ans.",
    color: "#ef4444",
  },
};

export const ALL_ERROR_TAGS: ErrorTag[] = [
  "unit_conversion",
  "formula_selection",
  "formula_isolation",
  "sign_or_direction",
  "calculation_or_power",
];

const VALID_TAGS = new Set<ErrorTag>(ALL_ERROR_TAGS);

export function parseErrorAnalytics(raw: string | null): ErrorLogEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ErrorLogEntry =>
          Boolean(item) &&
          typeof item.id === "string" &&
          VALID_TAGS.has(item.tag as ErrorTag) &&
          typeof item.chapterNumber === "number" &&
          typeof item.noteHe === "string",
      )
      .slice(0, 200);
  } catch {
    return [];
  }
}

export function recordErrorEvent(
  tag: ErrorTag,
  chapterNumber: number,
  source: ErrorLogEntry["source"],
  noteHe: string,
): void {
  if (typeof window === "undefined") return;
  try {
    const current = parseErrorAnalytics(window.localStorage.getItem(ERROR_ANALYTICS_STORAGE_KEY));
    const now = Date.now();
    const entry: ErrorLogEntry = {
      id: `${source}-${tag}-${now}-${Math.random().toString(36).slice(2, 6)}`,
      tag,
      chapterNumber,
      source,
      noteHe: noteHe.trim().slice(0, 180),
      timestamp: now,
    };
    const next = [entry, ...current].slice(0, 200);
    window.localStorage.setItem(ERROR_ANALYTICS_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(ERROR_ANALYTICS_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function clearErrorAnalytics(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ERROR_ANALYTICS_STORAGE_KEY, JSON.stringify([]));
    window.dispatchEvent(new Event(ERROR_ANALYTICS_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export type ErrorTagBreakdownRow = {
  tag: ErrorTag;
  meta: ErrorTagMeta;
  count: number;
  percentage: number;
};

export function summarizeErrorAnalytics(entries: ErrorLogEntry[]): {
  total: number;
  topTag: ErrorTagBreakdownRow | null;
  rows: ErrorTagBreakdownRow[];
} {
  const counts: Record<ErrorTag, number> = {
    unit_conversion: 0,
    formula_selection: 0,
    formula_isolation: 0,
    sign_or_direction: 0,
    calculation_or_power: 0,
  };
  for (const e of entries) {
    if (VALID_TAGS.has(e.tag)) {
      counts[e.tag]++;
    }
  }
  const total = entries.length;
  const rows: ErrorTagBreakdownRow[] = ALL_ERROR_TAGS.map((tag) => ({
    tag,
    meta: ERROR_TAG_META[tag],
    count: counts[tag],
    percentage: total === 0 ? 0 : Math.round((counts[tag] / total) * 100),
  })).sort((a, b) => b.count - a.count);

  const topTag = total > 0 && rows[0].count > 0 ? rows[0] : null;
  return { total, topTag, rows };
}
