import lessonsJson from "@/data/lessons.json";
import transcriptsJson from "@/data/transcripts.json";
import type {
  GuideCost,
  Lesson,
  LessonsData,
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
