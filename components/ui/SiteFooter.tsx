import { copy } from "@/lib/copy";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto w-full max-w-3xl px-5 py-6 text-sm text-ink-faint">
        {copy.footer}
      </div>
    </footer>
  );
}
