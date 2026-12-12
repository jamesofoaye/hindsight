"""Work out, per post, the official embed address and whether the creator allows embedding.

Usage: python3 scripts/lessons/check_embeds.py     (writes data/embeds.json)

The app plays every video in place. A creator can switch embedding off, so the
app must know before it tries: YouTube says so on the watch page
("playableInEmbed"), TikTok through its oEmbed endpoint, Instagram by whether
its /embed/ page loads. Nothing is downloaded; only the answer is stored.
"""
import datetime
import json
import pathlib
import re
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"


def get(url: str):
    request = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en"})
    try:
        with urllib.request.urlopen(request, timeout=25) as response:
            return response.status, response.read().decode("utf-8", "ignore")
    except urllib.error.HTTPError as error:
        return error.code, ""
    except Exception as error:  # network trouble: report, do not guess
        return 0, str(error)


def check(post: dict) -> dict:
    platform, pid = post["platform"], post["platform_post_id"]
    if platform == "youtube":
        status, html = get(f"https://www.youtube.com/watch?v={pid}")
        flag = re.search(r'"playableInEmbed":(true|false)', html)
        allowed = bool(flag) and flag.group(1) == "true"
        reason = None if allowed else ("The creator has turned off playing this video on other sites."
                                       if flag else f"Could not confirm (HTTP {status}).")
        # YouTube's own thumbnail for the post: Oriane's is the first frame, which is often black.
        big = f"https://i.ytimg.com/vi/{pid}/maxresdefault.jpg"
        poster = big if get(big)[0] == 200 else f"https://i.ytimg.com/vi/{pid}/hqdefault.jpg"
        return {"url": f"https://www.youtube-nocookie.com/embed/{pid}", "allowed": allowed, "reason": reason,
                "supports_start": True, "poster_url": poster}
    if platform == "tiktok":
        status, body = get(f"https://www.tiktok.com/oembed?url={post['url']}")
        allowed = status == 200 and '"type":"video"' in body.replace(" ", "")
        return {"url": f"https://www.tiktok.com/player/v1/{pid}", "allowed": allowed,
                "reason": None if allowed else f"TikTok did not offer an embed for this post (HTTP {status}).",
                "supports_start": False, "poster_url": None}
    kind = "reel" if post.get("platform_type") == "reel" else "p"
    url = f"https://www.instagram.com/{kind}/{pid}/embed/"
    status, html = get(url)
    allowed = status == 200 and "EmbeddedMedia" in html
    return {"url": url, "allowed": allowed,
            "reason": None if allowed else f"Instagram did not offer an embed for this post (HTTP {status}).",
            "supports_start": False, "poster_url": None}


if __name__ == "__main__":
    posts = {}
    for name in ("raw-posts.json", "archive-posts.json"):
        for post in json.loads((ROOT / "data" / name).read_text())["posts"]:
            posts[post["id"]] = post
    wanted = {p["id"] for p in json.loads((ROOT / "data/lessons.json").read_text())["posts"]}
    out = {}
    for post_id in sorted(wanted):
        out[post_id] = check(posts[post_id])
        if not out[post_id]["allowed"]:
            print(f"not embeddable: {posts[post_id]['platform']} @{posts[post_id]['creator']['handle']}: {out[post_id]['reason']}")
    (ROOT / "data/embeds.json").write_text(json.dumps(
        {"checked_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"), "posts": out},
        indent=1))
    by = {}
    for post_id, embed in out.items():
        key = (posts[post_id]["platform"], embed["allowed"])
        by[key] = by.get(key, 0) + 1
    print(f"{len(out)} posts checked:", {f"{p} {'ok' if a else 'blocked'}": n for (p, a), n in sorted(by.items())})
