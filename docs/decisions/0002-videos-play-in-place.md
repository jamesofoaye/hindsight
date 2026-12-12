# 0002: Videos play in place, in one reader

Date: 2026-12-12

## Context
The first version linked out to YouTube, TikTok and Instagram for every proof. Users left the app to
check a claim and lost their place. The UI also mirrored the data files (routes, steps, lessons)
instead of what a learner needs next.

## Decision
- One reader component shows a lesson and plays its proof video in place: a bottom sheet under
  1024px, a sticky pane beside the journey on the path and why-people-fail pages, a modal elsewhere.
- Embeds are the platforms' official ones. `data/embeds.json` records, per post, the embed address
  and whether the creator allows it; when they do not, the reader says so and links out.
- The home page asks one question and leads to a path with progress stored in `localStorage`.
- Within a lesson's three proofs, playable ones are listed first.

## Why
- Hearing the creator say it, at that second, is the product. A link out is not.
- Checking embeddability at data time avoids a broken player in front of a user.
- Progress on the device needs no account and no server, so the site stays a static export.

## Consequences
- The reader is client-side JavaScript; the `/lesson/<id>/` pages still carry the text without it.
- Third-party players load only after a tap (or Play in the desktop pane), never on page load.
- Thumbnails and creator pictures are links to Oriane's and YouTube's hosts; if one fails, the tile
  falls back to a plain dark tile with the platform icon.
- Progress does not follow the user to another device.
