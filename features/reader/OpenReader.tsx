"use client";

import type { ReactNode } from "react";
import { useReader } from "./ReaderContext";

/** Any inline trigger that opens the reader for a lesson. */
export function OpenReader({
  lessonId,
  proof = 0,
  className,
  children,
  label,
}: {
  lessonId: string;
  proof?: number;
  className?: string;
  children: ReactNode;
  label?: string;
}) {
  const { open, sel, defaultId, desktop } = useReader();
  const current =
    sel?.id === lessonId || (!sel && desktop && defaultId === lessonId);
  return (
    <button
      type="button"
      data-lesson={lessonId}
      aria-label={label}
      aria-current={current || undefined}
      onClick={() => open(lessonId, proof)}
      className={className}
    >
      {children}
    </button>
  );
}
