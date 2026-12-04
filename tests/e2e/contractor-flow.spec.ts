import { expect, test } from "@playwright/test";

const launchCategories = [
  { name: "Security deposit demand", slug: "security-deposit" },
  { name: "Unpaid invoice demand", slug: "unpaid-invoice" },
  { name: "Refund demand", slug: "refund-demand" },
  { name: "Contractor dispute", slug: "contractor-dispute" },
  { name: "Unpaid wages", slug: "unpaid-wages" },
  { name: "Property damage", slug: "property-damage" },
  { name: "Cease and desist", slug: "cease-and-desist" },
  { name: "Personal debt or loan demand", slug: "personal-loan" },
  { name: "Landlord-to-tenant demand", slug: "landlord-tenant" },
  { name: "Auto accident demand", slug: "auto-accident" },
  { name: "Breach of contract", slug: "breach-of-contract" },
  { name: "Insurance claim dispute", slug: "insurance-claim" },
];

test("every category card links to its generator flow", async ({ page }) => {
  for (const category of launchCategories) {
    await page.goto("/templates");
    const categoryLink = page.getByRole("link", {
      name: new RegExp(category.name),
    });

    await expect(categoryLink).toHaveAttribute(
      "href",
      `/legal-letter-generator?category=${category.slug}`,
    );
  }

  await page.goto("/templates");
  await expect(
    page.locator('a[href^="/legal-letter-generator?category="]'),
  ).toHaveCount(12);
  await expect(page.getByText("In development", { exact: true })).toHaveCount(0);
});

test("each category card is selectable from a template deep link", async ({
  page,
}) => {
  await page.addInitScript(() => window.localStorage.clear());
  await page.goto("/legal-letter-generator?category=unpaid-invoice");

  for (const category of launchCategories) {
    await page.getByText(category.name, { exact: true }).click();
    await expect(
      page.locator(
        `input[name="category"][value="${category.slug}"]`,
      ),
    ).toBeChecked();
    await expect(
      page.getByText(`Selected: ${category.name}`, { exact: true }),
    ).toBeVisible();
  }

  await page.getByRole("button", { name: "Continue to parties" }).click();
  await expect(
    page.getByRole("heading", { name: "Parties and jurisdiction" }),
  ).toBeVisible();
});

test("contractor flow composes facts and omits the property address unless selected", async ({
  page,
}) => {
  await page.goto("/legal-letter-generator?category=contractor-dispute");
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

  await page.locator('[id="field-projectDescription"]').fill("Bathroom renovation");
  await page.locator('[id="field-contractDate"]').fill("2026-01-10");
  await page.locator('[id="field-contractScope"]').fill(
    "Replace the vanity and install tile in the shower.",
  );
  await page.locator('[id="field-contractPrice"]').fill("8500.00");
  await page.locator('[id="field-propertyAddress"]').fill("77 Private Lane");
  await page.locator('[id="field-amountPaid"]').fill("4250.00");
  await page.locator('[id="field-paymentHistory"]').fill(
    "$2,500 paid January 12 and $1,750 paid January 28.",
  );
  await page.locator('[id="field-completedWork"]').fill(
    "The old vanity was removed and some tile was installed.",
  );
  await page.locator('[id="field-workIssues"]').fill(
    "The new vanity is not installed and several tile edges appear uneven.",
  );
  await page.locator('[id="field-correctionStatus"]').selectOption("asked");
  await page.locator('[id="field-correctionRequestDate"]').fill("2026-02-20");
  await page.locator('[id="field-correctionDetails"]').fill(
    "I asked for the remaining work to be addressed and requested a schedule.",
  );
  await page.locator('[id="field-requestedOutcome"]').selectOption("correct-work");
  await page.locator('[id="field-requestedAction"]').fill(
    "Please send a proposed schedule for addressing these items.",
  );
  await page.getByRole("button", { name: "Review the letter" }).click();

  await page.getByRole("button", { name: "Edit parties here" }).click();
  await expect(page.locator('[id="field-recipient.name"]')).toBeFocused();
  await expect(
    page.getByRole("button", { name: "Close details editor" }),
  ).toHaveAttribute("aria-expanded", "true");

  await page.getByText("Facts and demand", { exact: true }).click();
  const workIssues = page.locator('[id="field-workIssues"]');
  await page.getByRole("button", { name: "Edit text" }).click();
  await page.getByRole("textbox", { name: "Edit the letter text" }).fill(
    "Manually edited letter text.",
  );
  await expect(page.getByText("Edited copy")).toBeVisible();
  await workIssues.fill("The replacement tile has not been installed.");
  await page.getByRole("button", { name: "Close text editor" }).click();

  const preview = page.locator("pre");
  await expect(preview).toContainText("Bathroom renovation");
  await expect(preview).toContainText(
    "The replacement tile has not been installed.",
  );
  await expect(preview).not.toContainText("Manually edited letter text.");
  await expect(preview).toContainText(
    "Address the items I identified as incomplete or needing correction.",
  );
  await expect(preview).not.toContainText("77 Private Lane");

  const professionalTone = page.getByRole("button", { name: "Professional" });
  const tooltip = page.getByRole("tooltip");
  await expect(professionalTone).toHaveAttribute("aria-describedby", /\S+/);
  await professionalTone.hover();
  await expect(tooltip).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(tooltip).toBeHidden();

  await professionalTone.focus();
  await expect(tooltip).toBeVisible();
  await professionalTone.hover();
  await page.keyboard.press("Escape");
  await expect(tooltip).toBeHidden();

  await page.mouse.move(0, 0);
  await page.getByRole("button", { name: "Edit text" }).focus();
  await professionalTone.hover();
  await expect(tooltip).toBeVisible();
});
