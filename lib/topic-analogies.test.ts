import { describe, expect, it } from "vitest";
import { ELECTRICAL_THEORY_CHAPTER_ORDER } from "./electrical-theory-progress";
import {
  computeAnalogyLiveState,
  TOPIC_ANALOGIES,
  TOPIC_ANALOGY_LIST,
} from "./topic-analogies";

describe("topic-analogies (interactive visual analogies for all 9 topics)", () => {
  it("defines complete analogies, mappings, limits, and intuition checks for all 9 topics", () => {
    expect(TOPIC_ANALOGY_LIST.length).toBe(9);

    for (const id of ELECTRICAL_THEORY_CHAPTER_ORDER) {
      const def = TOPIC_ANALOGIES[id];
      expect(def).toBeDefined();
      expect(def.analogyTitleHe.length).toBeGreaterThan(5);
      expect(def.storyHe.length).toBeGreaterThan(40);
      expect(def.subtopicsHe.length).toBe(4);
      expect(def.mappings.length).toBeGreaterThanOrEqual(4);
      expect(def.limitsHe.length).toBeGreaterThanOrEqual(2);
      expect(def.intuitionCheck.options.length).toBe(3);
      expect(def.controls.length).toBe(2);
    }
  });

  it("computes finite, bounded live analogy states across slider ranges for every topic", () => {
    for (const def of TOPIC_ANALOGY_LIST) {
      const [cA, cB] = def.controls;
      const samples: Array<[number, number]> = [
        [cA.min, cB.min],
        [cA.defaultValue, cB.defaultValue],
        [cA.max, cB.max],
      ];
      for (const [a, b] of samples) {
        const state = computeAnalogyLiveState(def.chapterId, a, b);
        expect(Number.isFinite(state.primaryMetricValue)).toBe(true);
        expect(state.intensity).toBeGreaterThanOrEqual(0);
        expect(state.intensity).toBeLessThanOrEqual(1);
        expect(state.formulaLtr.length).toBeGreaterThan(3);
        expect(state.analogySummaryHe.length).toBeGreaterThan(5);
      }
    }
  });
});
