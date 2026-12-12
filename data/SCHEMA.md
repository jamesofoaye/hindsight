# data/lessons.json

Built by `python3 scripts/lessons/build_lessons.py` from:
- `data/raw-posts.json` (2026 posts, primary) and `data/archive-posts.json` (older Abu Dhabi stories, supporting proof only)
- `data/transcripts.json` (full transcript, timestamped chunks, on-screen text and audio fields per post, from Oriane)
- `data/raw/extractions/<id suffix>.json` (the tags and lessons read out of each post; every quote is checked word for word by `scripts/lessons/verify_extractions.py`)
- `scripts/lessons/merge.py` (which per-post lessons say the same thing)
- `scripts/lessons/guide.py` (routes, steps, cost estimates and seed lessons from the DrivingInstructor.ae guide, Feb 2026)

Nothing is invented: every creator lesson has at least one quote copied from a post, every amount was said by a creator or is labelled a guide estimate. Pure theory-quiz videos are not used.

## Top level

| key | type | meaning |
|---|---|---|
| `generated_at` | ISO date-time | when the file was built |
| `totals` | object | `{posts, creators, views, from, to}` over the `posts` list below |
| `routes` | array | the three routes from the guide (addition to the brief, needed to draw a route) |
| `steps` | array | every step, see below |
| `guide` | object | `{source, costs[], rule_2027, examiners_mark[]}`; all costs are "guide estimate" (addition) |
| `posts` | array | every post a lesson draws on |
| `lessons` | array | merged lessons |
| `why_people_fail` | array | `[{lesson_id, rank}]`, yard and road test mistakes, most-backed first |

## guide
`{source, costs_label, costs[], rule_2027, examiners_mark[]}`
- `costs[]`: `{item, step_id, step_ids[], aed}`. `aed` is text as the guide gives it (it can be a range or two schools' prices). Show a cost on every step in `step_ids`, always with `costs_label` ("guide estimate").
- `rule_2027`: `{label, pass_mark_percent, automatic_fails[]}`.

## totals
`posts` = number of posts in `posts`; `creators` = distinct creators; `views` = sum of their views; `from` / `to` = oldest and newest `published` date (YYYY-MM-DD).

## routes[]
`{id, title, who, duration, cost_estimate_aed {min, max}, step_ids[], note}`. `id` is `exchange`, `golden-chance` or `full-course`. `step_ids` is in walking order.

## steps[]
`{id, order, title, routes[], official_url, status}`
- `id`: one of `ex-check-country`, `eye-test`, `ex-translation`, `ex-exchange`, `traffic-file`, `enrol-school`, `gc-theory`, `theory`, `gc-road-sessions`, `practical`, `yard-test`, `gc-road-test`, `road-test`, `licence-issue`.
- `order`: one global number; sorting a route's steps by it gives that route's sequence.
- `routes`: the route ids this step belongs to.
- `official_url`: the nearer of the two official pages (u.ae or Abu Dhabi Mobility). Not a deep link.
- `status`: `confirmed` (as in the guide) or `changes-2027` (touched by the federal rule from 1 Jan 2027; Abu Dhabi procedures to be confirmed).

## posts[]
Every post that was read in full for lessons (theory-quiz videos excluded).

`{id, url, platform, creator_handle, creator_name, creator_url, views, published, language, emirate, school, kind, sponsored}` plus `set`, `self_promotion`, `title`, `applies_in_abu_dhabi`, `proof_in_lessons` (how many lessons quote this post).
- `language`: ISO 639-1 code of what is spoken (or of the caption when there is no speech).
- `emirate`: `abu dhabi`, `dubai`, `sharjah`, `ras al khaimah`, `uae-wide` or null (never stated).
- `school`: `edc`, `yda`, `both` or `none` (the creator's school; Mussafah counts as EDC).
- `kind`: `story` (own journey), `tips` or `other`.
- `sponsored`: `"true"`, `"false"` or `"unknown"`. `self_promotion`: true when the creator sells their own lessons.
- `set`: `current` (published 2026, primary) or `archive` (before 2026, supporting proof only).
- `thumbnail_url`: for YouTube, YouTube's own thumbnail for the video (`embed.poster_url`); otherwise Oriane's thumbnail. `oriane_thumbnail_url`: Oriane's thumbnail (the first frame, often dark). `creator_picture_url`: on Oriane's static host. Links only; nothing is downloaded. `duration_seconds`: video length or null. `platform_type`: e.g. `video`, `short`, `reel`.
- `embed`: `{url, allowed, reason, supports_start}` from `data/embeds.json` (`scripts/lessons/check_embeds.py`, then `check_instagram_embeds.mjs`). `url` is the platform's official embed address. `allowed` is false when the creator or platform does not permit playing in place; `reason` then says why, in words that can be shown. `supports_start`: true for YouTube, where `?start=<seconds>` opens the video at the quote.

## lessons[]
`{id, step_id, type, text, do_instead, cost_claim, creators, views, newest, languages[], flags, proof[]}` plus `source`, `fail_reason`, `also_steps`, `guide_note`, `after_fail`, `versus`.
- `id`: `L01`, `L02`, ... stable for one build.
- `step_id`: the step the lesson belongs to. General lessons sit on the closest step (totals on `enrol-school` or `traffic-file`, nerves on the road test).
- `type`: `mistake` (went wrong, or a warning) or `worked` (did work, or is recommended).
- `text`: one plain sentence under 20 words. Creator lessons start "Creators say"; lessons only the guide gives start "Guide:".
- `do_instead`: what to do, in one sentence, or null.
- `cost_claim`: null, or `{aed, for, creator_handle, post_id, quote}`: an amount a creator said out loud or wrote. `aed` is null when no currency was said. Never a guide figure.
- `creators`: distinct creators backing the lesson. `views`: total views of all backing posts. `newest`: date of the newest backing post, or null for guide-only lessons.
- `languages`: spoken languages of the backing posts.
- `source`: `creators`, `guide` or `both`.
- `also_steps`: other step ids the lesson also applies to (road test conduct holds for the Golden Chance road test too). Show the lesson on `step_id` and on each of these.
- `after_fail`: true for lessons worth showing to someone who has just failed a test.
- `versus`: only on lessons that contradict the guide: `{topic, creators, guide}`, the disagreement in a few words per side (e.g. "AED 350 to 1,300" against "AED 200").
- `fail_reason`: for test mistakes, one of `mirrors`, `lane_discipline`, `shoulder_checks`, `roundabouts`, `speed_control`, `pedestrian_priority`, `hesitation`, `signals`, `stopping`, `parking_boundary`, `rolling_back`, `gear_error`, `examiner_intervention`, `seatbelt_setup`, `nerves`, `other`; else null.
- `flags.stale`: the newest proof is older than 2026.
- `flags.single_source`: one creator or none backs it.
- `flags.sponsored`: every backing post is sponsored or self-promotion, so there is no independent voice.
- `flags.contradicts_guide`: what creators say differs from the guide; `guide_note` says how.
- `proof`: up to 3, chosen different creators first, then most views, then newest; within those three, posts that can be played in place (`embed.allowed`) are listed first: `{post_id, creator_handle, quote, quote_en, timestamp, source}`. `quote` is word for word in the original language; `quote_en` is the translation. `timestamp` is the start, in seconds, of the transcript chunk the quote is in, or null when the quote is from the caption, title or on-screen text (`source` says which).

## why_people_fail[]
`{lesson_id, rank}`: lessons on the yard test, road test and Golden Chance road test that describe a test mistake, ranked by number of creators, then total views. Rank 1 is the most-backed reason.

# data/exchange-countries.json

`{source, note, official_url, exchange[], exceptions{}, translation_required[], all[]}`. The 55 countries
whose licence can be exchanged directly in Abu Dhabi, copied from the DrivingInstructor.ae guide (the
same source as `guide`). `exceptions` maps a country to the guide's condition (for example "Chinese
nationals only"); show it whenever that country is chosen. `all` is the country list for the picker.
Always show these as the guide's list, with a link to `official_url`.
