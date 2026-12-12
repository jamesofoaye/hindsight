"use client";

import type { ReaderLesson } from "@/lib/data";
import { copy } from "@/lib/copy";
import { compactViews, secondsToClock } from "@/lib/format";
import { Chip } from "@/components/ui/Chip";
import { FlagChips } from "@/components/ui/FlagChips";
import { PlatformIcon } from "@/components/ui/PlatformIcon";
import { useReader } from "@/features/reader/ReaderContext";
import { useState } from "react";

function Thumb({ pv }: { pv: ReaderLesson["proofs"][number] }) {
  const { post } = pv;
  const [broken, setBroken] = useState(false);
  return (
    <span className="relative block h-full w-full overflow-hidden rounded-xl bg-night">
      {post.thumbnail_url && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.thumbnail_url}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center">
          <PlatformIcon
            platform={post.platform}
            className="h-7 w-7 text-white/70"
          />
        </span>
      )}
      <span
        className="absolute inset-0 flex items-center justify-center"
        aria-hidden="true"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink/55">
          <svg viewBox="0 0 16 16" className="ms-0.5 h-4 w-4 fill-white">
            <path d="M4 2.5v11l9-5.5z" />
          </svg>
        </span>
      </span>
      <span className="absolute bottom-1.5 start-1.5 flex h-5 w-5 items-center justify-center rounded-md bg-ink/60">
        <PlatformIcon platform={post.platform} className="h-3 w-3 text-white" />
      </span>
      {post.duration_seconds ? (
        <span className="absolute bottom-1.5 end-1.5 rounded-md bg-ink/60 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white">
          {secondsToClock(post.duration_seconds)}
        </span>
      ) : null}
    </span>
  );
}

/**
 * A lesson told through its first proof: quote over media on the left,
 * the lesson and its honest labels on the right. The whole card is one
 * button that opens the reader.
 */
export function StoryCard({
  rl,
  proofIndex = 0,
}: {
  rl: ReaderLesson;
  proofIndex?: number;
}) {
  const { open, sel, defaultId, desktop } = useReader();
  const { lesson } = rl;
  const pv = rl.proofs[Math.min(proofIndex, rl.proofs.length - 1)];
  const current =
    sel?.id === lesson.id || (!sel && desktop && defaultId === lesson.id);

  if (!pv) {
    return (
      <button
        type="button"
        data-lesson={lesson.id}
        onClick={() => open(lesson.id, proofIndex)}
        aria-current={current || undefined}
        className="flex w-full flex-col gap-3 rounded-[20px] border border-line bg-surface p-4 text-start transition-transform active:scale-[0.98]"
      >
        <p className="font-display text-lg leading-snug text-ink">
          {lesson.text}
        </p>
        <div className="flex flex-wrap gap-1.5">
          <Chip variant="flag">{copy.lesson.fromGuide}</Chip>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      data-lesson={lesson.id}
      onClick={() => open(lesson.id, proofIndex)}
      aria-current={current || undefined}
      className={`flex w-full gap-3 rounded-[20px] border bg-surface p-3 text-start transition-transform active:scale-[0.98] ${
        current ? "border-accent" : "border-line"
      }`}
    >
      <span className="aspect-[4/5] w-28 shrink-0">
        <Thumb pv={pv} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="line-clamp-3 font-display text-[15px] leading-snug text-ink">
          “{pv.proof.quote_en}”
        </span>
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-ink-soft">
          <span className="relative flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-soft text-[9px] font-semibold text-accent-ink">
            {pv.post.creator_picture_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={pv.post.creator_picture_url}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.remove();
                }}
              />
            ) : null}
            {pv.post.creator_handle.charAt(0).toUpperCase()}
          </span>
          <span className="max-w-[18ch] truncate font-semibold text-ink">
            @{pv.post.creator_handle}
          </span>
          <span className="whitespace-nowrap tabular-nums">
            · {copy.proof.views(compactViews(pv.post.views))}
          </span>
        </span>
        <span className="line-clamp-2 text-sm leading-5 text-ink-soft">
          {lesson.text}
        </span>
        <span className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
          <Chip variant={lesson.type === "mistake" ? "mistake" : "worked"}>
            {lesson.type === "mistake"
              ? copy.lesson.mistake
              : copy.lesson.worked}
          </Chip>
          <FlagChips lesson={lesson} />
        </span>
      </span>
    </button>
  );
}
