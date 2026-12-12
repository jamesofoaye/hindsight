import { copy } from "@/lib/copy";
import { guide } from "@/lib/data";

export function Banner2027({ compact = false }: { compact?: boolean }) {
  const passMark = guide().rule_2027.pass_mark_percent;
  return (
    <div
      className={`rounded-lg border-s-4 border-accent bg-accent-soft text-accent-ink ${
        compact ? "px-3 py-2.5 text-[13px] leading-5" : "px-4 py-3 text-sm"
      }`}
    >
      {copy.banner2027(passMark)}
    </div>
  );
}
