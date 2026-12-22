import { expect, test } from "@playwright/test";

test("dark mode, 5568 accessibility, global search bookmarks, enriched subject unit, study plan, and exam scratchpad work end to end", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.removeItem("sparky-ui-prefs-v1");
    window.localStorage.removeItem("sparky-bookmarks-v1");
    window.localStorage.removeItem("sparky-exam-target-date-v1");
  });
  await page.reload();

  // 1. Toggle Dark Mode & Font Scale (works on both desktop sidebar and mobile drawer)
  const moreBtn = page.getByRole("button", { name: /תפריט נוסף, כלים ונגישות/ });
  if (await moreBtn.isVisible()) {
    await moreBtn.click();
    await page.getByRole("button", { name: /מצב כהה/ }).click();
    await page.getByRole("button", { name: /טקסט: רגיל/ }).click();
    await page.getByRole("button", { name: /סגור תפריט/ }).click();
  } else {
    await page.getByRole("button", { name: /^כהה$/ }).click();
    await page.getByRole("button", { name: /^נגישות$/ }).click();
    await page.getByRole("button", { name: /^A\+$/ }).click();
  }

  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-font-scale", "large");

  // Reload and confirm persistence
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-font-scale", "large");

  // 2. Global Search (Ctrl+K) + Bookmarking a sketch template or committee ruling
  await page.keyboard.press("Control+k");
  const searchInput = page.getByRole("searchbox", { name: /חיפוש מהיר בכל תכני המערכת/ });
  await expect(searchInput).toBeVisible();
  await searchInput.fill("ועדת הפירושים");
  const saveBookmarkBtn = page.getByRole("button", { name: /שמור בסימניות/ }).first();
  await expect(saveBookmarkBtn).toBeVisible();
  await saveBookmarkBtn.click();
  await page.getByRole("button", { name: /⭐ סימניות שלי \(1\)/ }).click();
  await expect(page.getByRole("option").first()).toBeVisible();
  await page.keyboard.press("Escape");

  // 3. Verify Enriched Subject Unit Page (formulas, field case study, bonus drills)
  await page.goto("/subjects/electrical-installations/earthing-protection");
  await expect(page.getByRole("heading", { name: /העמקה מקצועית/ })).toBeVisible();
  await expect(page.getByText(/תרחיש שטח אמיתי/).first()).toBeVisible();
  await expect(page.getByText(/תרגול הרחבה 1/).first()).toBeVisible();

  // 4. Verify Exam-Date Study Plan, Saved Bookmark, and Backup UI on /progress
  await page.goto("/progress");
  const dateInput = page.getByLabel("תאריך מבחן היעד");
  await expect(dateInput).toBeVisible();
  await dateInput.fill("2027-02-15");
  await expect(page.getByText(/ימים למבחן/).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: /הסימניות שלי לחזרה מהירה \(1\)/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /ייצוא גיבוי מלא/ })).toBeVisible();

  // 5. Verify Inline Collapsible Exam Scratchpad inside Quick 10
  await page.goto("/exam-prep");
  await page.getByRole("button", { name: /התחל Quick 10 עכשיו/ }).click();
  await page.getByRole("button", { name: /פתח דף טיוטה לשרטוט/ }).click();
  await expect(page.getByLabel("דף טיוטה נשלף לשרטוט השאלה")).toBeVisible();
});
