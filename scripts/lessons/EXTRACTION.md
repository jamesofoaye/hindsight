# Reading a post: tags and lessons (step 2)

You read ONE post's reading file (`data/raw/extraction-input/<suffix>.txt`) from start to
end and write `data/raw/extractions/<suffix>.json`. Read the whole transcript, every chunk.
The speech is machine-transcribed and often noisy or in Hindi, Urdu, Arabic, Malayalam,
Tagalog, Tamil or Bengali. Translate in your head; never "repair" a quote.

## Hard rules
1. Nothing invented. No fee, number, rule, school or quote that is not in this post's text.
2. Every `quote` is copied character for character from ONE named source in the reading
   file, in its original language and script: a chunk (`c12`), `caption`, `title`, an
   on-screen line (`os`), or `full` (posts with no chunks). 15 to 220 characters. Pick the
   words that carry the lesson. `quote_en` is your English translation (same text if the
   quote is already English).
3. If the transcript is too garbled to be sure what was said, do not make a lesson from
   it. Fewer, certain lessons beat many doubtful ones. A post may yield zero lessons.
4. A cost is recorded only when the creator states an amount. Copy the number as said.
5. Do not use outside knowledge to add to what the creator said.

## Tags
- `kind`: `story` = the creator (or the person filmed) recounts their own licence journey:
  their steps, mistakes, costs, fails or retakes. `tips` = advice or how-to without a
  personal journey (instructors, explainers, guides). `other` = news, rule changes,
  promotion, celebration with no content.
- `emirate`: where the licence process in the post happens: `abu dhabi` (includes Mussafah,
  Al Ain, Al Dhafra), `dubai` (RTA), `sharjah`, `ajman`, `ras al khaimah`, `fujairah`,
  `umm al quwain`, `uae-wide` (federal rules, or explicitly several emirates), or null when
  the text never says. Give the quote that settles it.
- `school`: `edc`, `yda`, `both` or `none`. The two official Abu Dhabi schools:
  EDC = Emirates Driving Company. Counts as EDC: "Emirates Driving Company", "EDC", the EDC
  app or edcad.ae, or training / tests at Mussafah.
  YDA = Yas Driving Academy (people also say Yas Driving School). Counts as YDA: Yas Driving
  Academy / School, training at Yas Marina Circuit, or Al Wahda Mall.
  NOT EDC: "Emirates Driving School" and "Emirates Driving Institute" (both Dubai). A
  "not affiliated with ..." disclaimer does not count. `both` only if the creator
  discusses both schools. Give the quote(s).
- `route` the creator took or explains: `exchange`, `golden-chance`, `full-course`, `unclear`.
- `sponsor_quotes`: any words showing a paid promotion, discount code, or "not sponsored".

## Step ids (use exactly these)
Exchange route (licence from a listed country, same day):
- `ex-check-country` check whether your licence can be exchanged at all
- `eye-test`
- `ex-translation` legal translation of the foreign licence
- `ex-exchange` the exchange itself
Golden Chance route (any valid licence from a non-exchange country; one road test attempt):
- `eye-test`, `traffic-file` (opening the file, TAMM app, documents, fees)
- `gc-theory` theory class and theory test on the Golden Chance route
- `gc-road-sessions` the road training sessions before the Golden Chance test
- `gc-road-test` the single Golden Chance road test, and what happens if you fail it
- `licence-issue`
Full course route:
- `eye-test`, `traffic-file`
- `enrol-school` choosing and registering with EDC or YDA, packages, total cost, timeline
- `theory` theory classes and theory test
- `practical` driving lessons, instructors, slots, internal assessment, simulator
- `yard-test` parking / yard / smart yard test (parallel, 90 degree, hill, emergency brake)
- `road-test` the final road test (also nerves on test day, booking the test, retakes)
- `licence-issue` paying for and receiving the licence
For a post outside Abu Dhabi, map to the closest step (Dubai "parking test" -> `yard-test`,
"internal assessment" -> `practical`, "final / RTA road test" -> `road-test`) and keep only
lessons that would still hold in Abu Dhabi. Use `gc-*` ids only when the creator is on, or
talking about, Golden Chance.

## Lessons
One entry per distinct, concrete lesson: something the creator did wrong or warns against
(`mistake`), or something that worked for them or that they recommend (`worked`).
Concrete = a learner could act on it. Skip greetings, "subscribe", vague encouragement,
and plain theory-quiz questions and answers.
- `text`: one plain English sentence, under 20 words, stating the lesson itself
  ("Not checking the left shoulder before moving off fails the road test").
- `do_instead`: one short sentence saying what to do, from the creator's own advice. Null
  if the creator gives none.
- `cost_claim`: `{"aed": 3300, "for": "whole licence", "src": "c3", "quote": "..."}` or null.
  `aed` null if the amount is in another currency; then put the words in `for`.
- `fail_reason` (only for `yard-test`, `road-test`, `gc-road-test`, `practical` mistakes):
  one of `mirrors`, `lane_discipline`, `shoulder_checks`, `roundabouts`, `speed_control`,
  `pedestrian_priority`, `hesitation`, `signals`, `stopping`, `parking_boundary`,
  `rolling_back`, `gear_error`, `examiner_intervention`, `seatbelt_setup`, `nerves`,
  `other`. Otherwise null.
- `guide_conflict`: null, or one line if the lesson disagrees with these reference facts
  (DrivingInstructor.ae guide, Feb 2026): Golden Chance is for any valid licence from a
  non-exchange country (not only 10 countries), takes 2-4 weeks, has six road sessions, ONE
  road test attempt and no yard training; failing it means the full course (+1-2 months).
  Full course takes 3-6 months; practical minimum 13 lessons at YDA, 19 at EDC. Guide cost
  estimates in AED: eye test 100; traffic file 200; theory 819 (YDA) / 1,019 (EDC);
  practical from 1,774.50 (YDA) / 2,982-4,032 (EDC); permit 100; road test 200; licence 100
  (under 21) or 300 (21+); exchange 600; translation 150-200. Totals: exchange 700-900,
  Golden Chance 2,500-4,500, full course 5,400-7,500. Indian and Pakistani licences cannot
  be exchanged. Say what differs (e.g. "says Golden Chance total was AED 1,800; guide says
  2,500-4,500").

## Output file
```json
{
 "post_id": "cnt_...",
 "read_all_chunks": true,
 "transcript_quality": "good | noisy | unusable | none",
 "spoken_language": "hi",
 "kind": "story", "kind_why": "one line",
 "emirate": "abu dhabi", "emirate_proof": {"src": "c4", "quote": "..."},
 "school": "edc", "school_proof": [{"src": "c9", "quote": "..."}],
 "route": "golden-chance",
 "sponsor_quotes": [],
 "lessons": [
  {"step_id": "gc-road-test", "type": "mistake",
   "text": "...", "do_instead": "...",
   "cost_claim": null, "fail_reason": "roundabouts", "guide_conflict": null,
   "proof": {"src": "c41", "quote": "...", "quote_en": "..."}}
 ]
}
```
`emirate_proof` is null when `emirate` is null; `school_proof` is `[]` when `school` is
`none`. `spoken_language` is the ISO 639-1 code of what is actually spoken (Oriane's label
is sometimes wrong), or null with no speech.

After writing, run `python3 scripts/lessons/verify_extractions.py <suffix>` and fix every
failure it reports. A quote that cannot be made to match is deleted, not approximated.
