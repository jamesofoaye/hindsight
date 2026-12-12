import { copy } from "@/lib/copy";
import { guide, guideCostsForStep, lessonsForStep } from "@/lib/data";
import { hostLabel } from "@/lib/format";
import type { Step } from "@/lib/types";
import { Chip } from "@/components/ui/Chip";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { LessonCard } from "./LessonCard";

const PREVIEW = 3;

export function StepItem({
  step,
  index,
  isLast,
}: {
  step: Step;
  index: number;
  isLast: boolean;
}) {
  const costs = guideCostsForStep(step.id);
  const lessons = lessonsForStep(step.id);
  const preview = lessons.slice(0, PREVIEW);
  const rest = lessons.slice(PREVIEW);
  return (
    <li id={step.id} className="relative ps-10 pb-10 last:pb-0">
      {/* vertical rail */}
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute start-3.5 top-7 bottom-0 w-px bg-line"
        />
      )}
      {/* node */}
      <span
        aria-hidden="true"
        className="absolute start-0 top-0 flex h-7 w-7 items-center justify-center rounded-full border border-line bg-surface text-xs font-medium tabular-nums text-accent"
      >
        {index + 1}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold text-ink">{step.title}</h2>
        {step.status === "changes-2027" && (
          <Chip variant="accent">{copy.step.changes2027}</Chip>
        )}
      </div>
      <p className="mt-1 text-sm">
        <ExternalLink href={step.official_url}>
          {copy.step.officialPage}: {hostLabel(step.official_url)}
        </ExternalLink>
      </p>
      {costs.map((c) => (
        <p key={c.item} className="mt-1 text-sm tabular-nums text-ink-soft">
          {copy.step.guideCost(c.item, c.aed, guide().costs_label)}
        </p>
      ))}
      {lessons.length > 0 && (
        <div className="mt-4 flex flex-col gap-3">
          {preview.map((l) => (
            <LessonCard key={l.id} lesson={l} />
          ))}
          {rest.length > 0 && (
            <details className="rounded-2xl border border-line bg-surface p-4">
              <summary className="min-h-11 content-center text-sm font-medium text-accent-ink">
                {copy.step.showAll(lessons.length)}
              </summary>
              <div className="mt-3 flex flex-col gap-3">
                {rest.map((l) => (
                  <LessonCard key={l.id} lesson={l} />
                ))}
              </div>
            </details>
          )}
        </div>
      )}
    </li>
  );
}
