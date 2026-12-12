"use client";

import { useEffect, useRef, useState } from "react";
import type { GuideCost, Lesson, RouteDef, Step } from "@/lib/types";
import type { ReaderLesson } from "@/lib/data";
import { copy } from "@/lib/copy";
import { hostLabel } from "@/lib/format";
import { Chip } from "@/components/ui/Chip";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { AvatarStack } from "@/components/ui/AvatarStack";
import { StoryCard } from "@/features/story/StoryCard";
import { useReader } from "@/features/reader/ReaderContext";
import { OpenReader } from "@/features/reader/OpenReader";

export interface StepView {
  step: Step;
  costs: GuideCost[];
  /** Reader lesson for the "people got stuck here" card. */
  stuck: ReaderLesson | null;
  /** The versus lesson belonging to this step, if any. */
  versus: Lesson | null;
  /** Story lessons for the step, minus the stuck one. */
  stories: ReaderLesson[];
}

const keyFor = (routeId: string) => `hindsight.done.${routeId}`;

function readDone(routeId: string): string[] {
  try {
    const raw = window.localStorage.getItem(keyFor(routeId));
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeDone(routeId: string, done: string[]) {
  try {
    window.localStorage.setItem(keyFor(routeId), JSON.stringify(done));
  } catch {
    /* private mode: progress just won't persist */
  }
}

function Node({
  state,
  n,
}: {
  state: "done" | "next" | "later";
  n: number;
}) {
  if (state === "done")
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-surface">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 8.5l3.2 3L13 5" />
        </svg>
      </span>
    );
  if (state === "next")
    return (
      <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-accent bg-surface text-sm font-semibold tabular-nums text-accent-ink">
        {n}
      </span>
    );
  return (
    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line bg-surface text-xs font-semibold tabular-nums text-ink-soft">
      {n}
    </span>
  );
}

export function Journey({
  route,
  steps,
  costsLabel,
}: {
  route: RouteDef;
  steps: StepView[];
  costsLabel: string;
}) {
  const { setDefaultId } = useReader();
  const [done, setDone] = useState<string[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [expandedStories, setExpandedStories] = useState<Set<string>>(new Set());
  const listRef = useRef<HTMLOListElement>(null);

  // Load progress once; remember the path for the "Your path" nav item.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrates progress from localStorage once
    setDone(readDone(route.id));
    try {
      window.localStorage.setItem("hindsight.path", route.id);
    } catch {
      /* storage unavailable */
    }
  }, [route.id]);

  const doneSet = new Set(done ?? []);
  const nextIdx = steps.findIndex((s) => !doneSet.has(s.step.id));
  const allDone = done !== null && nextIdx === -1;
  const nextStep = nextIdx >= 0 ? steps[nextIdx] : null;
  const currentId = openId ?? nextStep?.step.id ?? null;

  // The pane defaults to the next step's top lesson.
  useEffect(() => {
    if (done === null) return;
    const top =
      nextStep?.stuck?.lesson.id ?? nextStep?.stories[0]?.lesson.id ?? null;
    setDefaultId(top);
  }, [done, nextStep, setDefaultId]);

  const toggleDone = (stepId: string) => {
    const isDone = doneSet.has(stepId);
    const next = isDone
      ? (done ?? []).filter((id) => id !== stepId)
      : [...(done ?? []), stepId];
    setDone(next);
    writeDone(route.id, next);
    if (!isDone) {
      const idx = steps.findIndex((s) => s.step.id === stepId);
      const nxt = steps.slice(idx + 1).find((s) => !next.includes(s.step.id));
      setOpenId(nxt ? nxt.step.id : null);
      requestAnimationFrame(() => {
        listRef.current
          ?.querySelector(`[data-step="${nxt?.step.id ?? "done"}"]`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } else {
      setOpenId(stepId);
    }
  };

  return (
    <div>
      <div className="sticky top-16 z-30 -mx-5 border-b border-line bg-paper/95 px-5 py-3 backdrop-blur">
        <p className="text-sm font-semibold text-ink">
          {nextStep
            ? copy.path.progress(nextIdx + 1, steps.length, nextStep.step.title)
            : copy.path.progressDone(steps.length)}
        </p>
        <div
          className="mt-2 flex gap-1"
          role="presentation"
          aria-hidden="true"
        >
          {steps.map((s, i) => (
            <span
              key={s.step.id}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                doneSet.has(s.step.id) || i === nextIdx
                  ? "bg-accent"
                  : "bg-line"
              }`}
              style={i === nextIdx ? { opacity: 0.45 } : undefined}
            />
          ))}
        </div>
      </div>

      <ol ref={listRef} className="relative mt-6" aria-label={copy.path.stepsRegion(route.title)}>
        {steps.map((sv, i) => {
          const isDone = doneSet.has(sv.step.id);
          const isNext = i === nextIdx;
          const state = isDone ? "done" : isNext ? "next" : "later";
          const openStep = currentId === sv.step.id;
          const isLast = i === steps.length - 1;
          return (
            <li
              key={sv.step.id}
              data-step={sv.step.id}
              className="relative scroll-mt-36 pb-8 ps-12"
            >
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className="absolute start-[13px] top-9 bottom-0 w-px bg-line"
                />
              ) : null}
              <span
                aria-hidden="true"
                className={`absolute start-0 ${isNext ? "top-0" : "top-1"}`}
              >
                <Node state={state} n={i + 1} />
              </span>
              <button
                type="button"
                aria-expanded={openStep}
                onClick={() => setOpenId(openStep ? null : sv.step.id)}
                className="flex min-h-11 w-full items-center justify-between gap-3 text-start"
              >
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-semibold text-ink">
                    {sv.step.title}
                  </span>
                  {isNext ? (
                    <Chip variant="accent">{copy.path.next}</Chip>
                  ) : null}
                </span>
                <svg
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 fill-none stroke-ink-soft transition-transform ${
                    openStep ? "rotate-180" : ""
                  }`}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </button>

              {openStep ? (
                <div className="mt-3 space-y-5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {sv.costs.map((c) => (
                      <Chip key={c.item} variant="flag">
                        {copy.path.guideCost(c.item, c.aed, costsLabel)}
                      </Chip>
                    ))}
                    {sv.step.status === "changes-2027" ? (
                      <Chip variant="accent">{copy.path.changes2027}</Chip>
                    ) : null}
                  </div>
                  <p className="text-sm">
                    <ExternalLink
                      href={sv.step.official_url}
                      className="font-semibold text-accent-ink"
                    >
                      {copy.path.officialPage}: {hostLabel(sv.step.official_url)}
                    </ExternalLink>
                  </p>

                  {sv.stuck ? (
                    <OpenReader
                      lessonId={sv.stuck.lesson.id}
                      className="block w-full rounded-[20px] bg-accent-soft p-4 text-start transition-transform active:scale-[0.98]"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wide text-accent-ink">
                        {copy.path.stuck}
                      </p>
                      <span className="mt-2 flex items-center gap-2.5">
                        <AvatarStack
                          posts={sv.stuck.proofs.map((p) => p.post)}
                        />
                        <span className="text-xs text-ink-soft">
                          {copy.lesson.creatorsN(sv.stuck.lesson.creators)}
                        </span>
                      </span>
                      <span className="mt-2 block font-display text-lg leading-snug text-ink">
                        {sv.stuck.lesson.text}
                      </span>
                    </OpenReader>
                  ) : null}

                  {sv.versus?.versus ? (
                    <OpenReader
                      lessonId={sv.versus.id}
                      className="flex w-full items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-start text-xs text-ink-soft transition-transform active:scale-[0.98]"
                    >
                      <span className="min-w-0 truncate">
                        <span className="font-semibold text-ink">Guide:</span>{" "}
                        {sv.versus.versus.guide} ·{" "}
                        <span className="font-semibold text-ink">Creators:</span>{" "}
                        {sv.versus.versus.creators}
                      </span>
                    </OpenReader>
                  ) : null}

                  {sv.stories.length > 0 ? (
                    <div>
                      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                        {copy.path.creatorsSay}
                      </h3>
                      <div className="space-y-3">
                        {sv.stories
                          .slice(
                            0,
                            expandedStories.has(sv.step.id)
                              ? sv.stories.length
                              : 4,
                          )
                          .map((rl) => (
                            <StoryCard key={rl.lesson.id} rl={rl} />
                          ))}
                      </div>
                      {sv.stories.length > 4 &&
                      !expandedStories.has(sv.step.id) ? (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedStories(
                              new Set(expandedStories).add(sv.step.id),
                            )
                          }
                          className="mt-2 inline-flex h-11 items-center text-sm font-semibold text-accent-ink"
                        >
                          {copy.path.showMore(sv.stories.length - 4)}
                        </button>
                      ) : null}
                    </div>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => toggleDone(sv.step.id)}
                    className={`inline-flex h-12 items-center justify-center rounded-full px-6 text-sm font-semibold transition-transform active:scale-[0.98] ${
                      isDone
                        ? "border border-line bg-surface text-ink"
                        : "bg-accent text-white"
                    }`}
                  >
                    {isDone ? copy.path.undoDone : copy.path.markDone}
                  </button>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      {allDone ? (
        <div className="rounded-[20px] border border-line bg-surface p-6 text-center">
          <p className="font-display text-2xl text-ink">{copy.path.allDone}</p>
          <a
            href="/why-people-fail/"
            className="mt-3 inline-flex h-12 items-center rounded-full bg-accent px-6 text-sm font-semibold text-white"
          >
            {copy.path.allDoneLink}
          </a>
        </div>
      ) : null}
    </div>
  );
}
