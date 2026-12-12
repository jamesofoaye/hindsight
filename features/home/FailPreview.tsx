import Link from "next/link";
import { copy } from "@/lib/copy";
import { failReasons } from "@/lib/data";
import { compactViews } from "@/lib/format";

export function FailPreview() {
  const all = failReasons();
  const top = all.slice(0, 3);
  return (
    <section aria-labelledby="fail-preview-heading" className="mt-14">
      <h2 id="fail-preview-heading" className="text-xl font-semibold text-ink">
        {copy.home.failHeading}
      </h2>
      <ol className="mt-4 list-none p-0">
        {top.map(({ rank, lesson }) => (
          <li key={lesson.id}>
            <Link
              href={`/lesson/${lesson.id}/`}
              className="group flex items-start gap-4 border-t border-line py-4 no-underline last:border-b"
            >
              <span
                aria-hidden="true"
                className="w-8 shrink-0 text-end font-display text-2xl tabular-nums text-accent"
              >
                {rank}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium leading-relaxed text-ink group-hover:text-accent-ink">
                  {lesson.text}
                </p>
                <p className="mt-1 text-xs tabular-nums text-ink-faint">
                  {copy.home.failMeta(lesson.creators, compactViews(lesson.views))}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
      <Link
        href="/why-people-fail/"
        className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-accent-ink"
      >
        {copy.home.seeAll(all.length)} →
      </Link>
    </section>
  );
}
