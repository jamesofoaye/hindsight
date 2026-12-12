#!/usr/bin/env python3
"""Verify every external link the app shows: post URLs and creator URLs
cited in lesson proof, plus the two official pages used in steps.

YouTube posts go through youtube.com/oembed, TikTok posts through
tiktok.com/oembed; Instagram posts, creator profiles and official pages are
plain GETs with a browser User-Agent. Stdlib only.
"""
import json
import sys
import urllib.error
import urllib.parse
import urllib.request

UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36"
)

data = json.load(open("data/lessons.json", encoding="utf-8"))
posts = {p["id"]: p for p in data["posts"]}

cited_ids = {
    proof["post_id"]
    for lesson in data["lessons"]
    for proof in lesson["proof"]
}


def get(url, timeout=30):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    resp = urllib.request.urlopen(req, timeout=timeout)
    return resp.status, resp.read()


checks = []  # (label, fn) ; fn returns None or failure string


def check_post(post):
    url = post["url"]
    platform = post["platform"]

    def run():
        try:
            if platform == "youtube":
                api = "https://www.youtube.com/oembed?format=json&url=" + urllib.parse.quote(url, safe="")
                try:
                    status, body = get(api)
                    info = json.loads(body)
                    if status == 200 and info.get("author_name"):
                        return None
                except urllib.error.HTTPError as e:
                    status = e.code
                if status in (401, 403):
                    # Embedding disabled is not a dead link: check the watch page itself.
                    req = urllib.request.Request(
                        url,
                        headers={"User-Agent": UA, "Accept-Language": "en"},
                    )
                    resp = urllib.request.urlopen(req, timeout=30)
                    html = resp.read().decode("utf-8", "replace")
                    if '"playabilityStatus":{"status":"OK"' in html:
                        return "OK (embedding disabled)"
                    return f"watch page status={resp.status}, playability not OK"
                return f"youtube oembed status={status}"
            elif platform == "tiktok":
                api = "https://www.tiktok.com/oembed?url=" + urllib.parse.quote(url, safe="")
                status, body = get(api)
                info = json.loads(body)
                if status != 200 or info.get("type") != "video":
                    return f"tiktok oembed status={status} type={info.get('type')!r}"
            else:  # instagram and anything else: plain GET
                status, _ = get(url)
                if status != 200:
                    return f"GET status={status}"
        except urllib.error.HTTPError as e:
            return f"HTTP {e.code}"
        except Exception as e:  # noqa: BLE001 - report, never crash the whole run
            return f"{type(e).__name__}: {e}"
        return None

    return run


def check_get(label_url):
    def run():
        try:
            status, _ = get(label_url)
            if status != 200:
                return f"GET status={status}"
        except urllib.error.HTTPError as e:
            return f"HTTP {e.code}"
        except Exception as e:
            return f"{type(e).__name__}: {e}"
        return None

    return run


for pid in sorted(cited_ids):
    post = posts[pid]
    checks.append((f"post {post['platform']} {post['url']}", check_post(post)))
    checks.append((f"creator {post['creator_url']}", check_get(post["creator_url"])))

official = sorted({s["official_url"] for s in data["steps"]})
for url in official:
    checks.append((f"official {url}", check_get(url)))

failed = 0
for label, run in checks:
    problem = run()
    if problem == "OK (embedding disabled)":
        print(f"OK (embedding disabled) {label}")
    elif problem:
        failed += 1
        print(f"FAIL {label} -> {problem}")

print(f"{len(checks)} links checked, {failed} failed")
sys.exit(1 if failed else 0)
