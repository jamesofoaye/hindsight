# Hindsight: 90-second demo

Live site: https://hindsight-green-one.vercel.app

Open it on a phone, or in a browser window about 390px wide.

## Three numbers to quote

- **44 posts** read in full
- **38 creators**
- **1.96 million views** (1,960,000)

All three are on the home page and come from `data/lessons.json` (`totals`).

## Click path

| Time | Screen | Do | Say |
|---|---|---|---|
| 0:00 | Home | Point at the tagline and the totals. | "Everyone who gets a licence in Abu Dhabi says the same thing afterwards: I wish I had known. Hindsight collects that. With Oriane we read 44 posts from 38 creators, 1.96 million views, and turned what they said into a plan." |
| 0:15 | Home | Scroll to "Which route are you on?" and tap **Golden Chance**. | "You pick your route. Golden Chance is for people who already hold a licence from home." |
| 0:25 | Golden Chance route | Scroll the first two steps. Point at a "Mistake" card, its "Do instead" line and a "Changes 2027" chip. | "Each step has the official link, the guide's cost estimate, and what creators say went wrong or worked. Every card says 'Creators say'. We never state it as fact." |
| 0:42 | Home | Go back. Scroll to "Creators vs the guide" and tap **See all 5 differences**. | "Here is why it matters. The guide says the traffic file costs 200 dirhams. Five creators paid between 350 and 1,300. We show both and call neither official." |
| 0:58 | Lesson | On the first card tap **See the posts**. Scroll to "Proof" and tap **Open on YouTube**. | "This is the proof: the creator, the views, the date, their exact words with a translation, and a link that opens the video at that second. Old or single-source lessons are flagged." |
| 1:15 | Why people fail | Tap **Why people fail** in the header. | "And why people fail, ranked by how many creators describe it. Number one is roundabouts: six creators, 286.8 thousand views." |
| 1:27 | Why people fail | Stop. | "Their hindsight, your foresight." |

## If someone asks

- **Where does the data come from?** Oriane. 2026 TikTok and Instagram posts came from its search; Abu Dhabi YouTube posts were found by link and fetched live through Oriane. Nothing was typed in by hand.
- **How many lessons?** 83, across 14 steps. 11 are marked stale and 31 rest on a single creator; the flags are shown on every card.
- **What is the main source?** 34 posts from 2026. 10 older Abu Dhabi stories back them up and are marked.
- **What is missing?** No creator in the data trained at Yas Driving Academy; every school mention is Emirates Driving Company. Five older stories were not read. Translations were spot-checked, not all checked.
- **Is this official advice?** No. The footer says so, and every step links to the official page.

## If the live site is down

```sh
cd ~/conductor/repos/personal/hindsight
pnpm build && python3 -m http.server 3210 -d out
```

Then open http://localhost:3210. Stop the server with Ctrl+C when done.
