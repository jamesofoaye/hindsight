import Link from "next/link";
import { copy } from "@/lib/copy";
import { guide, lessonsForStep } from "@/lib/data";
import { fullNumber } from "@/lib/format";
import type { RouteDef } from "@/lib/types";

export function RouteCard({ route }: { route: RouteDef }) {
  // Distinct lessons shown on this route's steps (step match or also_steps).
  const lessonIds = new Set(
    route.step_ids.flatMap((s) => lessonsForStep(s).map((l) => l.id)),
  );
  const guideLabel = guide().costs_label;
  return (
    <Link
      href={`/route/${route.id}/`}
      className="group block rounded-2xl border border-line bg-surface p-5 no-underline hover:border-accent"
    >
      <h3 className="text-base font-semibold text-ink group-hover:text-accent-ink">
        {route.title}
      </h3>
      <p className="mt-1 text-sm text-ink-soft">{route.who}</p>
      <p className="mt-3 text-sm tabular-nums text-ink">
        {copy.routes.guideEstimate(
          route.duration,
          fullNumber(route.cost_estimate_aed.min),
          fullNumber(route.cost_estimate_aed.max),
          guideLabel,
        )}
      </p>
      <p className="mt-1 text-xs text-ink-faint">
        {copy.routes.stepsLessons(route.step_ids.length, lessonIds.size)}
      </p>
    </Link>
  );
}
