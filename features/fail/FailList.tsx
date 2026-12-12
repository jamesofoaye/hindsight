import Link from "next/link";
import { copy } from "@/lib/copy";
import { failReasons } from "@/lib/data";
import { compactViews } from "@/lib/format";
import { FlagChips } from "@/components/ui/FlagChips";

export function FailList() {
  const items = failReasons();
  const max = Math.max(...items.map((i) => i.lesson.creators), 1);
  return (
    <ol className="mt-8 list-none p-0">
      {items.map(({ rank, lesson }) => (
        <li key={lesson.id}>
          <Link
            href={`/lesson/${lesson.id}/`}
            className="group flex items-start gap-4 border-t border-line py-5 no-underline last:border-b"
          >
            <span
              aria-hidden="true"
              className="w-10 shrink-0 text-end font-display text-3xl tabular-nums text-accent"
            >
              {rank}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium leading-relaxed text-ink group-hover:text-accent-ink">
                {lesson.text}
              </p>
              <p className="mt-1 text-xs tabular-nums text-ink-faint">
                {copy.fail.meta(lesson.creators, compactViews(lesson.views))}
              </p>
              <div
                aria-hidden="true"
                className="mt-2 h-1 rounded-full bg-line"
              >
                <div
                  className="h-1 rounded-full bg-accent"
                  style={{ width: `${Math.max((lesson.creators / max) * 100, 4)}%` }}
                />
              </div>
              <div className="mt-2">
                <FlagChips lesson={lesson} />
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ol>
  );
}
