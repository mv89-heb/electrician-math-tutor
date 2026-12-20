import { describe, expect, it } from "vitest";
import {
  buildOrderedFlashcardDeck,
  emptyFlashcardsProgress,
  LICENSED_FLASHCARDS,
  parseFlashcardsProgress,
  summarizeFlashcards,
} from "./flashcards";

describe("licensed electrician smart flashcards engine", () => {
  it("contains 32 unique flashcards across 6 licensing categories", () => {
    expect(LICENSED_FLASHCARDS).toHaveLength(32);
    expect(new Set(LICENSED_FLASHCARDS.map((c) => c.id)).size).toBe(32);
  });

  it("prioritizes review cards before new cards and mastered cards last", () => {
    const state = {
      version: 1 as const,
      statusById: {
        "fc-earth-1": "mastered" as const,
        "fc-pv-4": "review" as const,
      },
      updatedAt: 1000,
    };

    const ordered = buildOrderedFlashcardDeck(state, "all");
    expect(ordered[0]?.id).toBe("fc-pv-4");
    expect(ordered[ordered.length - 1]?.id).toBe("fc-earth-1");

    const summary = summarizeFlashcards(state);
    expect(summary.mastered).toBe(1);
    expect(summary.review).toBe(1);
    expect(summary.remaining).toBe(31);
  });

  it("safely parses valid and corrupted JSON progress strings", () => {
    expect(parseFlashcardsProgress(null)).toEqual(emptyFlashcardsProgress());
    expect(parseFlashcardsProgress("{bad-json")).toEqual(emptyFlashcardsProgress());
    const valid = parseFlashcardsProgress(
      JSON.stringify({ version: 1, statusById: { "fc-earth-1": "mastered", bad: "invalid" }, updatedAt: 55 }),
    );
    expect(valid.statusById).toEqual({ "fc-earth-1": "mastered" });
  });
});
