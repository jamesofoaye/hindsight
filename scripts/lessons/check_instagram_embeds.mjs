// Instagram's embed page is drawn by JavaScript, so whether a post can be
// played in place can only be seen in a real browser. This fills in the
// Instagram entries of data/embeds.json (run after check_embeds.py):
//   node scripts/lessons/check_instagram_embeds.mjs
// A post counts as embeddable when Instagram renders its video or image and
// not its "may be broken, or the post may have been removed" notice.
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";

const path = new URL("../../data/embeds.json", import.meta.url);
const data = JSON.parse(readFileSync(path, "utf8"));
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 400, height: 800 } });
let ok = 0;
let blocked = 0;
for (const [postId, embed] of Object.entries(data.posts)) {
  if (!embed.url.includes("instagram.com")) continue;
  const page = await context.newPage();
  await page.goto(embed.url, { waitUntil: "networkidle", timeout: 45000 }).catch(() => {});
  const state = await page.evaluate(() => ({
    media: document.querySelectorAll(".EmbeddedMedia, .EmbedVideo, video").length,
    broken: document.querySelectorAll(".EmbedBrokenMedia").length,
  }));
  embed.allowed = state.media > 0 && state.broken === 0;
  embed.reason = embed.allowed ? null : "Instagram does not offer an embed for this post.";
  embed.allowed ? ok++ : blocked++;
  if (!embed.allowed) console.log(`not embeddable: ${postId} ${embed.url}`);
  await page.close();
}
await browser.close();
writeFileSync(path, JSON.stringify(data, null, 1));
console.log(`instagram: ${ok} ok, ${blocked} blocked`);
