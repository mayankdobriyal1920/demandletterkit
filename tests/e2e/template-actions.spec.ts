import { expect, test } from "@playwright/test";

/**
 * Template copy / download / start-from-template actions (P1): every
 * published template page offers a way to copy the sample letter, download
 * it as TXT, and open it in the generator.
 */
test("template page offers copy, download and start-from-template actions", async ({
  page,
}) => {
  await page.goto("/templates/security-deposit");
  await page.waitForLoadState("networkidle");

  await expect(
    page.getByText("Editable sample letter", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Copy sample letter" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Download TXT" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Start from template in generator" }),
  ).toBeVisible();

  // Copy the sample letter to the clipboard.
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Copy sample letter" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();

  // Download the sample letter as TXT.
  await page.getByRole("button", { name: "Download TXT" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(
    /security-deposit-template-letter\.txt$/,
  );

  // Start from template opens the generator pre-selected with this category.
  await page.getByRole("link", { name: "Start from template in generator" }).click();
  await expect(page).toHaveURL(
    new RegExp(`/legal-letter-generator\\?category=security-deposit$`),
  );
  await expect(
    page.getByRole("button", { name: "Continue to parties" }),
  ).toBeVisible();
});
