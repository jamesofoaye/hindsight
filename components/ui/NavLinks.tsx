"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { copy } from "@/lib/copy";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  path: "M9 20l-5.5-2.5v-13L9 7l6-2.5L20.5 7v13L15 17.5 9 20zm0-13v13m6-15.5v13",
  fail: "M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z",
  cvg: "M8 12h8m-8 4h5M6 20l-3-3V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H6z",
};

/**
 * The three destinations. "Your path" points at the path stored on the
 * device; until then (or without JS) it goes home.
 */
export function NavLinks({ variant }: { variant: "header" | "tabs" }) {
  const pathname = usePathname();
  const [path, setPath] = useState("/");
  useEffect(() => {
    try {
      const p = window.localStorage.getItem("hindsight.path");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the stored path once on mount
      if (p) setPath(`/path/${p}/`);
    } catch {
      /* localStorage unavailable: home is the safe target */
    }
  }, [pathname]);

  const items = [
    { href: path, label: copy.nav.yourPath, icon: ICONS.path, match: (p: string) => p.startsWith("/path") },
    { href: "/why-people-fail/", label: copy.nav.whyFail, icon: ICONS.fail, match: (p: string) => p.startsWith("/why-people-fail") },
    { href: "/creators-vs-guide/", label: copy.nav.cvg, icon: ICONS.cvg, match: (p: string) => p.startsWith("/creators-vs-guide") },
  ];

  if (variant === "header") {
    return (
      <ul className="flex items-center gap-1">
        {items.map((i) => {
          const active = i.match(pathname);
          return (
            <li key={i.label}>
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold ${
                  active ? "bg-accent-soft text-accent-ink" : "text-ink-soft"
                }`}
              >
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className="grid grid-cols-3">
      {items.map((i) => {
        const active = i.match(pathname);
        return (
          <li key={i.label} className="flex justify-center">
            <Link
              href={i.href}
              aria-current={active ? "page" : undefined}
              className={`flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
                active ? "text-accent-ink" : "text-ink-soft"
              }`}
            >
              <Icon d={i.icon} />
              {i.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
