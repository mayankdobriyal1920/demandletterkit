import { expect, test } from "@playwright/test";

test("party step explains that address checks are local format checks only", async ({
  page,
}) => {
  await page.goto("/legal-letter-generator?category=refund-demand");
  await page.getByRole("button", { name: "Continue to parties" }).click();

  await expect(
    page.getByText(/addresses are not verified/),
  ).toBeVisible();

  await page.getByLabel("State or district").selectOption("IL");
  await page.locator('[id="field-sender.name"]').fill("Sender");
  await page.locator('[id="field-sender.line1"]').fill("Unverified street address");
  await page.locator('[id="field-sender.city"]').fill("Springfield");
  await page.locator('[id="field-sender.state"]').selectOption("IL");
  await page.locator('[id="field-sender.postalCode"]').fill("6270");
  await page.locator('[id="field-recipient.name"]').fill("Recipient");
  await page.locator('[id="field-recipient.line1"]').fill("Another unverified address");
  await page.locator('[id="field-recipient.city"]').fill("Springfield");
  await page.locator('[id="field-recipient.state"]').selectOption("IL");
  await page.locator('[id="field-recipient.postalCode"]').fill("62704");
  await page.getByRole("button", { name: "Continue to facts" }).click();

  await expect(
    page.getByText("Use a 5-digit ZIP code, or ZIP+4 like 62704-1234."),
  ).toBeVisible();

  await page.locator('[id="field-sender.postalCode"]').fill("62704");
  await page.getByRole("button", { name: "Continue to facts" }).click();
  await expect(
    page.getByRole("heading", { name: "Facts and demand" }),
  ).toBeVisible();
});
