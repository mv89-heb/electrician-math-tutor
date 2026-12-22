import { describe, expect, it } from "vitest";
import { EXAM_SKETCH_TEMPLATES, getSketchTemplateById } from "./exam-sketching";

describe("exam-sketching curriculum", () => {
  it("provides 8 unique exam sketch templates with 3 ordered steps and valid check questions", () => {
    expect(EXAM_SKETCH_TEMPLATES).toHaveLength(8);
    const ids = new Set(EXAM_SKETCH_TEMPLATES.map((t) => t.id));
    expect(ids.size).toBe(8);

    for (const tpl of EXAM_SKETCH_TEMPLATES) {
      expect(tpl.steps).toHaveLength(3);
      expect(tpl.steps.map((s) => s.stepNumber)).toEqual([1, 2, 3]);
      expect(tpl.checkQuestion.options).toHaveLength(3);
      expect(tpl.checkQuestion.correctIndex).toBeGreaterThanOrEqual(0);
      expect(tpl.checkQuestion.correctIndex).toBeLessThanOrEqual(2);
      expect(getSketchTemplateById(tpl.id).id).toBe(tpl.id);
    }
  });
});
