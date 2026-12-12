"use client";

import Link from "next/link";
import { useState } from "react";
import type { RouteDef, Step } from "@/lib/types";
import { copy } from "@/lib/copy";
import { fullNumber } from "@/lib/format";
import { OpenReader } from "@/features/reader/OpenReader";
import { ExternalLink } from "@/components/ui/ExternalLink";

function Chevron() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="h-4 w-4 shrink-0 fill-none stroke-ink-soft"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 4l4 4-4 4" />
    </svg>
  );
}

function optionLine(r: RouteDef, costsLabel: string) {
  return copy.path.durationCost(
    r.duration,
    fullNumber(r.cost_estimate_aed.min),
    fullNumber(r.cost_estimate_aed.max),
    costsLabel,
  );
}

/** The first answer expands in place into the exchange-list question. */
export function LicenceAnswers({
  routes,
  checkStep,
  hintLessonId,
  hintText,
  costsLabel,
}: {
  routes: RouteDef[];
  checkStep: Step;
  hintLessonId: string | null;
  hintText: string | null;
  costsLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const exchange = routes.find((r) => r.id === "exchange");
  const golden = routes.find((r) => r.id === "golden-chance");

  return (
    <div className="rounded-[20px] border border-line bg-surface transition-transform">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-14 w-full items-center justify-between gap-3 p-4 text-start"
      >
        <span>
          <span className="block text-base font-semibold text-ink">
            {copy.home.answerLicence}
          </span>
          <span className="mt-0.5 block text-sm text-ink-soft">
            {copy.home.answerLicenceSub}
          </span>
        </span>
        <Chevron />
      </button>
      {open ? (
        <div className="border-t border-line p-4">
          <p className="text-sm font-semibold text-ink">
            {copy.home.swapQuestion}
          </p>
          <div className="mt-3 space-y-2">
            {exchange ? (
              <Link
                href="/path/exchange/"
                className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-line px-4 transition-colors hover:border-accent"
              >
                <span>
                  <span className="block text-sm font-semibold text-ink">
                    {copy.home.swapYes}
                  </span>
                  <span className="block text-xs text-ink-soft">
                    {optionLine(exchange, costsLabel)}
                  </span>
                </span>
                <Chevron />
              </Link>
            ) : null}
            {golden ? (
              <Link
                href="/path/golden-chance/"
                className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-line px-4 transition-colors hover:border-accent"
              >
                <span>
                  <span className="block text-sm font-semibold text-ink">
                    {copy.home.swapNo}
                  </span>
                  <span className="block text-xs text-ink-soft">
                    {optionLine(golden, costsLabel)}
                  </span>
                </span>
                <Chevron />
              </Link>
            ) : null}
          </div>
          <div className="mt-3 space-y-1.5">
            {hintLessonId && hintText ? (
              <OpenReader
                lessonId={hintLessonId}
                className="flex min-h-11 w-full items-center gap-2 text-start text-sm text-ink-soft"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                />
                <span className="min-w-0 truncate">{hintText}</span>
              </OpenReader>
            ) : null}
            <ExternalLink
              href={checkStep.official_url}
              className="inline-flex h-11 items-center text-sm font-semibold"
            >
              {copy.home.checkList}
            </ExternalLink>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AnswerLink({
  href,
  title,
  sub,
}: {
  href: string;
  title: string;
  sub: string;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-14 items-center justify-between gap-3 rounded-[20px] border border-line bg-surface p-4 transition-colors hover:border-accent"
    >
      <span>
        <span className="block text-base font-semibold text-ink">{title}</span>
        <span className="mt-0.5 block text-sm text-ink-soft">{sub}</span>
      </span>
      <Chevron />
    </Link>
  );
}
