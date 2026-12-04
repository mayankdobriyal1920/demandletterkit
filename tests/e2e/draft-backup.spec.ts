import { expect, test } from "@playwright/test";

function backupFile(id: string) {
  const party = {
    name: "",
    entity: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    email: "",
    phone: "",
  };

  return {
    name: `${id}.json`,
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        version: 2,
        id,
        categorySlug: null,
        jurisdictionCode: null,
        stage: 1,
        data: {
          cityCounty: "",
          sender: party,
          recipient: party,
          facts: null,
          tone: "professional",
          bodyOverride: null,
          templateVersion: null,
          legalSourceVersion: null,
        },
        updatedAt: "2026-12-04T00:00:00.000Z",
      }),
    ),
  };
}

test("draft backups integrate with the saved-draft list", async ({
  page,
}) => {
  await page.goto("/legal-letter-generator");
  await page.getByText("Back up or restore a draft").click();

  const fileInput = page.getByLabel("Select a LegalLetterHub draft backup");
  await fileInput.setInputFiles(backupFile("first-backup"));
  await expect(
    page.getByText(
      "Backup imported and opened. Other saved drafts were kept.",
    ),
  ).toBeVisible();

  const firstStored = await page.evaluate(() =>
    window.localStorage.getItem("legalleterhub.draft"),
  );
  expect(JSON.parse(firstStored ?? "null").id).toBe("first-backup");

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download JSON backup" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(
    /^legalletterhub-draft-\d{4}-\d{2}-\d{2}\.json$/,
  );

  await fileInput.setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":99}'),
  });
  await expect(
    page.getByRole("alert").filter({
      hasText: "not a valid LegalLetterHub draft backup",
    }),
  ).toBeVisible();
  const afterInvalidImport = await page.evaluate(() =>
    window.localStorage.getItem("legalleterhub.draft"),
  );
  expect(JSON.parse(afterInvalidImport ?? "null").id).toBe("first-backup");

  await fileInput.setInputFiles({
    name: "oversized.json",
    mimeType: "application/json",
    buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
  });
  await expect(
    page.getByRole("alert").filter({ hasText: "no larger than 5 MB" }),
  ).toBeVisible();
  const afterOversizedImport = await page.evaluate(() =>
    window.localStorage.getItem("legalleterhub.draft"),
  );
  expect(JSON.parse(afterOversizedImport ?? "null").id).toBe("first-backup");

  const cancelDialog = page.waitForEvent("dialog");
  await fileInput.setInputFiles(backupFile("first-backup"));
  const canceled = await cancelDialog;
  await canceled.dismiss();
  await expect(
    page.getByText("Import canceled. Your saved drafts were not changed."),
  ).toBeVisible();

  const afterCanceledImport = await page.evaluate(() =>
    window.localStorage.getItem("legalleterhub.draft"),
  );
  expect(JSON.parse(afterCanceledImport ?? "null").id).toBe("first-backup");

  const confirmDialog = page.waitForEvent("dialog");
  await fileInput.setInputFiles(backupFile("first-backup"));
  const dialog = await confirmDialog;
  expect(dialog.message()).toContain("Replace that saved copy");
  await dialog.accept();
  await expect(
    page.getByText(
      "Backup imported and opened. Other saved drafts were kept.",
    ),
  ).toBeVisible();

  const replacementStored = await page.evaluate(() =>
    window.localStorage.getItem("legalleterhub.draft"),
  );
  expect(JSON.parse(replacementStored ?? "null").id).toBe("first-backup");

  await fileInput.setInputFiles(backupFile("second-backup"));
  await expect(
    page.getByText(
      "Backup imported and opened. Other saved drafts were kept.",
    ),
  ).toBeVisible();
  await page.getByText("Saved drafts (2/10)").click();
  await expect(
    page.getByRole("button", { name: /^Open Untitled draft/ }),
  ).toBeVisible();

  await page.getByRole("button", { name: /^Open Untitled draft/ }).click();
  const openedStored = await page.evaluate(() =>
    window.localStorage.getItem("legalleterhub.draft"),
  );
  expect(JSON.parse(openedStored ?? "null").id).toBe("first-backup");

  const activeRow = page.locator("li").filter({ hasText: "Current draft" });
  const deleteDialog = page.waitForEvent("dialog");
  const deleteClick = activeRow
    .getByRole("button", { name: /^Delete Untitled draft/ })
    .click();
  const confirmation = await deleteDialog;
  await confirmation.accept();
  await deleteClick;
  await expect(page.getByText("Saved drafts (1/10)")).toBeVisible();

  const remainingStored = await page.evaluate(() =>
    window.localStorage.getItem("legalleterhub.draft"),
  );
  expect(JSON.parse(remainingStored ?? "null").id).toBe("second-backup");

  await page.getByRole("button", { name: "Start a new draft" }).click();
  await expect(page.getByText("Saved drafts (2/10)")).toBeVisible();
  const newStored = await page.evaluate(() =>
    window.localStorage.getItem("legalleterhub.draft"),
  );
  expect(JSON.parse(newStored ?? "null").id).not.toBe("second-backup");
});
