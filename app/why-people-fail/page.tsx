import type { Metadata } from "next";
import { Banner2027 } from "@/components/ui/Banner2027";
import { StoryCard } from "@/features/story/StoryCard";
import { ReaderPane } from "@/features/reader/ReaderPane";
import { FailRankRow } from "@/features/fail/FailRankRow";
import { copy } from "@/lib/copy";
import {
  afterFailLessons,
  failReasons,
  getStep,
  readerLesson,
} from "@/lib/data";

export const metadata: Metadata = { title: copy.meta.whyFailTitle };

export default function WhyPeopleFail() {
  const ranked = failReasons()
    .map(({ rank, lesson }) => ({ rank, rl: readerLesson(lesson.id) }))
    .filter((x): x is { rank: number; rl: NonNullable<typeof x.rl> } => !!x.rl);
  const maxCreators = Math.max(...ranked.map((r) => r.rl.lesson.creators), 1);
  const after = afterFailLessons()
    .map((l) => readerLesson(l.id))
    .filter((rl): rl is NonNullable<typeof rl> => !!rl);

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 lg:grid lg:grid-cols-[46%_1fr] lg:gap-10">
      <div>
        <h1 className="font-display text-[32px] leading-tight text-ink lg:text-[40px]">
          {copy.fail.heading}
        </h1>
        <div className="mt-4">
          <Banner2027 />
        </div>

        {after.length > 0 ? (
          <section className="mt-8" aria-labelledby="just-failed">
            <h2 id="just-failed" className="text-base font-semibold text-ink">
              {copy.fail.justFailed}
            </h2>
            <div className="mt-3 space-y-3">
              {after.map((rl) => (
                <StoryCard key={rl.lesson.id} rl={rl} />
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-10" aria-labelledby="ranked">
          <h2 id="ranked" className="text-base font-semibold text-ink">
            {copy.fail.ranked}
          </h2>
          <ol className="mt-3 space-y-3">
            {ranked.map(({ rank, rl }) => (
              <FailRankRow
                key={rl.lesson.id}
                rl={rl}
                rank={rank}
                maxCreators={maxCreators}
                stepTitle={getStep(rl.lesson.step_id)?.title ?? null}
              />
            ))}
          </ol>
        </section>
      </div>
      <div className="hidden lg:block">
        <ReaderPane defaultId={ranked[0]?.rl.lesson.id ?? null} />
      </div>
    </div>
  );
}
