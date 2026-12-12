import Link from "next/link";
import { notFound } from "next/navigation";
import { copy } from "@/lib/copy";
import {
  allLessons,
  firstRouteOfStep,
  readerLesson,
  stepsLessonAppearsOn,
} from "@/lib/data";
import { AllProofs, LessonBody } from "@/features/reader/ReaderContent";

export const dynamicParams = false;

export function generateStaticParams() {
  return allLessons().map((l) => ({ lessonId: l.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  return { title: readerLesson(lessonId)?.lesson.text ?? "Lesson" };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const rl = readerLesson(lessonId);
  if (!rl) notFound();
  const { lesson } = rl;
  const backRoute = firstRouteOfStep(lesson.step_id);
  const appearsOn = stepsLessonAppearsOn(lesson);

  return (
    <div className="mx-auto max-w-2xl px-5 py-8">
      {backRoute ? (
        <Link
          href={`/path/${backRoute.id}/`}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-ink"
        >
          ← {backRoute.title}
        </Link>
      ) : null}
      {appearsOn.length > 0 ? (
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-soft">
          <span>{copy.lesson.alsoOn}</span>
          {appearsOn.map((s) => (
            <span key={s.id}>{s.title}</span>
          ))}
        </div>
      ) : null}
      <div className="mt-6">
        <LessonBody rl={rl} headingAs="h1" />
      </div>
      <div className="mt-8">
        {rl.proofs.length === 0 ? (
          <p className="rounded-xl bg-night p-8 text-center text-sm text-white/80">
            {copy.lesson.noProof}
          </p>
        ) : (
          <AllProofs rl={rl} />
        )}
      </div>
    </div>
  );
}
