import Link from "next/link";
import { copy } from "@/lib/copy";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-5 py-4">
        <Link
          href="/"
          className="font-display text-2xl text-ink no-underline"
        >
          {copy.siteName}
        </Link>
        <nav aria-label="Main" className="flex items-center gap-5 text-sm">
          <Link
            href="/#routes"
            className="inline-flex min-h-11 items-center text-ink-soft hover:text-ink"
          >
            {copy.nav.routes}
          </Link>
          <Link
            href="/why-people-fail/"
            className="inline-flex min-h-11 items-center text-ink-soft hover:text-ink"
          >
            {copy.nav.whyFail}
          </Link>
        </nav>
      </div>
    </header>
  );
}
