"""Run the named Oriane searches at basic detail and save every page as returned.

Usage: python3 scripts/collect/search.py [query_name ...] [--cap N]

Writes data/raw/searches/<name>.json (request, pages, totals). A query with
more matches than the cap is only pulled to the cap, most-viewed first, and
flagged so it can be narrowed instead of paid for in full.
"""
import json
import sys

import oriane
from queries import QUERIES

OUT = oriane.ROOT / "data/raw/searches"
PAGE = 100  # Oriane's maximum page size


def run(name: str, cap: int) -> None:
    body = QUERIES[name]
    pages, rows, credits, total = [], [], 0, None
    while len(rows) < cap:
        page = oriane.search_contents(body, projection="basic",
                                      limit=min(PAGE, cap - len(rows)), offset=len(rows))
        pages.append(page)
        credits += page["metadata"].get("creditsConsumed", 0)
        total = page["metadata"]["pagination"]["totalCount"]
        results = page["data"]["results"]
        rows.extend(results)
        # Stop before the offset passes totalCount (Oriane errors out of range).
        if not results or len(rows) >= total:
            break
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{name}.json").write_text(json.dumps(
        {"name": name, "request": body, "projection": "basic", "sort": "viewsCount:desc",
         "totalCount": total, "pulled": len(rows), "creditsConsumed": credits,
         "pages": pages}, ensure_ascii=False, indent=1))
    by_platform = {}
    for row in rows:
        by_platform[row["platform"]] = by_platform.get(row["platform"], 0) + 1
    flag = "  <-- capped, narrow it" if total > len(rows) else ""
    print(f"{name}: total={total} pulled={len(rows)} credits={credits} {by_platform}{flag}")


if __name__ == "__main__":
    args = sys.argv[1:]
    cap = 300
    if "--cap" in args:
        i = args.index("--cap")
        cap = int(args[i + 1])
        del args[i:i + 2]
    for query_name in args or list(QUERIES):
        run(query_name, cap)
