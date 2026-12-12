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
import re

import oriane

POSTS = oriane.ROOT / "data/raw/posts"
DECISIONS = oriane.ROOT / "data/raw/decisions.json"
CANDIDATES = oriane.ROOT / "data/raw/candidates.json"
DISCOVERED = oriane.ROOT / "data/raw/discovered-urls.json"
OUT = oriane.ROOT / "data/raw-posts.json"
ARCHIVE = oriane.ROOT / "data/archive-posts.json"
EXTRACTIONS = oriane.ROOT / "data/raw/extractions"

# Rules and fees change yearly, so only posts from this date on are current.
FRESH_FROM = "2026-01-01"

# The two official Abu Dhabi schools. "Emirates Driving School/Institute" are
# Dubai schools and must not match, so EDC needs "company" or the acronym.
EDC = re.compile(r"emirates driving comp\w*|\bEDC\b|edcad|edcabudhabi|edc student|"
                 r"الإمارات لتعليم قيادة|الامارات لتعليم قيادة|الإمارات لتعليم القيادة|الامارات لتعليم القيادة|"
                 r"ई ?डी ?सी|एमिरेट्स ड्राइविंग कंपनी|अमीरात ड्राइविंग कंपनी|ای ڈی سی|امارات ڈرائیونگ کمپنی", re.I)
YDA = re.compile(r"yas driving|\bYDA\b|أكاديمية ياس|اكاديمية ياس|ياس للقيادة|यास ड्राइविंग", re.I)
KIND = {"experience": "story", "rules": "other"}


def school_of(p: dict):
    """edc / yda / both / none, from an explicit mention only, with the words that matched."""
    text = " ".join(filter(None, [p.get("title"), p.get("caption"), p.get("profileDisplayName")]
                           + [m.get("transcript") or "" for m in p.get("media") or []]
                           + [t for m in p.get("media") or [] for t in (m.get("onScreenText") or [])]))
    hits = {name: rx.search(text) for name, rx in (("edc", EDC), ("yda", YDA))}
    found = [name for name, m in hits.items() if m]
    evidence = "; ".join(" ".join(text[max(0, m.start() - 40): m.end() + 40].split()) for m in hits.values() if m)
    return ("both" if len(found) == 2 else found[0] if found else "none"), (evidence or None)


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


def full_read(post_id: str):
    """Tags from the full-transcript read in step 2, when the post has had one."""
    path = EXTRACTIONS / f"{post_id[-6:]}.json"
    return json.loads(path.read_text()) if path.exists() else None


def normalise(saved: dict, decision: dict, searches: list, found_via) -> dict:
    p = saved["post"]
    read = full_read(p["id"])
    if read:
        # The full transcript outranks the title-and-caption judgement from step 1.
        proofs = read.get("school_proof") or []
        decision = {**decision, "kind": read["kind"], "emirate": read["emirate"],
                    "emirate_evidence": (read.get("emirate_proof") or {}).get("quote")
                                        or "never stated in the title, caption or transcript",
                    "school_override": read["school"],
                    "school_override_why": "; ".join(pr["quote"] for pr in proofs) or None}
        if read.get("spoken_language"):
            decision["language_reviewed"] = read["spoken_language"]
            decision.setdefault("language_note", "spoken language from the full-transcript read")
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
        "emirate": (decision.get("emirate") or "").lower() or None,
        "emirate_evidence": decision.get("emirate_evidence"),
        # For posts outside Abu Dhabi: why the lesson still holds there.
        "applies_in_abu_dhabi": decision.get("applies_in_abu_dhabi"),
        # A review override wins where the match is not about the creator's school.
        "school": decision.get("school_override") or school_of(p)[0],
        "school_evidence": decision.get("school_override_why") or school_of(p)[1],
        "sponsored": decision["sponsored"],
        "sponsored_why": decision["sponsored_why"],
        # True when the creator sells their own lessons or product in the post.
        "self_promotion": decision.get("self_promotion", False),
        "kind": KIND.get(decision.get("kind"), decision.get("kind")),  # story / tips / other
        "tags_from": "full transcript" if read else "title, caption and opening of the transcript",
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
    current, archived = [], []
    for post in posts:
        decision = decisions[post["id"][-6:]]
        reason = (decision.get("archive_reason")
                  or ("published before 2026" if (post["published_at"] or "") < FRESH_FROM else None)
                  or ("Oriane returned no view count" if post["views"] is None else None))
        if reason:
            archived.append({**post, "archive_reason": reason})
        else:
            current.append(post)
    dropped = [{"id_suffix": k, "reason": v["drop_reason"]} for k, v in decisions.items() if not v["keep"]]
    generated = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    notes = [
        "Only posts published from 2026-01-01 with a view count are here; the rest are in data/archive-posts.json.",
        "url and creator.url are built from Oriane's platform IDs; Oriane returns no link.",
        "emirate, sponsored, kind (story / tips / other), topics and why_kept are review judgements, each with evidence.",
        "school is edc / yda / both / none from an explicit mention; school_evidence holds the matched words.",
        "Posts outside Abu Dhabi are kept only with applies_in_abu_dhabi filled in.",
        "language.transcript is Oriane's speech label and can be wrong for Malayalam and Hinglish.",
        "Abu Dhabi YouTube posts were not in Oriane's search index: their links came from YouTube search "
        "and every field was then fetched live through Oriane (oriane.found_by = acquire).",
        "self_promotion marks instructors and channels selling their own lessons or product.",
    ]
    OUT.write_text(json.dumps({"generated_at": generated, "source": "Oriane (connect.oriane.xyz), full projection",
                               "notes": notes, "total": len(current), "dropped_after_full_fetch": dropped,
                               "posts": current}, ensure_ascii=False, indent=1))
    ARCHIVE.write_text(json.dumps({"generated_at": generated, "source": "Oriane (connect.oriane.xyz), full projection",
                                   "notes": ["Reviewed and kept, but not current: see archive_reason on each post."],
                                   "total": len(archived), "posts": archived}, ensure_ascii=False, indent=1))

    posts = current
    count = lambda key: dict(collections.Counter(key(p) for p in posts).most_common())
    dates = sorted(p["published_at"] for p in posts)
    print(f"total: {len(posts)}  | archived: {len(archived)} {dict(collections.Counter(a['archive_reason'][:28] for a in archived))}  | undecided: {len(undecided)}")
    print("2026 only:", sum(p["published_at"] >= FRESH_FROM for p in posts), "of", len(posts), "| date range:", dates[0][:10], "to", dates[-1][:10])
    print("story vs tips:", count(lambda p: p["kind"]))
    print("by school:", count(lambda p: p["school"]))
    print("by emirate:", count(lambda p: p["emirate"] or "not stated"))
    print("by platform:", count(lambda p: p["platform"]))
    print("by language:", count(lambda p: p["language"]["primary"]))
    print("abu dhabi stories:", sum(p["emirate"] == "abu dhabi" and p["kind"] == "story" for p in posts),
          "| no transcript:", sum(not p["transcript"] for p in posts),
          "| non-Abu Dhabi without applies_in_abu_dhabi:", [p["id"][-6:] for p in posts if p["emirate"] == "dubai" and not p["applies_in_abu_dhabi"]])
    print("top 5 by views:")
    for p in posts[:5]:
        print(f"  {p['views']:>9,}  @{p['creator']['handle']} ({' '.join(p['creator']['name'].split())})  {p['platform']}  {p['published_at'][:10]}  {p['kind']}  {p['emirate']}")
    print("school evidence:")
    for p in posts + archived:
        if p["school"] != "none":
            print(f"  {p['id'][-6:]} {p['school']:<4} {'ARCH' if p.get('archive_reason') else 'cur '} | {p['school_evidence'][:150]}")
