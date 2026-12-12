// Pure plan logic: answers in, a route + why + the three mistakes out.
// No data imports — callers inject the slices so this stays client-light.
import type { Lesson, RouteDef } from "./types";

export type Driven = "yes" | "no";
export type Failed = "no" | "gc" | "test";

export interface PlanAnswers {
  /** Country name, or "none" when the user has no licence. */
  from: string;
  driven: Driven;
  failed: Failed;
}

/** The lesson fields plan rules actually use. */
export type PlanLesson = Pick<
  Lesson,
  | "id"
  | "type"
  | "source"
  | "creators"
  | "views"
  | "step_id"
  | "also_steps"
  | "after_fail"
  | "text"
>;

export interface PlanInput {
  /** Names on the exchange list (data/exchange-countries.json `exchange`). */
  exchange: string[];
  routes: RouteDef[];
  lessons: PlanLesson[];
}

export interface PlanResult {
  route: RouteDef;
  why: string;
  /** Extra caveat line, e.g. the Golden Chance fail note on a full course. */
  note: string | null;
  mistakes: PlanLesson[];
}

export const NO_LICENCE = "none";

export function routeForFrom(from: string, exchange: string[]): string {
  if (from === NO_LICENCE) return "full-course";
  return exchange.includes(from) ? "exchange" : "golden-chance";
}

/** Steps that matter more for someone who has never driven. */
const NEW_DRIVER_STEPS = new Set([
  "theory",
  "practical",
  "yard-test",
  "enrol-school",
  "gc-theory",
]);
/** Steps that matter more for someone who has driven before. */
const EXPERIENCED_STEPS = new Set([
  "road-test",
  "gc-road-test",
  "gc-road-sessions",
]);

const onRoute = (l: PlanLesson, stepIds: Set<string>) =>
  stepIds.has(l.step_id) || l.also_steps.some((s) => stepIds.has(s));

const onSteps = (l: PlanLesson, steps: Set<string>) =>
  steps.has(l.step_id) || l.also_steps.some((s) => steps.has(s));

const byVoices = (a: PlanLesson, b: PlanLesson) =>
  b.creators - a.creators || b.views - a.views;

function pickMistakes(
  answers: PlanAnswers,
  route: RouteDef,
  lessons: PlanLesson[],
): PlanLesson[] {
  const routeSteps = new Set(route.step_ids);
  const pool = lessons
    .filter(
      (l) =>
        l.type === "mistake" && l.source !== "guide" && onRoute(l, routeSteps),
    )
    .sort(byVoices);

  // First preference wins, then backfill from the rest of the pool.
  let preferred: PlanLesson[] = [];
  if (answers.failed !== "no") {
    preferred = pool.filter((l) => l.after_fail);
  } else if (answers.driven === "no") {
    preferred = pool.filter((l) => onSteps(l, NEW_DRIVER_STEPS));
  } else {
    preferred = pool.filter((l) => onSteps(l, EXPERIENCED_STEPS));
  }
  const seen = new Set(preferred.map((l) => l.id));
  return [...preferred, ...pool.filter((l) => !seen.has(l.id))].slice(0, 3);
}

export function decidePlan(
  answers: PlanAnswers,
  input: PlanInput,
): PlanResult | null {
  const { from, driven, failed } = answers;
  if (!from || !driven || !failed) return null;

  let routeId = routeForFrom(from, input.exchange);
  // The guide: a Golden Chance fail means the full course.
  if (failed === "gc") routeId = "full-course";
  const route = input.routes.find((r) => r.id === routeId);
  if (!route) return null;

  let why: string;
  if (failed === "gc") {
    why = "Because a Golden Chance fail moves you to the full course.";
  } else if (from === NO_LICENCE) {
    why = "Because you're starting without a licence.";
  } else if (input.exchange.includes(from)) {
    why = `Because a licence from ${from} can be swapped.`;
  } else {
    why = `Because a licence from ${from} can't be swapped.`;
  }

  // After a GC fail, the Golden Chance route note explains the extra wait.
  const golden = input.routes.find((r) => r.id === "golden-chance");
  const note = failed === "gc" ? (golden?.note ?? null) : null;

  return { route, why, note, mistakes: pickMistakes(answers, route, input.lessons) };
}

/** Search terms for matching a country to lesson text (name + demonym). */
const DEMONYMS: Record<string, string> = {
  India: "Indian",
  Pakistan: "Pakistani",
  Philippines: "Filipino",
  Nepal: "Nepali",
  Bangladesh: "Bangladeshi",
  "Sri Lanka": "Sri Lankan",
  Egypt: "Egyptian",
  Indonesia: "Indonesian",
  Kenya: "Kenyan",
  Nigeria: "Nigerian",
};

export function countryTerms(country: string): string[] {
  const d = DEMONYMS[country];
  return d ? [country, d] : [country];
}
