import Link from "next/link";
import { copy } from "@/lib/copy";
import { contradictions } from "@/lib/data";
import { creatorCount } from "@/lib/format";

export function CreatorsVsGuide() {
  const items = contradictions();
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="cvg-heading" className="mt-14">
      <h2 id="cvg-heading" className="text-xl font-semibold text-ink">
        {copy.cvg.heading}
      </h2>
      <p className="mt-1 text-sm text-ink-faint">{copy.cvg.sub}</p>
      <div
        tabIndex={0}
        aria-label={copy.cvg.scrollLabel}
        className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:overflow-visible md:pb-0"
      >
        {items.map((l) => (
          <div
            key={l.id}
            className="grid w-[88%] shrink-0 snap-start grid-cols-2 overflow-hidden rounded-2xl border border-line bg-surface md:w-auto"
          >
            <div className="border-e border-line p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
                {copy.cvg.creatorsSay}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink">{l.text}</p>
              <p className="mt-2 text-xs tabular-nums text-ink-faint">
                {creatorCount(l.creators)}
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
                {copy.cvg.guideSays}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {l.guide_note}
              </p>
              <Link
                href={`/lesson/${l.id}/`}
                className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-accent-ink"
              >
                {copy.cvg.seePosts}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
