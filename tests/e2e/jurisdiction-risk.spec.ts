import { expect, test } from "@playwright/test";

/**
 * Fail-closed jurisdiction risk (P0): high-risk categories cannot proceed
 * past the parties step unless the category / jurisdiction pair is verified.
 * In the launch build no pairs are verified, so every high-risk pairing is
 * restricted.
 */
test("high-risk category blocks continuation without a verified jurisdiction", async ({
  page,
}) => {
  await page.goto("/legal-letter-generator?category=cease-and-desist");
  await page.waitForLoadState("networkidle");

  await page.getByRole("button", { name: "Continue to parties" }).click();

  // Fill in all required party fields so validation passes,
  // then try to continue with an unverified jurisdiction.
  await page.getByLabel("State or district").selectOption("CA");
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

  // Should remain on the parties step with a jurisdiction error.
  await expect(page.getByRole("heading", { name: "Where did this happen?" })).toBeVisible();
  await expect(
    page.getByText(/has not been verified for this jurisdiction/i),
  ).toBeVisible();
});

test("low-risk category permits continuation without jurisdiction verification", async ({
  page,
}) => {
  await page.goto("/legal-letter-generator?category=security-deposit");
  await page.waitForLoadState("networkidle");

  await page.getByRole("button", { name: "Continue to parties" }).click();

  await page.getByLabel("State or district").selectOption("CA");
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

  // Should advance to the facts step (no jurisdiction risk block).
  await expect(page.getByRole("heading", { name: "Facts and demand" })).toBeVisible();
});
