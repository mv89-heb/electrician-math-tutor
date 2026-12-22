import { describe, expect, it } from "vitest";
import { parseBookmarks } from "./bookmarks";

describe("bookmarks parser", () => {
  it("parses valid bookmarks and ignores corrupted inputs", () => {
    expect(parseBookmarks(null)).toEqual([]);
    expect(parseBookmarks("{not-json")).toEqual([]);
    const valid = parseBookmarks(
      JSON.stringify([
        {
          id: "bm-1",
          title: "חוק קולון",
          subtitle: "פרק 1",
          href: "/electrical-theory?chapter=electrostatics",
          category: "תורת החשמל",
          savedAt: 1000,
        },
        { bad: true },
      ]),
    );
    expect(valid).toHaveLength(1);
    expect(valid[0]?.id).toBe("bm-1");
  });
});
