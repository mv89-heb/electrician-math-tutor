import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/exam-prep");
  await page.evaluate(() => window.localStorage.removeItem("sparky-exam-journal-v1"));
  await page.reload();
});

test("licensed electrician exam-prep hub supports Quick 10, journal, cable sizing, canvases, formulas, and regs", async ({
  page,
}) => {
  await expect(
    page.getByRole("heading", { name: /מרכז ההכנה למבחן רישוי חשמלאי מוסמך/ }),
  ).toBeVisible();

  // Launch Quick 10, answer question 1, submit to personal exam journal
  await page.getByRole("button", { name: /התחל Quick 10 עכשיו/ }).click();
  await expect(page.getByText(/שאלה 1 מתוך 10/)).toBeVisible();
  await page.getByRole("button", { name: /^א׳/ }).first().click();
  await page.getByRole("button", { name: /סיים והגש ליומן המבחנים/ }).click();
  await expect(page.getByText(/נשמר אוטומטית ביומן המבחנים האישי/)).toBeVisible();

  // Verify Exam Journal tab records the attempt
  await page.getByRole("tab", { name: /יומן מבחנים/ }).click();
  await expect(page.getByRole("heading", { name: /יומן המבחנים האישי/ })).toBeVisible();
  await expect(page.getByRole("cell", { name: /Quick 10/ }).first()).toBeVisible();

  // Verify 3-Criterion Cable Sizing Calculator
  await page.getByRole("tab", { name: /מחשבון שטח חתך/ }).click();
  await expect(page.getByRole("heading", { name: /מחשבון שטח חתך כבל/ })).toBeVisible();
  await expect(page.getByText(/mm²/).first()).toBeVisible();

  // Verify all 4 animated HTML5 Canvas field references render
  await page.getByRole("tab", { name: /עזרים מונפשים/ }).click();
  await expect(page.locator("canvas")).toHaveCount(4);
  await expect(page.locator("canvas").first()).toBeVisible();

  // Verify Extended Formula Booklet & Regulations tabs
  await page.getByRole("tab", { name: /נוסחאון וטיפים/ }).click();
  await expect(page.getByRole("heading", { name: /נוסחאון מורחב וטיפים/ })).toBeVisible();

  await page.getByRole("tab", { name: /תקנות, PV ו-EV/ }).click();
  await expect(page.getByRole("heading", { name: /תקציר תקנות החשמל/ })).toBeVisible();
});
