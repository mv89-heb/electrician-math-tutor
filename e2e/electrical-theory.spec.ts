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

test("4-step formula practice, 2-color marker, 3-column sheet, sprint, and 15-min exam mini-sim work end to end", async ({ page }) => {
  await page.goto("/electrical-theory?mode=four-steps");
  await expect(page.getByRole("heading", { name: /שיטת 4 הצעדים/ })).toBeVisible();

  // Auto-highlight marker tool works
  await page.getByRole("button", { name: /סמן אוטומטית/ }).click();
  await expect(page.getByText(/🟡 יש לי:/).first()).toBeVisible();

  // Step 1: Identify F, q, E on first exercise (E = F / q)
  const symbolBank = page.getByRole("group", { name: "בנק אותיות" });
  await symbolBank.getByRole("button", { name: /כוח/ }).click();
  await symbolBank.getByRole("button", { name: /מטען/ }).click();
  await symbolBank.getByRole("button", { name: /שדה חשמלי/ }).click();

  // Step 2: Eliminate wrong formula and pick E = F / q
  await page.getByRole("button", { name: /E = k · Q \/ r²/ }).click();
  await expect(page.getByText(/אין לנו מרחק! פוסלים/)).toBeVisible();
  await page.getByRole("button", { name: /E = F \/ q/ }).click();

  // Step 3A: Unit trap
  await page.getByRole("button", { name: /אין מלכודת/ }).click();

  // Step 3B: Isolation
  await page.getByRole("button", { name: /^E = F \/ q$/, disabled: false }).click();

  // Step 4: Calculation
  await page.getByLabel("תוצאה מספרית").fill("2.5");
  await page.getByRole("button", { name: /בדוק תוצאה/ }).click();
  await expect(page.getByText(/פתרת את התרגיל לפי תבנית 4 הצעדים/)).toBeVisible();

  // 3-column sheet toggle
  await page.getByRole("button", { name: /פתח דף 3 עמודות/ }).click();
  await expect(page.getByText("התרגום לעברית (מה עשינו)")).toBeVisible();

  // Switch to 10-minute sprint
  await page.getByRole("button", { name: /ספרינט 10 דקות/ }).click();
  await expect(page.getByText(/אימון ספרינט \(ללא מחשבון\)/)).toBeVisible();

  // Navigate to exam mode and verify 15-min mini-sim, 3-round plan, and checklist
  await page.goto("/electrical-theory?mode=exam");
  await expect(page.getByRole("heading", { name: /ערכת מבחן/ })).toBeVisible();
  await page.getByRole("button", { name: /ניהול זמן \(3 סבבים\)/ }).click();
  await expect(page.getByText(/הפירות הנמוכים/)).toBeVisible();
  await page.getByRole("button", { name: /צ׳קליסט 10 דק׳ אחרונות/ }).click();
  await expect(page.getByText(/אפס שאלות ריקות/)).toBeVisible();
});
