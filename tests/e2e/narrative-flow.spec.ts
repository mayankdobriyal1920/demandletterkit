import { expect, test } from "@playwright/test";

/**
 * The security-deposit flow is one of the eight narrative categories
 * (2026-12). It fills its own fields, reviews the letter and exports a free
 * PDF — the same path every new category must support before its template
 * page stops saying "In development".
 */
test("security deposit flow composes the letter from its own fields", async ({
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
  await page.locator('[id="field-amountRequested"]').fill("1600.00");
  await page.locator('[id="field-requestedAction"]').fill("Confirm the wage calculation in writing.");
  await page.getByRole("button", { name: "Review the letter" }).click();

  const preview = page.locator("pre");
  await expect(preview).toContainText("Request for return of security deposit");
  await expect(preview).toContainText("42 Elm Street");
  await expect(preview).toContainText("Return $1,600.00 of the security deposit.");
  await expect(preview).not.toHaveText(/statute|citation|§|\bU\.S\.C\./i);

  await page.getByRole("button", { name: "Continue to export" }).click();
  await expect(page.getByRole("button", { name: "Download PDF" })).toBeEnabled();
});
