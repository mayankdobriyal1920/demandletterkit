/* Temporary audit v8: verify no page-level horizontal scroll. */
import { chromium } from "@playwright/test";

const BASE = "http://localhost:3000";
const VIEWPORTS = [
  { name: "360", width: 360, height: 800 },
  { name: "390", width: 390, height: 844 },
  { name: "430", width: 430, height: 932 },
  { name: "640", width: 640, height: 900 },
];
const PAGES = ["/", "/pricing", "/demand-letter-generator", "/templates", "/guides", "/legal-letter-generator"];

const browser = await chromium.launch();
let failures = 0;
for (const vp of VIEWPORTS) {
  for (const path of PAGES) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    try {
      await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 30000 });
    } catch {
      await page.waitForTimeout(2000);
    }
    await page.waitForTimeout(600);
    const { scrollW, vw } = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      vw: document.documentElement.clientWidth,
    }));
    const bad = scrollW > vw;
    if (bad) failures++;
    console.log(`${bad ? "FAIL" : "ok  "} ${vp.name.padEnd(4)} ${path.padEnd(26)} scrollW=${scrollW} vw=${vw}`);
    await page.close();
  }
}
await browser.close();
console.log(failures === 0 ? "\nALL CLEAN — no horizontal overflow." : `\n${failures} overflow(s) remain.`);
process.exit(failures === 0 ? 0 : 1);
