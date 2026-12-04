import { expect, test } from "@playwright/test";

const senderProfileKey = "legalletterhub.sender-profile";

test("saves, reuses, and forgets an opted-in local sender profile", async ({
  page,
}) => {
  await page.goto("/legal-letter-generator?category=refund-demand");
  await page.getByRole("button", { name: "Continue to parties" }).click();

  const rememberCheckbox = page.getByRole("checkbox", {
    name: "Remember my sender details on this device",
  });
  await rememberCheckbox.check();
  await page.locator('[id="field-sender.name"]').fill("Jordan Lee");
  await page.locator('[id="field-sender.line1"]').fill("123 Main Street");

  await expect
    .poll(() =>
      page.evaluate((key) => {
        const profile = localStorage.getItem(key);
        return profile ? JSON.parse(profile).name : null;
      }, senderProfileKey),
    )
    .toBe("Jordan Lee");

  await page.getByText(/^Saved drafts/).click();
  await page.getByRole("button", { name: "Start a new draft" }).click();
  await page.getByRole("button", { name: "Continue to parties" }).click();
  await page.getByRole("button", { name: "Use saved sender details" }).click();
  await expect(page.locator('[id="field-sender.name"]')).toHaveValue(
    "Jordan Lee",
  );
  await expect(page.locator('[id="field-sender.line1"]')).toHaveValue(
    "123 Main Street",
  );

  await page.getByRole("button", { name: "Forget saved sender details" }).click();
  await expect(rememberCheckbox).not.toBeChecked();
  await expect
    .poll(() =>
      page.evaluate((key) => localStorage.getItem(key), senderProfileKey),
    )
    .toBeNull();
});
