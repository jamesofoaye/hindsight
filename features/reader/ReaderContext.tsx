"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { ReaderLesson } from "@/lib/data";

export interface ReaderSel {
  id: string;
  p: number;
}

/** "pane" pages (path, why-people-fail) show the reader inline on desktop. */
export type ReaderMode = "float" | "pane";

interface ReaderCtx {
  sel: ReaderSel | null;
  open: (id: string, p?: number) => void;
  close: () => void;
  setProof: (p: number) => void;
  get: (id: string) => ReaderLesson | undefined;
  mode: ReaderMode;
  setMode: (m: ReaderMode) => void;
  defaultId: string | null;
  setDefaultId: (id: string | null) => void;
  desktop: boolean;
  mounted: boolean;
}

const Ctx = createContext<ReaderCtx | null>(null);

function parseHash(): ReaderSel | null {
  if (typeof window === "undefined") return null;
  const h = window.location.hash.replace(/^#/, "");
  const m = /^l=([A-Za-z0-9_-]+)(?:&p=(\d+))?$/.exec(h);
  if (!m) return null;
  return { id: m[1], p: m[2] ? Number(m[2]) : 0 };
}

const hashFor = (s: ReaderSel) => `#l=${s.id}&p=${s.p}`;

const DESKTOP_Q = "(min-width: 1024px)";

export function ReaderProvider({
  items,
  children,
}: {
  items: Record<string, ReaderLesson>;
  children: ReactNode;
}) {
  const [sel, setSel] = useState<ReaderSel | null>(null);
  const [mode, setMode] = useState<ReaderMode>("float");
  const [defaultId, setDefaultId] = useState<string | null>(null);
  // Hydration-safe mounted + media-query flags via useSyncExternalStore.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const desktop = useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(DESKTOP_Q);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(DESKTOP_Q).matches,
    () => false,
  );
  // True when the current history entry is the reader hash we pushed;
  // then Esc can close with history.back() and Back stays consistent.
  const pushed = useRef(false);
  const itemsRef = useRef(items);

  useEffect(() => {
    const onHash = () => {
      const h = parseHash();
      if (h && itemsRef.current[h.id]) {
        setSel(h);
      } else {
        setSel(null);
        pushed.current = false;
      }
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  const open = useCallback((id: string, p = 0) => {
    const s = { id, p };
    setSel(s);
    pushed.current = true;
    window.location.hash = hashFor(s).slice(1);
  }, []);

  const close = useCallback(() => {
    const s = parseHash();
    if (s && pushed.current) {
      pushed.current = false;
      window.history.back();
      setSel(null);
      return;
    }
    if (s) {
      window.history.pushState(null, "", window.location.pathname);
    }
    pushed.current = false;
    setSel(null);
  }, []);

  const setProof = useCallback((p: number) => {
    setSel((prev) => {
      if (!prev) return prev;
      const next = { ...prev, p };
      window.history.replaceState(null, "", hashFor(next));
      return next;
    });
  }, []);

  const get = useCallback((id: string) => itemsRef.current[id], []);

  const value = useMemo<ReaderCtx>(
    () => ({
      sel,
      open,
      close,
      setProof,
      get,
      mode,
      setMode,
      defaultId,
      setDefaultId,
      desktop,
      mounted,
    }),
    [sel, open, close, setProof, get, mode, defaultId, desktop, mounted],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useReader(): ReaderCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useReader outside ReaderProvider");
  return ctx;
}
