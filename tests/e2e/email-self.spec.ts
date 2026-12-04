import { expect, test } from "@playwright/test";

/**
 * Email-to-self (P1): explicit consent required, sent only to the writer's
 * own address, and degrades honestly when no email provider is configured.
 * The API route is intercepted so the test does not depend on an external
 * email provider being reachable.
 */
test("email-to-self requires consent and degrades without a provider", async ({
  page,
}) => {
  // Simulate a server with no email provider configured.
  await page.route("**/api/v1/letter/email-self", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({
        message:
          "Email-to-self is not configured on this server. Download the TXT or PDF copy instead.",
      }),
    }),
  );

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

  const emailInput = page.getByPlaceholder("you@example.com");
  await expect(emailInput).toBeVisible();
  await expect(
    page.getByText("I explicitly consent to this letter being emailed"),
  ).toBeVisible();

  const sendButton = page.getByRole("button", { name: "Send to my email" });
  await expect(sendButton).toBeDisabled();

  // Email only, no consent → disabled.
  await emailInput.fill("avery@example.com");
  await expect(sendButton).toBeDisabled();

  // Clear email → disabled again.
  await emailInput.fill("");
  await expect(sendButton).toBeDisabled();

  // Consent without a valid email → disabled.
  await page.getByRole("checkbox", { name: /I explicitly consent/ }).check();
  await expect(sendButton).toBeDisabled();

  // Valid email + consent → enabled.
  await emailInput.fill("avery@example.com");
  await expect(sendButton).toBeEnabled();

  // Sending attempts and honestly reports the provider is not configured.
  await sendButton.click();
  await expect(page.getByText(/not configured/i)).toBeVisible();
});
