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

  test("no duplicate plan info or purchase sections on pricing page", async ({ page }) => {
    await page.goto("/pricing");

    // Each plan card headline appears exactly once (CheckoutButton compact
    // mode must not repeat plan labels inside the cards)
    for (const plan of ["Premium Case Kit", "Case Plus", "Business Pro"]) {
      await expect(page.getByRole("heading", { name: plan })).toHaveCount(1);
    }

    // No duplicated full descriptions from CheckoutButton inside cards
    // (that text only exists in CheckoutButton's full mode — compact must not render it)
    await expect(page.getByText("One case, 90 days. Editable DOCX, evidence index")).toHaveCount(0);

    // Only ONE discount code field on the whole page (shared field)
    await expect(page.locator("#shared-discount-code")).toHaveCount(1);

    // No redundant license-key purchase section at the bottom
    await expect(page.getByText("Or purchase a plan")).toHaveCount(0);
  });
});