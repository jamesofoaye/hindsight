"use client";

import type { ReaderLesson } from "@/lib/data";
import { copy } from "@/lib/copy";
import { compactViews } from "@/lib/format";
import { AvatarStack } from "@/components/ui/AvatarStack";
import { FlagChips } from "@/components/ui/FlagChips";
import { useReader } from "@/features/reader/ReaderContext";

export function FailRankRow({
  rl,
  rank,
  maxCreators,
  stepTitle,
}: {
  rl: ReaderLesson;
  rank: number;
  maxCreators: number;
  stepTitle: string | null;
}) {
  const { open, sel, defaultId, desktop } = useReader();
  const { lesson } = rl;
  // "other" names nothing; the step title tells the reader where it bites.
  const label =
    !lesson.fail_reason || lesson.fail_reason === "other"
      ? (stepTitle ?? "Other")
      : (copy.failReasons[lesson.fail_reason] ?? stepTitle ?? "Other");
  const pct = Math.max(
    4,
    Math.round((lesson.creators / Math.max(maxCreators, 1)) * 100),
  );
  return (
    <li>
      <button
        type="button"
        data-lesson={lesson.id}
        onClick={() => open(lesson.id, 0)}
        aria-current={
          sel?.id === lesson.id || (!sel && desktop && defaultId === lesson.id)
            ? true
            : undefined
        }
        className={`flex w-full items-start gap-4 rounded-[20px] border bg-surface p-4 text-start transition-transform active:scale-[0.98] ${
          sel?.id === lesson.id || (!sel && desktop && defaultId === lesson.id)
            ? "border-accent"
            : "border-line"
        }`}
      >
        <span className="w-8 shrink-0 text-end font-display text-3xl leading-none text-accent-ink tabular-nums">
          {rank}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-ink">{label}</span>
            <AvatarStack posts={rl.proofs.map((p) => p.post)} size={22} />
          </span>
          <span className="mt-1 block text-sm leading-6 text-ink">
            {lesson.text}
          </span>
          <span className="mt-2 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-1 rounded-full bg-accent transition-all duration-300"
              style={{ width: `${pct}%`, maxWidth: "10rem" }}
            />
            <span className="text-xs text-ink-soft tabular-nums">
              {copy.fail.meta(lesson.creators, compactViews(lesson.views))}
            </span>
          </span>
          <span className="mt-2 block">
            <FlagChips lesson={lesson} />
          </span>
        </span>
      </button>
    </li>
  );
}
