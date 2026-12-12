import type { Step } from "@/lib/types";
import { StepItem } from "./StepItem";

export function StepTimeline({ steps }: { steps: Step[] }) {
  return (
    <ol className="mt-6 list-none p-0">
      {steps.map((s, i) => (
        <StepItem key={s.id} step={s} index={i} isLast={i === steps.length - 1} />
      ))}
    </ol>
  );
}
