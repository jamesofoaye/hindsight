import Link from "next/link";
import { routes } from "@/lib/data";

export function RouteSwitcher({ currentId }: { currentId: string }) {
  return (
    <nav aria-label="Routes" className="flex flex-wrap gap-2">
      {routes().map((r) => {
        const active = r.id === currentId;
        return (
          <Link
            key={r.id}
            href={`/route/${r.id}/`}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm no-underline ${
              active
                ? "border-accent-soft bg-accent-soft font-medium text-accent-ink"
                : "border-line bg-surface text-ink-soft hover:border-accent hover:text-ink"
            }`}
          >
            {r.title}
          </Link>
        );
      })}
    </nav>
  );
}
