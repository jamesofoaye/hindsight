import { copy } from "@/lib/copy";
import type { Lesson } from "@/lib/types";
import { Chip } from "./Chip";

/** The honest labels: older story, one creator, paid, differs from guide. */
export function FlagChips({
  lesson,
  variant = "flag",
}: {
  lesson: Pick<Lesson, "flags" | "creators" | "source">;
  variant?: "flag" | "night";
}) {
  const chips: string[] = [];
  if (lesson.flags.stale) chips.push(copy.labels.older);
  if (lesson.flags.single_source && lesson.creators >= 1)
    chips.push(copy.labels.oneCreator);
  if (lesson.source === "guide") chips.push(copy.labels.fromGuide);
  if (lesson.flags.sponsored) chips.push(copy.labels.sponsored);
  if (lesson.flags.contradicts_guide) chips.push(copy.labels.differs);
  if (chips.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <Chip key={c} variant={variant}>
          {c}
        </Chip>
      ))}
    </div>
  );
}

/** The same labels with their one-line explanations, for the reader. */
export function FlagList({ lesson }: { lesson: Lesson }) {
  const items: { label: string; detail: string }[] = [];
  const newestYear = lesson.newest ? lesson.newest.slice(0, 4) : "";
  if (lesson.flags.stale)
    items.push({
      label: copy.labels.older,
      detail: copy.labels.olderExplain(newestYear),
    });
  if (lesson.source === "guide")
    items.push({
      label: copy.labels.fromGuide,
      detail: copy.labels.fromGuideExplain,
    });
  else if (lesson.flags.single_source && lesson.creators >= 1)
    items.push({
      label: copy.labels.oneCreator,
      detail: copy.labels.oneCreatorExplain,
    });
  if (lesson.flags.sponsored)
    items.push({
      label: copy.labels.sponsored,
      detail: copy.labels.sponsoredExplain,
    });
  if (lesson.flags.contradicts_guide)
    items.push({
      label: copy.labels.differs,
      detail: copy.labels.differsExplain,
    });
  if (items.length === 0) return null;
  return (
    <ul className="space-y-1.5">
      {items.map((i) => (
        <li key={i.label} className="text-xs leading-5 text-ink-soft">
          <span className="font-semibold text-ink">{i.label}.</span> {i.detail}
        </li>
      ))}
    </ul>
  );
}
