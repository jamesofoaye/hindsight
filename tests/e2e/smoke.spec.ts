import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const data = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data/lessons.json"), "utf-8"),
);
interface DataPost {
  id: string;
  url: string;
  creator_url: string;
  language: string;
}
const postsById = new Map<string, DataPost>(
  (data.posts as DataPost[]).map((p) => [p.id, p]),
);

const SHOTS = ".context/screenshots";
fs.mkdirSync(SHOTS, { recursive: true });

const suffix = (info: TestInfo) =>
  info.project.name === "mobile-375" ? "375" : "1440";

function watchPage(page: Page) {
  const errors: string[] = [];
  const failedRequests: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("requestfailed", (r) => {
    // Aborted requests are cancelled link prefetches on navigation, not failures.
    if (r.failure()?.errorText !== "net::ERR_ABORTED")
      failedRequests.push(`${r.url()} :: ${r.failure()?.errorText}`);
  });
  page.on("response", (r) => {
    if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.url()}`);
  });
  return { errors, failedRequests };
}

async function shot(page: Page, info: TestInfo, name: string) {
  await page.mouse.move(0, 0);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.screenshot({ path: `${SHOTS}/${name}-${suffix(info)}.png`, fullPage: true });
}

/** Viewport-height crop (not full page), mobile screenshots only. */
async function crop(page: Page, info: TestInfo, name: string) {
  if (info.project.name !== "mobile-375") return;
  await page.mouse.move(0, 0);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: false });
}

test.describe("smoke", () => {
  test("home, route, lesson, fail journey", async ({ page }, info) => {
    const { errors, failedRequests } = watchPage(page);
    const contra = data.lessons.filter(
      (l: { flags: { contradicts_guide: boolean } }) => l.flags.contradicts_guide,
    );

    // Home
    await page.goto("/");
    await expect(page).toHaveTitle(
      "Hindsight: Abu Dhabi driving licence, from people who did it",
    );
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Their hindsight, your foresight.",
    );
    // og:image meta + the image itself is checked in the static-200 test
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    // source line: current/archive counts
    const cur = data.posts.filter((p: { set: string }) => p.set === "current").length;
    const arc = data.posts.filter((p: { set: string }) => p.set === "archive").length;
    await expect(
      page.getByText(
        `${cur} posts from 2026 are the main source. ${arc} older stories back them up`,
      ),
    ).toBeVisible();
    // footer Oriane link
    await expect(
      page.locator(`footer a[href="https://www.oriane.xyz/"]`),
    ).toHaveCount(1);
    const stats = page.locator("section[aria-label='Data totals']");
    await expect(stats).toContainText(String(data.totals.posts));
    await expect(stats).toContainText(String(data.totals.creators));
    const compact = new Intl.NumberFormat("en", {
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(data.totals.views);
    await expect(stats).toContainText(compact);
    const m = (iso: string) =>
      new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" })
        .format(new Date(iso + "T00:00:00Z"))
        .replace("Sept", "Sep");
    await expect(stats).toContainText(`${m(data.totals.from)} – ${m(data.totals.to)}`);
    const routeCards = page.locator("#routes a[href^='/route/']");
    await expect(routeCards).toHaveCount(3);

    // Creators-vs-guide teaser: the rule-picked lesson
    const teaser = [...contra].sort(
      (a, b) => b.creators - a.creators || b.views - a.views,
    )[0];
    const teaserSection = page.locator(
      "[aria-labelledby='versus-teaser-heading']",
    );
    await expect(teaserSection.getByText(teaser.text)).toBeVisible();
    const teaserLink = teaserSection.locator("a[href*='#creators-vs-guide']");
    await expect(teaserLink).toHaveCount(1);
    await shot(page, info, "home");

    // teaser link lands on a page that has the strip
    const teaserHref = await teaserLink.getAttribute("href");
    await page.goto(teaserHref!);
    await expect(page.locator("#creators-vs-guide")).toHaveCount(1);
    await page.goto("/");

    // Route: Golden Chance
    await routeCards.filter({ hasText: "Golden Chance" }).first().click();
    await expect(page).toHaveURL(/\/route\/golden-chance\/$/);
    const gc = data.routes.find((r: { id: string }) => r.id === "golden-chance");
    const steps = page.locator("ol > li[id]");
    await expect(steps).toHaveCount(gc.step_ids.length);
    await expect(
      page.getByText(
        `Federal rule from 1 Jan 2027: ${data.guide.rule_2027.pass_mark_percent}% pass mark`,
      ),
    ).toBeVisible();

    const cvgCards = page.locator("[aria-labelledby='cvg-heading'] .snap-start");
    await expect(cvgCards).toHaveCount(contra.length);
    await expect(page.getByText("Changes 2027").first()).toBeVisible();
    await shot(page, info, "route-golden-chance");
    if (info.project.name === "mobile-375") {
      await page.evaluate(() => window.scrollTo(0, 0));
      await crop(page, info, "route-golden-chance-375-top");
      await page
        .locator("[aria-labelledby='cvg-heading']")
        .scrollIntoViewIfNeeded();
      await crop(page, info, "route-golden-chance-375-versus");
      await page.goto("/route/exchange/");
      await page.screenshot({
        path: `${SHOTS}/route-exchange-375.png`,
        fullPage: true,
      });
      await page.goto("/route/full-course/");
      await page.screenshot({
        path: `${SHOTS}/route-full-course-375.png`,
        fullPage: true,
      });
      await page.goto("/route/golden-chance/");
    }

    // Lesson: first lesson card on the route
    const firstLesson = page.locator("a[href^='/lesson/']").first();
    const lessonHref = await firstLesson.getAttribute("href");
    const lessonId = lessonHref!.match(/\/lesson\/([^/]+)/)![1];
    const lesson = data.lessons.find((l: { id: string }) => l.id === lessonId);
    await firstLesson.click();
    await expect(page).toHaveURL(new RegExp(`/lesson/${lessonId}/$`));
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveText(lesson.text);
    expect(/^(Creators say|Guide:)/.test(lesson.text)).toBeTruthy();
    const cards = page.locator("article");
    const count = await cards.count();
    expect(count).toBeGreaterThanOrEqual(Math.min(lesson.proof.length, 1));
    expect(count).toBeLessThanOrEqual(3);
    for (let i = 0; i < Math.min(count, lesson.proof.length); i++) {
      const post = postsById.get(lesson.proof[i].post_id)!;
      const card = cards.nth(i);
      await expect(card.locator(`a[href='${post.creator_url}']`)).toHaveCount(1);
      await expect(
        card.locator(`a[href^='${post.url.split("?")[0]}']`),
      ).toHaveCount(1);
    }
    if (info.project.name === "mobile-375") {
      await page.evaluate(() => window.scrollTo(0, 0));
      await crop(page, info, "lesson-375-top");
    }
    await shot(page, info, "lesson");

    // Why people fail via the header
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Why people fail" })
      .click();
    await expect(page).toHaveURL(/\/why-people-fail\/$/);
    const rows = page.locator("main ol > li");
    await expect(rows).toHaveCount(data.why_people_fail.length);
    await shot(page, info, "fail");

    // Rank 1 leads to its lesson id
    const rank1 = data.why_people_fail.find((w: { rank: number }) => w.rank === 1);
    await rows.first().click();
    await expect(page).toHaveURL(new RegExp(`/lesson/${rank1.lesson_id}/$`));

    expect(errors, `errors: ${JSON.stringify(errors)}`).toEqual([]);
    expect(failedRequests, `failed: ${JSON.stringify(failedRequests)}`).toEqual([]);
  });

  test("every static route and lesson page returns 200", async ({ request }) => {
    const urls = [
      "/",
      "/why-people-fail/",
      "/og.png",
      ...data.routes.map((r: { id: string }) => `/route/${r.id}/`),
      ...data.lessons.map((l: { id: string }) => `/lesson/${l.id}/`),
    ];
    for (const u of urls) {
      const resp = await request.get(u);
      expect(resp.status(), u).toBe(200);
    }
  });

  test("404 page renders the not-found screen", async ({ page }) => {
    const resp = await page.goto("/404.html");
    expect(resp?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Go home" })).toBeVisible();
  });

  test("lesson shows the creators-behind count", async ({ page }) => {
    const l = (data.lessons as {
      id: string;
      creators: number;
      proof: unknown[];
    }[]).find((x) => x.creators > x.proof.length)!;
    await page.goto(`/lesson/${l.id}/`);
    await expect(
      page.getByText(
        `Showing ${Math.min(l.proof.length, 3)} of the ${l.creators} creators behind this lesson.`,
      ),
    ).toBeVisible();
  });

  test("extra lesson screenshots", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile-375", "375 screenshots only");
    await page.goto("/lesson/L55/");
    await page.mouse.move(0, 0);
    await page.screenshot({ path: `${SHOTS}/lesson-L55-375.png`, fullPage: true });
    const guideOnly = (data.lessons as { id: string; source: string }[]).find(
      (l) => l.source === "guide",
    )!;
    await page.goto(`/lesson/${guideOnly.id}/`);
    await page.mouse.move(0, 0);
    await page.screenshot({
      path: `${SHOTS}/lesson-guide-only-375.png`,
      fullPage: true,
    });
  });

  test("RTL proof renders", async ({ page }, info) => {
    const rtl = (data.lessons as { id: string; proof: { post_id: string }[] }[]).find((l) =>
      l.proof.some((p) => {
        const post = postsById.get(p.post_id);
        return post && (post.language === "ar" || post.language === "ur");
      }),
    );
    expect(rtl, "an RTL-proof lesson exists in the data").toBeTruthy();
    await page.goto(`/lesson/${rtl!.id}/`);
    await expect(page.locator("article blockquote[dir='auto']").first()).toBeVisible();
    if (info.project.name === "mobile-375") {
      await page.screenshot({ path: `${SHOTS}/lesson-rtl-375.png`, fullPage: true });
    }
  });

  test("axe: no serious or critical violations", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile-375", "axe runs at 375 only");
    for (const url of ["/", "/route/golden-chance/", "/lesson/L08/", "/why-people-fail/"]) {
      await page.goto(url);
      const res = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      const bad = res.violations.filter((v) =>
        ["serious", "critical"].includes(v.impact ?? ""),
      );
      expect(bad, `${url}: ${JSON.stringify(bad.map((b) => b.id))}`).toEqual([]);
    }
  });
});
