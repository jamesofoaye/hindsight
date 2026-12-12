"""Print candidates as one compact line each, for manual keep/drop review.

Usage: python3 scripts/collect/review.py caption|speech [--skip-handles a,b,c]
  caption: the phrase was found in the caption or hashtags (judge from caption)
  speech:  found only in speech or on-screen text (caption alone may not tell)
Job adverts are counted and hidden: a licence is a requirement there, not the topic.
"""
import json
import re
import sys

import oriane

CANDIDATES = oriane.ROOT / "data/raw/candidates.json"
JOB_AD = re.compile(
    r"hiring|vacanc|walk[- ]?in|interview|salary|apply now|job alert|recruit|"
    r"send (your )?cv|\bjobs?\b|وظائف|وظيفة|नौकरी|ജോലി", re.I)
SHORT = {"instagram": "IG", "tiktok": "TT", "youtube": "YT"}


def one_line(text, width):
    text = " ".join((text or "").split())
    return text[:width] + ("…" if len(text) > width else "")


if __name__ == "__main__":
    tier = sys.argv[1]
    skip = set()
    if "--skip-handles" in sys.argv:
        skip = set(sys.argv[sys.argv.index("--skip-handles") + 1].split(","))
    entries = list(json.loads(CANDIDATES.read_text()).values())
    in_caption = lambda e: bool({"caption", "hashtag"} & set(e["fields"]))
    entries = [e for e in entries if in_caption(e) == (tier == "caption")]
    jobs = [e for e in entries if JOB_AD.search((e["row"].get("caption") or "") + (e["row"].get("title") or ""))]
    skipped = [e for e in entries if e["row"]["profileHandle"] in skip]
    shown = [e for e in entries if e not in jobs and e not in skipped]
    shown.sort(key=lambda e: (e["row"]["profileHandle"], -(e["row"]["viewsCount"] or 0)))
    print(f"# {tier}: {len(entries)} candidates, {len(jobs)} job ads hidden, "
          f"{len(skipped)} skipped by handle, {len(shown)} shown")
    for e in shown:
        row = e["row"]
        title = f"[{one_line(row.get('title'), 60)}] " if row.get("title") else ""
        dur = (row.get("media") or [{}])[0].get("duration")
        print(f"{row['id'][-6:]} {SHORT[row['platform']]} @{row['profileHandle']} "
              f"v={row['viewsCount']} {(row['publishedAt'] or '')[:10]} {row['format'][:3]}"
              f"{'' if dur is None else f' {dur:.0f}s'} {','.join(f[:3] for f in e['fields'])} | "
              f"{title}{one_line(row.get('caption'), 150)}")
