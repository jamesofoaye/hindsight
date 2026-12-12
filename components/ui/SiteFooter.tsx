import { copy } from "@/lib/copy";
import { ExternalLink } from "./ExternalLink";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line pb-20 md:pb-0">
      <div className="mx-auto w-full max-w-3xl px-5 py-6 text-sm text-ink-soft">
        {copy.footer.before}
        <ExternalLink href={copy.footer.orianeUrl} className="no-underline hover:underline">
          {copy.footer.oriane}
        </ExternalLink>
        {copy.footer.after}
      </div>
    </footer>
  );
}
