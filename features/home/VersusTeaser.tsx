import Link from "next/link";
import { VersusCard } from "@/features/route/VersusCard";
import { copy } from "@/lib/copy";
import { contradictions, firstRouteOfStep, topContradiction } from "@/lib/data";

export function VersusTeaser() {
  const lesson = topContradiction();
  if (!lesson) return null;
  const all = contradictions();
  const route = firstRouteOfStep(lesson.step_id);
  return (
    <section aria-labelledby="versus-teaser-heading" className="mt-14">
      <h2 id="versus-teaser-heading" className="text-xl font-semibold text-ink">
        {copy.versusTeaser.heading}
      </h2>
      <div className="mt-4 max-w-xl">
        <VersusCard lesson={lesson} />
      </div>
      {route && (
        <Link
          href={`/route/${route.id}/#creators-vs-guide`}
          className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-accent-ink"
        >
          {copy.versusTeaser.seeAll(all.length)} →
        </Link>
      )}
    </section>
  );
}
