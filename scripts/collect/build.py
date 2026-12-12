"""Build data/raw-posts.json from the saved Oriane posts and the review decisions.

Every value comes from the Oriane response saved in data/raw/posts/, except:
  - url / creator.url: Oriane returns no link, so they are built from the
    platform, the platform's own post ID and the creator's handle or channel ID;
  - emirate, sponsored, kind, topics, why_kept: review judgements from
    data/raw/decisions.json, each with its evidence.
Anything Oriane did not return is null. Only links are stored, no media files.
"""
import collections
import datetime
import json

import oriane

POSTS = oriane.ROOT / "data/raw/posts"
DECISIONS = oriane.ROOT / "data/raw/decisions.json"
CANDIDATES = oriane.ROOT / "data/raw/candidates.json"
DISCOVERED = oriane.ROOT / "data/raw/discovered-urls.json"
OUT = oriane.ROOT / "data/raw-posts.json"


def post_url(p: dict) -> str:
    pid, kind = p["platformId"], p.get("platformType")
    if p["platform"] == "instagram":
        return f"https://www.instagram.com/{'reel' if kind == 'reel' else 'p'}/{pid}/"
    if p["platform"] == "tiktok":
        return f"https://www.tiktok.com/@{p['profileHandle']}/{'photo' if kind == 'photo' else 'video'}/{pid}"
    return f"https://www.youtube.com/{'shorts/' if kind == 'short' else 'watch?v='}{pid}"


def creator_url(p: dict) -> str:
    if p["platform"] == "instagram":
        return f"https://www.instagram.com/{p['profileHandle']}/"
    if p["platform"] == "tiktok":
        return f"https://www.tiktok.com/@{p['profileHandle']}"
    return f"https://www.youtube.com/channel/{p['profilePlatformId']}"


def normalise(saved: dict, decision: dict, searches: list, found_via) -> dict:
    p = saved["post"]
    media = p.get("media") or []
    transcripts = [m["transcript"] for m in media if m.get("transcript")]
    spoken_languages = list(dict.fromkeys(m["transcriptLanguage"] for m in media if m.get("transcriptLanguage")))
    durations = [m["duration"] for m in media if m.get("duration") is not None]
    return {
        "id": p["id"],
        "url": post_url(p),
        "url_built_from": "platform + platformId (Oriane returns no link)",
        "platform": p["platform"],
        "platform_type": p.get("platformType"),
        "platform_post_id": p["platformId"],
        "format": p.get("format"),
        "creator": {
            "handle": p.get("profileHandle"),
            "name": p.get("profileDisplayName"),
            "url": creator_url(p),
            "followers": p.get("profileFollowersCount"),
            "verified": p.get("profileVerified"),
            "bio": p.get("profileBio"),
            "picture_url": p.get("profilePictureUrl"),
        },
        "published_at": p.get("publishedAt"),
        "views": p.get("viewsCount"),
        "likes": p.get("likesCount"),
        "comments": p.get("commentsCount"),
        "shares": p.get("sharesCount"),
        "title": p.get("title"),
        "caption": p.get("caption"),
        "hashtags": p.get("hashtags") or [],
        "mentions": [m.get("profileHandle") for m in p.get("mentions") or []],
        "transcript": "\n".join(transcripts) or None,
        "transcript_chunks": [
            {"media_index": i, "start_seconds": c.get("startSeconds"),
             "end_seconds": c.get("endSeconds"), "text": c.get("text")}
            for i, m in enumerate(media) for c in (m.get("transcriptChunks") or [])],
        "on_screen_text": list(dict.fromkeys(t for m in media for t in (m.get("onScreenText") or []))),
        "language": {
            "caption": p.get("captionLanguage"),
            "transcript": spoken_languages or None,
            # One label per post for counting: what is spoken, else the caption.
            "primary": decision.get("language_reviewed")
                       or (spoken_languages[0] if spoken_languages else p.get("captionLanguage")),
            "primary_source": "review" if decision.get("language_reviewed") else "oriane",
            "review_note": decision.get("language_note"),
        },
        "duration_seconds": max(durations) if durations else None,
        "thumbnail_url": p.get("thumbnailMediaUrl"),
        "location": {
            "name": p.get("locationName"), "city": p.get("locationCity"),
            "city_source": p.get("locationCitySource"), "province": p.get("locationProvince"),
            "country_code": p.get("locationCountryCode"),
        },
        "top_comments": [
            {"handle": c.get("profileHandle"), "text": c.get("content"), "likes": c.get("likesCount"),
             "published_at": c.get("publishedAt")} for c in (p.get("popularComments") or [])],
        "emirate": decision.get("emirate"),
        "emirate_evidence": decision.get("emirate_evidence"),
        "sponsored": decision["sponsored"],
        "sponsored_why": decision["sponsored_why"],
        # True when the creator sells their own lessons or product in the post.
        "self_promotion": decision.get("self_promotion", False),
        "kind": decision.get("kind"),
        "topics": decision.get("topics") or [],
        "why_kept": decision.get("why"),
        "oriane": {
            "found_by": saved["source"],  # "search" = in Oriane's index, "acquire" = fetched live by link
            "matched_searches": searches,
            # For posts fetched live: the web search that surfaced the link.
            "link_found_via": found_via,
            "indexed_at": p.get("createdAt"),
            "refreshed_at": p.get("updatedAt"),
        },
    }


if __name__ == "__main__":
    decisions = json.loads(DECISIONS.read_text())
    candidates = json.loads(CANDIDATES.read_text())
    discovered = {(d["platform"], d["platformId"]): d.get("found_via")
                  for d in json.loads(DISCOVERED.read_text())["posts"]}
    posts, undecided = [], []
    for path in sorted(POSTS.glob("cnt_*.json")):
        saved = json.loads(path.read_text())
        decision = decisions.get(saved["post"]["id"][-6:])
        if decision is None:
            undecided.append(saved["post"]["id"])
        elif decision["keep"]:
            searches = candidates.get(saved["post"]["id"], {}).get("queries", [])
            key = (saved["post"]["platform"], saved["post"]["platformId"])
            posts.append(normalise(saved, decision, searches, discovered.get(key)))
    posts.sort(key=lambda x: -(x["views"] or 0))
    dropped = [{"id_suffix": k, "reason": v["drop_reason"]} for k, v in decisions.items() if not v["keep"]]
    OUT.write_text(json.dumps({
        "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
        "source": "Oriane (connect.oriane.xyz), full projection",
        "notes": [
            "views is null where Oriane returned none (Instagram images and carousels).",
            "url and creator.url are built from Oriane's platform IDs; Oriane returns no link.",
            "emirate, sponsored, kind, topics and why_kept are review judgements, each with evidence.",
            "language.transcript is Oriane's speech label and can be wrong for Malayalam and Hinglish.",
            "Abu Dhabi posts were not in Oriane's search index: their links came from YouTube search "
            "and every field was then fetched live through Oriane (oriane.found_by = acquire).",
            "self_promotion marks instructors and channels selling their own lessons or product.",
        ],
        "total": len(posts),
        "dropped_after_full_fetch": dropped,
        "posts": posts,
    }, ensure_ascii=False, indent=1))

    count = lambda key: dict(collections.Counter(key(p) for p in posts).most_common())
    dates = sorted(p["published_at"] for p in posts if p["published_at"])
    print(f"total kept: {len(posts)}  (undecided, not written: {len(undecided)})")
    print("by platform:", count(lambda p: p["platform"]))
    print("by language:", count(lambda p: p["language"]["primary"]))
    print("by emirate:", count(lambda p: p["emirate"] or "not stated"))
    print("by sponsored:", count(lambda p: p["sponsored"]))
    print("by kind:", count(lambda p: p["kind"]))
    print("found by:", count(lambda p: p["oriane"]["found_by"]))
    print("self-promotion:", count(lambda p: p["self_promotion"]))
    missing = lambda f: [p["id"][-6:] for p in posts if f(p) in (None, "")]
    print("missing creator handle:", missing(lambda p: p["creator"]["handle"]), "| date:", missing(lambda p: p["published_at"]),
          "| views:", missing(lambda p: p["views"]), "| transcript:", len(missing(lambda p: p["transcript"])),
          "| language:", missing(lambda p: p["language"]["primary"]))
    print("date range:", dates[0][:10], "to", dates[-1][:10])
    print("top 5 by views:")
    for p in posts[:5]:
        print(f"  {p['views']:>9,}  @{p['creator']['handle']} ({p['creator']['name']})  {p['platform']}  "
              f"{p['published_at'][:10]}  {p['url']}")
