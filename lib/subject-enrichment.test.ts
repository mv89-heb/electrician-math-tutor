import { describe, expect, it } from "vitest";
import { subjectCatalog } from "./subject-catalog";
import { getSubjectEnrichment } from "./subject-enrichment";

describe("subject enrichment coverage across all 17 subjects", () => {
  it("provides formulas, field case study, common pitfall, lab link, and 2 bonus questions for every subject", () => {
    expect(subjectCatalog).toHaveLength(17);
    for (const subject of subjectCatalog) {
      const enrich = getSubjectEnrichment(subject.id);
      expect(enrich, `missing enrichment for ${subject.id}`).toBeDefined();
      if (!enrich) continue;
      expect(enrich.keyFormulas.length).toBeGreaterThanOrEqual(2);
      expect(enrich.fieldCaseStudy.length).toBeGreaterThan(30);
      expect(enrich.commonPitfall.length).toBeGreaterThan(20);
      expect(enrich.recommendedLabHref.startsWith("/")).toBe(true);
      expect(enrich.bonusQuestions).toHaveLength(2);
      for (const q of enrich.bonusQuestions) {
        expect(q.options).toHaveLength(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(3);
      }
    }
  });
});
