import { expect, test } from "@playwright/test";

test("affiliate disclosure explains there is no current referral program", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Affiliate disclosure" }).click();

  await expect(
    page.getByRole("heading", {
      name: "Referral and affiliate disclosure",
      level: 1,
    }),
  ).toBeVisible();
  await expect(
    page.getByText(/does not currently use affiliate links/),
  ).toBeVisible();
  await expect(
    page.getByText(/offer paid legal referrals without jurisdiction-specific counsel review/),
  ).toBeVisible();

  const sitemap = await page.request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain("/affiliate-disclosure");
});
