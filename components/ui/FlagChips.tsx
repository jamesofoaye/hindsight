import { copy } from "@/lib/copy";
import type { Lesson } from "@/lib/types";
import { Chip } from "./Chip";

export function FlagChips({ lesson }: { lesson: Lesson }) {
  const chips: string[] = [];
  if (lesson.flags.stale) chips.push(copy.flags.stale);
  if (lesson.flags.single_source && lesson.creators >= 1)
    chips.push(copy.flags.singleSource);
  if (lesson.source === "guide") chips.push(copy.flags.guideOnly);
  if (lesson.flags.sponsored) chips.push(copy.flags.sponsored);
  if (lesson.flags.contradicts_guide) chips.push(copy.flags.differs);
  if (chips.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <Chip key={c} variant="flag">
          {c}
        </Chip>
      ))}
    </div>
  );
}
