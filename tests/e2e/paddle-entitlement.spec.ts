import { test, expect } from "@playwright/test";

test.describe("Paddle checkout → entitlement → DOCX export", () => {
  test("Paddle checkout overlay opens when clicking purchase", async ({ page }) => {
    await page.goto("/pricing");
    await page.click("text=Purchase");
    await page.waitForTimeout(2000);
    const overlay = page.locator(".paddle-checkout-overlay, [class*='paddle']");
    // Paddle.js may not load without a valid client token in test env.
    // This test verifies the checkout flow is initiated.
    expect(await overlay.count()).toBeGreaterThan(0);
  });

  test("Generator page loads with category picker", async ({ page }) => {
    await page.goto("/legal-letter-generator");
    await page.waitForLoadState("networkidle");

    // Verify generator page loaded
    await expect(page.getByText("Create a legal letter")).toBeVisible();

    // Verify security deposit category is visible
    await expect(page.getByText("Security deposit demand")).toBeVisible();
  });

  test("Generator flow - click through to parties step", async ({ page }) => {
    await page.goto("/legal-letter-generator");
    await page.waitForLoadState("networkidle");

    // Select Security Deposit category
    await page.click("text=Security deposit demand");

    // Click Parties step
    await page.click("text=Continue to parties");

    // Verify we reached parties step
    await page.waitForTimeout(1000);
    await expect(page.getByText("Parties")).toBeVisible();
  });
});