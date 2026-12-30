import type { Metadata } from "next";
import { ElectricalTheoryHub } from "../../components/electrical-theory/ElectricalTheoryHub";
import type { ElectricalTheoryChapterId } from "../../lib/electrical-theory-progress";

export const metadata: Metadata = {
  title: "לומדת תורת החשמל (9 פרקים)",
  description:
    "לומדת תורת החשמל המלאה: 9 פרקים ב-3 שלבים, דפי נוסחאות, 75 תרגילים פתורים, מעבדות Canvas, מולטימטר וירטואלי ומבחן מסכם.",
};

const VALID_CHAPTERS = new Set<ElectricalTheoryChapterId>([
  "electrostatics",
  "ohms-law",
  "dc-circuits",
  "power-energy",
  "ac-circuits",
  "three-phase",
  "transients",
  "power-factor-drop",
  "electromagnetism",
]);

const VALID_MODES = new Set(["chapters", "syllabus", "four-steps", "dynamic", "multimeter", "exam"] as const);

export default async function ElectricalTheoryPage({
  searchParams,
}: {
  searchParams: Promise<{ chapter?: string; mode?: string }>;
}) {
  const params = await searchParams;
  const candidate = params.chapter as ElectricalTheoryChapterId | undefined;
  const initialChapter =
    candidate && VALID_CHAPTERS.has(candidate) ? candidate : "electrostatics";

  const modeCandidate = params.mode as "chapters" | "syllabus" | "four-steps" | "dynamic" | "multimeter" | "exam" | undefined;
  const initialMode =
    modeCandidate && VALID_MODES.has(modeCandidate) ? modeCandidate : "chapters";

  return (
    <ElectricalTheoryHub
      key={`${initialChapter}-${initialMode}`}
      initialChapter={initialChapter}
      initialMode={initialMode}
    />
  );
}
