# Hindsight

**Their hindsight, your foresight.**

Live: **https://hindsight-uae.vercel.app**

Hindsight turns real TikTok, Instagram and YouTube posts from people who got an Abu Dhabi driving
licence into a plan for you. Answer three questions (do you have a licence, have you driven, have you
failed a test) and get your route, steps, guide cost and time ranges, and the mistakes people like you
made. Every lesson is backed by the creator's own words, and the video plays inside the app, cued to
the second they say it.

- **Personal plan:** three taps, shareable as a link, with the guide's list of 55 exchange countries.
- **Watch the moments:** a vertical, Reels-style feed of the exact clips behind each lesson.
- **Search:** every word people said, across lessons and transcripts, opening the video at that moment.
- **Where people fail** and **What the guide gets wrong:** ranked mistakes and creator vs guide disagreements.

Built for Gather the Feeds (Cognition x Oriane x Mobbin, Dubai). Not official advice; check TAMM and your school.

## How the data was collected

All content comes from [Oriane](https://www.oriane.xyz)'s API: semantic searches over TikTok and
Instagram posts, plus Abu Dhabi YouTube videos fetched through Oriane by link. Oriane returned each
post's creator, views, date, full transcript with timestamps, and on-screen text.

From 44 posts by 38 creators (1.96M views) we pulled 83 lessons across 14 steps. Every creator quote is
machine-checked word for word against its transcript, lessons are worded as "creators say", and each
one carries honest flags (older story, single creator, sponsored, disagrees with the guide). Routes and
cost estimates come from the DrivingInstructor.ae guide and are labelled "guide estimate". Nothing is
typed in by hand. The raw Oriane responses are saved in `data/raw/`, so the app rebuilds without
spending credits.

## Run it locally

Needs Node 20+ and pnpm. No environment variables or API keys are needed to run the app.

```sh
pnpm install
pnpm build                                  # static export to out/
python3 -m http.server 3210 -d out          # open http://localhost:3210
```

Or `pnpm dev` for development. Checks: `pnpm lint`, `pnpm typecheck`, and with the server above running,
`pnpm exec playwright test`.

## Data (step 1 of 4: collect)

`data/raw-posts.json` holds 60 real posts fetched through
[Oriane](https://www.oriane.xyz). Every post has its creator, platform, date
and link; nothing is invented, and missing values are `null`.

- `data/raw/searches/` every Oriane search page, as returned
- `data/raw/posts/` each kept or reviewed post at full detail, as returned
- `data/raw/decisions.json` keep or drop for each reviewed post, with the reason
- `data/raw/discovered-urls.json` YouTube links found by web search, then fetched through Oriane

To rebuild `data/raw-posts.json` from the saved responses (no credits spent):

```sh
python3 scripts/collect/build.py
```

To re-run the collection (spends Oriane credits; needs `ORIANE_API_KEY`):

```sh
cd scripts/collect
python3 search.py     # wide searches at basic detail, 2 credits a row
python3 merge.py      # de-duplicate into data/raw/candidates.json
python3 shortlist.py  # what to read next
python3 details.py    # posts in data/raw/selection.json at full detail, 48 credits each
python3 build.py
```

## How the app is organised

Three questions on the home page lead to `/plan/`, which leads to a path (`/path/<id>/`): a journey with
progress kept on the device. Every lesson opens a reader that plays the creator's video in place
(YouTube at the quote's second, TikTok and Instagram through their official embeds): a bottom sheet
on a phone, a sticky pane beside the journey on a desktop. `/why-people-fail/` and
`/creators-vs-guide/` use the same reader. The reader lives in `features/reader/`.

Embed data: `python3 scripts/lessons/check_embeds.py`, then
`node scripts/lessons/check_instagram_embeds.mjs`, then `python3 scripts/lessons/build_lessons.py`.
Run the tests against the live site with `BASE_URL=https://hindsight-uae.vercel.app pnpm test`.

## Lessons (step 2 of 4)

`data/lessons.json` turns the posts into lessons per step of the three routes
(exchange, Golden Chance, full course). Its shape is in `data/SCHEMA.md`.

- `data/transcripts.json` full transcript, timestamped chunks, on-screen text and audio fields per post
- `data/raw/extractions/` the tags and lessons read out of each post; every quote is copied word for word
- `scripts/lessons/EXTRACTION.md` the rules used to read a post
- `scripts/lessons/merge.py` which per-post lessons say the same thing
- `scripts/lessons/guide.py` routes, steps and cost estimates from the DrivingInstructor.ae guide (Feb 2026)

```sh
python3 scripts/lessons/make_inputs.py          # transcripts.json and one reading file per post
python3 scripts/lessons/verify_extractions.py   # every quote must match its transcript word for word
python3 scripts/collect/build.py                # re-tag posts from the full-transcript read
python3 scripts/lessons/build_lessons.py        # data/lessons.json and a printed summary
```

None of these spend Oriane credits.

Python 3.9+, standard library only.

## App (step 3 of 4: web)

Live: https://hindsight-uae.vercel.app (Vercel, static export). Deploy with `vercel --prod`.
The demo script is in `DEMO.md`.

Next.js 16 (App Router, static export) + Tailwind v4 at the repo root. Every
number comes from `data/lessons.json` / `data/transcripts.json` at build time;
no client-side data fetching.

```sh
pnpm install
pnpm dev          # dev server on :3210
pnpm lint         # eslint
pnpm typecheck    # tsc --noEmit
pnpm build        # static export -> out/
python3 -m http.server 3210 -d out &   # serve the export; the tests need it running
pnpm test         # playwright click-through, axe and screenshots at 375 and 1440
python3 scripts/check_links.py   # verify every post/creator/official link
pnpm og           # redraw public/og.png and the apple icon; run again when the data changes
node scripts/demo_screenshots.mjs <url>   # phone-size demo screenshots into .context/screenshots/demo/
```
