import { copy } from "@/lib/copy";
import { chunkRange } from "@/lib/data";
import {
  compactViews,
  fullDate,
  languageName,
  secondsToClock,
} from "@/lib/format";
import type { Post, Proof } from "@/lib/types";
import { Chip } from "@/components/ui/Chip";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { PlatformIcon, platformName } from "@/components/ui/PlatformIcon";

export function ProofCard({ proof, post }: { proof: Proof; post: Post }) {
  const range =
    proof.timestamp !== null ? chunkRange(post.id, proof.timestamp) : undefined;
  const ytUrl =
    post.platform === "youtube" && proof.timestamp !== null
      ? `${post.url}${post.url.includes("?") ? "&" : "?"}t=${Math.floor(proof.timestamp)}s`
      : post.url;
  const chips: string[] = [];
  if (post.language !== "en")
    chips.push(`${languageName(post.language)} · ${copy.lesson.translated}`);
  if (post.emirate && post.emirate !== "abu dhabi")
    chips.push(copy.lesson.emiratePost(post.emirate));
  if (post.sponsored === "true") chips.push(copy.lesson.sponsored);
  if (post.self_promotion) chips.push(copy.lesson.sellsLessons);
  if (post.set === "archive") chips.push(copy.lesson.before2026);

  return (
    <article className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center gap-2">
        <PlatformIcon platform={post.platform} />
        <ExternalLink
          href={post.creator_url}
          className="font-medium no-underline hover:underline"
        >
          @{post.creator_handle}
        </ExternalLink>
        <span className="truncate text-sm text-ink-soft">{post.creator_name}</span>
      </div>
      <p className="mt-1 text-xs tabular-nums text-ink-soft">
        {copy.lesson.views(compactViews(post.views))} · {fullDate(post.published)}
      </p>
      {chips.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <Chip key={c} variant="flag">
              {c}
            </Chip>
          ))}
        </div>
      )}
      <blockquote
        lang={post.language}
        dir="auto"
        className="mt-3 rounded-lg border-s-4 border-line bg-paper p-3 font-display text-lg leading-relaxed text-ink"
      >
        {proof.quote}
      </blockquote>
      {proof.quote_en !== proof.quote && (
        <div className="mt-2 text-sm text-ink-soft">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
            {copy.lesson.translation}
          </p>
          <p className="mt-0.5">{proof.quote_en}</p>
        </div>
      )}
      <p className="mt-3 text-xs tabular-nums text-ink-soft">
        {proof.timestamp !== null
          ? `${copy.lesson.saidAt(secondsToClock(proof.timestamp))}${range && range.end > range.start ? ` ${copy.lesson.saidTo(secondsToClock(range.end))}` : ""}`
          : copy.lesson.fromSource(proof.source)}
      </p>
      <div className="mt-3">
        <ExternalLink
          href={ytUrl}
          className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-medium no-underline hover:border-accent"
        >
          {copy.lesson.openOn(platformName(post.platform))}
        </ExternalLink>
      </div>
      {post.applies_in_abu_dhabi && (
        <p className="mt-3 text-xs leading-relaxed text-ink-faint">
          {copy.lesson.appliesWhy} {post.applies_in_abu_dhabi}
        </p>
      )}
    </article>
  );
}
