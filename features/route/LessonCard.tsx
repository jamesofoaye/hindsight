import Link from "next/link";
import { copy } from "@/lib/copy";
import { compactViews, creatorCount } from "@/lib/format";
import type { Lesson } from "@/lib/types";
import { Chip } from "@/components/ui/Chip";
import { FlagChips } from "@/components/ui/FlagChips";

export function LessonCard({ lesson }: { lesson: Lesson }) {
  const isGuide = lesson.source === "guide";
  return (
    <Link
      href={`/lesson/${lesson.id}/`}
      className="block rounded-2xl border border-line bg-surface p-4 no-underline hover:border-accent focus-visible:border-accent"
    >
      <div className="flex items-start justify-between gap-3">
        <Chip variant={lesson.type === "mistake" ? "mistake" : "worked"}>
          {lesson.type === "mistake" ? copy.lesson.mistake : copy.lesson.worked}
        </Chip>
      </div>
      <p className="mt-2 text-[15px] leading-relaxed text-ink">{lesson.text}</p>
      {lesson.do_instead && (
        <p className="mt-2 text-sm text-ink-soft">
          <span className="font-semibold text-ink">{copy.lesson.doInstead}</span>{" "}
          {lesson.do_instead}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-xs tabular-nums text-ink-faint">
          {isGuide
            ? copy.lesson.fromGuide
            : `${creatorCount(lesson.creators)} · ${compactViews(lesson.views)} views`}
        </span>
        <FlagChips lesson={lesson} />
      </div>
    </Link>
  );
}
