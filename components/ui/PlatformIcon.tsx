// Icon paths from the simple-icons package (CC0 licence).
// https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md
import { siInstagram, siTiktok, siYoutube } from "simple-icons";
import { copy } from "@/lib/copy";
import type { Platform } from "@/lib/types";

const PATHS: Record<Platform, string> = {
  youtube: siYoutube.path,
  instagram: siInstagram.path,
  tiktok: siTiktok.path,
};

export function PlatformIcon({
  platform,
  className = "h-4 w-4",
  label = false,
}: {
  platform: Platform;
  className?: string;
  /** Set when the icon is the only carrier of the platform name. */
  label?: boolean;
}) {
  return (
    <svg
      role={label ? "img" : "presentation"}
      aria-label={label ? copy.platforms[platform] : undefined}
      viewBox="0 0 24 24"
      className={`fill-current ${className}`}
    >
      <path d={PATHS[platform]} />
    </svg>
  );
}

export function platformName(platform: Platform): string {
  return copy.platforms[platform];
}
