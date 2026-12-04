import { expect, test } from "@playwright/test";

test("trust center explains verified practices and service limits", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Trust center" }).click();

  await expect(
    page.getByRole("heading", { name: "Trust center", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByText(/Content Security Policy is in report-only mode/),
  ).toBeVisible();
  await expect(
    page.getByText(/not shared between server instances/),
  ).toBeVisible();
  await expect(
    page.getByText(/We do not currently publish a live incident feed/),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "basic web liveness endpoint" }),
  ).toHaveAttribute("href", "/api/v1/health");
  await expect(
    page.getByRole("link", { name: "contact form" }),
  ).toHaveAttribute("href", "/contact");

  const sitemap = await page.request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain("/trust-center");
});
