import { describe, expect, it } from "vitest";
import { ROUND_A_QUESTIONS } from "./round-a-theory";

describe("round-a-theory conceptual bank", () => {
  it("contains at least 15 valid conceptual questions including negative 'NOT true' drills", () => {
    expect(ROUND_A_QUESTIONS.length).toBeGreaterThanOrEqual(15);
    const ids = new Set<string>();
    let negativeCount = 0;

    for (const q of ROUND_A_QUESTIONS) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(q.options).toHaveLength(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(4);
      expect(q.explanationHe.length).toBeGreaterThan(10);
      if (q.isNegativeQuestion) negativeCount++;
    }
    expect(negativeCount).toBeGreaterThanOrEqual(5);
  });
});
