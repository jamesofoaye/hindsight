# Hindsight: 90-second demo

Live site: https://hindsight-uae.vercel.app

Open it on a phone. https://hindsight-green-one.vercel.app still works and shows the same site.

## Three numbers to quote

- **44 posts** read in full
- **38 creators**
- **1.96 million views** (1,960,000)

All three are on the home page, under "Hear it from them", and come from `data/lessons.json` (`totals`).

## Click path

| Time | Screen | Do | Say |
|---|---|---|---|
| 0:00 | Home | Point at "Do you already have a driving licence?". Tap **Yes, from another country**, type **India** and pick it. | "Everyone who gets a licence in Abu Dhabi says the same thing afterwards: I wish I had known. Hindsight starts with one question: do you already have a licence?" |
| 0:10 | Home | The answer appears at once: "can't be swapped", "2-4 weeks · AED 2,500–4,500 guide estimate", and the creator line. Tap **Next**, **Yes**, **No**. | "No forms. It tells me straight away an Indian licence can't be swapped, from the guide's list of 55 countries, and a creator who found out the hard way." |
| 0:22 | Your plan | Point at the three tiles, then "People like you got stuck here". Tap **Share my plan**. | "Three taps and I have my plan: Golden Chance, six steps, the time, the cost, and the mistakes people like me made. And I can send it to a friend as a link." |
| 0:35 | Moments | Tap **Moments** in the bottom bar. Tap **Play** on the first clip. | "Now the part I love. These are the exact moments behind each lesson. This is the number one reason people fail, roundabouts, six creators. He says it in Urdu, the app translates it and starts the video at the second he says it." |
| 0:55 | Moments | Swipe up twice. Tap **Mistakes only**. | "Swipe for the next one, like Reels. Mistakes only: everything people got wrong on the test, from the people who got it wrong." |
| 1:08 | Lesson | Tap **See the lesson**. | "Every clip opens the lesson behind it, with up to three creators as proof, and we flag anything old or from a single source." |
| 1:20 | Any | Stop. | "44 posts, 38 creators, 1.96 million views, all from Oriane. Their hindsight, your foresight." |

On a laptop the same path works; the moments feed shows the clip in the centre with Previous and Next beside it.

Backup if there's time: on the plan, tap **Start my path**, then the step 2 line "Guide: AED 200 · Creators: AED 350 to 1,300". "The guide says the traffic file costs 200 dirhams. Creators paid 350 to 1,300. We show both and call neither official."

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
