"""Discover public YouTube video URLs about getting a driving licence in Abu Dhabi.

Link discovery only: GETs youtube.com/results pages, pulls videoId + title +
channel out of ytInitialData, and prints JSON lines to stdout. No video or
image downloads. Stdlib only, Python 3.9.
"""

from __future__ import annotations

import json
import re
import sys
import time
import urllib.parse
import urllib.request

UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)

QUERIES = [
    "abu dhabi driving license process",
    "how to get driving license in abu dhabi",
    "abu dhabi driving licence cost 2024",
    "abu dhabi driving licence cost 2025",
    "emirates driving company abu dhabi experience",
    "EDC abu dhabi driving test mussafah",
    "yas driving academy abu dhabi",
    "golden chance driving license abu dhabi",
    "abu dhabi theory test tips",
    "abu dhabi yard test parking test EDC",
    "EDC smart yard test abu dhabi",
    "abu dhabi road test fail",
    "abu dhabi final road test mussafah",
    "female driving instructor abu dhabi",
    "al ain driving license",
    "convert foreign driving license abu dhabi",
    "exchange driving license abu dhabi uae",
    "traffic file abu dhabi tamm eye test driving",
    "first time driving license abu dhabi my experience",
    "abu dhabi driving licence vlog",
    "رخصة القيادة أبوظبي",
    "الفرصة الذهبية رخصة القيادة",
    "اختبار الطريق أبوظبي",
    "شركة الإمارات للسياقة اختبار",
    "अबू धाबी ड्राइविंग लाइसेंस",
    "abu dhabi driving licence kaise banaye",
    "lisensya abu dhabi driving license paano",
    "abudhabi driving license malayalam",
]

YT_INIT_RE = re.compile(r"var ytInitialData = (\{.*?\});</script>", re.S)


def extract_videos(node, out):
    """Recursively walk ytInitialData and collect videoRenderer dicts."""
    if isinstance(node, dict):
        vr = node.get("videoRenderer")
        if isinstance(vr, dict) and vr.get("videoId"):
            out.append(vr)
        for v in node.values():
            extract_videos(v, out)
    elif isinstance(node, list):
        for v in node:
            extract_videos(v, out)


def text_of(field):
    if not isinstance(field, dict):
        return None
    if "simpleText" in field:
        return field["simpleText"]
    runs = field.get("runs")
    if isinstance(runs, list):
        return "".join(r.get("text", "") for r in runs)
    return None


def search(query, sp=None):
    params = {"search_query": query}
    if sp:
        params["sp"] = sp
    url = "https://www.youtube.com/results?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept-Language": "en-US,en;q=0.9",
            "Accept": "text/html,application/xhtml+xml",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        html = resp.read().decode("utf-8", "replace")
    m = YT_INIT_RE.search(html)
    if not m:
        m2 = re.search(r"ytInitialData\"\s*[:=]\s*(\{.*?\})\s*;\s*</script>", html, re.S)
        if not m2:
            return []
        m = m2
    data = json.loads(m.group(1))
    renderers = []
    extract_videos(data, renderers)
    results = []
    for vr in renderers:
        vid = vr.get("videoId")
        title = text_of(vr.get("title"))
        channel = None
        handle = None
        for key in ("ownerText", "longBylineText", "shortBylineText"):
            field = vr.get(key)
            channel = text_of(field)
            if channel:
                runs = field.get("runs") or []
                for run in runs:
                    endpoint = (run.get("navigationEndpoint") or {}).get(
                        "browseEndpoint"
                    ) or {}
                    base = endpoint.get("canonicalBaseUrl") or ""
                    if base.startswith("/@"):
                        handle = base[1:]
                        break
                break
        published = text_of(vr.get("publishedTimeText"))
        results.append(
            {
                "videoId": vid,
                "title": title,
                "channel": channel,
                "handle": handle,
                "published_text": published,
            }
        )
    return results


def main():
    queries = QUERIES
    if len(sys.argv) > 1 and sys.argv[1] != "-":
        queries = json.load(open(sys.argv[1]))
    sp = sys.argv[2] if len(sys.argv) > 2 else None
    seen = set()
    for q in queries:
        try:
            vids = search(q, sp)
        except Exception as e:
            print(json.dumps({"query": q, "error": str(e)}))
            continue
        for v in vids:
            if v["videoId"] in seen:
                continue
            seen.add(v["videoId"])
            v["found_via"] = q
            if sp:
                v["sp"] = sp
            print(json.dumps(v, ensure_ascii=False))
        time.sleep(0.4)
    print(json.dumps({"total_unique": len(seen)}), file=sys.stderr)


if __name__ == "__main__":
    main()
