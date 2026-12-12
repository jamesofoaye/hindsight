"use client";

import { useEffect, useRef } from "react";
import { useReader } from "./ReaderContext";
import { LessonBody, ProofFlow, ReaderContent } from "./ReaderContent";
import { copy } from "@/lib/copy";

const FOCUSABLE =
  'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

/**
 * The floating reader: bottom sheet under 1024px, centred modal above it on
 * pages without a pane. On pane pages at desktop it renders nothing.
 */
export function ReaderOverlay() {
  const { sel, close, setProof, get, mode, desktop, mounted } = useReader();
  const boxRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<Element | null>(null);

  const rl = sel ? get(sel.id) : undefined;
  const isPane = desktop && mode === "pane";
  const index = rl
    ? Math.min(Math.max(sel?.p ?? 0, 0), Math.max(rl.proofs.length - 1, 0))
    : 0;

  useEffect(() => {
    if (!mounted || !sel || isPane) return;
    openerRef.current = document.activeElement;
    boxRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      const opener = openerRef.current;
      if (opener instanceof HTMLElement) opener.focus();
      openerRef.current = null;
    };
    // sel?.id only: proof changes must not re-run focus/scroll effects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, sel?.id, isPane]);

  if (!mounted || !sel || !rl || isPane) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === "ArrowRight" && rl.proofs.length > 1) {
      setProof(Math.min(index + 1, rl.proofs.length - 1));
      return;
    }
    if (e.key === "ArrowLeft" && rl.proofs.length > 1) {
      setProof(Math.max(index - 1, 0));
      return;
    }
    if (e.key === "Tab" && boxRef.current) {
      const f = Array.from(
        boxRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => el.offsetParent !== null);
      if (f.length === 0) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const closeBtn = (
    <button
      type="button"
      onClick={close}
      className="inline-flex h-11 shrink-0 items-center rounded-full border border-line px-4 text-sm font-semibold text-ink"
    >
      {copy.proof.close}
    </button>
  );
  const closeX = (
    <button
      type="button"
      onClick={close}
      aria-label={copy.proof.close}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:text-ink"
    >
      <svg
        viewBox="0 0 16 16"
        className="h-4 w-4 fill-none stroke-current"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M3.5 3.5l9 9m0-9l-9 9" />
      </svg>
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center lg:p-8">
      <button
        type="button"
        aria-label={copy.proof.close}
        onClick={close}
        className="anim-fade absolute inset-0 bg-ink/45"
        tabIndex={-1}
      />
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reader-lesson-heading"
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className="relative z-10 w-full outline-none lg:w-auto"
      >
        {desktop ? (
          <div className="anim-fade grid max-h-[88dvh] w-[min(64rem,94vw)] grid-cols-[46%_1fr] overflow-hidden rounded-[20px] bg-paper shadow-2xl">
            <div className="relative overflow-y-auto bg-surface p-5">
              <div className="mb-3 flex justify-end">{closeBtn}</div>
              {rl.proofs.length > 0 ? (
                <ProofFlow rl={rl} index={index} onIndex={setProof} />
              ) : (
                <div className="rounded-xl bg-night p-8 text-center">
                  <p className="text-sm text-white/80">{copy.lesson.noProof}</p>
                </div>
              )}
            </div>
            <div className="overflow-y-auto p-6">
              <LessonBody rl={rl} />
            </div>
          </div>
        ) : (
          <div className="anim-sheet flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[20px] bg-paper shadow-2xl">
            <div className="relative flex h-12 items-center justify-center">
              <span
                className="h-1 w-10 rounded-full bg-line"
                aria-hidden="true"
              />
              <span className="absolute end-2 top-0.5">{closeX}</span>
            </div>
            <div className="overflow-y-auto px-5 pb-10 pt-1">
              <ReaderContent rl={rl} index={index} onIndex={setProof} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
