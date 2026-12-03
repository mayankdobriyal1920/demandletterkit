import { test, expect } from "@playwright/test";

test.describe("Checkout with discount code (client-side Paddle.js)", () => {
  test("pricing page loads with discount field and purchase buttons", async ({ page }) => {
    await page.goto("/pricing");

    // Shared discount code field
    const discountInput = page.locator("#shared-discount-code");
    await expect(discountInput).toBeVisible();

    // Each paid plan card has a Purchase button (compact mode)
    const purchaseButtons = page.getByRole("button", { name: /purchase/i });
    const count = await purchaseButtons.count();
    expect(count).toBeGreaterThanOrEqual(4);

    // Enter discount code
    await discountInput.fill("TEST100");
    await expect(page.getByText('Code "TEST100" will be applied at checkout.')).toBeVisible();

    // Click purchase on first plan
    await purchaseButtons.first().click();

    // Wait for Paddle overlay or redirect
    await page.waitForTimeout(2000);
  });

  test("discount code clears and resets status", async ({ page }) => {
    await page.goto("/pricing");

    const discountInput = page.locator("#shared-discount-code");
    await discountInput.fill("TEST100");
    await expect(page.getByText('Code "TEST100" will be applied at checkout.')).toBeVisible();

    await page.getByRole("button", { name: "Clear" }).click();
    await expect(discountInput).toHaveValue("");
    await expect(page.getByText("Enter a code to apply it to your purchase.")).toBeVisible();
  });

  test("Business Pro card has monthly and annual buttons", async ({ page }) => {
    await page.goto("/pricing");

    await expect(page.getByRole("button", { name: "Purchase monthly" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Purchase annual — $199/yr" })).toBeVisible();
  });
});