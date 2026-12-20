import { describe, expect, it } from "vitest";
import {
  parseErrorAnalytics,
  summarizeErrorAnalytics,
  type ErrorLogEntry,
} from "./error-analytics";
import { FULL_EXAM_TOTAL_QUESTIONS, generateFull50Exam } from "./full-exam-50";

describe("error-analytics & full-exam-50 engines", () => {
  it("generates exactly 50 verified questions across all 9 chapters with valid options and error tags", () => {
    const exam = generateFull50Exam(1);
    expect(exam).toHaveLength(FULL_EXAM_TOTAL_QUESTIONS);

    const chaptersCovered = new Set(exam.map((q) => q.chapterNumber));
    expect(chaptersCovered.size).toBe(9);

    for (const q of exam) {
      expect(q.options).toHaveLength(4);
      expect(q.options[q.correctIndex].isCorrect).toBe(true);
      const wrongOpts = q.options.filter((o) => !o.isCorrect);
      expect(wrongOpts).toHaveLength(3);
      for (const w of wrongOpts) {
        expect(w.errorTag).toBeDefined();
        expect(w.feedbackHe.length).toBeGreaterThan(5);
      }
    }
  });

  it("summarizes error analytics accurately and identifies top weakness tag", () => {
    const entries: ErrorLogEntry[] = [
      { id: "1", tag: "unit_conversion", chapterNumber: 2, source: "four-step", noteHe: "min->s", timestamp: 1 },
      { id: "2", tag: "unit_conversion", chapterNumber: 9, source: "full-exam-50", noteHe: "cm2->m2", timestamp: 2 },
      { id: "3", tag: "formula_isolation", chapterNumber: 1, source: "four-step", noteHe: "F/q", timestamp: 3 },
      { id: "4", tag: "calculation_or_power", chapterNumber: 1, source: "mini-sim", noteHe: "r^2", timestamp: 4 },
    ];
    const summary = summarizeErrorAnalytics(entries);
    expect(summary.total).toBe(4);
    expect(summary.topTag?.tag).toBe("unit_conversion");
    expect(summary.topTag?.percentage).toBe(50);

    expect(parseErrorAnalytics(JSON.stringify(entries))).toHaveLength(4);
    expect(parseErrorAnalytics("invalid")).toEqual([]);
  });
});
