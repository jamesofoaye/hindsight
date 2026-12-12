import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { copy } from "@/lib/copy";

export const metadata: Metadata = { title: copy.meta.notFoundTitle };

export default function NotFound() {
  return (
    <Container>
      <h1 className="mt-16 font-display text-4xl text-ink">
        {copy.notFound.heading}
      </h1>
      <p className="mt-3 text-ink-soft">{copy.notFound.text}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink no-underline hover:border-accent"
        >
          {copy.notFound.home}
        </Link>
        <Link
          href="/#routes"
          className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink no-underline hover:border-accent"
        >
          {copy.notFound.routes}
        </Link>
      </div>
    </Container>
  );
}
