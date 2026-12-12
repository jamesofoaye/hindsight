"""Merge the saved search pages into one de-duplicated candidate list.

Writes data/raw/candidates.json: {id: {"row": <basic row as returned>,
"queries": [...], "fields": [...]}}. `fields` is the union of matchedQueries,
i.e. where the phrase was found (caption / said / onscreen / hashtag).
"""
import json

import oriane

SEARCHES = oriane.ROOT / "data/raw/searches"
OUT = oriane.ROOT / "data/raw/candidates.json"


def load() -> dict:
    candidates = {}
    for path in sorted(SEARCHES.glob("2*.json")):
        saved = json.loads(path.read_text())
        for page in saved["pages"]:
            for row in page["data"]["results"]:
                entry = candidates.setdefault(row["id"], {"row": row, "queries": [], "fields": []})
                entry["queries"].append(saved["name"])
                for field in row.get("matchedQueries") or []:
                    if field not in entry["fields"]:
                        entry["fields"].append(field)
    return candidates


if __name__ == "__main__":
    merged = load()
    OUT.write_text(json.dumps(merged, ensure_ascii=False, indent=1))
    platforms, fields = {}, {}
    for entry in merged.values():
        platforms[entry["row"]["platform"]] = platforms.get(entry["row"]["platform"], 0) + 1
        key = "+".join(sorted(entry["fields"]))
        fields[key] = fields.get(key, 0) + 1
    print(f"{len(merged)} unique candidates", platforms)
    print("matched in:", dict(sorted(fields.items(), key=lambda kv: -kv[1])))
