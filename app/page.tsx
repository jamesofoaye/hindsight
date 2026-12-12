import Link from "next/link";
import { Banner2027 } from "@/components/ui/Banner2027";
import { StoryCard } from "@/features/story/StoryCard";
import { PlanBuilder } from "@/features/plan/PlanBuilder";
import { VersusBlock } from "@/features/versus/VersusBlock";
import countries from "@/data/exchange-countries.json";
import { copy } from "@/lib/copy";
import {
  allLessons,
  guide,
  postsBySet,
  readerLesson,
  routes,
  storyPicks,
  topContradiction,
  topLessonForStep,
  totals,
  versusLessons,
} from "@/lib/data";
import { compactViewsPrecise, monthYear } from "@/lib/format";

export default function Home() {
  const t = totals();
  const rs = routes();
  const stories = storyPicks(8);
  const versus = topContradiction();
  const versusRl = versus ? readerLesson(versus.id) : undefined;
  const diffCount = versusLessons().length;
  const current = postsBySet("current").length;
  const archive = postsBySet("archive").length;
  const hint = topLessonForStep(
    "ex-check-country",
    (l) => l.type === "mistake",
  );
  const planInput = {
    exchange: countries.exchange,
    routes: rs,
    lessons: allLessons().map(
      ({
        id, type, source, creators, views, step_id, also_steps, after_fail, text,
      }) => ({
        id, type, source, creators, views, step_id, also_steps, after_fail, text,
      }),
    ),
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 lg:py-12">
      <div className="lg:grid lg:grid-cols-[46%_1fr] lg:gap-10">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-ink">
            {copy.kicker}
          </p>
          <p className="mt-3 font-display text-[40px] leading-[1.05] text-ink lg:text-[64px]">
            {copy.tagline}
          </p>
          <div id="where" className="mt-6 scroll-mt-24">
            <PlanBuilder
              input={planInput}
              countries={countries}
              costsLabel={guide().costs_label}
              countryLessonId={hint?.id ?? null}
            />
          </div>
        </div>

        <section aria-labelledby="voices-heading" className="mt-10 lg:mt-0">
          <h2
            id="voices-heading"
            className="font-display text-2xl text-ink"
          >
            {copy.home.voices}
          </h2>
          <div
            role="region"
            aria-label={copy.home.scrollLabel}
            tabIndex={0}
            className="-mx-5 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 lg:mx-0 lg:grid lg:snap-none lg:grid-cols-2 lg:overflow-visible lg:px-0"
          >
            {stories.map(({ rl, proofIdx }) => (
              <div
                key={`${rl.lesson.id}:${proofIdx}`}
                className="w-[280px] shrink-0 snap-start lg:w-auto"
              >
                <StoryCard rl={rl} proofIndex={proofIdx} />
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-10 space-y-3">
        <p className="text-sm text-ink-soft tabular-nums">
          {copy.home.totalsLine(
            t.posts,
            t.creators,
            compactViewsPrecise(t.views),
            `${monthYear(t.from)} – ${monthYear(t.to)}`,
          )}
        </p>
        <p className="text-sm text-ink-soft">
          {copy.home.sources(current, archive)}
        </p>
      </div>

      {versusRl ? (
        <section className="mt-10" aria-labelledby="cvg-teaser">
          <h2 id="cvg-teaser" className="font-display text-2xl text-ink">
            {copy.cvg.heading}
          </h2>
          <div className="mt-4 max-w-2xl">
            <VersusBlock rl={versusRl} headingAs="h3" />
          </div>
          <Link
            href="/creators-vs-guide/"
            className="mt-3 inline-flex h-11 items-center text-sm font-semibold text-accent-ink"
          >
            {copy.home.seeAllDiffs(diffCount)}
          </Link>
        </section>
      ) : null}

      <div className="mt-10">
        <Banner2027 />
      </div>
    </div>
  );
}
