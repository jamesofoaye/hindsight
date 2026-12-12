import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createRequire } from "node:module";

const data = createRequire(import.meta.url)("../../data/lessons.json") as typeof import("../../data/lessons.json");

const posts = new Map(data.posts.map((p) => [p.id, p]));
const lesson = (id: string) => data.lessons.find((l) => l.id === id)!;
const gcRoute = data.routes.find((r) => r.id === "golden-chance")!;
const route = (id: string) => data.routes.find((r) => r.id === id)!;
// Same pick rule as lib/data.ts moments(): first playable, timestamped proof.
const clipFor = (l: (typeof data.lessons)[number]) => {
  for (const pr of l.proof) {
    const p = posts.get(pr.post_id)!;
    if (p.embed.allowed && pr.timestamp !== null) return { pr, p };
  }
  return null;
};
const momentList = (() => {
  const ranked = data.why_people_fail.map((w) => lesson(w.lesson_id));
  const seen = new Set(ranked.map((l) => l.id));
  const rest = data.lessons
    .filter((l) => !seen.has(l.id))
    .sort((a, b) => b.creators - a.creators || b.views - a.views);
  return [...ranked, ...rest]
    .map((l) => ({ l, c: clipFor(l) }))
    .filter((x): x is { l: (typeof data.lessons)[number]; c: NonNullable<ReturnType<typeof clipFor>> } => x.c !== null);
})();
const SHOT = ".context/redesign/after";
const SHOT2 = ".context/redesign/r2";

// Watch our own origin only; third-party iframe noise is out of scope.
function watch(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && m.location().url.includes("localhost:3210"))
      errors.push(`console: ${m.text()}`);
  });
  page.on("requestfailed", (r) => {
    if (r.url().includes("localhost:3210") && r.failure()?.errorText !== "net::ERR_ABORTED")
      errors.push(`reqfail: ${r.url()} ${r.failure()?.errorText}`);
  });
  page.on("response", (r) => {
    if (r.url().includes("localhost:3210") && r.status() >= 400)
      errors.push(`http ${r.status()}: ${r.url()}`);
  });
  return errors;
}

async function calm(page: Page) {
  await page.mouse.move(0, 0);
  await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
}

async function pickCountry(page: Page, name: string) {
  await page.getByRole("button", { name: "Yes, from another country" }).click();
  const box = page.getByRole("combobox");
  await box.fill(name);
  await page.getByRole("option", { name, exact: true }).first().click();
}

async function answerToPlan(page: Page) {
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Yes", exact: true }).click();
  await page.getByRole("button", { name: "No", exact: true }).click();
  await expect(page).toHaveURL(/\/plan\//);
}

test("plan builder: India -> Golden Chance -> path", async ({ page }) => {
  const errs = watch(page);
  await page.goto("/");
  await expect(page).toHaveTitle(/Hindsight: Abu Dhabi driving licence/);
  await expect(
    page.getByRole("heading", { name: "Do you already have a driving licence?" }),
  ).toBeVisible();
  // The country list stays closed until the person types.
  await page.getByRole("button", { name: "Yes, from another country" }).click();
  await expect(page.getByRole("combobox")).toBeVisible();
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await page.getByRole("button", { name: "Back" }).click();
  await pickCountry(page, "India");
  // The answer card shows under the picker before Next.
  await expect(
    page.getByText(/A licence from India can't be swapped/),
  ).toBeVisible();
  await expect(page.getByText(/Golden Chance/)).toBeVisible();
  await answerToPlan(page);
  await expect(
    page.getByRole("heading", { name: `Your plan: ${gcRoute.title}` }),
  ).toBeVisible();
  await expect(page.getByText(gcRoute.duration)).toBeVisible();
  await expect(
    page.getByText(
      `${gcRoute.cost_estimate_aed.min.toLocaleString("en-US")}–${gcRoute.cost_estimate_aed.max.toLocaleString("en-US")}`,
      { exact: true },
    ),
  ).toBeVisible();
  await expect(page.getByText("AED · guide estimate")).toBeVisible();
  await page.getByRole("link", { name: "Start my path" }).click();
  await expect(page).toHaveURL(/\/path\/golden-chance\//);
  await expect(
    page.getByRole("heading", { name: gcRoute.title }),
  ).toBeVisible();
  expect(errs).toEqual([]);
});

test("plan builder: United Kingdom -> exchange plan", async ({ page }) => {
  const errs = watch(page);
  await page.goto("/");
  await pickCountry(page, "United Kingdom");
  await expect(page.getByText(/can be swapped/)).toBeVisible();
  await answerToPlan(page);
  await expect(page).toHaveURL(/\/plan\//);
  await expect(
    page.getByRole("heading", { name: `Your plan: ${route("exchange").title}` }),
  ).toBeVisible();
  expect(errs).toEqual([]);
});

test("plan builder: no licence -> full course with Yas note", async ({
  page,
}) => {
  const errs = watch(page);
  await page.goto("/");
  await page
    .getByRole("button", { name: "Not yet" })
    .click();
  await page.getByRole("button", { name: "Not yet" }).click();
  await page.getByRole("button", { name: "No", exact: true }).click();
  await expect(page).toHaveURL(/\/plan\//);
  await expect(
    page.getByRole("heading", {
      name: `Your plan: ${route("full-course").title}`,
    }),
  ).toBeVisible();
  await expect(page.getByText(/Yas Driving Academy/)).toBeVisible();
  expect(errs).toEqual([]);
});

test("plan builder: India + failed Golden Chance -> full course", async ({
  page,
}) => {
  const errs = watch(page);
  await page.goto("/");
  await pickCountry(page, "India");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Yes", exact: true }).click();
  await page
    .getByRole("button", { name: "Yes, the Golden Chance test" })
    .click();
  await expect(page).toHaveURL(/\/plan\//);
  await expect(
    page.getByRole("heading", {
      name: `Your plan: ${route("full-course").title}`,
    }),
  ).toBeVisible();
  expect(errs).toEqual([]);
});

test("country picker works keyboard-only", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Yes, from another country" }).focus();
  await page.keyboard.press("Enter");
  const box = page.getByRole("combobox");
  await box.focus();
  await page.keyboard.type("indi");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByText(/India can't be swapped/)).toBeVisible();
});

test("shared plan URL reopens the same plan", async ({ page }) => {
  const errs = watch(page);
  await page.goto("/plan/?from=India&driven=yes&failed=no");
  await expect(
    page.getByRole("heading", { name: `Your plan: ${gcRoute.title}` }),
  ).toBeVisible();
  // Bad query -> honest empty state.
  await page.goto("/plan/");
  await expect(
    page.getByText("Answer three questions to get your plan"),
  ).toBeVisible();
  expect(errs).toEqual([]);
});

test("path journey: steps, progress, mark done persists", async ({ page }) => {
  const errs = watch(page);
  await page.goto("/path/golden-chance/");
  // One disclosure per step of the route.
  const disclosures = page.locator("ol [aria-expanded]");
  await expect(disclosures).toHaveCount(gcRoute.step_ids.length);
  await expect(page.getByText(`Step 1 of ${gcRoute.step_ids.length}`)).toBeVisible();
  // Step 1 is the open "Next" step; mark it done.
  await page.getByRole("button", { name: "Mark this step done" }).first().click();
  await expect(page.getByText(`Step 2 of ${gcRoute.step_ids.length}`)).toBeVisible();
  await expect(page.locator("ol [aria-expanded='true']")).toHaveCount(1);
  // Reload: progress persists from localStorage.
  await page.reload();
  await expect(page.getByText(`Step 2 of ${gcRoute.step_ids.length}`)).toBeVisible();
  expect(errs).toEqual([]);
});

test("story card opens the reader with the in-place embed", async ({
  page,
}, testInfo) => {
  const errs = watch(page);
  const desktop = testInfo.project.name.startsWith("desk");
  await page.goto("/path/golden-chance/");
  if (desktop) {
    // The pane defaults to a poster: no iframe until the user acts.
    const pane = page.locator("aside");
    await expect(pane).toBeVisible();
    await expect(pane.locator("iframe")).toHaveCount(0);
  }
  const card = page.locator('[data-lesson="L04"]').first();
  await card.click();
  const l04 = lesson("L04");
  const p0 = posts.get(l04.proof[0].post_id)!;
  const scope = desktop ? page.locator("aside") : page.getByRole("dialog");
  const frame = scope.locator("iframe");
  await expect(frame).toHaveCount(1);
  const src = await frame.getAttribute("src");
  expect(src!.startsWith(p0.embed.url)).toBeTruthy();
  expect(src).toContain(`start=${Math.floor(l04.proof[0].timestamp!)}`);
  await expect(scope.getByText(`1 of ${l04.proof.length}`)).toBeVisible();
  // Next proof swaps the iframe src and the counter.
  await scope.getByRole("button", { name: "Next", exact: true }).click();
  await expect(scope.getByText(`2 of ${l04.proof.length}`)).toBeVisible();
  const p1 = posts.get(l04.proof[1].post_id)!;
  const src2 = await scope.locator("iframe").getAttribute("src");
  expect(src2!.startsWith(p1.embed.url)).toBeTruthy();
  if (!desktop) {
    // Esc closes the sheet and focus returns to the card.
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(card).toBeFocused();
    // Reopen then Back closes it.
    await card.click();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await page.goBack();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  expect(errs).toEqual([]);
});

test("reader honors #l=...&p= deep links", async ({ page }) => {
  await page.goto("/path/golden-chance/#l=L04&p=1");
  const l04 = lesson("L04");
  const scope = page.locator("aside, [role=dialog]");
  await expect(scope.getByText(`2 of ${l04.proof.length}`)).toBeVisible();
  const p1 = posts.get(l04.proof[1].post_id)!;
  const src = await scope.locator("iframe").getAttribute("src");
  expect(src!.startsWith(p1.embed.url)).toBeTruthy();
});

test("blocked embed shows the reason, never an iframe", async ({ page }) => {
  const errs = watch(page);
  // Picked from the data, not by id: proofs that cannot be embedded are listed
  // last within a lesson, so the proof before a blocked one is playable.
  const withBlocked = data.lessons.find((l) =>
    l.proof.some((pr) => !posts.get(pr.post_id)!.embed.allowed),
  )!;
  const index = withBlocked.proof.findIndex(
    (pr) => !posts.get(pr.post_id)!.embed.allowed,
  );
  expect(index).toBeGreaterThan(0);
  const blocked = posts.get(withBlocked.proof[index].post_id)!;
  await page.goto(`/#l=${withBlocked.id}&p=${index}`);
  const scope = page.locator("aside, [role=dialog]");
  await expect(scope.getByText(blocked.embed.reason!)).toBeVisible();
  await expect(scope.locator("iframe")).toHaveCount(0);
  await expect(
    scope.getByRole("link", { name: new RegExp(`Watch on`) }),
  ).toBeVisible();
  await scope.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(scope.locator("iframe")).toHaveCount(1);
  expect(errs).toEqual([]);
});

test("why-people-fail list and reader", async ({ page }) => {
  const errs = watch(page);
  await page.goto("/why-people-fail/");
  const rows = page.locator("ol li button[data-lesson]");
  await expect(rows).toHaveCount(data.why_people_fail.length);
  const top = lesson(data.why_people_fail[0].lesson_id);
  await rows.first().click();
  const scope = page.locator("aside, [role=dialog]");
  await expect(scope.getByRole("heading", { name: top.text })).toBeVisible();
  expect(errs).toEqual([]);
});

test("pane poster: Play mounts the iframe at the right src", async ({
  page,
}, testInfo) => {
  test.skip(!testInfo.project.name.startsWith("desk"), "pane is desktop only");
  await page.goto("/why-people-fail/");
  const pane = page.locator("aside");
  await expect(pane).toBeVisible();
  await expect(pane.locator("iframe")).toHaveCount(0);
  const top = lesson(data.why_people_fail[0].lesson_id);
  const p0 = posts.get(top.proof[0].post_id)!;
  await pane.getByRole("button", { name: /Play video by/ }).click();
  const src = await pane.locator("iframe").getAttribute("src");
  expect(src!.startsWith(p0.embed.url)).toBeTruthy();
  expect(src).toContain(`start=${Math.floor(top.proof[0].timestamp!)}`);
});

test("creators-vs-guide blocks carry the versus texts", async ({ page }) => {
  const errs = watch(page);
  await page.goto("/creators-vs-guide/");
  const versus = data.lessons.filter((l) => l.versus);
  await expect(page.locator("section:has(h2)")).toHaveCount(versus.length);
  for (const l of versus) {
    await expect(page.getByText(l.versus!.topic, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(l.versus!.creators, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(l.versus!.guide, { exact: true }).first()).toBeVisible();
  }
  expect(errs).toEqual([]);
});

test("keyboard-only flow", async ({ page }) => {
  await page.goto("/");
  // Answer the three questions with the keyboard, then Start my path.
  await page.getByRole("button", { name: "Yes, from another country" }).focus();
  await page.keyboard.press("Enter");
  const box = page.getByRole("combobox");
  await box.focus();
  await page.keyboard.type("india");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Next" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Yes", exact: true }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "No", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/plan\//);
  await page.getByRole("link", { name: "Start my path" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/path\/golden-chance\//);
  // Open a story with Enter, page with the arrow key, close with Esc.
  const card = page.locator('[data-lesson="L04"]').first();
  await card.focus();
  await page.keyboard.press("Enter");
  const scope = page.locator("aside, [role=dialog]");
  await expect(scope.locator("iframe")).toHaveCount(1);
  const isPane = await scope
    .evaluate((el) => el.tagName === "ASIDE")
    .catch(() => false);
  if (!isPane) {
    await page.keyboard.press("ArrowRight");
    await expect(scope.getByText(/2 of 3/)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  } else {
    // Pane: the card is marked current; the pager buttons page instead.
    await expect(card).toHaveAttribute("aria-current", "true");
    await scope.getByRole("button", { name: "Next", exact: true }).click();
    await expect(scope.getByText(/2 of 3/)).toBeVisible();
  }
});

test("moments feed loads with the first clip", async ({ page }) => {
  const errs = watch(page);
  await page.goto("/moments/");
  const first = momentList[0];
  const art = page.locator("article").first();
  await expect(art.getByText(first.c.pr.quote_en)).toBeVisible();
  await expect(
    art.getByRole("link", { name: `@${first.c.p.creator_handle}` }),
  ).toBeVisible();
  await expect(
    page.getByText(`1 / ${momentList.length}`),
  ).toBeVisible();
  // Nav has a Moments entry that leads here.
  await page.goto("/");
  await page.getByRole("link", { name: "Moments", exact: true }).first().click();
  await expect(page).toHaveURL(/\/moments\//);
  expect(errs).toEqual([]);
});

test("moments: arrows move items and the hash resumes", async ({ page }) => {
  await page.goto("/moments/");
  // #m1 appears once hydration + the observer have run.
  await expect(page).toHaveURL(/#m1$/);
  await page.keyboard.press("ArrowDown");
  await expect(page).toHaveURL(/#m2$/);
  await expect(
    page.locator('article[aria-current="true"]'),
  ).toHaveAttribute("data-moment", "2");
  await page.reload();
  await expect(
    page.locator('article[aria-current="true"]'),
  ).toHaveAttribute("data-moment", "2");
});

test("moments: mistake filter shrinks the feed", async ({ page }) => {
  const errs = watch(page);
  await page.goto("/moments/?type=mistake");
  const mistakes = momentList.filter((x) => x.l.type === "mistake");
  await expect(
    page.getByText(`1 / ${mistakes.length}`),
  ).toBeVisible();
  // The first two moments are mistakes (all cards render, so scope per item).
  for (const i of [1, 2]) {
    const art = page.locator(`article[data-moment="${i}"]`);
    await expect(art.getByText("Went wrong")).toBeVisible();
    await expect(art.getByText("Worked", { exact: true })).toHaveCount(0);
  }
  expect(errs).toEqual([]);
});

test("moments: Play mounts the embed; scrolling swaps it", async ({
  page,
}) => {
  const errs = watch(page);
  await page.goto("/moments/");
  const first = momentList[0];
  const second = momentList[1];
  await expect(page).toHaveURL(/#m1$/);
  await page
    .getByRole("button", { name: `Play the clip by @${first.c.p.creator_handle}` })
    .first()
    .click();
  const firstSrc = `start=${Math.floor(first.c.pr.timestamp!)}`;
  await expect(page.locator("article iframe").first()).toBeVisible();
  await expect(page.locator("article iframe")).toHaveCount(1);
  expect(await page.locator("article iframe").getAttribute("src")).toContain(
    firstSrc,
  );
  // Scrolling on unmounts that iframe; item 2 autoplays (user played once).
  await page.keyboard.press("ArrowDown");
  await expect(page).toHaveURL(/#m2$/);
  await expect(page.locator("article iframe")).toHaveCount(1);
  expect(await page.locator("article iframe").getAttribute("src")).not.toContain(
    firstSrc,
  );
  expect(await page.locator("article iframe").getAttribute("src")).toContain(
    `start=${Math.floor(second.c.pr.timestamp!)}`,
  );
  expect(errs).toEqual([]);
});

test("moments: See the lesson opens the lesson page", async ({ page }) => {
  await page.goto("/moments/");
  const first = momentList[0];
  await page
    .getByRole("link", { name: "See the lesson" })
    .first()
    .click();
  await expect(page).toHaveURL(new RegExp(`/lesson/${first.l.id}/`));
});

test("search: lessons and moments with marked snippets", async ({ page }) => {
  const errs = watch(page);
  await page.goto("/search/?q=roundabout");
  // L56 is the roundabouts lesson; it must rank in Lessons.
  await expect(
    page.locator("#s-lessons"),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: new RegExp(lesson("L56").text.slice(0, 30)) }),
  ).toBeVisible();
  // At least one moment row, every visible snippet has a <mark>.
  const rows = page.locator("#s-moments ~ ul button");
  await expect(rows.first()).toBeVisible();
  expect(await rows.first().locator("mark").count()).toBeGreaterThan(0);
  await expect(page.locator("mark").first()).toBeVisible();
  expect(errs).toEqual([]);
});

test("search: a YouTube moment opens cued at the chunk second", async ({
  page,
}) => {
  const errs = watch(page);
  await page.goto("/search/?q=roundabout");
  // First moment row whose post is YouTube (from the data order = views desc).
  const rows = page.locator("#s-moments ~ ul button");
  // The row's own "at m:ss" tells us the chunk start it should cue to.
  const meta = await rows.first().getByText(/at \d+:\d{2}/).textContent();
  const m = /at (\d+):(\d{2})/.exec(meta!)!;
  const start = parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  await rows.first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const src = await dialog.locator("iframe").getAttribute("src");
  expect(src).toContain(`start=${start}`);
  expect(errs).toEqual([]);
});

test("search: typing updates ?q= and the empty state is honest", async ({
  page,
}) => {
  const errs = watch(page);
  await page.goto("/search/");
  const box = page.getByRole("searchbox");
  await box.fill("parking");
  await expect(page).toHaveURL(/\?q=parking$/, { timeout: 3000 });
  await box.fill("zzzzqq");
  await expect(page).toHaveURL(/\?q=zzzzqq$/);
  await expect(
    page.getByText("Nobody said that in our posts."),
  ).toBeVisible();
  // Nav Search entry exists and leads here.
  await page.goto("/");
  await page.getByRole("link", { name: "Search", exact: true }).first().click();
  await expect(page).toHaveURL(/\/search\//);
  expect(errs).toEqual([]);
});

test("every path and lesson URL returns 200", async ({ request }) => {
  const urls = [
    ...data.routes.map((r) => `/path/${r.id}/`),
    ...data.lessons.map((l) => `/lesson/${l.id}/`),
    "/",
    "/why-people-fail/",
    "/creators-vs-guide/",
    "/moments/",
    "/search/",
    "/og.png",
  ];
  for (const u of urls) {
    const res = await request.get(u);
    expect(res.status(), u).toBe(200);
  }
});

test("404 page renders for the export not-found", async ({ page }) => {
  await page.goto("/404.html");
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
});

test("axe: no serious or critical violations", async ({ page }, testInfo) => {
  test.skip(
    !["mobile-375", "desk-1280"].includes(testInfo.project.name),
    "axe runs on 375 and 1280",
  );
  for (const path of [
    "/",
    "/plan/?from=India&driven=yes&failed=no",
    "/path/golden-chance/",
    "/why-people-fail/",
    "/creators-vs-guide/",
    "/moments/",
    "/search/?q=roundabout",
  ]) {
    await page.goto(path);
    // Past the anim-fade transitions so axe reads final colors.
    await page.waitForTimeout(450);
    const res = await new AxeBuilder({ page })
      .options({ iframes: false })
      .analyze();
    const bad = res.violations.filter((v) =>
      ["serious", "critical"].includes(v.impact ?? ""),
    );
    expect(bad, `${path}: ${bad.map((v) => v.id).join(",")}`).toEqual([]);
  }
  // And with the reader open.
  await page.goto("/#l=L04&p=0");
  await expect(page.locator("aside, [role=dialog]")).toBeVisible();
  // Let the sheet/modal animations finish or contrast reads mid-fade colors.
  await page.waitForTimeout(400);
  const res = await new AxeBuilder({ page })
    .options({ iframes: false })
    .analyze();
  const bad = res.violations.filter((v) =>
    ["serious", "critical"].includes(v.impact ?? ""),
  );
  expect(bad, `reader: ${bad.map((v) => v.id).join(",")}`).toEqual([]);
});

test("real embeds return a 200 frame response", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-375", "embed loads checked once");
  const cases: [string, string][] = [
    ["L04", "youtube-nocookie.com"],
    ["L06", "tiktok.com"],
    ["L02", "instagram.com"],
  ];
  for (const [lid, host] of cases) {
    const frameOk = page.waitForResponse(
      (r) => r.url().includes(host) && r.status() === 200 && r.frame()?.parentFrame() !== null,
      { timeout: 45_000 },
    );
    await page.goto(`/#l=${lid}&p=0`);
    await frameOk;
    if (host.includes("youtube")) {
      // The embed frame redirects youtube-nocookie -> youtube.com; match either.
      await expect
        .poll(
          async () => {
            for (const fr of page.frames()) {
              if (!fr.parentFrame() || !/youtube|youtu\.be/.test(fr.url()))
                continue;
              try {
                return await fr.locator("video").count();
              } catch {
                return 0;
              }
            }
            return 0;
          },
          { timeout: 30_000 },
        )
        .toBeGreaterThan(0);
    }
    await page.goto("/#"); // close the reader before the next case
    await expect(page.locator("aside, [role=dialog]")).toHaveCount(0);
  }
});

test("design screenshots", async ({ page }, testInfo) => {
  const p = testInfo.project.name;
  const tag = p === "mobile-375" ? "375" : p === "desktop-1440" ? "1440" : null;
  test.skip(!tag, "screenshots at 375 and 1440 only");
  await page.goto("/");
  await calm(page);
  await page.screenshot({ path: `${SHOT}/home-${tag}.png`, fullPage: true });
  // Round-2 plan shots.
  if (tag === "375") {
    await page.screenshot({ path: `${SHOT2}/plan-q1-375.png` });
    await page.getByRole("button", { name: "Yes, from another country" }).click();
    await calm(page);
    await page.screenshot({ path: `${SHOT2}/plan-q1-country-375.png` });
    await page.getByRole("button", { name: "Back" }).click();
    await pickCountry(page, "India");
    await calm(page);
    await page.screenshot({ path: `${SHOT2}/plan-q1-answer-375.png` });
    await answerToPlan(page);
    await calm(page);
    await page.screenshot({ path: `${SHOT2}/plan-result-375.png` });
    await page.goto("/moments/");
    await calm(page);
    await page.screenshot({ path: `${SHOT2}/moments-375.png` });
    await page.goto("/moments/?type=mistake");
    await calm(page);
    await page.screenshot({ path: `${SHOT2}/moments-375-mistakes.png` });
    await page.goto("/search/?q=roundabout");
    await calm(page);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SHOT2}/search-375.png`, fullPage: true });
  } else {
    await page.screenshot({ path: `${SHOT2}/home-1440.png`, fullPage: true });
    await page.goto("/plan/?from=India&driven=yes&failed=no");
    await calm(page);
    await page.screenshot({ path: `${SHOT2}/plan-result-1440.png` });
    await page.goto("/moments/");
    await calm(page);
    await page.screenshot({ path: `${SHOT2}/moments-1440.png` });
    await page.goto("/search/?q=roundabout");
    await calm(page);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SHOT2}/search-1440.png`, fullPage: true });
  }
  await page.goto("/path/golden-chance/");
  await calm(page);
  await page.screenshot({ path: `${SHOT}/path-${tag}.png`, fullPage: true });
  await page.goto("/#l=L04&p=0");
  await expect(page.locator("aside, [role=dialog]")).toBeVisible();
  // Past the sheet-up animation so the shot isn't mid-fade.
  await page.waitForTimeout(400);
  await calm(page);
  await page.screenshot({ path: `${SHOT}/reader-${tag}.png` });
  await page.goto("/why-people-fail/");
  await calm(page);
  await page.screenshot({ path: `${SHOT}/fail-${tag}.png`, fullPage: true });
  await page.goto("/creators-vs-guide/");
  await calm(page);
  await page.screenshot({ path: `${SHOT}/cvg-${tag}.png`, fullPage: true });
});
