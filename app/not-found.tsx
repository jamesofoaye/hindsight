import type { Metadata } from "next";
import Link from "next/link";
import { copy } from "@/lib/copy";

export const metadata: Metadata = { title: copy.meta.notFoundTitle };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center">
      <h1 className="font-display text-[40px] text-ink">
        {copy.notFound.heading}
      </h1>
      <p className="mt-3 text-ink-soft">{copy.notFound.text}</p>
      <div className="mt-8 flex items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-12 items-center rounded-full bg-accent px-6 text-sm font-semibold text-white"
        >
          {copy.notFound.home}
        </Link>
        <Link
          href="/#where"
          className="inline-flex h-12 items-center rounded-full border border-line px-6 text-sm font-semibold text-ink"
        >
          {copy.notFound.paths}
        </Link>
      </div>
    </div>
  );
}
