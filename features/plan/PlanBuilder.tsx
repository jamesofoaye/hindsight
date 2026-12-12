"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { copy } from "@/lib/copy";
import { fullNumber } from "@/lib/format";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { OpenReader } from "@/features/reader/OpenReader";
import {
  countryTerms,
  routeForFrom,
  NO_LICENCE,
  type PlanInput,
} from "@/lib/plan";

export interface CountryData {
  all: string[];
  exchange: string[];
  exceptions: Record<string, string>;
  translation_required: string[];
  official_url: string;
}

function costLine(routeId: string, input: PlanInput, label: string) {
  const r = input.routes.find((x) => x.id === routeId);
  if (!r) return "";
  return `${r.duration} · AED ${fullNumber(r.cost_estimate_aed.min)}–${fullNumber(r.cost_estimate_aed.max)} ${label}`;
}

function Chevron({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={`h-4 w-4 shrink-0 fill-none stroke-current ${flip ? "rotate-180" : ""}`}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 4l4 4-4 4" />
    </svg>
  );
}

function OptionButton({
  title,
  sub,
  onClick,
  refcb,
}: {
  title: string;
  sub?: string;
  onClick: () => void;
  refcb?: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <button
      type="button"
      ref={refcb}
      onClick={onClick}
      className="flex min-h-14 w-full items-center justify-between gap-3 rounded-[20px] border border-line bg-surface p-4 text-start transition-transform active:scale-[0.98]"
    >
      <span>
        <span className="block text-base font-semibold text-ink">{title}</span>
        {sub ? (
          <span className="mt-0.5 block text-sm text-ink-soft">{sub}</span>
        ) : null}
      </span>
      <Chevron />
    </button>
  );
}

/**
 * Three questions, one at a time, then a push to /plan/ with the answers
 * in the query string so the result is shareable.
 */
export function PlanBuilder({
  input,
  countries,
  costsLabel,
  countryLessonId,
}: {
  input: PlanInput;
  countries: CountryData;
  costsLabel: string;
  /** Lesson id of the top ex-check-country mistake, for the result card. */
  countryLessonId: string | null;
}) {
  const router = useRouter();
  const [q, setQ] = useState(0);
  // Most people have no licence yet, so question 1 asks that first and
  // only then reveals the country field.
  const [hasLicence, setHasLicence] = useState(false);
  const [from, setFrom] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [hi, setHi] = useState(0);
  const [driven, setDriven] = useState<"yes" | "no" | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const matches = useMemo(() => {
    const f = filter.trim().toLowerCase();
    const list = f
      ? countries.all.filter((c) => c.toLowerCase().includes(f))
      : countries.all;
    // The listbox caps at 40 rows; everything below indexes `visible`.
    return list.slice(0, 40);
  }, [filter, countries.all]);

  const routeSoFar = from ? routeForFrom(from, countries.exchange) : null;
  const gcOnly = routeSoFar === "golden-chance";

  const go = (failed: "no" | "gc" | "test") => {
    const params = new URLSearchParams({
      from: from === NO_LICENCE ? "none" : (from ?? ""),
      driven: driven ?? "",
      failed,
    });
    router.push(`/plan/?${params.toString()}`);
  };

  const pickCountry = (c: string) => {
    setFrom(c);
    setFilter(c);
    setHi(0);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next =
        e.key === "ArrowDown"
          ? Math.min(hi + 1, matches.length - 1)
          : Math.max(hi - 1, 0);
      setHi(next);
      listRef.current
        ?.querySelectorAll("[role=option]")
        [next]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && matches[hi]) {
      e.preventDefault();
      pickCountry(matches[hi]);
    }
  };

  // The list stays closed until the person types; an open list of 195
  // countries on arrival looked broken on a phone.
  const listOpen = filter.trim() !== "" && from !== filter;
  const isExchange = from ? countries.exchange.includes(from) : false;
  const exception = from ? countries.exceptions[from] : undefined;
  const needsTranslation = from
    ? countries.translation_required.includes(from)
    : false;
  const countryLesson = countryLessonId ?? null;
  // Only show the creator hint when its text actually names this country.
  const lessonForCountry = (() => {
    if (!from || from === NO_LICENCE || isExchange || !countryLesson) return null;
    const l = input.lessons.find((x) => x.id === countryLesson);
    if (!l) return null;
    const terms = countryTerms(from);
    return terms.some((t) => l.text.toLowerCase().includes(t.toLowerCase()))
      ? l
      : null;
  })();

  return (
    <div>
      <div className="flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              i <= q ? "bg-accent" : "bg-line"
            }`}
          />
        ))}
      </div>
      <p className="mt-2 text-xs text-ink-soft">
        {copy.plan.progress(q + 1, 3)}
      </p>
      {q > 0 || hasLicence ? (
        <button
          type="button"
          onClick={() => {
            if (q > 0) return setQ(q - 1);
            setHasLicence(false);
            setFrom(null);
            setFilter("");
          }}
          className="mt-2 inline-flex h-11 items-center gap-1 text-sm font-semibold text-accent-ink"
        >
          <Chevron flip /> {copy.plan.back}
        </button>
      ) : null}

      <div key={q} className="anim-fade mt-4">
        {q === 0 && !hasLicence ? (
          <div>
            <h1 className="font-display text-[28px] leading-tight text-ink lg:text-[32px]">
              {copy.plan.q1}
            </h1>
            <div className="mt-4 space-y-3">
              <OptionButton
                title={copy.plan.q1No}
                onClick={() => {
                  setFrom(NO_LICENCE);
                  setQ(1);
                }}
              />
              <OptionButton
                title={copy.plan.q1Yes}
                onClick={() => {
                  setFrom(null);
                  setHasLicence(true);
                }}
              />
            </div>
          </div>
        ) : q === 0 ? (
          <div>
            <h1 className="font-display text-[28px] leading-tight text-ink lg:text-[32px]">
              <label htmlFor="country">{copy.plan.q1Country}</label>
            </h1>
            <input
              id="country"
              role="combobox"
              aria-expanded={listOpen}
              aria-controls="country-list"
              aria-activedescendant={
                matches[hi] ? `country-opt-${hi}` : undefined
              }
              autoComplete="off"
              placeholder={copy.plan.q1Search}
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setHi(0);
              }}
              onKeyDown={onKey}
              className="mt-4 h-14 w-full rounded-[20px] border border-line bg-surface px-4 text-base text-ink outline-none focus:border-accent"
            />
            {listOpen ? (
            <ul
              id="country-list"
              role="listbox"
              aria-label={copy.plan.listLabel}
              ref={listRef}
              className="mt-2 max-h-64 overflow-y-auto rounded-[20px] border border-line bg-surface"
            >
              {matches.map((c, i) => (
                <li
                  key={c}
                  id={`country-opt-${i}`}
                  role="option"
                  aria-selected={from === c}
                  onMouseEnter={() => setHi(i)}
                  onClick={() => pickCountry(c)}
                  className={`flex min-h-11 cursor-pointer items-center px-4 text-sm ${
                    i === hi
                      ? "bg-accent-soft font-medium text-ink"
                      : "text-ink"
                  }`}
                >
                  {c}
                </li>
              ))}
              {matches.length === 0 ? (
                <li className="flex min-h-11 items-center px-4 text-sm text-ink-soft">
                  {copy.plan.pickEmpty}
                </li>
              ) : null}
            </ul>
            ) : null}

            {from && from !== NO_LICENCE ? (
              <div className="mt-4 rounded-[20px] border border-line bg-surface p-4">
                <p className="text-base font-semibold text-ink">
                  {isExchange
                    ? copy.plan.swapped(from)
                    : copy.plan.notSwapped(from)}
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  {costLine(
                    isExchange ? "exchange" : "golden-chance",
                    input,
                    costsLabel,
                  )}
                </p>
                {exception ? (
                  <p className="mt-1 text-sm text-ink-soft">
                    {copy.plan.guideAdds(exception)}
                  </p>
                ) : null}
                {needsTranslation ? (
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {copy.plan.translationNeeded}
                  </p>
                ) : null}
                {lessonForCountry ? (
                  <OpenReader
                    lessonId={lessonForCountry.id}
                    className="mt-3 flex min-h-11 w-full items-center gap-2 rounded-xl bg-accent-soft px-3 text-start text-sm text-ink"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    />
                    <span className="min-w-0">{lessonForCountry.text}</span>
                  </OpenReader>
                ) : null}
                <p className="mt-2 text-xs text-ink-soft">
                  {copy.plan.fromList(countries.exchange.length)}{" "}
                  <ExternalLink
                    href={countries.official_url}
                    className="font-semibold"
                  >
                    u.ae
                  </ExternalLink>
                </p>
                <button
                  type="button"
                  onClick={() => setQ(1)}
                  className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-full bg-accent text-sm font-semibold text-white"
                >
                  {copy.plan.next}
                </button>
              </div>
            ) : null}
          </div>
        ) : q === 1 ? (
          <div>
            <h2 className="font-display text-[28px] leading-tight text-ink lg:text-[32px]">
              {copy.plan.q2}
            </h2>
            <div className="mt-4 space-y-3">
              <OptionButton
                title={copy.plan.q2Yes}
                onClick={() => {
                  setDriven("yes");
                  setQ(2);
                }}
              />
              <OptionButton
                title={copy.plan.q2No}
                onClick={() => {
                  setDriven("no");
                  setQ(2);
                }}
              />
            </div>
          </div>
        ) : (
          <div>
            <h2 className="font-display text-[28px] leading-tight text-ink lg:text-[32px]">
              {copy.plan.q3}
            </h2>
            <div className="mt-4 space-y-3">
              <OptionButton title={copy.plan.q3No} onClick={() => go("no")} />
              {gcOnly ? (
                <OptionButton
                  title={copy.plan.q3Gc}
                  onClick={() => go("gc")}
                />
              ) : null}
              <OptionButton
                title={copy.plan.q3Test}
                onClick={() => go("test")}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
