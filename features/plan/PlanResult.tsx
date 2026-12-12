"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { copy } from "@/lib/copy";
import { fullNumber } from "@/lib/format";
import { StoryCard } from "@/features/story/StoryCard";
import { useReader } from "@/features/reader/ReaderContext";
import {
  decidePlan,
  NO_LICENCE,
  type PlanAnswers,
  type PlanInput,
} from "@/lib/plan";
import type { CountryData } from "./PlanBuilder";

const DRIVEN = new Set(["yes", "no"]);
const FAILED = new Set(["no", "gc", "test"]);

function parse(search: string, countries: string[]): PlanAnswers | null {
  const p = new URLSearchParams(search);
  const from = p.get("from");
  const driven = p.get("driven");
  const failed = p.get("failed");
  if (!from || !driven || !failed) return null;
  if (from !== NO_LICENCE && !countries.includes(from)) return null;
  if (!DRIVEN.has(driven) || !FAILED.has(failed)) return null;
  return { from, driven: driven as PlanAnswers["driven"], failed: failed as PlanAnswers["failed"] };
}

function Stat({
  label,
  value,
  small,
}: {
  label: string;
  value: string;
  small?: boolean;
}) {
  return (
    <div className="rounded-[20px] border border-line bg-surface p-4">
      <p
        className={`font-display leading-snug text-ink ${
          small ? "whitespace-nowrap text-[22px]" : "text-2xl"
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-ink-soft">{label}</p>
    </div>
  );
}

export function PlanResult({
  input,
  countries,
  stepTitles,
  exchangeLessonCount,
  costsLabel,
}: {
  input: PlanInput;
  countries: CountryData;
  /** routeId -> ordered step titles. */
  stepTitles: Record<string, { id: string; title: string }[]>;
  exchangeLessonCount: number;
  costsLabel: string;
}) {
  const { get } = useReader();
  const [copied, setCopied] = useState(false);
  // Query string: null on the server, the real search on the client.
  const search = useSyncExternalStore(
    () => () => {},
    () => window.location.search,
    () => null,
  );

  const answers = useMemo(
    () => (search === null ? null : parse(search, countries.all)),
    [search, countries.all],
  );
  const plan = useMemo(
    () => (answers ? decidePlan(answers, input) : null),
    [answers, input],
  );

  // Persist the answers and remember the path for "My plan" / "Your path".
  useEffect(() => {
    if (!plan || !answers) return;
    try {
      window.localStorage.setItem(
        "hindsight.plan",
        window.location.search,
      );
      window.localStorage.setItem("hindsight.path", plan.route.id);
    } catch {
      /* storage unavailable */
    }
  }, [plan, answers]);

  if (search !== null && (!answers || !plan)) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16 text-center">
        <p className="font-display text-2xl text-ink">{copy.plan.empty}</p>
        <Link
          href="/"
          className="mt-6 inline-flex h-12 items-center rounded-full bg-accent px-6 text-sm font-semibold text-white"
        >
          {copy.plan.emptyLink}
        </Link>
      </div>
    );
  }
  if (!plan || !answers) {
    // Query not parsed yet (first paint).
    return <div className="mx-auto max-w-2xl px-5 py-16" />;
  }

  const { route } = plan;
  const steps = stepTitles[route.id] ?? [];
  const mistakeRls = plan.mistakes
    .map((l) => get(l.id))
    .filter((rl): rl is NonNullable<typeof rl> => !!rl);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
        return;
      }
    } catch {
      /* user dismissed or share failed: fall through to copy */
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 lg:grid lg:grid-cols-[46%_1fr] lg:gap-10 lg:py-12">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-ink">
          {copy.kicker}
        </p>
        <h1 className="mt-2 font-display text-[32px] leading-tight text-ink lg:text-[40px]">
          {copy.plan.resultH1(route.title)}
        </h1>
        <p className="mt-1 text-sm text-ink-soft">{plan.why}</p>
        <p className="mt-1 text-[13px] text-ink-soft">{copy.plan.resultQ}</p>

        <div className="mt-5 grid grid-cols-[1fr_1.6fr_1fr] gap-2">
          <Stat label={copy.plan.statTime} value={route.duration} />
          <Stat
            small
            label={`AED · ${costsLabel}`}
            value={`${fullNumber(route.cost_estimate_aed.min)}–${fullNumber(route.cost_estimate_aed.max)}`}
          />
          <Stat label={copy.plan.statSteps} value={String(steps.length)} />
        </div>

        {plan.note ? (
          <p className="mt-3 rounded-xl border border-line bg-surface p-3 text-[13px] leading-5 text-ink-soft">
            {plan.note}
          </p>
        ) : null}
        {route.id === "full-course" ? (
          <p className="mt-3 rounded-xl border border-line bg-surface p-3 text-[13px] leading-5 text-ink-soft">
            {copy.plan.yasNote}
          </p>
        ) : null}
        {route.id === "exchange" ? (
          <p className="mt-3 rounded-xl border border-line bg-surface p-3 text-[13px] leading-5 text-ink-soft">
            {copy.plan.exchangeNote(exchangeLessonCount)}
          </p>
        ) : null}

        <h2 className="mt-6 text-xs font-semibold uppercase tracking-wide text-ink-soft">
          {copy.plan.stepsTitle}
        </h2>
        <ol className="mt-2 space-y-1.5">
          {steps.map((s, i) => (
            <li key={s.id} className="flex items-center gap-3 text-sm text-ink">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-[11px] font-semibold tabular-nums text-ink-soft">
                {i + 1}
              </span>
              {s.title}
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href={`/path/${route.id}/`}
            className="inline-flex h-12 items-center rounded-full bg-accent px-6 text-sm font-semibold text-white"
          >
            {copy.plan.startPath}
          </Link>
          <button
            type="button"
            onClick={share}
            className="inline-flex h-12 items-center rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink"
          >
            {copy.plan.share}
          </button>
        </div>
        <Link
          href="/moments/?type=mistake"
          className="mt-3 inline-flex h-11 items-center gap-1 text-sm font-semibold text-accent-ink"
        >
          {copy.plan.momentsLink} <span aria-hidden="true">→</span>
        </Link>
        <p aria-live="polite" className="mt-2 h-5 text-xs text-accent-ink">
          {copied ? copy.plan.copied : ""}
        </p>
      </div>

      <section aria-labelledby="plan-stuck" className="mt-8 lg:mt-0">
        <h2 id="plan-stuck" className="font-display text-2xl text-ink">
          {copy.plan.stuck}
        </h2>
        <div className="mt-4 space-y-3">
          {mistakeRls.map((rl) => (
            <StoryCard key={rl.lesson.id} rl={rl} />
          ))}
        </div>
      </section>
    </div>
  );
}
