import { copy } from "@/lib/copy";
import { fullNumber } from "@/lib/format";
import type { CostClaim as CostClaimT, Post } from "@/lib/types";
import { ExternalLink } from "@/components/ui/ExternalLink";

export function CostClaim({
  claim,
  post,
}: {
  claim: CostClaimT;
  post: Post | undefined;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
        {copy.lesson.creatorSaid}
      </p>
      {claim.aed !== null && (
        <p className="mt-2 font-display text-3xl tabular-nums text-ink">
          AED {fullNumber(claim.aed)}
        </p>
      )}
      <p className="mt-1 text-sm text-ink-soft">{copy.lesson.costFor(claim.for)}</p>
      <blockquote
        lang={post?.language}
        dir="auto"
        className="mt-3 rounded-lg border-s-4 border-line bg-paper p-3 text-[15px] leading-relaxed text-ink"
      >
        {claim.quote}
      </blockquote>
      <p className="mt-2 text-sm">
        {post ? (
          <ExternalLink href={post.creator_url} className="no-underline hover:underline">
            @{claim.creator_handle}
          </ExternalLink>
        ) : (
          <span className="text-ink-soft">@{claim.creator_handle}</span>
        )}
      </p>
      <p className="mt-3 text-xs text-ink-faint">{copy.lesson.costDisclaimer}</p>
    </div>
  );
}
