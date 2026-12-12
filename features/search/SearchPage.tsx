"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { copy } from "@/lib/copy";
import type { SearchChunk, SearchIndex, SearchLesson } from "@/lib/data";
import type { Post } from "@/lib/types";
import { compactViews, fullDate, secondsToClock } from "@/lib/format";
import { EmbedPlayer } from "@/features/reader/EmbedPlayer";
import { PlatformIcon } from "@/components/ui/PlatformIcon";

const subscribe = (cb: () => void) => {
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
};

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

function wordsOf(q: string): string[] {
  return norm(q).split(/\s+/).filter(Boolean);
}

function Marked({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return <>{text}</>;
  const re = new RegExp(
    `(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "gi",
  );
  const parts = text.split(re);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded-sm bg-accent-soft px-0.5 text-ink">
            {p}
          </mark>
        ) : (
          p
        ),
      )}
    </>
  );
}

/** ~140 chars windowed around the first matched word. */
function snippet(text: string, words: string[]): string {
  const n = norm(text);
  let at = n.length;
  for (const w of words) {
    const i = n.indexOf(w);
    if (i >= 0 && i < at) at = i;
  }
  if (at === n.length) at = 0;
  const from = Math.max(0, at - 40);
  const slice = text.slice(from, from + 140);
  return `${from > 0 ? "…" : ""}${slice}${from + 140 < text.length ? "…" : ""}`;
}

interface MomentHit {
  chunk: SearchChunk;
  post: Post;
  show: string; // the field the query matched in / the text to show
}

function search(
  index: SearchIndex,
  q: string,
): { lessons: SearchLesson[]; moments: MomentHit[]; momentTotal: number } {
  const words = wordsOf(q);
  if (norm(q).length < 2 || !words.length) {
    return { lessons: [], moments: [], momentTotal: 0 };
  }
  const has = (hay: string) => {
    const n = norm(hay);
    return words.every((w) => n.includes(w));
  };
  const lessons = index.lessons
    .filter((l) => has(`${l.text} ${l.do_instead ?? ""}`))
    .sort((a, b) => b.creators - a.creators);
  const hits: MomentHit[] = [];
  for (const c of index.chunks) {
    const combined = `${c.text}\n${c.en ?? ""}`;
    if (!has(combined)) continue;
    const post = index.posts[c.postId];
    if (!post) continue;
    const enHit = c.en ? has(c.en) : false;
    hits.push({ chunk: c, post, show: enHit ? c.en! : c.text });
  }
  hits.sort((a, b) => b.post.views - a.post.views);
  return { lessons, moments: hits.slice(0, 50), momentTotal: hits.length };
}

export function SearchPage({ index }: { index: SearchIndex }) {
  const search_q = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );
  const urlQ = new URLSearchParams(search_q).get("q") ?? "";
  // Render-phase adjust: keeps the box in sync on Back/Forward without an effect.
  // `wrote` remembers the last query WE put in the URL via replaceState:
  // only a ?q= change we did not write (Back/Forward, pasted link) resets
  // the box; our own writes just move the urlQ marker along.
  const [state, setState] = useState<{
    q: string;
    urlQ: string;
    wrote: string | null;
  }>({ q: urlQ, urlQ, wrote: null });
  if (state.urlQ !== urlQ) {
    setState(
      state.wrote === urlQ
        ? { ...state, urlQ }
        : { q: urlQ, urlQ, wrote: state.wrote },
    );
  }
  const q = state.q;
  const setQ = (v: string) => setState({ ...state, q: v });
  const [playing, setPlaying] = useState<MomentHit | null>(null);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Autofocus on desktop only; keeps the URL ?q= shareable (replaceState).
  useEffect(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      inputRef.current?.focus();
    }
  }, []);

  const onChange = (v: string) => {
    setQ(v);
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      setState((s) => ({ ...s, wrote: v }));
      const url = v ? `/search/?q=${encodeURIComponent(v)}` : "/search/";
      window.history.replaceState(null, "", url);
    }, 150);
  };

  const { lessons, moments, momentTotal } = useMemo(
    () => search(index, q),
    [index, q],
  );
  const words = wordsOf(q);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPlaying(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-5 py-8 lg:py-12">
      <h1 className="font-display text-[32px] leading-tight text-ink lg:text-[40px]">
        {copy.search.heading}
      </h1>
      <input
        ref={inputRef}
        type="search"
        role="searchbox"
        value={q}
        onChange={(e) => onChange(e.target.value)}
        placeholder={copy.search.placeholder}
        className="mt-4 h-14 w-full rounded-[20px] border border-line bg-surface px-4 text-base text-ink outline-none focus:border-accent"
      />
      {norm(q).length < 2 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {copy.search.chips.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onChange(c)}
              className="inline-flex h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink"
            >
              {c}
            </button>
          ))}
        </div>
      ) : null}

      {norm(q).length >= 2 && lessons.length === 0 && moments.length === 0 ? (
        <div className="mt-12 text-center">
          <p className="font-display text-2xl text-ink">{copy.search.empty}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {copy.search.chips.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onChange(c)}
                className="inline-flex h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink"
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {lessons.length ? (
        <section aria-labelledby="s-lessons" className="mt-8">
          <h2
            id="s-lessons"
            className="text-xs font-semibold uppercase tracking-wide text-ink-soft"
          >
            {copy.search.lessons}
          </h2>
          <ul className="mt-3 space-y-2">
            {lessons.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/lesson/${l.id}/`}
                  className="block rounded-[20px] border border-line bg-surface p-4"
                >
                  <p className="text-sm font-semibold text-ink">
                    <Marked text={l.text} words={words} />
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">
                    {l.stepTitle} ·{" "}
                    {l.type === "mistake"
                      ? copy.lesson.mistake
                      : copy.lesson.worked}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {moments.length ? (
        <section aria-labelledby="s-moments" className="mt-8">
          <h2
            id="s-moments"
            className="text-xs font-semibold uppercase tracking-wide text-ink-soft"
          >
            {copy.search.momentsSec}
          </h2>
          {momentTotal > moments.length ? (
            <p className="mt-1 text-xs text-ink-soft">
              {copy.search.showing(moments.length, momentTotal)}
            </p>
          ) : null}
          <ul className="mt-3 space-y-2">
            {moments.map((h) => (
              <li key={`${h.chunk.postId}:${h.chunk.start}`}>
                <button
                  type="button"
                  onClick={() => setPlaying(h)}
                  className="flex w-full items-start gap-3 rounded-[20px] border border-line bg-surface p-3 text-start"
                >
                  {h.post.creator_picture_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={h.post.creator_picture_url}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-10 w-10 shrink-0 rounded-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : null}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                      <PlatformIcon
                        platform={h.post.platform}
                        className="h-3.5 w-3.5 text-ink-soft"
                      />
                      @{h.post.creator_handle}
                    </span>
                    <span className="mt-0.5 block text-sm leading-6 text-ink">
                      <Marked text={snippet(h.show, words)} words={words} />
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-soft">
                      {copy.moments.atTime(secondsToClock(h.chunk.start))} ·{" "}
                      {compactViews(h.post.views)} views ·{" "}
                      {fullDate(h.post.published)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {playing ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.proof.videoTitle(
            playing.post.creator_handle,
            copy.platforms[playing.post.platform] ?? playing.post.platform,
          )}
          className="fixed inset-0 z-50 flex items-end justify-center bg-night/70 sm:items-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPlaying(null);
          }}
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-[20px] bg-paper p-4 sm:rounded-[20px]">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-ink">
                @{playing.post.creator_handle}
              </p>
              <button
                type="button"
                onClick={() => setPlaying(null)}
                aria-label={copy.search.close}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink"
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
                  <path
                    d="M3 3l10 10M13 3L3 13"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
            <EmbedPlayer
              post={playing.post}
              timestamp={null}
              seek={playing.chunk.start}
              frameKey={`${playing.chunk.postId}:${playing.chunk.start}`}
              live
            />
            {playing.post.platform !== "youtube" ||
            !playing.post.embed.supports_start ? (
              <p className="mt-3 text-xs text-ink-soft">
                {copy.search.cue(secondsToClock(playing.chunk.start))}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
