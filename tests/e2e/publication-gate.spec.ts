import { expect, test } from "@playwright/test";

/**
 * Publication gate (P0): no category/template/guide renders unless all
 * required fields are present. Unpublished or incomplete content returns 404
 * instead of rendering incomplete content.
 */
test("unpublished or incomplete templates return 404 instead of rendering", async ({
  page,
}) => {
  // A non-existent category slug should not render a template page.
  await page.goto("/templates/does-not-exist");
  await expect(page).toHaveURL(/templates\/does-not-exist/);
  await expect(
    page.getByText(/could not be found|not found|404/i, { exact: false }),
  ).toBeVisible();
});

test("unpublished or incomplete guides return 404 instead of rendering", async ({
  page,
}) => {
  // A non-existent guide slug should not render a guide page.
  await page.goto("/guides/does-not-exist");
  await expect(page).toHaveURL(/guides\/does-not-exist/);
  await expect(
    page.getByText(/could not be found|not found|404/i, { exact: false }),
  ).toBeVisible();
});

test("published templates render with all required fields", async ({
  page,
}) => {
  await page.goto("/templates/security-deposit");
  await expect(
    page.getByText("Editable sample letter", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Before you write" }),
  ).toBeVisible();
  await expect(
    page.getByText(/when this may not be/i, { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByText(/reviewed/i, { exact: false }),
  ).toBeVisible();
});

test("published guides render with all required fields", async ({
  page,
}) => {
  await page.goto("/guides/what-is-a-demand-letter");
  await expect(page.getByRole("heading", { name: "Short answer" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Official sources" }),
  ).toBeVisible();
  await expect(page.getByText(/Author:/)).toBeVisible();
});
