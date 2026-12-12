// Demo screenshots of the static export. Usage:
//   node scripts/demo_screenshots.mjs [baseUrl]   (default http://localhost:3210)
// Saves to .context/screenshots/demo/.
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:3210";
const outDir = ".context/screenshots/demo";
mkdirSync(outDir, { recursive: true });

const data = JSON.parse(readFileSync("data/lessons.json", "utf-8"));
const teaser = data.lessons
  .filter((l) => l.flags.contradicts_guide)
  .sort((a, b) => b.creators - a.creators || b.views - a.views)[0];
const teaserRoute = data.routes.find((r) => r.step_ids.includes(teaser.step_id));

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const settle = async () => {
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.activeElement?.blur());
  };

  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  await settle();
  await page.screenshot({ path: `${outDir}/home.png` });
  await page.screenshot({ path: `${outDir}/home-full.png`, fullPage: true });

  await page.goto(`${base}/route/${teaserRoute.id}/#creators-vs-guide`, {
    waitUntil: "networkidle",
  });
  await page.locator("#creators-vs-guide").scrollIntoViewIfNeeded();
  await settle();
  await page.screenshot({ path: `${outDir}/route-strip.png` });

  await page.goto(`${base}/lesson/${teaser.id}/`, { waitUntil: "networkidle" });
  await settle();
  await page.screenshot({ path: `${outDir}/lesson.png` });
  await page.screenshot({ path: `${outDir}/lesson-full.png`, fullPage: true });

  console.log(`wrote ${outDir}/ (teaser lesson ${teaser.id}, route ${teaserRoute.id})`);
} finally {
  await browser.close();
}
