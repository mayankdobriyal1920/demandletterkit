import { expect, test } from "@playwright/test";

test("contact form submits and shows its support reference", async ({
  page,
}) => {
  await page.route("**/api/v1/contact", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        reference: "LLH-E2E-REFERENCE",
        message: "Your message was sent to support.",
      }),
    });
  });

  await page.goto("/contact");
  await page.getByLabel("Email address").fill("visitor@example.com");
  await page.getByLabel("What can we help with?").selectOption("product");
  await page
    .getByRole("textbox", { name: "Message" })
    .fill("I need help understanding a product setting.");
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByRole("status")).toContainText("LLH-E2E-REFERENCE");
});
