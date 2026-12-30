import { describe, expect, it } from "vitest";
import {
  buildMockExam,
  buildQuick10,
  buildTopicSimulation,
  evaluateExamSession,
  generateDynamicLicensingQuestions,
  LICENSING_QUESTION_BANK,
  LICENSING_TOPICS,
  summarizeExamJournal,
} from "./licensing-exam";

import { LICENSING_TOPIC_ANALOGIES } from "./licensing-v81-analogies";

describe("licensing-exam engine (מאגר משרד העבודה גרסה 8.1 — 10 נושאים × 50 שאלות)", () => {
  it("contains 500 unique questions across all 10 v8.1 topics (50/topic, graded 20/18/12, with analogies)", () => {
    expect(LICENSING_TOPICS).toHaveLength(10);
    expect(LICENSING_QUESTION_BANK).toHaveLength(500);
    const ids = new Set(LICENSING_QUESTION_BANK.map((q) => q.id));
    expect(ids.size).toBe(500);
    const prompts = new Set(LICENSING_QUESTION_BANK.map((q) => q.prompt));
    expect(prompts.size).toBe(500);

    for (const topic of LICENSING_TOPICS) {
      const list = LICENSING_QUESTION_BANK.filter((q) => q.topicId === topic.id);
      expect(list).toHaveLength(50);

      // Graded difficulty breakdown per topic: 20 L1, 18 L2, 12 L3
      expect(list.filter((q) => q.difficulty === 1)).toHaveLength(20);
      expect(list.filter((q) => q.difficulty === 2)).toHaveLength(18);
      expect(list.filter((q) => q.difficulty === 3)).toHaveLength(12);

      // Every topic has a rich analogy definition
      const analogy = LICENSING_TOPIC_ANALOGIES[topic.id];
      expect(analogy).toBeDefined();
      expect(analogy.storyHe.length).toBeGreaterThan(20);
      expect(analogy.mappings.length).toBeGreaterThanOrEqual(4);

      for (const q of list) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThanOrEqual(3);
        expect(q.explanation.length).toBeGreaterThan(10);
        expect((q.analogyHint ?? "").length).toBeGreaterThan(10);
      }
    }
  });

  it("builds balanced Quick 10 covering all 10 topics and weak-topic focused Quick 10 quizzes", () => {
    const balanced = buildQuick10([], 42);
    expect(balanced).toHaveLength(10);
    const coveredTopics = new Set(balanced.map((q) => q.topicId));
    expect(coveredTopics.size).toBe(10);

    const weakFocused = buildQuick10(["wet-rooms"], 42);
    expect(weakFocused).toHaveLength(10);
    const wetRoomCount = weakFocused.filter((q) => q.topicId === "wet-rooms").length;
    expect(wetRoomCount).toBe(6);
  });

  it("builds topic simulations (all / difficulty / v81 filters) and mock exams with requested count", () => {
    const pvSim = buildTopicSimulation("pv-solar", 11);
    expect(pvSim).toHaveLength(50);
    expect(pvSim.every((q) => q.topicId === "pv-solar")).toBe(true);
    // Ordered monotonically by difficulty by default
    for (let i = 1; i < pvSim.length; i++) {
      expect(pvSim[i].difficulty ?? 1).toBeGreaterThanOrEqual(pvSim[i - 1].difficulty ?? 1);
    }

    expect(buildTopicSimulation("pv-solar", 11, 1)).toHaveLength(20);
    expect(buildTopicSimulation("pv-solar", 11, 2)).toHaveLength(18);
    expect(buildTopicSimulation("pv-solar", 11, 3)).toHaveLength(12);
    const v81Only = buildTopicSimulation("backup-power-quality", 11, "v81");
    expect(v81Only.length).toBeGreaterThan(0);
    expect(v81Only.every((q) => q.isNewInV81)).toBe(true);

    const mock = buildMockExam(30, 77);
    expect(mock).toHaveLength(30);
    expect(new Set(mock.map((q) => q.id)).size).toBe(30);
  });

  it("evaluates attempts and classifies strengths and weaknesses in the journal", () => {
    const qs = [
      ...buildTopicSimulation("earthing", 1).slice(0, 3),
      ...buildTopicSimulation("ev-charging", 2).slice(0, 3),
    ];
    const answers: Record<string, number> = {};
    // All 3 earthing correct, all 3 ev-charging wrong
    for (const q of qs) {
      answers[q.id] = q.topicId === "earthing" ? q.correctIndex : ((q.correctIndex + 1) % 4);
    }
    const record = evaluateExamSession({
      mode: "quick10",
      label: "בדיקה",
      questions: qs,
      answers,
      durationSeconds: 120,
      now: 1000,
    });
    expect(record.score).toBe(3);
    expect(record.total).toBe(6);
    expect(record.percentage).toBe(50);
    expect(record.passed).toBe(false);

    const overview = summarizeExamJournal({ version: 1, attempts: [record] });
    expect(overview.totalAttempts).toBe(1);
    expect(overview.strongTopics.map((t) => t.topicId)).toContain("earthing");
    expect(overview.weakTopics.map((t) => t.topicId)).toContain("ev-charging");
  });

  it("generates deterministic parametric calculation questions with 4 unique options", () => {
    const first = generateDynamicLicensingQuestions(12, 2026);
    const second = generateDynamicLicensingQuestions(12, 2026);
    expect(first).toHaveLength(12);
    expect(first.map((q) => q.prompt)).toEqual(second.map((q) => q.prompt));

    for (const q of first) {
      expect(new Set(q.options).size).toBe(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThanOrEqual(3);
      expect(q.explanation.length).toBeGreaterThan(10);
    }
  });
});
