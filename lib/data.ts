import lessonsJson from "@/data/lessons.json";
import transcriptsJson from "@/data/transcripts.json";
import type {
  Flags,
  GuideCost,
  Lesson,
  LessonSource,
  LessonsData,
  LessonType,
  Post,
  RouteDef,
  Step,
  Transcript,
  WhyFail,
} from "./types";

const data = lessonsJson as LessonsData;
const transcripts = transcriptsJson as unknown as Record<string, Transcript>;

export const totals = () => data.totals;
export const routes = () => data.routes;
export const guide = () => data.guide;
export const whyPeopleFail = () => data.why_people_fail;
export const allLessons = () => data.lessons;
export const allPosts = () => data.posts;

const stepById = new Map(data.steps.map((s) => [s.id, s]));
const lessonById = new Map(data.lessons.map((l) => [l.id, l]));
const postById = new Map(data.posts.map((p) => [p.id, p]));
const routeById = new Map(data.routes.map((r) => [r.id, r]));

export function getRoute(routeId: string): RouteDef | undefined {
  return routeById.get(routeId);
}

export function getStep(stepId: string): Step | undefined {
  return stepById.get(stepId);
}

/** Steps of one route, in walking order (global order field). */
export function stepsForRoute(route: RouteDef): Step[] {
  return route.step_ids
    .map((id) => stepById.get(id))
    .filter((s): s is Step => s !== undefined)
    .sort((a, b) => a.order - b.order);
}

/** Lessons shown on a step: step_id match or listed in also_steps. */
export function lessonsForStep(stepId: string): Lesson[] {
  return data.lessons
    .filter((l) => l.step_id === stepId || l.also_steps.includes(stepId))
    .sort((a, b) => b.creators - a.creators || b.views - a.views);
}

export function getLesson(lessonId: string): Lesson | undefined {
  return lessonById.get(lessonId);
}

export function getPost(postId: string): Post | undefined {
  return postById.get(postId);
}

/** Ranked fail lessons joined to their lesson objects. */
export function failReasons(): { rank: number; lesson: Lesson }[] {
  return data.why_people_fail
    .map((w: WhyFail) => ({ rank: w.rank, lesson: lessonById.get(w.lesson_id) }))
    .filter((x): x is { rank: number; lesson: Lesson } => x.lesson !== undefined)
    .sort((a, b) => a.rank - b.rank);
}

/** Lessons where creators and the guide disagree. */
export function contradictions(): Lesson[] {
  return data.lessons.filter((l) => l.flags.contradicts_guide);
}

/** The strongest disagreement for teasers: most creators, then most views. */
export function topContradiction(): Lesson | undefined {
  return contradictions().sort(
    (a, b) => b.creators - a.creators || b.views - a.views,
  )[0];
}

export function postsBySet(set: "current" | "archive"): Post[] {
  return data.posts.filter((p) => p.set === set);
}

export function guideCostsForStep(stepId: string): GuideCost[] {
  return data.guide.costs.filter((c) => c.step_ids.includes(stepId));
}

/** First route that shows a step, in route order. */
export function firstRouteOfStep(stepId: string): RouteDef | undefined {
  return data.routes.find((r) => r.step_ids.includes(stepId));
}

/** All steps a lesson is shown on: its own step plus also_steps. */
export function stepsLessonAppearsOn(lesson: Lesson): Step[] {
  return [lesson.step_id, ...lesson.also_steps]
    .map((id) => stepById.get(id))
    .filter((s): s is Step => s !== undefined);
}

/** Chunk [start, end] the proof timestamp falls in, from transcripts.json. */
export function chunkRange(
  postId: string,
  timestamp: number,
): { start: number; end: number } | undefined {
  const t = transcripts[postId];
  if (!t) return undefined;
  const chunk = t.chunks.find((c) => c.start === timestamp);
  return chunk ? { start: chunk.start, end: chunk.end } : undefined;
}

export interface ProofView {
  proof: import("./types").Proof;
  post: Post;
  /** End of the transcript chunk the quote sits in; null when no timestamp. */
  end: number | null;
}

/** A lesson with its proofs joined to their posts, for the reader. */
export interface ReaderLesson {
  lesson: Lesson;
  proofs: ProofView[];
  /** The post a cost_claim quote came from, when present. */
  costPost: Post | null;
}

const readerCache = new Map<string, ReaderLesson>();

export function readerLesson(lessonId: string): ReaderLesson | undefined {
  const cached = readerCache.get(lessonId);
  if (cached) return cached;
  const lesson = lessonById.get(lessonId);
  if (!lesson) return undefined;
  const rl: ReaderLesson = {
    lesson,
    costPost: lesson.cost_claim
      ? (postById.get(lesson.cost_claim.post_id) ?? null)
      : null,
    proofs: lesson.proof
      .map((pr) => {
        const post = postById.get(pr.post_id);
        if (!post) return null;
        const range =
          pr.timestamp !== null ? chunkRange(pr.post_id, pr.timestamp) : undefined;
        return { proof: pr, post, end: range ? range.end : null };
      })
      .filter((x): x is ProofView => x !== null),
  };
  readerCache.set(lessonId, rl);
  return rl;
}

/** Feed lessons: real creators, still current, newest first by views. */
export function storyLessons(limit: number): Lesson[] {
  return data.lessons
    .filter((l) => l.source !== "guide" && !l.flags.stale && l.proof.length > 0)
    .sort((a, b) => b.views - a.views)
    .slice(0, limit);
}

/** The strongest "people got stuck here" lesson for a step, if any. */
export function stuckLesson(stepId: string): Lesson | undefined {
  return lessonsForStep(stepId).find(
    (l) => l.type === "mistake" && l.source !== "guide" && l.creators >= 2,
  );
}

/** The versus lesson that belongs to a step (own step_id only). */
export function versusLessonForStep(stepId: string): Lesson | undefined {
  return data.lessons.find((l) => l.versus !== null && l.step_id === stepId);
}

/** Lessons worth showing to someone who just failed a test. */
export function afterFailLessons(): Lesson[] {
  return data.lessons
    .filter((l) => l.after_fail)
    .sort((a, b) => b.creators - a.creators || b.views - a.views);
}

/** Top lesson on a step matching a predicate, by creators then views. */
export function topLessonForStep(
  stepId: string,
  match: (l: Lesson) => boolean,
): Lesson | undefined {
  return data.lessons
    .filter((l) => l.step_id === stepId && match(l))
    .sort((a, b) => b.creators - a.creators || b.views - a.views)[0];
}

export function versusLessons(): Lesson[] {
  return data.lessons
    .filter((l) => l.versus !== null)
    .sort((a, b) => b.creators - a.creators || b.views - a.views);
}

/** Every lesson joined to its proof posts; passed once to the reader. */
export function allReaderLessons(): Record<string, ReaderLesson> {
  const out: Record<string, ReaderLesson> = {};
  for (const l of data.lessons) {
    const rl = readerLesson(l.id);
    if (rl) out[l.id] = rl;
  }
  return out;
}

/**
 * Home feed: lessons with real, current proof, one card per creator.
 * Walk lessons by views desc; for each take its first proof whose creator is
 * not already shown (preferring posts from the current set); skip if none.
 */
export function storyPicks(
  limit: number,
): { rl: ReaderLesson; proofIdx: number }[] {
  const seen = new Set<string>();
  const out: { rl: ReaderLesson; proofIdx: number }[] = [];
  const lessons = data.lessons
    .filter((l) => l.source !== "guide" && !l.flags.stale && l.proof.length > 0)
    .sort((a, b) => b.views - a.views);
  for (const l of lessons) {
    const rl = readerLesson(l.id);
    if (!rl || rl.proofs.length === 0) continue;
    let pick = rl.proofs.findIndex(
      (pv) => !seen.has(pv.post.creator_handle) && pv.post.set === "current",
    );
    if (pick === -1)
      pick = rl.proofs.findIndex(
        (pv) => !seen.has(pv.post.creator_handle),
      );
    if (pick === -1) continue;
    seen.add(rl.proofs[pick].post.creator_handle);
    out.push({ rl, proofIdx: pick });
    if (out.length >= limit) break;
  }
  return out;
}

/** One playable clip moment per lesson, for the /moments feed. */
export interface Moment {
  lessonId: string;
  lessonText: string;
  type: LessonType;
  stepId: string;
  stepTitle: string;
  flags: Flags;
  creators: number;
  source: LessonSource;
  post: Post;
  quote: string;
  quote_en: string;
  timestamp: number;
  end: number | null;
}

/**
 * Moments feed: lessons in why_people_fail rank order first, then the rest
 * by creators/views. A lesson contributes its first proof that can actually
 * play here (embed allowed and a timestamp to cue to); lessons without one
 * drop out.
 */
export function moments(): Moment[] {
  const clip = (l: Lesson): Moment | null => {
    for (const pr of l.proof) {
      const post = postById.get(pr.post_id);
      if (!post || !post.embed.allowed || pr.timestamp === null) continue;
      const range = chunkRange(pr.post_id, pr.timestamp);
      return {
        lessonId: l.id,
        lessonText: l.text,
        type: l.type,
        stepId: l.step_id,
        stepTitle: stepById.get(l.step_id)?.title ?? l.step_id,
        flags: l.flags,
        creators: l.creators,
        source: l.source,
        post,
        quote: pr.quote,
        quote_en: pr.quote_en,
        timestamp: pr.timestamp,
        end: range ? range.end : null,
      };
    }
    return null;
  };
  const rankedIds = data.why_people_fail.map((w) => w.lesson_id);
  const seen = new Set(rankedIds);
  const parts = [
    ...rankedIds
      .map((id) => lessonById.get(id))
      .filter((l): l is Lesson => !!l),
    ...data.lessons
      .filter((l) => !seen.has(l.id))
      .sort((a, b) => b.creators - a.creators || b.views - a.views),
  ];
  return parts.map(clip).filter((m): m is Moment => m !== null);
}

/** Search index: lessons + transcript chunks (with quote_en where a proof
 *  lands on the chunk), plus the posts those chunks belong to. */
export interface SearchLesson {
  id: string;
  text: string;
  do_instead: string | null;
  stepTitle: string;
  type: LessonType;
  creators: number;
}
export interface SearchChunk {
  postId: string;
  start: number;
  end: number;
  text: string;
  /** English wording from the proof at this chunk's start, when one exists. */
  en: string | null;
}
export interface SearchIndex {
  lessons: SearchLesson[];
  chunks: SearchChunk[];
  posts: Record<string, Post>;
}

export function searchIndex(): SearchIndex {
  // Map (postId, chunk start) -> the proof's English quote.
  const enByProof = new Map<string, string>();
  for (const l of data.lessons) {
    for (const pr of l.proof) {
      if (pr.timestamp !== null && !enByProof.has(`${pr.post_id}:${pr.timestamp}`)) {
        enByProof.set(`${pr.post_id}:${pr.timestamp}`, pr.quote_en);
      }
    }
  }
  const chunks: SearchChunk[] = [];
  const posts: Record<string, Post> = {};
  for (const [postId, t] of Object.entries(transcripts)) {
    const post = postById.get(postId);
    if (!post || !t.chunks) continue;
    posts[postId] = post;
    for (const c of t.chunks) {
      chunks.push({
        postId,
        start: c.start,
        end: c.end,
        text: c.text,
        en: enByProof.get(`${postId}:${c.start}`) ?? null,
      });
    }
  }
  return {
    lessons: data.lessons.map((l) => ({
      id: l.id,
      text: l.text,
      do_instead: l.do_instead,
      stepTitle: stepById.get(l.step_id)?.title ?? l.step_id,
      type: l.type,
      creators: l.creators,
    })),
    chunks,
    posts,
  };
}
