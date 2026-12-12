import { copy } from "@/lib/copy";
import { fullDate, fullNumber, languageName } from "@/lib/format";
import type { Lesson } from "@/lib/types";
import { Chip } from "@/components/ui/Chip";

export function LessonHero({ lesson }: { lesson: Lesson }) {
  return (
    <header>
      <Chip variant={lesson.type === "mistake" ? "mistake" : "worked"}>
        {lesson.type === "mistake" ? copy.lesson.mistake : copy.lesson.worked}
      </Chip>
      <h1 className="mt-3 font-display text-3xl leading-snug text-ink md:text-4xl">
        {lesson.text}
      </h1>
      {lesson.do_instead && (
        <div className="mt-4 rounded-lg border-s-4 border-accent bg-accent-soft px-4 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-accent-ink">
            {copy.lesson.doInstead}
          </p>
          <p className="mt-1 text-[15px] text-accent-ink">{lesson.do_instead}</p>
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {lesson.source === "guide" ? (
          <p className="text-sm text-ink-soft">{copy.lesson.guideOnlyMeta}</p>
        ) : (
          <p className="text-sm tabular-nums text-ink-soft">
            {copy.lesson.meta(
              lesson.creators,
              fullNumber(lesson.views),
              lesson.newest ? fullDate(lesson.newest) : null,
            )}
          </p>
        )}
        {lesson.languages.map((code) => (
          <Chip key={code} variant="plain">
            {languageName(code)}
          </Chip>
        ))}
      </div>
    </header>
  );
}
