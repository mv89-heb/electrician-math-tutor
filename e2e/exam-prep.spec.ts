import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/exam-prep");
  await page.evaluate(() => {
    window.localStorage.removeItem("sparky-exam-journal-v1");
    window.localStorage.removeItem("sparky-flashcards-v1");
    window.sessionStorage.removeItem("sparky-active-exam-draft-v1");
  });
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

  // Verify all 6 animated HTML5 Canvas field references render (including Inspection & EV DLM labs)
  await page.getByRole("tab", { name: /עזרים מונפשים/ }).click();
  await expect(page.locator("canvas")).toHaveCount(6);
  await expect(page.locator("canvas").first()).toBeVisible();

  // Verify dynamic calculation mode generates 10 fresh questions
  await page.getByRole("tab", { name: /Quick 10 וסימולציות/ }).click();
  await page.getByRole("button", { name: /חזרה לבחירת סימולציה/ }).click();
  await page.getByRole("button", { name: /הגרל 10 שאלות חישוב חדשות/ }).click();
  await expect(page.getByText(/אימון חישובי דינמי/)).toBeVisible();
  await expect(page.getByText(/שאלה 1 מתוך 10/)).toBeVisible();

  // Verify Extended Formula Booklet & Regulations tabs
  await page.getByRole("tab", { name: /נוסחאון וטיפים/ }).click();
  await expect(page.getByRole("heading", { name: /נוסחאון מורחב וטיפים/ })).toBeVisible();

  await page.getByRole("tab", { name: /תקנות, PV ו-EV/ }).click();
  await expect(page.getByRole("heading", { name: /תקציר תקנות החשמל/ })).toBeVisible();
  await expect(page.getByText(/פסיקות מפתח מוועדת הפירושים/)).toBeVisible();

  // Verify Interactive Exam Sketching Workshop tab (guided + freehand canvases & check question)
  await page.getByRole("tab", { name: /למד לשרטט/ }).click();
  await expect(page.getByRole("heading", { name: /למד לשרטט ב-10 שניות/ })).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(2);
  await expect(page.getByRole("button", { name: /הקרא שאלה/ })).toBeVisible();
  await page.getByRole("button", { name: /משולש הספקים/ }).click();
  await expect(page.getByText(/Q_C = P · \(tan φ₁ − tan φ₂\)/)).toBeVisible();

  // Verify Single-Line Electrical Panel Builder tab (schematic canvas, circuit add, PNG export)
  await page.getByRole("tab", { name: /בונה לוח חד-קווי/ }).click();
  await expect(page.getByRole("heading", { name: /בונה שרטוט חד-קווי של לוח חשמל/ })).toBeVisible();
  await expect(page.locator("canvas").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /הורד שרטוט PNG/ })).toBeVisible();

  // Verify Smart Flashcards tab flips and tracks mastery (60 cards)
  await page.getByRole("tab", { name: /כרטיסיות שינון/ }).click();
  await expect(page.getByRole("heading", { name: /כרטיסיות שינון חכמות/ })).toBeVisible();
  await page.getByRole("button", { name: /חשוף תשובה/ }).click();
  await page.getByRole("button", { name: /זוכר היטב/ }).click();
  await expect(page.getByText(/1 \/ 60/)).toBeVisible();

  // Verify Practical Wiring Simulator tab (7 scenarios) energizes and detects common faults
  await page.getByRole("tab", { name: /סימולטור חיווט/ }).click();
  await expect(page.getByRole("heading", { name: /סימולטור חיווט מעשי/ })).toBeVisible();
  await expect(page.locator("canvas").first()).toBeVisible();
  await page.getByRole("button", { name: /טען תקלה נפוצה/ }).click();
  await expect(page.getByText(/מפסק המגן \(פחת 30mA\) קפץ/)).toBeVisible();
  await page.getByRole("button", { name: /5\. התנעת כוכב-משולש/ }).click();
  await page.getByRole("button", { name: /טען תקלה נפוצה/ }).click();
  await expect(page.getByText(/קצר תלת-פאזי אלים/)).toBeVisible();
});

test("PWA manifest is served cleanly", async ({ request }) => {
  const res = await request.get("/manifest.webmanifest");
  expect(res.ok()).toBe(true);
  const body = await res.json();
  expect(body.short_name).toBe("ספארקי");
  expect(body.display).toBe("standalone");
});
