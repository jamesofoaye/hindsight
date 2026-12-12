import Link from "next/link";
import { copy } from "@/lib/copy";
import { creatorCount } from "@/lib/format";
import type { Lesson } from "@/lib/types";

export function VersusCard({ lesson }: { lesson: Lesson }) {
  return (
    <div className="grid w-[88%] shrink-0 snap-start grid-cols-2 overflow-hidden rounded-2xl border border-line bg-surface md:w-auto">
      <div className="border-e border-line p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
          {copy.cvg.creatorsSay}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink">{lesson.text}</p>
        <p className="mt-2 text-xs tabular-nums text-ink-faint">
          {creatorCount(lesson.creators)}
        </p>
      </div>
      <div className="p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
          {copy.cvg.guideSays}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          {lesson.guide_note}
        </p>
        <Link
          href={`/lesson/${lesson.id}/`}
          className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-accent-ink"
        >
          {copy.cvg.seePosts}
        </Link>
      </div>
    </div>
  );
}
