"use client";

import { useState } from "react";
import type { ReaderLesson, ProofView } from "@/lib/data";
import { copy } from "@/lib/copy";
import {
  compactViews,
  fullDate,
  languageName,
  secondsToClock,
} from "@/lib/format";
import { Chip } from "@/components/ui/Chip";
import { FlagList } from "@/components/ui/FlagChips";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { PlatformIcon } from "@/components/ui/PlatformIcon";
import { EmbedPlayer } from "./EmbedPlayer";

function ProofChips({ pv }: { pv: ProofView }) {
  const { post } = pv;
  const chips: string[] = [];
  if (post.language !== "en")
    chips.push(`${languageName(post.language)} · ${copy.proof.translated}`);
  if (post.emirate && post.emirate !== "abu dhabi")
    chips.push(copy.proof.emiratePost(post.emirate));
  if (post.sponsored === "true") chips.push(copy.proof.sponsored);
  if (post.self_promotion) chips.push(copy.proof.sellsLessons);
  if (post.set === "archive") chips.push(copy.proof.before2026);
  if (chips.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <Chip key={c} variant="flag">
          {c}
        </Chip>
      ))}
    </div>
  );
}

function Avatar({ handle, url }: { handle: string; url: string | null }) {
  return (
    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-soft text-xs font-semibold text-accent-ink">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.remove();
          }}
        />
      ) : null}
      {handle.charAt(0).toUpperCase()}
    </span>
  );
}

function ProofMeta({ pv }: { pv: ProofView }) {
  const { post } = pv;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2.5">
        <Avatar
          handle={post.creator_handle}
          url={post.creator_picture_url}
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <ExternalLink
              href={post.creator_url}
              className="truncate text-sm font-semibold text-ink"
            >
              @{post.creator_handle}
            </ExternalLink>
            <PlatformIcon
              platform={post.platform}
              className="h-3.5 w-3.5 shrink-0 text-ink-soft"
              label
            />
          </div>
          <p className="truncate text-xs text-ink-soft">
            {post.creator_name} · {copy.proof.views(compactViews(post.views))} ·{" "}
            {fullDate(post.published)}
          </p>
        </div>
      </div>
      <ProofChips pv={pv} />
    </div>
  );
}

function ProofQuote({
  pv,
  onReplay,
}: {
  pv: ProofView;
  onReplay?: (t: number) => void;
}) {
  const { proof, post, end } = pv;
  const ts = proof.timestamp;
  return (
    <div className="space-y-3">
      <blockquote
        lang={post.language}
        dir="auto"
        className="border-0 font-display text-xl leading-snug text-ink"
      >
        “{proof.quote}”
      </blockquote>
      {proof.quote_en !== proof.quote ? (
        <p className="text-sm leading-6 text-ink-soft">
          <span className="font-semibold text-ink">
            {copy.proof.translation}
          </span>{" "}
          {proof.quote_en}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
        {ts !== null ? (
          <>
            <span>
              {copy.proof.saidAt(secondsToClock(ts))}
              {end !== null && end > ts
                ? ` ${copy.proof.saidTo(secondsToClock(end))}`
                : ""}
            </span>
            {post.platform === "youtube" &&
            post.embed.allowed &&
            post.embed.supports_start &&
            onReplay ? (
              <button
                type="button"
                onClick={() => onReplay(ts)}
                className="inline-flex h-11 items-center rounded-full border border-line px-3 text-xs font-semibold text-accent-ink"
              >
                {copy.proof.replayFrom(secondsToClock(ts))}
              </button>
            ) : null}
          </>
        ) : (
          <span>{copy.proof.fromSource(proof.source)}</span>
        )}
      </div>
      {post.applies_in_abu_dhabi ? (
        <p className="text-xs leading-5 text-ink-soft">
          <span className="font-semibold">{copy.proof.appliesWhy}</span>{" "}
          {post.applies_in_abu_dhabi}
        </p>
      ) : null}
    </div>
  );
}

export function LessonBody({
  rl,
  headingAs: Heading = "h2",
}: {
  rl: ReaderLesson;
  headingAs?: "h1" | "h2";
}) {
  const { lesson, costPost } = rl;
  const cc = lesson.cost_claim;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Chip variant={lesson.type === "mistake" ? "mistake" : "worked"}>
          {lesson.type === "mistake" ? copy.lesson.mistake : copy.lesson.worked}
        </Chip>
      </div>
      <Heading
        id="reader-lesson-heading"
        className="font-display text-2xl leading-snug text-ink"
      >
        {lesson.text}
      </Heading>
      {lesson.do_instead ? (
        <div className="rounded-xl border-s-4 border-accent bg-accent-soft p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-accent-ink">
            {copy.lesson.doInstead}
          </p>
          <p className="mt-1 text-sm leading-6 text-ink">{lesson.do_instead}</p>
        </div>
      ) : null}
      <p className="text-xs text-ink-soft">
        {lesson.source === "guide"
          ? copy.lesson.guideOnlyMeta
          : copy.lesson.meta(
              lesson.creators,
              compactViews(lesson.views),
              lesson.newest ? fullDate(lesson.newest) : null,
            )}
      </p>
      {lesson.creators > rl.proofs.length && rl.proofs.length > 0 ? (
        <p className="text-xs text-ink-soft">
          {copy.lesson.showingN(rl.proofs.length, lesson.creators)}
        </p>
      ) : null}
      <FlagList lesson={lesson} />
      {lesson.guide_note ? (
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
            {copy.lesson.guideSays}
          </p>
          <p className="mt-1 text-sm leading-6 text-ink">{lesson.guide_note}</p>
        </div>
      ) : null}
      {cc ? (
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
            {copy.lesson.creatorSaid}
          </p>
          <p className="mt-1 text-sm leading-6 text-ink">
            {cc.aed !== null ? (
              <span className="font-semibold tabular-nums">AED {cc.aed}</span>
            ) : (
              <span className="font-semibold">{cc.for}</span>
            )}{" "}
            {cc.aed !== null ? copy.lesson.costFor(cc.for) : null}
          </p>
          <blockquote
            lang={costPost?.language}
            dir="auto"
            className="mt-2 border-0 font-display text-lg leading-snug text-ink"
          >
            “{cc.quote}”
          </blockquote>
          <p className="mt-1 text-xs text-ink-soft">
            {costPost ? (
              <ExternalLink
                href={costPost.creator_url}
                className="font-semibold"
              >
                @{cc.creator_handle}
              </ExternalLink>
            ) : (
              `@${cc.creator_handle}`
            )}
          </p>
          <p className="mt-2 text-xs text-ink-soft">
            {copy.lesson.costDisclaimer}
          </p>
        </div>
      ) : null}
    </div>
  );
}

function Pager({
  rl,
  index,
  onIndex,
}: {
  rl: ReaderLesson;
  index: number;
  onIndex: (p: number) => void;
}) {
  if (rl.proofs.length <= 1) return null;
  return (
    <nav
      aria-label={copy.proof.pagerLabel}
      className="flex items-center justify-between gap-3 border-t border-line pt-4"
    >
      <button
        type="button"
        disabled={index === 0}
        onClick={() => onIndex(index - 1)}
        className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm font-semibold text-ink disabled:opacity-40"
      >
        {copy.proof.previous}
      </button>
      <span className="flex items-center gap-1 text-xs text-ink-soft">
        {rl.proofs.map((p, i) => (
          <button
            key={p.post.id}
            type="button"
            aria-label={copy.proof.choosePost(i + 1)}
            aria-current={i === index || undefined}
            onClick={() => onIndex(i)}
            className={`flex h-11 w-9 items-center justify-center`}
          >
            <span
              className={`flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-accent-soft text-[10px] font-semibold text-accent-ink ${
                i === index ? "ring-2 ring-accent" : "opacity-70 ring-1 ring-line"
              }`}
            >
              {p.post.creator_picture_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.post.creator_picture_url}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute h-7 w-7 rounded-full object-cover"
                  onError={(e) => {
                    e.currentTarget.remove();
                  }}
                />
              ) : null}
              {p.post.creator_handle.charAt(0).toUpperCase()}
            </span>
          </button>
        ))}
        <span aria-live="polite" className="ms-1 tabular-nums">
          {copy.proof.pager(index + 1, rl.proofs.length)}
        </span>
      </span>
      <button
        type="button"
        disabled={index === rl.proofs.length - 1}
        onClick={() => onIndex(index + 1)}
        className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm font-semibold text-ink disabled:opacity-40"
      >
        {copy.proof.next}
      </button>
    </nav>
  );
}

/**
 * The current proof: player, meta, quote, pager. Owns the replay-seek state
 * so the iframe reloads at the quoted second.
 */
export function ProofFlow({
  rl,
  index,
  onIndex,
  autoload = true,
}: {
  rl: ReaderLesson;
  index: number;
  onIndex: (p: number) => void;
  autoload?: boolean;
}) {
  const [seek, setSeek] = useState<number | null>(null);
  const [nonce, setNonce] = useState(0);
  const [played, setPlayed] = useState(false);
  const live = autoload || played;
  const pv = rl.proofs[index];
  if (!pv) return null;
  const platform = copy.platforms[pv.post.platform] ?? pv.post.platform;
  const watchUrl =
    pv.post.platform === "youtube" && pv.proof.timestamp !== null
      ? `${pv.post.url}&t=${Math.floor(pv.proof.timestamp)}s`
      : pv.post.url;
  const go = (p: number) => {
    setSeek(null);
    onIndex(p);
  };
  return (
    <div className="space-y-5">
      <EmbedPlayer
        post={pv.post}
        timestamp={pv.proof.timestamp}
        seek={seek}
        frameKey={`${pv.post.id}:${index}:${nonce}`}
        live={live}
        onPlay={() => setPlayed(true)}
      />
      <ProofMeta pv={pv} />
      <ProofQuote
        pv={pv}
        onReplay={(t) => {
          setSeek(t);
          setNonce((n) => n + 1);
          setPlayed(true);
        }}
      />
      <ExternalLink
        href={watchUrl}
        className="inline-flex h-11 items-center gap-1.5 text-sm font-semibold text-accent-ink"
      >
        {copy.proof.openOn(platform)}
      </ExternalLink>
      <Pager rl={rl} index={index} onIndex={go} />
    </div>
  );
}

/** Static proof stack for the standalone lesson page (no JS needed to read). */
export function AllProofs({ rl }: { rl: ReaderLesson }) {
  return (
    <div className="space-y-4">
      {rl.proofs.map((p, i) => (
        <div
          key={p.post.id}
          className="space-y-3 rounded-xl border border-line bg-surface p-4"
        >
          {i > 0 ? null : (
            <div className="pb-1">
              <EmbedPlayer
                post={p.post}
                timestamp={p.proof.timestamp}
                seek={null}
                frameKey={`page:${p.post.id}`}
                live
              />
            </div>
          )}
          <ProofMeta pv={p} />
          <ProofQuote pv={p} />
          <ExternalLink
            href={
              p.post.platform === "youtube" && p.proof.timestamp !== null
                ? `${p.post.url}&t=${Math.floor(p.proof.timestamp)}s`
                : p.post.url
            }
            className="inline-flex h-11 items-center text-sm font-semibold text-accent-ink"
          >
            {copy.proof.openOn(
              copy.platforms[p.post.platform] ?? p.post.platform,
            )}
          </ExternalLink>
        </div>
      ))}
    </div>
  );
}

/**
 * Stacked reader body used by the sheet and the pane. The modal arranges
 * ProofFlow and LessonBody side by side instead.
 */
export function ReaderContent({
  rl,
  index,
  onIndex,
  headingAs = "h2",
  autoload = true,
}: {
  rl: ReaderLesson;
  index: number;
  onIndex: (p: number) => void;
  headingAs?: "h1" | "h2";
  autoload?: boolean;
}) {
  return (
    <div className="space-y-5">
      {rl.proofs.length === 0 ? (
        <div className="rounded-xl bg-night p-8 text-center">
          <p className="text-sm text-white/80">{copy.lesson.noProof}</p>
        </div>
      ) : (
        <ProofFlow rl={rl} index={index} onIndex={onIndex} autoload={autoload} />
      )}
      <div className="border-t border-line pt-5">
        <LessonBody rl={rl} headingAs={headingAs} />
      </div>
    </div>
  );
}
