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

test("draft backups export, validate imports, and confirm replacement", async ({
  page,
}) => {
  await page.goto("/legal-letter-generator");
  await page.getByText("Back up or restore a draft").click();

  const fileInput = page.getByLabel("Select a LegalLetterHub draft backup");
  await fileInput.setInputFiles(backupFile("first-backup"));
  await expect(
    page.getByText("Draft imported into this browser. It was not uploaded."),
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
  await fileInput.setInputFiles(backupFile("canceled-backup"));
  const canceled = await cancelDialog;
  await canceled.dismiss();
  await expect(
    page.getByText("Import canceled. Your current draft was not changed."),
  ).toBeVisible();

  const afterCanceledImport = await page.evaluate(() =>
    window.localStorage.getItem("legalleterhub.draft"),
  );
  expect(JSON.parse(afterCanceledImport ?? "null").id).toBe("first-backup");

  const confirmDialog = page.waitForEvent("dialog");
  await fileInput.setInputFiles(backupFile("replacement-backup"));
  const dialog = await confirmDialog;
  expect(dialog.message()).toContain("replaces the draft currently in this browser");
  await dialog.accept();
  await expect(
    page.getByText("Draft imported into this browser. It was not uploaded."),
  ).toBeVisible();

  const replacementStored = await page.evaluate(() =>
    window.localStorage.getItem("legalleterhub.draft"),
  );
  expect(JSON.parse(replacementStored ?? "null").id).toBe("replacement-backup");
});
