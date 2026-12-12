import type { Metadata } from "next";
import { MomentsFeed } from "@/features/moments/MomentsFeed";
import { copy } from "@/lib/copy";
import { moments } from "@/lib/data";

export const metadata: Metadata = { title: copy.moments.title };

export default function MomentsPage() {
  const clips = moments();
  const steps = [
    ...new Map(clips.map((m) => [m.stepId, m.stepTitle])).entries(),
  ].map(([id, title]) => ({ id, title }));
  return <MomentsFeed clips={clips} steps={steps} />;
}
