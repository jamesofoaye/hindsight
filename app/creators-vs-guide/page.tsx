import type { Metadata } from "next";
import { VersusBlock } from "@/features/versus/VersusBlock";
import { copy } from "@/lib/copy";
import { readerLesson, versusLessons } from "@/lib/data";

export const metadata: Metadata = { title: copy.meta.cvgTitle };

export default function CreatorsVsGuide() {
  const blocks = versusLessons()
    .map((l) => readerLesson(l.id))
    .filter((rl): rl is NonNullable<typeof rl> => !!rl);

  return (
    <div className="mx-auto max-w-2xl px-5 py-8 lg:py-12">
      <h1 className="font-display text-[32px] leading-tight text-ink lg:text-[40px]">
        {copy.cvg.heading}
      </h1>
      <p className="mt-2 text-[15px] leading-7 text-ink-soft">{copy.cvg.sub}</p>
      <div className="mt-8 space-y-5">
        {blocks.map((rl) => (
          <VersusBlock key={rl.lesson.id} rl={rl} headingAs="h2" />
        ))}
      </div>
    </div>
  );
}
