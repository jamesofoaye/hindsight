# Hindsight

Their hindsight, your foresight. A mobile-first app that turns real TikTok,
Instagram and YouTube posts about getting an Abu Dhabi driving licence into a
plan: your route, the steps, the lessons people learned, and proof clips.

Built for Gather the Feeds (Cognition x Oriane x Mobbin, Dubai), Open track.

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

One question on the home page ("Where are you?") leads to a path (`/path/<id>/`): a journey with
progress kept on the device. Every lesson opens a reader that plays the creator's video in place
(YouTube at the quote's second, TikTok and Instagram through their official embeds): a bottom sheet
on a phone, a sticky pane beside the journey on a desktop. `/why-people-fail/` and
`/creators-vs-guide/` use the same reader. The reader lives in `features/reader/`.

Embed data: `python3 scripts/lessons/check_embeds.py`, then
`node scripts/lessons/check_instagram_embeds.mjs`, then `python3 scripts/lessons/build_lessons.py`.
Run the tests against the live site with `BASE_URL=https://hindsight-green-one.vercel.app pnpm test`.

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

Live: https://hindsight-green-one.vercel.app (Vercel, static export). Deploy with `vercel --prod`.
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
