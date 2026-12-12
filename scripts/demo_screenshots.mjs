// Demo screenshots of the static export. Usage:
//   node scripts/demo_screenshots.mjs [baseUrl]   (default http://localhost:3210)
// Saves to .context/screenshots/demo/.
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:3210";
const outDir = ".context/screenshots/demo";
mkdirSync(outDir, { recursive: true });

const data = JSON.parse(readFileSync("data/lessons.json", "utf-8"));
const posts = new Map(data.posts.map((p) => [p.id, p]));
// A strong demo lesson on the golden-chance path: first proof is an
// embeddable YouTube video.
const gc = data.routes.find((r) => r.id === "golden-chance");
const onGc = (l) =>
  gc.step_ids.includes(l.step_id) || l.also_steps.some((s) => gc.step_ids.includes(s));
const demo = data.lessons.find(
  (l) =>
    onGc(l) &&
    l.proof.length > 0 &&
    posts.get(l.proof[0].post_id)?.platform === "youtube" &&
    posts.get(l.proof[0].post_id)?.embed.allowed,
);

const browser = await chromium.launch();
try {
  const settle = async (page) => {
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.activeElement?.blur());
  };

  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });

  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  await settle(page);
  await page.screenshot({ path: `${outDir}/home.png` });

  await page.goto(`${base}/path/golden-chance/`, { waitUntil: "networkidle" });
  await settle(page);
  await page.screenshot({ path: `${outDir}/path.png` });

  await page.goto(`${base}/#l=${demo.id}&p=0`, { waitUntil: "networkidle" });
  await page.locator("[role=dialog] iframe").waitFor({ timeout: 45_000 });
  await settle(page);
  await page.screenshot({ path: `${outDir}/reader.png` });

  await page.goto(`${base}/why-people-fail/`, { waitUntil: "networkidle" });
  await settle(page);
  await page.screenshot({ path: `${outDir}/fail.png` });

  await page.goto(`${base}/creators-vs-guide/`, { waitUntil: "networkidle" });
  await settle(page);
  await page.screenshot({ path: `${outDir}/versus.png` });

  // Desktop: path page with the reader pane in its resting state: the poster
  // and Play button. Playwright's Chromium has no H.264, so a playing video
  // would be captured as a black box; real browsers play it.
  const desk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await desk.goto(`${base}/path/golden-chance/`, { waitUntil: "networkidle" });
  await desk.locator("aside img").first().waitFor({ timeout: 30_000 });
  await desk.waitForTimeout(800);
  await settle(desk);
  await desk.screenshot({ path: `${outDir}/desktop.png` });

  console.log(`wrote ${outDir}/ (demo lesson ${demo.id})`);
} finally {
  await browser.close();
}
