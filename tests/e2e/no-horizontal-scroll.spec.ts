import { test, expect } from "@playwright/test";

/**
 * Guards against page-level horizontal overflow on small screens.
 *
 * Regression context: the pricing comparison table's sr-only cell badges are
 * position:absolute; without a positioned ancestor inside the table's
 * overflow-x-auto wrapper they escaped the clip and widened the document
 * (spec: scroll containers only clip abs-pos descendants whose containing
 * block is inside them).
 */
const PAGES = ["/", "/pricing", "/demand-letter-generator", "/templates", "/guides"];

for (const width of [360, 390, 430]) {
  test.describe(`no horizontal scroll @ ${width}px`, () => {
    for (const path of PAGES) {
      test(`${path} fits viewport`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(path, { waitUntil: "domcontentloaded" });
        // Allow hydration + fonts to settle before measuring.
        await page.waitForTimeout(500);

        const overflow = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          return {
            scrollW: document.documentElement.scrollWidth,
            vw,
          };
        });
        expect(
          overflow.scrollW,
          `${path} at ${width}px renders ${overflow.scrollW}px wide in a ${overflow.vw}px viewport`,
        ).toBeLessThanOrEqual(overflow.vw);
      });
    }
  });
}
