import type { Post } from "@/lib/types";
import { copy } from "@/lib/copy";
import { secondsToClock } from "@/lib/format";
import { PlatformIcon } from "@/components/ui/PlatformIcon";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { useState } from "react";

export function embedSrc(post: Post, timestamp: number | null, seek: number | null) {
  const base = post.embed.url;
  if (post.platform === "youtube") {
    const start = seek ?? timestamp;
    const s =
      post.embed.supports_start && start !== null
        ? `&start=${Math.floor(start)}`
        : "";
    return `${base}?autoplay=1&rel=0&playsinline=1${s}`;
  }
  if (post.platform === "tiktok") return `${base}?autoplay=1`;
  return base;
}

function watchUrl(post: Post, timestamp: number | null) {
  if (post.platform === "youtube" && timestamp !== null) {
    return `${post.url}&t=${Math.floor(timestamp)}s`;
  }
  return post.url;
}

export function frameClass(post: Post) {
  if (post.platform === "instagram") {
    return "h-[min(62vh,560px)] aspect-[4/5] w-auto max-w-full";
  }
  if (post.platform === "tiktok" || post.platform_type === "short") {
    return "h-[min(62vh,560px)] aspect-[9/16] w-auto max-w-full";
  }
  return "aspect-video w-full";
}

function posterSrc(post: Post) {
  return (
    post.embed.poster_url ?? post.thumbnail_url ?? post.oriane_thumbnail_url
  );
}

function PosterImg({ src }: { src: string | null }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      className="absolute inset-0 h-full w-full object-cover"
      onError={() => setBroken(true)}
    />
  );
}

function DurationBadge({ seconds }: { seconds: number | null }) {
  if (!seconds) return null;
  return (
    <span className="absolute bottom-2 end-2 rounded-md bg-ink/70 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
      {secondsToClock(seconds)}
    </span>
  );
}

/**
 * The in-place player, or the honest blocked state when the platform or
 * creator does not allow playing the video on other sites.
 *
 * `live` gates the iframe: false renders a poster (thumbnail + Play) so the
 * desktop pane never loads a video uninvited; Play / Replay / picking a card
 * flips it on and the iframe mounts with autoplay.
 */
export function EmbedPlayer({
  post,
  timestamp,
  seek,
  frameKey,
  live,
  onPlay,
}: {
  post: Post;
  timestamp: number | null;
  seek: number | null;
  frameKey: string;
  live: boolean;
  onPlay?: () => void;
}) {
  const platform = copy.platforms[post.platform] ?? post.platform;
  const cls = frameClass(post);
  const boxCls = `relative overflow-hidden rounded-xl bg-night ${cls}`;

  if (!post.embed.allowed) {
    return (
      <div className={`flex justify-center ${post.platform === "youtube" ? "" : ""}`}>
        <div className={boxCls}>
          <span className="absolute inset-0">
            <PosterImg src={posterSrc(post)} />
          </span>
          <span className="absolute inset-0 bg-night/70" aria-hidden="true" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
            <PlatformIcon
              platform={post.platform}
              className="h-6 w-6 text-white/80"
              label
            />
            <p className="max-w-xs text-sm text-white">
              {post.embed.reason ?? `This ${platform} post cannot be played here.`}
            </p>
            <ExternalLink
              href={watchUrl(post, timestamp)}
              className="inline-flex h-12 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white no-underline"
            >
              {copy.proof.watchOn(platform)}
            </ExternalLink>
          </div>
          <DurationBadge seconds={post.duration_seconds} />
        </div>
      </div>
    );
  }

  if (!live) {
    return (
      <div className="flex w-full justify-center">
        <button
          type="button"
          onClick={onPlay}
          className={`${boxCls} group`}
        >
          <span className="sr-only">Play video by @{post.creator_handle}</span>
          <PosterImg src={posterSrc(post)} />
          <span
            className="absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent transition-transform group-hover:scale-105">
              <svg viewBox="0 0 16 16" className="ms-1 h-6 w-6 fill-white">
                <path d="M4 2.5v11l9-5.5z" />
              </svg>
            </span>
          </span>
          <DurationBadge seconds={post.duration_seconds} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full justify-center">
      <iframe
        key={frameKey}
        src={embedSrc(post, timestamp, seek)}
        title={copy.proof.videoTitle(post.creator_handle, platform)}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        className={`${cls} border-0 bg-night`}
      />
    </div>
  );
}
