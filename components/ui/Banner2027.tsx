import { copy } from "@/lib/copy";
import { guide } from "@/lib/data";

export function Banner2027() {
  const passMark = guide().rule_2027.pass_mark_percent;
  return (
    <div className="rounded-lg border-s-4 border-accent bg-accent-soft px-4 py-3 text-sm text-accent-ink">
      {copy.banner2027(passMark)}
    </div>
  );
}
