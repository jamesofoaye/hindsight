import { copy } from "@/lib/copy";
import { contradictions } from "@/lib/data";
import { VersusCard } from "./VersusCard";

export function CreatorsVsGuide() {
  const items = contradictions();
  if (items.length === 0) return null;
  return (
    <section
      id="creators-vs-guide"
      aria-labelledby="cvg-heading"
      className="mt-14 scroll-mt-6"
    >
      <h2 id="cvg-heading" className="text-xl font-semibold text-ink">
        {copy.cvg.heading}
      </h2>
      <p className="mt-1 text-sm text-ink-faint">{copy.cvg.sub}</p>
      <div
        role="region"
        tabIndex={0}
        aria-label={copy.cvg.scrollLabel}
        className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:overflow-visible md:pb-0"
      >
        {items.map((l) => (
          <VersusCard key={l.id} lesson={l} />
        ))}
      </div>
    </section>
  );
}
