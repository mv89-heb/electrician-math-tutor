import { describe, expect, it } from "vitest";
import { IRON_NUMBERS_LIST, MCQ_HACKS_LIST, SIMPLE_TRICK_CARDS } from "./exam-cheat-sheet";

describe("exam-cheat-sheet (שטיקים ומספרי ברזל פשוטים למבחן)", () => {
  it("contains complete, unique simple memory trick cards", () => {
    expect(SIMPLE_TRICK_CARDS.length).toBeGreaterThanOrEqual(12);
    const ids = new Set(SIMPLE_TRICK_CARDS.map((c) => c.id));
    expect(ids.size).toBe(SIMPLE_TRICK_CARDS.length);
    for (const card of SIMPLE_TRICK_CARDS) {
      expect(card.titleHe.trim().length).toBeGreaterThan(5);
      expect(card.memoryHookHe.trim().length).toBeGreaterThan(10);
      expect(card.likeIm5He.trim().length).toBeGreaterThan(15);
      expect(card.examExampleHe.trim().length).toBeGreaterThan(8);
    }
  });

  it("contains 15 iron numbers including v8.1 updates and 6 MCQ hacks", () => {
    expect(IRON_NUMBERS_LIST.length).toBeGreaterThanOrEqual(15);
    expect(IRON_NUMBERS_LIST.some((r) => r.isV81)).toBe(true);
    expect(MCQ_HACKS_LIST).toHaveLength(6);
    for (let i = 0; i < MCQ_HACKS_LIST.length; i++) {
      expect(MCQ_HACKS_LIST[i].stepNum).toBe(i + 1);
    }
  });
});
