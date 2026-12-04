import { expect, test } from "@playwright/test";

/**
 * Print-preview mode (P1): the writer can inspect how the letter will look on
 * paper — pages, margins, reference footer — before sending it to the printer.
 */
test("print preview renders paginated pages and prints on request", async ({
  page,
}) => {
  await page.goto("/legal-letter-generator?category=security-deposit");
  await page.waitForLoadState("networkidle");

  await page.getByRole("button", { name: "Continue to parties" }).click();

  await page.getByLabel("State or district").selectOption("IL");
  await page.locator('[id="field-sender.name"]').fill("Avery Chen");
  await page.locator('[id="field-sender.line1"]').fill("18 Willow Lane");
  await page.locator('[id="field-sender.city"]').fill("Springfield");
  await page.locator('[id="field-sender.state"]').selectOption("IL");
  await page.locator('[id="field-sender.postalCode"]').fill("62704");
  await page.locator('[id="field-recipient.name"]').fill("Jordan Patel");
  await page.locator('[id="field-recipient.line1"]').fill("900 Market Street");
  await page.locator('[id="field-recipient.city"]').fill("Springfield");
  await page.locator('[id="field-recipient.state"]').selectOption("IL");
  await page.locator('[id="field-recipient.postalCode"]').fill("62701");
  await page.getByRole("button", { name: "Continue to facts" }).click();

  await page.locator('[id="field-propertyAddress"]').fill("42 Elm Street");
  await page.locator('[id="field-leaseStart"]').fill("2025-04-01");
  await page.locator('[id="field-moveOutDate"]').fill("2026-02-28");
  await page.locator('[id="field-depositAmount"]').fill("1800.00");
  await page.locator('[id="field-outcome"]').selectOption("full-return");
  await page.getByRole("button", { name: "Review the letter" }).click();
  await page.getByRole("button", { name: "Continue to export" }).click();
  await expect(
    page.getByText(/This PDF is not tagged for screen readers/),
  ).toBeVisible();

  // Open print preview.
  await page.getByRole("button", { name: "Preview print" }).click();
  await expect(page.getByText("Print preview")).toBeVisible();
  await expect(page.getByText("Page 1 of")).toBeVisible();
  await expect(
    page.locator('pre').first(),
  ).toContainText("Request for return of security deposit");

  // Closing the preview returns to the export options.
  await page.getByRole("button", { name: "Close preview" }).click();
  await expect(page.getByText("Print preview")).not.toBeVisible();
  await expect(page.getByRole("button", { name: "Preview print" })).toBeVisible();

  // Re-open and trigger the print action.
  await page.getByRole("button", { name: "Preview print" }).click();
  await page.getByRole("button", { name: "Print now" }).click();
  await expect(page.getByRole("button", { name: "Print now" })).toBeVisible();
});
