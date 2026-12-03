import { test, expect } from "@playwright/test";

test.describe("Checkout with discount code", () => {
  test("pricing page shows one shared discount field and compact purchase buttons", async ({ page }) => {
    await page.goto("/pricing");

    // One shared discount code field (id shared-discount-code)
    const discountInput = page.locator("#shared-discount-code");
    await expect(discountInput).toBeVisible();

    // No duplicate plan info inside cards: each paid card has exactly one Purchase button
    const purchaseButtons = page.getByRole("button", { name: /purchase/i });
    const count = await purchaseButtons.count();
    expect(count).toBeGreaterThanOrEqual(4); // kit, plus, business monthly, business annual

    // Status message before entering a code
    await expect(page.getByText("Enter a code to apply it to your purchase.")).toBeVisible();
  });

  test("entering TEST100 updates the shared status and applies on purchase", async ({ page }) => {
    await page.goto("/pricing");

    const discountInput = page.locator("#shared-discount-code");
    await discountInput.fill("TEST100");

    // Status message reflects the entered code
    await expect(page.getByText('Code "TEST100" will be applied at checkout.')).toBeVisible();

    // Click the first purchase button (Premium Case Kit) — the client sends the
    // plan tier; the server resolves the price ID and calls Paddle.
    const [checkoutResponse] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes("/api/v1/checkout") && res.request().method() === "POST",
        { timeout: 15000 }
      ).catch(() => null),
      page.getByRole("button", { name: /purchase/i }).first().click(),
    ]);

    // The API must respond (200 with url, or a graceful error when Paddle
    // credentials don't match the local env) — but never a client-side
    // "Unknown plan" failure before reaching the server.
    expect(checkoutResponse).not.toBeNull();
    const body = await checkoutResponse!.json();
    if (checkoutResponse!.status() === 200) {
      expect(body.url).toBeTruthy();
    } else {
      expect(body.error?.message).toBeTruthy();
    }
  });

  test("Business Pro card shows distinctly labeled monthly and annual buttons", async ({ page }) => {
    await page.goto("/pricing");

    await expect(page.getByRole("button", { name: "Purchase monthly" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Purchase annual — $199/yr" })).toBeVisible();
  });

  test("clear button resets the discount field", async ({ page }) => {
    await page.goto("/pricing");

    const discountInput = page.locator("#shared-discount-code");
    await discountInput.fill("TEST100");
    await expect(page.getByText('Code "TEST100" will be applied at checkout.')).toBeVisible();

    await page.getByRole("button", { name: "Clear" }).click();
    await expect(discountInput).toHaveValue("");
    await expect(page.getByText("Enter a code to apply it to your purchase.")).toBeVisible();
  });
});
