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

Python 3.9+, standard library only.
