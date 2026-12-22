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

describe("licensing-exam engine (חשמלאי מוסמך)", () => {
  it("contains 120 unique original questions across all 8 licensing topics", () => {
    expect(LICENSING_TOPICS).toHaveLength(8);
    expect(LICENSING_QUESTION_BANK).toHaveLength(120);
    const ids = new Set(LICENSING_QUESTION_BANK.map((q) => q.id));
    expect(ids.size).toBe(120);

    for (const topic of LICENSING_TOPICS) {
      const count = LICENSING_QUESTION_BANK.filter((q) => q.topicId === topic.id).length;
      expect(count).toBe(15);
    }
  });

  it("builds balanced Quick 10 and weak-topic focused Quick 10 quizzes", () => {
    const balanced = buildQuick10([], 42);
    expect(balanced).toHaveLength(10);
    const coveredTopics = new Set(balanced.map((q) => q.topicId));
    expect(coveredTopics.size).toBe(8);

    const weakFocused = buildQuick10(["wet-rooms"], 42);
    expect(weakFocused).toHaveLength(10);
    const wetRoomCount = weakFocused.filter((q) => q.topicId === "wet-rooms").length;
    expect(wetRoomCount).toBe(6);
  });

  it("builds topic simulations and mock exams with requested count", () => {
    const pvSim = buildTopicSimulation("pv-solar", 11);
    expect(pvSim).toHaveLength(15);
    expect(pvSim.every((q) => q.topicId === "pv-solar")).toBe(true);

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
