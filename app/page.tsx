import { Banner2027 } from "@/components/ui/Banner2027";
import { Container } from "@/components/ui/Container";
import { Stat } from "@/components/ui/Stat";
import { FailPreview } from "@/features/home/FailPreview";
import { VersusTeaser } from "@/features/home/VersusTeaser";
import { RouteCard } from "@/features/route/RouteCard";
import { copy } from "@/lib/copy";
import { postsBySet, routes, totals } from "@/lib/data";
import { compactViewsPrecise, monthYear } from "@/lib/format";

export default function HomePage() {
  const t = totals();
  return (
    <Container wide>
      <section className="pt-14">
        <p className="text-sm font-medium uppercase tracking-wide text-accent-ink">
          {copy.heroKicker}
        </p>
        <h1 className="mt-3 font-display text-[40px] leading-tight text-ink md:text-6xl">
          {copy.tagline}
        </h1>
        <p className="mt-4 max-w-md text-ink-soft">{copy.heroIntro}</p>
      </section>

      <section
        aria-label="Data totals"
        className="mt-10 grid grid-cols-3 gap-3 sm:grid-cols-[1fr_1fr_1fr_1.7fr] [&>div]:h-full"
      >
        <Stat value={String(t.posts)} label={copy.stats.posts} />
        <Stat value={String(t.creators)} label={copy.stats.creators} />
        <Stat value={compactViewsPrecise(t.views)} label={copy.stats.views} />
        <Stat
          className="col-span-3 sm:col-span-1"
          value={`${monthYear(t.from)} – ${monthYear(t.to)}`}
          label={copy.stats.published}
        />
      </section>

      <p className="mt-4 max-w-xl text-sm text-ink-soft">
        {copy.stats.sources(
          postsBySet("current").length,
          postsBySet("archive").length,
        )}
      </p>

      <section id="routes" aria-labelledby="routes-heading" className="mt-14">
        <h2 id="routes-heading" className="text-xl font-semibold text-ink">
          {copy.routes.heading}
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {routes().map((r) => (
            <RouteCard key={r.id} route={r} />
          ))}
        </div>
      </section>

      <VersusTeaser />

      <div className="mt-10">
        <Banner2027 />
      </div>

      <FailPreview />
    </Container>
  );
}
