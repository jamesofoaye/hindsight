import { copy } from "@/lib/copy";
import type { Lesson } from "@/lib/types";

export function FlagList({ lesson }: { lesson: Lesson }) {
  const rows: string[] = [];
  if (lesson.flags.stale) {
    const year = lesson.newest ? lesson.newest.slice(0, 4) : "?";
    rows.push(copy.flags.staleExplain(year));
  }
  if (lesson.source === "guide") rows.push(copy.flags.guideOnlyExplain);
  else if (lesson.flags.single_source) rows.push(copy.flags.singleExplain);
  if (lesson.flags.sponsored) rows.push(copy.flags.sponsoredExplain);
  if (lesson.flags.contradicts_guide) rows.push(copy.flags.differsExplain);
  if (rows.length === 0) return null;
  return (
    <ul className="flex flex-col gap-1.5 text-sm text-ink-soft">
      {rows.map((r) => (
        <li key={r} className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-faint" />
          {r}
        </li>
      ))}
    </ul>
  );
}
