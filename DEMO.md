# Hindsight: 90-second demo

Live site: https://hindsight-green-one.vercel.app

Open it on a phone. On a laptop it is a two-pane layout: the path on one side, the video on the other.

## Three numbers to quote

- **44 posts** read in full
- **38 creators**
- **1.96 million views** (1,960,000)

All three are on the home page, under "Hear it from them", and come from `data/lessons.json` (`totals`).

## Click path

| Time | Screen | Do | Say |
|---|---|---|---|
| 0:00 | Home | Point at "Where are you?". Tap **I have a licence from another country**. | "Everyone who gets a licence in Abu Dhabi says the same thing afterwards: I wish I had known. Hindsight starts with one question." |
| 0:12 | Home | The second question opens. Point at the creator line under it, then tap **No, or I'm not sure**. | "It already tells me what a creator says, in a post with 319.6 thousand views: an Indian licence cannot be swapped. So this is my path." |
| 0:25 | Golden Chance path | Point at "Step 1 of 6" and the open step. Tap **People got stuck here**. | "My path, my next step, and where people got stuck. Five creators say nothing else can start until the eye test is done." |
| 0:38 | Reader | The video opens in the sheet. Point at the quote, the translation and "Said at 3:04". Tap **Next**, then close. | "And I hear it from them, inside the app, at the second they say it. The words are in Hindi with a translation. Next creator, same lesson." |
| 0:55 | Golden Chance path | Tap **Mark this step done**. On step 2, tap the line "Guide: AED 200 · Creators: AED 350 to 1,300". | "Step two. The guide says the traffic file costs 200 dirhams. Creators paid 350 to 1,300. We show both and call neither official." |
| 1:10 | Why people fail | Tap **Why people fail** in the bottom bar. | "If you fail, this is what happens next, and why people fail: roundabouts first, six creators, 286.8 thousand views." |
| 1:22 | Any | Stop. | "44 posts, 38 creators, 1.96 million views, all from Oriane. Their hindsight, your foresight." |

On a laptop the same path shows the journey on one side and the video on the other; press Play in the pane.

## If someone asks

- **Where does the data come from?** Oriane. 2026 TikTok and Instagram posts came from its search; Abu Dhabi YouTube posts were found by link and fetched live through Oriane. Nothing was typed in by hand.
- **How many lessons?** 83, across 14 steps. 11 are marked stale and 31 rest on a single creator; the flags are shown on every card.
- **What is the main source?** 34 posts from 2026. 10 older Abu Dhabi stories back them up and are marked.
- **Do videos really play in the app?** Yes: YouTube, TikTok and Instagram through their official embeds; YouTube opens at the quote's second. One YouTube creator has switched embedding off; the app says so and links out for that one.
- **What is missing?** No creator in the data trained at Yas Driving Academy; every school mention is Emirates Driving Company. Five older stories were not read. Translations were spot-checked, not all checked.
- **Is this official advice?** No. The footer says so, and every step links to the official page.

## If the live site is down

```sh
cd ~/conductor/repos/personal/hindsight
pnpm build && python3 -m http.server 3210 -d out
```

Then open http://localhost:3210. Stop the server with Ctrl+C when done.
