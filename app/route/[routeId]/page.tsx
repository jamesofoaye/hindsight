import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner2027 } from "@/components/ui/Banner2027";
import { Container } from "@/components/ui/Container";
import { CreatorsVsGuide } from "@/features/route/CreatorsVsGuide";
import { RouteHeader } from "@/features/route/RouteHeader";
import { RouteSwitcher } from "@/features/route/RouteSwitcher";
import { StepTimeline } from "@/features/route/StepTimeline";
import { copy } from "@/lib/copy";
import { getRoute, routes, stepsForRoute } from "@/lib/data";

export const dynamicParams = false;

export function generateStaticParams() {
  return routes().map((r) => ({ routeId: r.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ routeId: string }>;
}) {
  const { routeId } = await params;
  return { title: getRoute(routeId)?.title ?? "Route" };
}

export default async function RoutePage({
  params,
}: {
  params: Promise<{ routeId: string }>;
}) {
  const { routeId } = await params;
  const route = getRoute(routeId);
  if (!route) notFound();
  const steps = stepsForRoute(route);
  return (
    <Container wide>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 items-center text-sm font-medium text-ink-soft hover:text-ink"
      >
        ← {copy.routes.back}
      </Link>
      <RouteHeader route={route} />
      <div className="mt-5">
        <RouteSwitcher currentId={route.id} />
      </div>
      <div className="mt-8">
        <Banner2027 />
      </div>
      <StepTimeline steps={steps} />
      <CreatorsVsGuide />
    </Container>
  );
}
