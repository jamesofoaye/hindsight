// Icon paths from the simple-icons package (CC0 licence).
// https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md
import { siInstagram, siTiktok, siYoutube } from "simple-icons";
import type { Platform } from "@/lib/types";

const PATHS: Record<Platform, string> = {
  youtube: siYoutube.path,
  instagram: siInstagram.path,
  tiktok: siTiktok.path,
};

const NAMES: Record<Platform, string> = {
  youtube: "YouTube",
  instagram: "Instagram",
  tiktok: "TikTok",
};

export function PlatformIcon({ platform }: { platform: Platform }) {
  return (
    <svg
      role="img"
      aria-label={NAMES[platform]}
      viewBox="0 0 24 24"
      className="h-4 w-4 fill-current text-ink-soft"
    >
      <path d={PATHS[platform]} />
    </svg>
  );
}

export function platformName(platform: Platform): string {
  return NAMES[platform];
}
