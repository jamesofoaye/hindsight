import { copy } from "@/lib/copy";
import { guide } from "@/lib/data";
import { fullNumber } from "@/lib/format";
import type { RouteDef } from "@/lib/types";

export function RouteHeader({ route }: { route: RouteDef }) {
  return (
    <header>
      <h1 className="font-display text-4xl md:text-5xl text-ink">
        {route.title}
      </h1>
      <p className="mt-3 text-ink-soft">{route.who}</p>
      <p className="mt-1 tabular-nums text-ink">
        {copy.routes.guideEstimate(
          route.duration,
          fullNumber(route.cost_estimate_aed.min),
          fullNumber(route.cost_estimate_aed.max),
          guide().costs_label,
        )}
      </p>
      {route.note && <p className="mt-2 text-sm text-ink-faint">{route.note}</p>}
    </header>
  );
}
