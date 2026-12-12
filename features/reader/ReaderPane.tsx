"use client";

import { useEffect } from "react";
import { useReader } from "./ReaderContext";
import { ReaderContent } from "./ReaderContent";

/**
 * The desktop reader pane for path / fail pages: sticky under the header,
 * its own scroll. Shows the selected lesson, or the page's default lesson
 * (next step's top lesson / rank 1) until a card is picked. The page's
 * client code may refine the default through ctx.setDefaultId.
 */
export function ReaderPane({ defaultId }: { defaultId: string | null }) {
  const {
    sel,
    setProof,
    open,
    get,
    desktop,
    mounted,
    setMode,
    defaultId: ctxDefault,
  } = useReader();

  useEffect(() => {
    setMode("pane");
    return () => setMode("float");
  }, [setMode]);

  if (!mounted || !desktop) return null;

  const id = sel?.id ?? ctxDefault ?? defaultId;
  const rl = id ? get(id) : undefined;
  if (!rl) return null;

  const index = sel
    ? Math.min(Math.max(sel.p, 0), Math.max(rl.proofs.length - 1, 0))
    : 0;

  return (
    <aside
      aria-label="Reader"
      className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-[20px] border border-line bg-surface p-5"
    >
      <ReaderContent
        rl={rl}
        index={index}
        onIndex={sel ? setProof : (p) => id && open(id, p)}
        autoload={sel !== null}
      />
    </aside>
  );
}
