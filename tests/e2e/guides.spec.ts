import { expect, test } from "@playwright/test";

test("guides index links to complete editorial articles", async ({ page }) => {
  await page.goto("/guides");

  const guideCards = page.locator('a[href^="/guides/"]');
  const guideCount = await guideCards.count();
  expect(guideCount).toBeGreaterThanOrEqual(8);
  expect(guideCount).toBeGreaterThanOrEqual(12);

  await guideCards.first().click();
  await expect(page.getByRole("heading", { name: "Short answer" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "What to do, step by step" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Official sources" }),
  ).toBeVisible();
  await expect(page.getByText(/Author:/)).toBeVisible();
});
