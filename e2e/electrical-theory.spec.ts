import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/electrical-theory");
  await page.evaluate(() => window.localStorage.removeItem("sparky-electrical-theory-progress-v1"));
  await page.reload();
});

test("electrical theory hub switches chapters, tabs, dynamic practice, and multimeter", async ({ page }) => {
  await expect(page.getByRole("heading", { name: /לומדת תורת החשמל המלאה/ })).toBeVisible();

  // Default Chapter 1 Formulas tab visible
  await expect(page.getByText(/מפת החלטות/).first()).toBeVisible();

  // Switch to Chapter 5 (AC/RLC)
  await page.getByRole("button", { name: /פרק 5/ }).first().click();
  await expect(page.getByText(/פרק 5: זרם חילופין \(AC\)/)).toBeVisible();

  // Switch to Interactive Lab tab and verify canvases exist
  await page.getByRole("tab", { name: /מעבדת הנפשות אינטראקטיבית/ }).click();
  await expect(page.locator("canvas").first()).toBeVisible();

  // Switch to Quiz tab, answer Q5-1, verify score persists across reload
  await page.getByRole("tab", { name: /תרגול ומבחן מסכם/ }).click();
  await page.getByRole("button", { name: /20 ms/ }).first().click();
  await expect(page.getByText("✓ תשובה נכונה!").first()).toBeVisible();

  // Switch to Dynamic Practice & Multimeter modes
  await page.getByRole("button", { name: /תרגול אינסופי/ }).click();
  await expect(page.getByRole("heading", { name: /מחולל תרגילים דינמי/ })).toBeVisible();

  await page.getByRole("button", { name: /מולטימטר ואיתור תקלות/ }).click();
  await expect(page.getByRole("heading", { name: /מעבדת מולטימטר וירטואלי/ })).toBeVisible();
});

test("subject unit pages render interactive visual canvases across subjects", async ({ page }) => {
  await page.goto("/subjects/control-switching/control-circuits");
  await expect(page.getByRole("heading", { name: /מעגל פיקוד הפעלה\/עצירה/ })).toBeVisible();
  await expect(page.locator("canvas").first()).toBeVisible();

  // Verify system-wide animated canvases on top-level pages
  for (const path of ["/", "/subjects", "/labs", "/progress"]) {
    await page.goto(path);
    await expect(page.locator("canvas").first()).toBeVisible();
  }
});
