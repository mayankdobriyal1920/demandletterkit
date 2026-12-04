import { expect, test } from "@playwright/test";

test("mobile menu dialog contains focus and restores it on Escape", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(
    page.getByRole("dialog", { name: "Manage cookie preferences" }),
  ).toBeHidden();

  const trigger = page.getByRole("button", { name: "Open menu" });
  await trigger.focus();
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "Menu" });
  const closeButton = dialog.getByRole("button", { name: "Close menu" });
  const callToAction = dialog.getByRole("link", {
    name: "Create a Demand Letter",
  });

  await expect(dialog).toBeVisible();
  await expect(closeButton).toBeFocused();

  const outsideElementReceivedFocus = await trigger.evaluate((element) => {
    element.focus();
    return document.activeElement === element;
  });
  expect(outsideElementReceivedFocus).toBe(false);

  await page.keyboard.press("Shift+Tab");
  await expect(callToAction).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(closeButton).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});
