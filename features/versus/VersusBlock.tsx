import type { ReaderLesson } from "@/lib/data";
import { copy } from "@/lib/copy";
import { AvatarStack } from "@/components/ui/AvatarStack";
import { OpenReader } from "@/features/reader/OpenReader";

/**
 * One disagreement between creators and the guide: the guide's figure on a
 * plain tile, the creators' on an accent tile, then the people behind it.
 */
export function VersusBlock({
  rl,
  headingAs: Heading = "h3",
}: {
  rl: ReaderLesson;
  headingAs?: "h2" | "h3";
}) {
  const { lesson } = rl;
  const v = lesson.versus;
  if (!v) return null;
  return (
    <section className="rounded-[20px] border border-line bg-surface p-5">
      <Heading className="font-display text-2xl leading-snug text-ink">
        {v.topic}
      </Heading>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-line p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
            {copy.cvg.guideSays}
          </p>
          <p className="mt-2 font-display text-xl leading-snug text-ink">
            {v.guide}
          </p>
        </div>
        <div className="rounded-xl bg-accent-soft p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-accent-ink">
            {copy.cvg.creatorsSay}
          </p>
          <p className="mt-2 font-display text-xl leading-snug text-ink">
            {v.creators}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <AvatarStack posts={rl.proofs.map((p) => p.post)} />
        <span className="text-xs text-ink-soft">
          {copy.lesson.creatorsN(lesson.creators)}
        </span>
        <OpenReader
          lessonId={lesson.id}
          className="ms-auto inline-flex h-12 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white transition-transform active:scale-[0.98]"
        >
          {copy.cvg.hearThem}
        </OpenReader>
      </div>
      {lesson.guide_note ? (
        <p className="mt-3 text-xs leading-5 text-ink-soft">
          {lesson.guide_note}
        </p>
      ) : null}
    </section>
  );
}
