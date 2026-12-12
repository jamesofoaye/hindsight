import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { CostClaim } from "@/features/lesson/CostClaim";
import { FlagList } from "@/features/lesson/FlagList";
import { LessonHero } from "@/features/lesson/LessonHero";
import { ProofCard } from "@/features/lesson/ProofCard";
import { copy } from "@/lib/copy";
import {
  allLessons,
  firstRouteOfStep,
  getLesson,
  getPost,
  stepsLessonAppearsOn,
} from "@/lib/data";
import type { Post, Proof } from "@/lib/types";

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
  return { title: getLesson(lessonId)?.text ?? "Lesson" };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const lesson = getLesson(lessonId);
  if (!lesson) notFound();
  const backRoute = firstRouteOfStep(lesson.step_id);
  const backStepTitle = backRoute
    ? (stepsLessonAppearsOn(lesson).find((s) => s.id === lesson.step_id)?.title ??
      lesson.step_id)
    : null;
  const appearsOn = stepsLessonAppearsOn(lesson);
  const proofs = lesson.proof
    .map((p) => ({ proof: p, post: getPost(p.post_id) }))
    .filter(
      (x): x is { proof: Proof; post: Post } => x.post !== undefined,
    )
    .slice(0, 3);

  return (
    <Container>
      {backRoute && backStepTitle && (
        <Link
          href={`/route/${backRoute.id}/#${lesson.step_id}`}
          className="mt-8 inline-flex min-h-11 items-center text-sm font-medium text-ink-soft hover:text-ink"
        >
          ← {copy.lesson.backTo(backStepTitle)}
        </Link>
      )}
      {appearsOn.length > 0 && (
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-faint">
          <span>{copy.lesson.appearsOn}</span>
          {appearsOn.map((s) => (
            <Link
              key={s.id}
              href={`/route/${firstRouteOfStep(s.id)?.id ?? ""}/#${s.id}`}
              className="inline-flex min-h-8 items-center text-accent-ink underline decoration-line underline-offset-2"
            >
              {s.title}
            </Link>
          ))}
        </div>
      )}
      <div className="mt-4">
        <LessonHero lesson={lesson} />
      </div>
      <div className="mt-6">
        <FlagList lesson={lesson} />
      </div>
      {lesson.guide_note && (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
            {copy.lesson.guideSays}
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
            {lesson.guide_note}
          </p>
        </div>
      )}
      {lesson.cost_claim && (
        <div className="mt-6">
          <CostClaim claim={lesson.cost_claim} post={getPost(lesson.cost_claim.post_id)} />
        </div>
      )}
      <section aria-labelledby="proof-heading" className="mt-10">
        <h2 id="proof-heading" className="text-xl font-semibold text-ink">
          {copy.lesson.proofHeading}
        </h2>
        {lesson.creators > proofs.length && (
          <p className="mt-2 text-sm text-ink-soft">
            {copy.lesson.showingN(proofs.length, lesson.creators)}
          </p>
        )}
        {proofs.length === 0 ? (
          <p className="mt-4 text-ink-soft">{copy.lesson.noProof}</p>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            {proofs.map(({ proof, post }) => (
              <ProofCard
                key={`${proof.post_id}-${proof.timestamp ?? proof.source}`}
                proof={proof}
                post={post}
              />
            ))}
          </div>
        )}
      </section>
    </Container>
  );
}
