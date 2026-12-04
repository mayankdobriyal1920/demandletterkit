import { expect, test } from "@playwright/test";

/**
 * State page template (P1): renders only with unique verified content.
 * In the launch build no state batch is verified, so every state URL returns
 * 404 instead of rendering an empty or placeholder page.
 */
test("unverified state returns 404 instead of rendering", async ({
  page,
}) => {
  await page.goto("/demand-letters/ca");
  await expect(page).toHaveURL(/demand-letters\/ca/);
  await expect(
    page.getByText(/could not be found|not found|404/i, { exact: false }),
  ).toBeVisible();
});

test("unverified state returns 404 for another state", async ({ page }) => {
  await page.goto("/demand-letters/ny");
  await expect(page).toHaveURL(/demand-letters\/ny/);
  await expect(
    page.getByText(/could not be found|not found|404/i, { exact: false }),
  ).toBeVisible();
});
