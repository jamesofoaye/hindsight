import Link from "next/link";
import { copy } from "@/lib/copy";
import { NavLinks } from "./NavLinks";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link
          href="/"
          aria-label={copy.nav.homeLabel}
          className="font-display text-2xl text-ink"
        >
          {copy.siteName}
        </Link>
        <nav aria-label={copy.nav.tabsLabel} className="hidden md:block">
          <NavLinks variant="header" />
        </nav>
      </div>
    </header>
  );
}
