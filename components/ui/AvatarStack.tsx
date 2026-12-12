"use client";

import type { Post } from "@/lib/types";

/** Overlapping creator avatars; falls back to the first letter on error. */
export function AvatarStack({ posts, size = 28 }: { posts: Post[]; size?: number }) {
  const seen = new Set<string>();
  const unique = posts.filter((p) => {
    if (seen.has(p.creator_handle)) return false;
    seen.add(p.creator_handle);
    return true;
  });
  const shown = unique.slice(0, 3);
  return (
    <span className="flex shrink-0 items-center" aria-hidden="true">
      {shown.map((p, i) => (
        <span
          key={p.id}
          className="relative flex items-center justify-center overflow-hidden rounded-full bg-accent-soft text-[11px] font-semibold text-accent-ink ring-2 ring-surface"
          style={{
            width: size,
            height: size,
            marginInlineStart: i === 0 ? 0 : -8,
            zIndex: shown.length - i,
          }}
        >
          {p.creator_picture_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.creator_picture_url}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.remove();
              }}
            />
          ) : null}
          {p.creator_handle.charAt(0).toUpperCase()}
        </span>
      ))}
    </span>
  );
}
