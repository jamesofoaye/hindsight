"""Print a short digest of each saved full-detail post, for the keep/drop decision.

Usage: python3 scripts/collect/digest.py [--todo] [transcript_chars]
With --todo, posts already listed in data/raw/decisions.json are skipped.
"""
import json
import sys

import oriane
from review import SHORT, one_line

POSTS = oriane.ROOT / "data/raw/posts"
DECISIONS = oriane.ROOT / "data/raw/decisions.json"

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    width = int(args[0]) if args else 380
    done = set(json.loads(DECISIONS.read_text())) if "--todo" in sys.argv and DECISIONS.exists() else set()
    posts = [json.loads(p.read_text())["post"] for p in sorted(POSTS.glob("cnt_*.json"))]
    posts = [p for p in posts if p["id"][-6:] not in done]
    posts.sort(key=lambda p: (p["profileHandle"], p["publishedAt"] or ""))
    for p in posts:
        media = p.get("media") or []
        said = " ".join(m.get("transcript") or "" for m in media)
        shown = " / ".join(dict.fromkeys(t for m in media for t in (m.get("onScreenText") or [])))
        langs = sorted({m.get("transcriptLanguage") for m in media if m.get("transcriptLanguage")})
        print(f"--- {p['id'][-6:]} {SHORT[p['platform']]} @{p['profileHandle']} ({one_line(p['profileDisplayName'], 30)}) "
              f"v={p['viewsCount']} {(p['publishedAt'] or '')[:10]} capLang={p.get('captionLanguage')} "
              f"saidLang={langs} city={p.get('locationCity')} mentions={p.get('mentions')}")
        if p.get("title"):
            print("  T:", one_line(p["title"], 120))
        print("  C:", one_line(p.get("caption"), 230))
        if said:
            print(f"  S({len(said)}):", one_line(said, width))
        if shown:
            print("  O:", one_line(shown, 160))
