import { ElectricalTheoryHub } from "../../components/electrical-theory/ElectricalTheoryHub";
import type { ElectricalTheoryChapterId } from "../../lib/electrical-theory-progress";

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

export default async function ElectricalTheoryPage({
  searchParams,
}: {
  searchParams: Promise<{ chapter?: string }>;
}) {
  const params = await searchParams;
  const candidate = params.chapter as ElectricalTheoryChapterId | undefined;
  const initialChapter =
    candidate && VALID_CHAPTERS.has(candidate) ? candidate : "electrostatics";

  return <ElectricalTheoryHub initialChapter={initialChapter} />;
}
