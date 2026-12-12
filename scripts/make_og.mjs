// Renders public/og.png (1200x630 share card) and app/apple-icon.png (180x180)
// from data/lessons.json totals. Run: pnpm og. Re-run when the data changes.
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";

const data = JSON.parse(readFileSync("data/lessons.json", "utf-8"));
const t = data.totals;
const views = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 2,
}).format(t.views);
const iconSvg = readFileSync("app/icon.svg", "utf-8");

const FONT_LINKS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">`;

const ogHtml = `<!doctype html><html><head><meta charset="utf-8">${FONT_LINKS}<style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; background: #FAF9F6; font-family: Geist, sans-serif; display: flex; }
  .bar { width: 12px; background: #0B6E5F; }
  .inner { flex: 1; padding: 72px 72px 56px; display: flex; flex-direction: column; }
  .label { font-size: 20px; font-weight: 600; letter-spacing: 0.14em; color: #084F45; text-transform: uppercase; }
  h1 { font-family: "Instrument Serif", serif; font-weight: 400; font-size: 88px; line-height: 1.05; color: #16191D; margin-top: 28px; }
  .stats { display: flex; gap: 64px; margin-top: auto; }
  .stat .v { font-family: "Instrument Serif", serif; font-size: 52px; color: #16191D; font-variant-numeric: tabular-nums; }
  .stat .k { font-size: 18px; color: #4A5360; margin-top: 4px; }
  .foot { display: flex; justify-content: space-between; align-items: baseline; margin-top: 48px; border-top: 1px solid #E5E2DA; padding-top: 24px; }
  .mark { font-family: "Instrument Serif", serif; font-size: 30px; color: #16191D; }
  .src { font-size: 18px; color: #4A5360; }
</style></head><body>
  <div class="bar"></div>
  <div class="inner">
    <div class="label">Abu Dhabi driving licence</div>
    <h1>Their hindsight, your foresight.</h1>
    <div class="stats">
      <div class="stat"><div class="v">${t.posts}</div><div class="k">posts read</div></div>
      <div class="stat"><div class="v">${t.creators}</div><div class="k">creators</div></div>
      <div class="stat"><div class="v">${views}</div><div class="k">views</div></div>
    </div>
    <div class="foot"><div class="mark">Hindsight</div><div class="src">Built with Oriane data</div></div>
  </div>
</body></html>`;

const iconHtml = `<!doctype html><html><head><style>*{margin:0}body{width:180px;height:180px}svg{width:180px;height:180px;display:block}</style></head><body>${iconSvg}</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(ogHtml, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public/og.png" });
  console.log("wrote public/og.png");

  const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
  await icon.setContent(iconHtml);
  await icon.screenshot({ path: "app/apple-icon.png" });
  console.log("wrote app/apple-icon.png");
} finally {
  await browser.close();
}
