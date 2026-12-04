import { expect, test } from "@playwright/test";

test("adds and removes recipients up to the five-recipient limit", async ({
  page,
}) => {
  await page.goto("/legal-letter-generator?category=refund-demand");
  await page.getByRole("button", { name: "Continue to parties" }).click();

  const addButton = page.getByRole("button", {
    name: "Add another recipient",
  });
  await addButton.click();
  await expect(
    page.getByRole("heading", { name: "Additional recipient 2" }),
  ).toBeVisible();
  await expect(
    page.locator('[id="field-additionalRecipients.0.name"]'),
  ).toBeVisible();

  const removeDialog = page.waitForEvent("dialog");
  const removeClick = page
    .getByRole("button", { name: "Remove additional recipient 2" })
    .click();
  const dialog = await removeDialog;
  expect(dialog.message()).toContain("Remove additional recipient 2");
  await dialog.accept();
  await removeClick;
  await expect(
    page.getByRole("heading", { name: "Additional recipient 2" }),
  ).not.toBeVisible();

  for (let index = 0; index < 4; index += 1) {
    await addButton.click();
  }
  await expect(
    page.getByRole("heading", { name: "Additional recipient 5" }),
  ).toBeVisible();
  await expect(addButton).toBeDisabled();
});
