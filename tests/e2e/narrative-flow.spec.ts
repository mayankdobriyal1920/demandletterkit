import { expect, test } from "@playwright/test";

/**
 * The unpaid-wages flow is the first of the eight narrative categories
 * (2026-12). It fills its own fields, reviews the letter and exports a free
 * PDF — the same path every new category must support before its template
 * page stops saying "In development".
 */
test("unpaid wages flow composes the letter from its own fields", async ({
  page,
}) => {
  await page.goto("/legal-letter-generator?category=unpaid-wages");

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

  await page.locator('[id="field-employerName"]').fill("Brightline Logistics");
  await page.locator('[id="field-jobTitle"]').fill("Warehouse associate");
  await page.locator('[id="field-employmentStart"]').fill("2024-06-03");
  await page.locator('[id="field-payRecords"]').fill(
    "Pay periods ran the 1st to the 15th. My rate was $19.50 per hour, and my records show 82 regular hours across the final two pay periods.",
  );
  await page.locator('[id="field-unpaidBreakdown"]').fill(
    "82 regular hours at $19.50 totals $1,599.00 in unpaid wages.",
  );
  await page.locator('[id="field-wageOutcome"]').selectOption("payment");
  await page.locator('[id="field-amountRequested"]').fill("1599.00");
  await page
    .locator('[id="field-requestedAction"]')
    .fill("Confirm the wage calculation in writing.");
  await page.getByRole("button", { name: "Review the letter" }).click();

  const preview = page.locator("pre");
  await expect(preview).toContainText("Request for unpaid wages");
  await expect(preview).toContainText(
    "Employer or company name: Brightline Logistics.",
  );
  await expect(preview).toContainText(
    "Pay $1,599.00 in unpaid wages, as described above.",
  );
  await expect(preview).not.toHaveText(/statute|citation|§|\bU\.S\.C\./i);

  // The free export stays reachable without a license.
  await page.getByRole("button", { name: "Continue to export" }).click();
  await expect(page.getByRole("button", { name: "Download PDF" })).toBeEnabled();
});