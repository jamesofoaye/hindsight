"""Fetch the posts picked for review at full detail and save each one as returned.

Usage: python3 scripts/collect/details.py
Reads data/raw/selection.json:
  {"indexed": ["cnt_..."],                      posts found by search
   "acquire": [{"platform": "...", "platformId": "..."}]}   posts fetched live
Writes data/raw/posts/<oriane id>.json and skips posts already saved, so a
re-run never pays twice. Full detail (48 credits) is used because only it
returns the caption and transcript language and timestamped transcript chunks.
"""
import json

import oriane

POSTS = oriane.ROOT / "data/raw/posts"
SELECTION = oriane.ROOT / "data/raw/selection.json"


def save(rows: list, source: str) -> None:
    for row in rows:
        (POSTS / f"{row['id']}.json").write_text(json.dumps(
            {"source": source, "projection": "full", "post": row}, ensure_ascii=False, indent=1))


def saved_ids() -> set:
    return {p.stem for p in POSTS.glob("cnt_*.json")}


def saved_platform_ids() -> set:
    out = set()
    for path in POSTS.glob("cnt_*.json"):
        post = json.loads(path.read_text())["post"]
        out.add((post["platform"], post["platformId"]))
    return out


if __name__ == "__main__":
    POSTS.mkdir(parents=True, exist_ok=True)
    selection = json.loads(SELECTION.read_text())
    credits = 0

    todo = [i for i in selection.get("indexed", []) if i not in saved_ids()]
    for start in range(0, len(todo), 10):
        batch = todo[start:start + 10]
        page = oriane.search_contents({"operator": "and", "filters": {"id": {"includes": batch}}},
                                      projection="full", limit=len(batch))
        credits += page["metadata"].get("creditsConsumed", 0)
        save(page["data"]["results"], "search")
        missing = set(batch) - {r["id"] for r in page["data"]["results"]}
        print(f"indexed {start + len(batch)}/{len(todo)} missing={sorted(missing)}")

    have = saved_platform_ids()
    targets = [t for t in selection.get("acquire", []) if (t["platform"], t["platformId"]) not in have]
    for start in range(0, len(targets), 15):
        batch = targets[start:start + 15]
        page = oriane.acquire_contents({"platformId": {"includes": batch}},
                                       projection="full", limit=len(batch))
        credits += page["metadata"].get("creditsConsumed", 0)
        save(page["data"]["results"], "acquire")
        failures = [(f.get("value"), (f.get("error") or {}).get("code")) for f in page["data"].get("failures", [])]
        print(f"acquired {start + len(batch)}/{len(targets)} got={len(page['data']['results'])} failures={failures}")
    print("credits consumed:", credits, "| posts saved:", len(saved_ids()))
