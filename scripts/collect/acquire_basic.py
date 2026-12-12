"""Fetch posts live from the platforms through Oriane at basic detail, for review.

Usage:
  python3 scripts/collect/acquire_basic.py profile <platform> <handle> [limit]
  python3 scripts/collect/acquire_basic.py discovered
`discovered` reads data/raw/discovered-urls.json (links found by web search)
and asks Oriane for each post, so every field shown later comes from Oriane
and never from the search snippet. Results land in data/raw/acquired/.
"""
import json
import sys

import oriane
from review import SHORT, one_line

OUT = oriane.ROOT / "data/raw/acquired"


def show(rows: list) -> None:
    for r in rows:
        print(f"{r['id'][-6:]} {SHORT[r['platform']]} @{r['profileHandle']} v={r['viewsCount']} "
              f"{(r['publishedAt'] or '')[:10]} | [{one_line(r.get('title'), 90)}] {one_line(r.get('caption'), 110)}")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    if sys.argv[1] == "profile":
        platform, handle = sys.argv[2], sys.argv[3]
        limit = int(sys.argv[4]) if len(sys.argv) > 4 else 50
        page = oriane.acquire_contents(
            {"profileHandle": {"exactMatch": {"values": [handle]}}, "platform": {"includes": [platform]}},
            projection="basic", limit=limit)
        (OUT / f"profile_{platform}_{handle}.json").write_text(json.dumps(page, ensure_ascii=False, indent=1))
        print("credits:", page["metadata"].get("creditsConsumed"), "failures:", page["data"].get("failures"))
        show(page["data"]["results"])
    else:
        found = json.loads((oriane.ROOT / "data/raw/discovered-urls.json").read_text())["posts"]
        done_path = OUT / "discovered.json"
        done = json.loads(done_path.read_text()) if done_path.exists() else {"results": [], "failures": []}
        have = {(r["platform"], r["platformId"]) for r in done["results"]} | \
               {(f.get("platform"), f.get("value")) for f in done["failures"]}
        targets = [{"platform": p["platform"], "platformId": p["platformId"]} for p in found
                   if (p["platform"], p["platformId"]) not in have]
        credits = 0
        for start in range(0, len(targets), 20):  # Oriane takes at most 20 targets a call
            batch = targets[start:start + 20]
            page = oriane.acquire_contents({"platformId": {"includes": batch}},
                                           projection="basic", limit=len(batch))
            credits += page["metadata"].get("creditsConsumed", 0)
            done["results"].extend(page["data"]["results"])
            done["failures"].extend(page["data"].get("failures", []))
            done_path.write_text(json.dumps(done, ensure_ascii=False, indent=1))
            print(f"{start + len(batch)}/{len(targets)} got={len(page['data']['results'])} "
                  f"failed={len(page['data'].get('failures', []))}")
        print("credits:", credits, "| total results:", len(done["results"]), "failures:", len(done["failures"]))
