# 0001: A static site built from two JSON files

Date: 2026-12-12

## Context
Hindsight has to be demo-ready the same day, show only real data, and deploy to Vercel with no
backend. The data is small and fixed for the demo: `data/lessons.json` and `data/transcripts.json`.

## Decision
Next.js App Router with `output: "export"`. Every page is a server component that imports the JSON
at build time; nothing is fetched in the browser and there are no API routes. One page is generated
per route and per lesson.

## Why
- Every number on screen traces back to a data file, which the event rules require.
- No server means nothing to run, pay for or break during the demo.
- Almost no client JavaScript, so it loads fast on a phone.

## Consequences
- New data means a rebuild: run the scripts, then `pnpm build`.
- Tests run against the exported `out/` folder, which is what ships.
- One accent colour and no colour-only meaning: "Mistake" and "What worked" differ by label too.
- Official links are the two pages James supplied. The u.ae page had moved, so its current address
  on u.ae is used (`scripts/lessons/guide.py`).
