"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { copy } from "@/lib/copy";
import type { Moment } from "@/lib/data";
import {
  compactViews,
  fullDate,
  languageName,
  secondsToClock,
} from "@/lib/format";
import { embedSrc } from "@/features/reader/EmbedPlayer";
import { Chip } from "@/components/ui/Chip";
import { FlagChips } from "@/components/ui/FlagChips";

const subscribe = (cb: () => void) => {
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
};

function useSearch() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );
}

function Poster({ src }: { src: string | null }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      className="absolute inset-0 h-full w-full object-cover"
      onError={() => setBroken(true)}
    />
  );
}

function MomentCard({
  m,
  index,
  total,
  active,
  playing,
  onPlay,
}: {
  m: Moment;
  index: number;
  total: number;
  active: boolean;
  playing: boolean;
  onPlay: () => void;
}) {
  const post = m.post;
  const poster =
    post.embed.poster_url ?? post.thumbnail_url ?? post.oriane_thumbnail_url;
  return (
    <article
      data-moment={index + 1}
      aria-label={copy.moments.articleLabel(index + 1, total, post.creator_handle)}
      aria-current={active ? "true" : undefined}
      className="relative h-dvh snap-start bg-night"
    >
      <div className="relative mx-auto h-full w-full overflow-hidden lg:aspect-[9/16] lg:w-auto lg:max-w-full">
        <Poster src={poster} />
        {playing ? (
          <iframe
            src={embedSrc(post, m.timestamp, null)}
            title={copy.proof.videoTitle(
              post.creator_handle,
              copy.platforms[post.platform] ?? post.platform,
            )}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0 bg-night"
          />
        ) : (
          <>
            <span
              className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-night via-night/60 to-transparent"
              aria-hidden="true"
            />
            <span
              className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-night/70 to-transparent"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={onPlay}
              className="group absolute inset-0 flex items-center justify-center"
            >
              <span className="sr-only">
                {copy.moments.play(post.creator_handle)}
              </span>
              <span
                className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/95 transition-transform group-hover:scale-105"
                aria-hidden="true"
              >
                <svg viewBox="0 0 16 16" className="ms-1 h-6 w-6 fill-white">
                  <path d="M4 2.5v11l9-5.5z" />
                </svg>
              </span>
            </button>
          </>
        )}

        <div className="absolute inset-x-0 bottom-0 p-5 pb-8 text-white">
          <div className="flex flex-wrap gap-1.5">
            <Chip variant="night">
              {m.type === "mistake"
                ? copy.lesson.mistake
                : copy.lesson.worked}
            </Chip>
            <Chip variant="night">{m.stepTitle}</Chip>
          </div>
          <p className="mt-3 font-display text-[22px] leading-snug">
            {m.quote_en}
          </p>
          {post.language !== "en" ? (
            <p
              lang={post.language}
              dir="auto"
              className="mt-1 text-sm text-white/80"
            >
              {copy.moments.translatedFrom(languageName(post.language))} ·{" "}
              {m.quote}
            </p>
          ) : null}
          <p className="mt-3 flex items-center gap-2 text-sm">
            {post.creator_picture_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={post.creator_picture_url}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-7 w-7 rounded-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : null}
            <a
              href={post.creator_url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline-offset-2 hover:underline"
            >
              @{post.creator_handle}
            </a>
          </p>
          <p className="mt-1 text-xs text-white/80">
            {compactViews(post.views)} views · {fullDate(post.published)} ·{" "}
            {copy.moments.atTime(secondsToClock(m.timestamp))}
          </p>
          <div className="mt-2">
            <FlagChips lesson={m} variant="night" />
          </div>
          <Link
            href={`/lesson/${m.lessonId}/`}
            className="mt-4 inline-flex h-12 items-center rounded-full bg-white px-5 text-sm font-semibold text-ink"
          >
            {copy.moments.seeLesson}
          </Link>
        </div>
      </div>
    </article>
  );
}

export function MomentsFeed({
  clips,
  steps,
}: {
  clips: Moment[];
  steps: { id: string; title: string }[];
}) {
  const router = useRouter();
  const search = useSearch();
  const { type, step } = useMemo(() => {
    const p = new URLSearchParams(search);
    return { type: p.get("type") ?? "", step: p.get("step") ?? "" };
  }, [search]);

  const visible = useMemo(
    () =>
      clips.filter(
        (m) =>
          (!type || m.type === type) && (!step || m.stepId === step),
      ),
    [clips, type, step],
  );

  const [activeRaw, setActive] = useState(0);
  const active = Math.min(activeRaw, Math.max(visible.length - 1, 0));
  const [playing, setPlaying] = useState<number | null>(null);
  const started = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);

  const goTo = useCallback(
    (i: number) => {
      const el = listRef.current?.querySelectorAll("article")[i];
      if (!el) return;
      el.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    },
    [],
  );

  // Track the item in view; the active index is 1-based in the hash (#m4).
  useEffect(() => {
    const root = listRef.current;
    if (!root) return;
    const items = [...root.querySelectorAll("article")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = items.indexOf(e.target as HTMLElement);
          if (i < 0) continue;
          setActive(i);
          setPlaying(started.current ? i : null);
          window.history.replaceState(null, "", `#m${i + 1}`);
        }
      },
      { root, threshold: 0.6 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [visible]);

  // Resume from #mN on load.
  useEffect(() => {
    const m = /^#m(\d+)$/.exec(window.location.hash);
    if (!m) return;
    const i = Math.min(Math.max(parseInt(m[1], 10) - 1, 0), visible.length - 1);
    if (i > 0) {
      listRef.current
        ?.querySelectorAll("article")
        [i]?.scrollIntoView({ behavior: "auto" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Arrow keys / j / k move one item.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input,select,textarea,[contenteditable]")) return;
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        goTo(active + 1);
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        goTo(active - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, goTo]);

  const play = (i: number) => {
    started.current = true;
    setPlaying(i);
  };

  const close = () => {
    if (window.history.length > 1) router.back();
    else router.push("/");
  };

  const setParam = (key: string, value: string) => {
    const p = new URLSearchParams(search);
    if (value) p.set(key, value);
    else p.delete(key);
    const qs = p.toString();
    router.replace(`/moments/${qs ? `?${qs}` : ""}`);
  };

  return (
    <div className="relative bg-night text-white">
      <header className="fixed inset-x-0 top-0 z-30 bg-gradient-to-b from-night/80 to-transparent px-4 pb-8 pt-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={close}
            aria-label={copy.moments.close}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-night/60 text-white"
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
          <p className="flex-1 truncate text-sm font-semibold">
            {copy.moments.title}
          </p>
          <p className="text-xs tabular-nums text-white/80" aria-live="polite">
            {visible.length
              ? copy.moments.position(active + 1, visible.length)
              : `0 / 0`}
          </p>
        </div>
        <nav
          aria-label="Moment filters"
          className="mt-2 flex items-center gap-1.5 overflow-x-auto"
        >
          <Link
            href="/moments/"
            aria-current={!type && !step ? "true" : undefined}
            className={`flex h-9 shrink-0 items-center rounded-full px-3 text-xs font-semibold ${
              !type && !step ? "bg-white text-ink" : "bg-night/60 text-white"
            }`}
          >
            {copy.moments.filterAll}
          </Link>
          <Link
            href="/moments/?type=mistake"
            aria-current={type === "mistake" ? "true" : undefined}
            className={`flex h-9 shrink-0 items-center rounded-full px-3 text-xs font-semibold ${
              type === "mistake" ? "bg-white text-ink" : "bg-night/60 text-white"
            }`}
          >
            {copy.moments.filterMistakes}
          </Link>
          <select
            aria-label={copy.moments.filterStep}
            value={step}
            onChange={(e) => setParam("step", e.target.value)}
            className="h-9 max-w-32 shrink-0 rounded-full border-0 bg-night/60 px-2 text-xs font-semibold text-white"
          >
            <option value="">{copy.moments.everyStep}</option>
            {steps.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </nav>
      </header>

      {visible.length === 0 ? (
        <div className="flex h-dvh flex-col items-center justify-center gap-4 px-8 text-center">
          <p className="font-display text-2xl">{copy.moments.empty}</p>
          <Link
            href="/moments/"
            className="inline-flex h-12 items-center rounded-full bg-white px-6 text-sm font-semibold text-ink"
          >
            {copy.moments.emptyReset}
          </Link>
        </div>
      ) : (
        <div
          ref={listRef}
          className="h-dvh snap-y snap-mandatory overflow-y-auto"
        >
          {visible.map((m, i) => (
            <MomentCard
              key={`${m.lessonId}-${m.post.id}`}
              m={m}
              index={i}
              total={visible.length}
              active={i === active}
              playing={playing === i}
              onPlay={() => play(i)}
            />
          ))}
        </div>
      )}

      <div className="fixed inset-y-0 end-3 z-30 hidden flex-col justify-center gap-2 md:flex">
        <button
          type="button"
          aria-label={copy.moments.prev}
          onClick={() => goTo(active - 1)}
          disabled={active === 0}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-night/70 text-white disabled:opacity-40"
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
            <path
              d="M3 10l5-5 5 5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          type="button"
          aria-label={copy.moments.next}
          onClick={() => goTo(active + 1)}
          disabled={active >= visible.length - 1}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-night/70 text-white disabled:opacity-40"
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
            <path
              d="M3 6l5 5 5-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
