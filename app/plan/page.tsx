import type { Metadata } from "next";
import { PlanResult } from "@/features/plan/PlanResult";
import { Banner2027 } from "@/components/ui/Banner2027";
import {
  allLessons,
  getRoute,
  guide,
  lessonsForStep,
  routes,
  stepsForRoute,
} from "@/lib/data";
import countries from "@/data/exchange-countries.json";
import type { PlanInput } from "@/lib/plan";

export const metadata: Metadata = { title: "Your plan" };

export default function PlanPage() {
  const input: PlanInput = {
    exchange: countries.exchange,
    routes: routes(),
    lessons: allLessons().map(
      ({
        id,
        type,
        source,
        creators,
        views,
        step_id,
        also_steps,
        after_fail,
        text,
      }) => ({
        id,
        type,
        source,
        creators,
        views,
        step_id,
        also_steps,
        after_fail,
        text,
      }),
    ),
  };
  const stepTitles = Object.fromEntries(
    routes().map((r) => [
      r.id,
      stepsForRoute(r).map((s) => ({ id: s.id, title: s.title })),
    ]),
  );
  const exchangeLessonCount = new Set(
    (getRoute("exchange")?.step_ids ?? []).flatMap((sid) =>
      lessonsForStep(sid).map((l) => l.id),
    ),
  ).size;

  return (
    <>
      <PlanResult
        input={input}
        countries={countries}
        stepTitles={stepTitles}
        exchangeLessonCount={exchangeLessonCount}
        costsLabel={guide().costs_label}
      />
      <div className="mx-auto max-w-6xl px-5">
        <Banner2027 />
      </div>
    </>
  );
}
