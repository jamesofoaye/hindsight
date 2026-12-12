import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner2027 } from "@/components/ui/Banner2027";
import { ReaderPane } from "@/features/reader/ReaderPane";
import { Journey, type StepView } from "@/features/path/Journey";
import { copy } from "@/lib/copy";
import {
  getRoute,
  guide,
  guideCostsForStep,
  lessonsForStep,
  readerLesson,
  routes,
  stepsForRoute,
  stuckLesson,
  versusLessonForStep,
} from "@/lib/data";
import { fullNumber } from "@/lib/format";

export const dynamicParams = false;

export function generateStaticParams() {
  return routes().map((r) => ({ routeId: r.id }));
}

export function generateMetadata({
  params,
}: {
  params: Promise<{ routeId: string }>;
}): Promise<Metadata> {
  return params.then(({ routeId }) => ({ title: getRoute(routeId)?.title }));
}

export default async function PathPage({
  params,
}: {
  params: Promise<{ routeId: string }>;
}) {
  const { routeId } = await params;
  const route = getRoute(routeId);
  if (!route) notFound();

  const steps: StepView[] = stepsForRoute(route).map((step) => {
    const stuck = stuckLesson(step.id);
    const stories = lessonsForStep(step.id)
      .filter((l) => l.id !== stuck?.id)
      .map((l) => readerLesson(l.id))
      .filter((rl): rl is NonNullable<typeof rl> => rl !== undefined);
    return {
      step,
      costs: guideCostsForStep(step.id),
      stuck: stuck ? (readerLesson(stuck.id) ?? null) : null,
      versus: versusLessonForStep(step.id) ?? null,
      stories,
    };
  });

  const firstTop =
    steps[0]?.stuck?.lesson.id ?? steps[0]?.stories[0]?.lesson.id ?? null;

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 lg:grid lg:grid-cols-[46%_1fr] lg:gap-10">
      <div>
        <Link
          href="/"
          className="inline-flex h-11 items-center text-sm font-semibold text-accent-ink"
        >
          {copy.path.change}
        </Link>
        <h1 className="font-display text-[30px] leading-tight text-ink lg:text-[40px]">
          {route.title}
        </h1>
        <p className="mt-1 text-sm font-semibold text-ink">
          {copy.path.durationCost(
            route.duration,
            fullNumber(route.cost_estimate_aed.min),
            fullNumber(route.cost_estimate_aed.max),
            guide().costs_label,
          )}
        </p>
        <p className="mt-1 text-[13px] leading-5 text-ink-soft">
          {route.who}
          {route.note ? `. ${route.note}` : ""}
        </p>
        <div className="mt-3">
          <Banner2027 compact />
        </div>
        <div className="mt-4">
          <Journey route={route} steps={steps} costsLabel={guide().costs_label} />
        </div>
      </div>
      <div className="hidden lg:block">
        <ReaderPane defaultId={firstTop} />
      </div>
    </div>
  );
}
