"""Step 2B: build data/lessons.json (see data/SCHEMA.md).

Usage:
  python3 scripts/lessons/build_lessons.py --list    print every extracted lesson, for merging
  python3 scripts/lessons/build_lessons.py           build, check and print the summary

Every per-post lesson in data/raw/extractions/ must be accounted for in
merge.py: either as a member of a merged lesson or in DROPPED with a reason.
The build stops if one is missing, so no lesson is silently lost or invented.
"""
import datetime
import json
import pathlib
import sys

import guide

ROOT = pathlib.Path(__file__).resolve().parents[2]
EXTRACTIONS = ROOT / "data/raw/extractions"
FRESH_FROM = "2026-01-01"
TEST_STEPS = ("yard-test", "road-test", "gc-road-test")


def load():
    posts = {}
    for name, where in (("raw-posts.json", "current"), ("archive-posts.json", "archive")):
        for post in json.loads((ROOT / "data" / name).read_text())["posts"]:
            posts[post["id"]] = {**post, "set": where}
    transcripts = json.loads((ROOT / "data/transcripts.json").read_text())
    reads = {}
    for path in sorted(EXTRACTIONS.glob("*.json")):
        read = json.loads(path.read_text())
        if read["post_id"] in posts and not read.get("skipped"):
            reads[path.stem] = read
    return posts, transcripts, reads


def timestamp_of(transcript: dict, src: str):
    if src.startswith("c") and src[1:].isdigit():
        return transcript["chunks"][int(src[1:])]["start"]
    return None


SOURCE_NAME = {"caption": "caption", "title": "title", "os": "on-screen text", "full": "speech"}


def list_lessons(reads: dict, posts: dict) -> None:
    for suffix, read in reads.items():
        post = posts[read["post_id"]]
        print(f"## {suffix} {post['set'][:3]} {post['published_at'][:7]} @{post['creator']['handle'][:20]} "
              f"v={post['views']} {read['kind']} {read['emirate']} {read['school']} route={read['route']} "
              f"lang={read.get('spoken_language')} q={read['transcript_quality']}")
        for i, lesson in enumerate(read["lessons"]):
            cost = lesson.get("cost_claim") or {}
            extra = "".join([f" [{lesson['fail_reason']}]" if lesson.get("fail_reason") else "",
                             f" [AED {cost.get('aed')}: {cost.get('for')}]" if cost else "",
                             f" [CONFLICT: {lesson['guide_conflict']}]" if lesson.get("guide_conflict") else ""])
            print(f"{suffix}#{i} {lesson['step_id']} {lesson['type'][0].upper()} | {lesson['text']}{extra}")


def build(posts: dict, transcripts: dict, reads: dict) -> dict:
    from merge import DROPPED, MERGED

    refs = {f"{suffix}#{i}": (suffix, lesson) for suffix, read in reads.items()
            for i, lesson in enumerate(read["lessons"])}
    used = [ref for merged in MERGED for ref in merged["members"]]
    problems = [f"unknown member {ref}" for ref in used + list(DROPPED) if ref not in refs]
    problems += [f"{ref} is in two merged lessons" for ref in set(used) if used.count(ref) > 1]
    problems += [f"not merged or dropped: {ref} | {refs[ref][1]['text']}" for ref in refs
                 if ref not in used and ref not in DROPPED]
    step_order = {s["id"]: s["order"] for s in guide.STEPS}

    lessons = []
    for merged in MERGED:
        members = []
        for ref in merged["members"]:
            if ref not in refs:
                continue
            suffix, lesson = refs[ref]
            read = reads[suffix]
            post = posts[read["post_id"]]
            members.append({"ref": ref, "lesson": lesson, "post": post, "read": read})
        if not members and not merged.get("seed"):
            problems.append(f"{merged['key']}: no members and not a guide seed")
        backing = {m["post"]["id"]: m["post"] for m in members}.values()
        creators = sorted({p["creator"]["handle"] for p in backing})
        newest = max((p["published_at"] for p in backing), default=None)

        # Proof: different creators first, then most views, then newest.
        ranked = sorted(members, key=lambda m: (-(m["post"]["views"] or 0), m["post"]["published_at"]), reverse=False)
        ranked.sort(key=lambda m: (-(m["post"]["views"] or 0), [-ord(c) for c in m["post"]["published_at"]]))
        chosen, seen = [], set()
        for m in ranked:
            if m["post"]["creator"]["handle"] not in seen:
                chosen.append(m)
                seen.add(m["post"]["creator"]["handle"])
        chosen += [m for m in ranked if m not in chosen]
        # Same three proofs, but ones that can be played in place come first, so
        # the app never opens a lesson on a video its creator has blocked from embedding.
        embeds_allowed = json.loads((ROOT / "data/embeds.json").read_text())["posts"]
        chosen = sorted(chosen[:3], key=lambda m: not embeds_allowed[m["post"]["id"]]["allowed"])
        proof = [{"post_id": m["post"]["id"], "creator_handle": m["post"]["creator"]["handle"],
                  "quote": m["lesson"]["proof"]["quote"], "quote_en": m["lesson"]["proof"]["quote_en"],
                  "timestamp": timestamp_of(transcripts[m["post"]["id"]], m["lesson"]["proof"]["src"]),
                  "source": SOURCE_NAME.get(m["lesson"]["proof"]["src"], "speech")} for m in chosen[:3]]

        # One amount a creator actually said: current posts first, then newest.
        costly = sorted((m for m in members if m["lesson"].get("cost_claim")),
                        key=lambda m: (m["lesson"]["cost_claim"].get("aed") is None, m["post"]["set"] != "current",
                                       [-ord(c) for c in m["post"]["published_at"]]))
        cost_claim = None
        if costly and merged.get("show_cost", True):
            m, c = costly[0], costly[0]["lesson"]["cost_claim"]
            cost_claim = {"aed": c.get("aed"), "for": c.get("for"), "creator_handle": m["post"]["creator"]["handle"],
                          "post_id": m["post"]["id"], "quote": c.get("quote")}

        source = "guide" if not members else ("both" if merged.get("seed") else "creators")
        text = merged["text"]
        prefix = "Guide:" if source == "guide" else "Creators say"
        if not text.startswith(prefix):
            problems.append(f"{merged['key']}: text must start with {prefix!r}")
        if len(text.split()) >= 20:
            problems.append(f"{merged['key']}: text has {len(text.split())} words (must be under 20)")
        if bool(merged.get("contradicts_guide")) != bool(merged.get("versus")):
            problems.append(f"{merged['key']}: versus must be set exactly when contradicts_guide is")
        if merged["step_id"] not in step_order or merged["type"] not in ("mistake", "worked"):
            problems.append(f"{merged['key']}: bad step_id or type")
        lessons.append({
            "key": merged["key"], "step_id": merged["step_id"], "type": merged["type"], "text": text,
            "do_instead": merged.get("do_instead"), "cost_claim": cost_claim,
            "creators": len(creators), "views": sum(p["views"] or 0 for p in backing), "newest": (newest or "")[:10] or None,
            "languages": sorted({m["read"].get("spoken_language") or m["post"]["language"]["primary"]
                                 for m in members} - {None}),
            "source": source, "fail_reason": merged.get("fail_reason"),
            "also_steps": merged.get("also_steps") or [],
            "after_fail": bool(merged.get("after_fail")),
            "versus": merged.get("versus"),
            "flags": {
                "stale": bool(newest) and newest < FRESH_FROM,
                "single_source": len(creators) <= 1,
                "sponsored": bool(members) and all(p["sponsored"] == "true" or p.get("self_promotion") for p in backing),
                "contradicts_guide": bool(merged.get("contradicts_guide")),
            },
            "guide_note": merged.get("guide_note"),
            "proof": proof,
        })
    if problems:
        print("\n".join(problems))
        raise SystemExit(f"{len(problems)} problem(s); lessons.json not written")

    lessons.sort(key=lambda l: (step_order[l["step_id"]], -l["creators"], -l["views"]))
    for i, lesson in enumerate(lessons, 1):
        lesson["id"] = f"L{i:02d}"
    lessons = [{"id": l["id"], **{k: v for k, v in l.items() if k not in ("id", "key")}} for l in lessons]

    reasons = sorted((l for l in lessons if l["step_id"] in TEST_STEPS and l["fail_reason"]),
                     key=lambda l: (-l["creators"], -l["views"]))
    lesson_count = {}
    for l in lessons:
        for pid in {p["post_id"] for p in l["proof"]}:
            lesson_count[pid] = lesson_count.get(pid, 0) + 1
    embeds = json.loads((ROOT / "data/embeds.json").read_text())["posts"]
    used_posts = [posts[read["post_id"]] for read in reads.values()]
    used_posts.sort(key=lambda p: (p["set"] != "current", -(p["views"] or 0)))
    out_posts = [{
        "id": p["id"], "url": p["url"], "platform": p["platform"], "creator_handle": p["creator"]["handle"],
        "creator_name": " ".join((p["creator"]["name"] or "").split()), "creator_url": p["creator"]["url"],
        "views": p["views"], "published": p["published_at"][:10], "language": p["language"]["primary"],
        "emirate": p["emirate"], "school": p["school"], "kind": p["kind"], "sponsored": p["sponsored"],
        "set": p["set"], "self_promotion": p.get("self_promotion", False), "title": p["title"],
        "applies_in_abu_dhabi": p.get("applies_in_abu_dhabi"), "proof_in_lessons": lesson_count.get(p["id"], 0),
        # For playing the video in place: links only, nothing is downloaded.
        "thumbnail_url": embeds[p["id"]].get("poster_url") or p.get("thumbnail_url"),
        "oriane_thumbnail_url": p.get("thumbnail_url"), "creator_picture_url": p["creator"].get("picture_url"),
        "duration_seconds": p.get("duration_seconds"), "platform_type": p.get("platform_type"),
        "embed": embeds[p["id"]],
    } for p in used_posts]
    dates = sorted(p["published"] for p in out_posts)
    return {
        "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
        "totals": {"posts": len(out_posts), "creators": len({p["creator_handle"] for p in out_posts}),
                   "views": sum(p["views"] or 0 for p in out_posts), "from": dates[0], "to": dates[-1]},
        "routes": guide.ROUTES,
        "steps": [{"id": s["id"], "order": s["order"], "title": s["title"],
                   "routes": [r["id"] for r in guide.ROUTES if s["id"] in r["step_ids"]],
                   "official_url": s["official_url"], "status": s["status"]} for s in guide.STEPS],
        "guide": {"source": guide.GUIDE_SOURCE, "costs_label": "guide estimate", "costs": guide.COSTS,
                  "rule_2027": {"label": guide.RULE_2027, "pass_mark_percent": 75,
                                "automatic_fails": guide.RULE_2027_AUTOMATIC_FAILS},
                  "examiners_mark": guide.EXAMINERS_MARK},
        "posts": out_posts,
        "lessons": lessons,
        "why_people_fail": [{"lesson_id": l["id"], "rank": i} for i, l in enumerate(reasons, 1)],
    }


def summary(data: dict) -> None:
    lessons = {l["id"]: l for l in data["lessons"]}
    print("totals:", data["totals"], "| lessons:", len(lessons))
    for route in data["routes"]:
        print(f"\n{route['title']} ({route['duration']}):")
        for step_id in route["step_ids"]:
            mine = [l for l in lessons.values() if l["step_id"] == step_id]
            also = [l for l in lessons.values() if step_id in l["also_steps"]]
            print(f"  {step_id:<17} {len(mine):>2} lessons ({sum(l['source'] != 'guide' for l in mine)} creator-backed)"
                  + (f", plus {len(also)} shared from other steps" if also else ""))
    flags = lambda l: ",".join(k for k, v in l["flags"].items() if v) or "-"
    line = lambda l: (f"{l['id']} [{l['step_id']}] {l['creators']} creators, {l['views']:,} views, newest {l['newest']}, "
                      f"flags: {flags(l)}\n      {l['text']}")
    print("\nTop 10 lessons (creators, then views):")
    for l in sorted(lessons.values(), key=lambda l: (-l["creators"], -l["views"]))[:10]:
        print("  " + line(l))
    print("\nTop 5 reasons people fail:")
    for row in data["why_people_fail"][:5]:
        print(f"  {row['rank']}. " + line(lessons[row["lesson_id"]]))
    print("\ncontradicts_guide:")
    for l in lessons.values():
        if l["flags"]["contradicts_guide"]:
            print("  " + line(l) + f"\n      guide: {l['guide_note']}")
    count = lambda key: sum(1 for l in lessons.values() if l["flags"][key])
    print(f"\nflags: stale {count('stale')}, single_source {count('single_source')}, sponsored {count('sponsored')}, "
          f"contradicts_guide {count('contradicts_guide')} | guide-only lessons: "
          f"{sum(l['source'] == 'guide' for l in lessons.values())} | with a cost claim: "
          f"{sum(bool(l['cost_claim']) for l in lessons.values())} | proofs with a timestamp: "
          f"{sum(p['timestamp'] is not None for l in lessons.values() for p in l['proof'])} of "
          f"{sum(len(l['proof']) for l in lessons.values())}")


if __name__ == "__main__":
    sys.path.insert(0, str(pathlib.Path(__file__).parent))
    all_posts, all_transcripts, all_reads = load()
    if "--list" in sys.argv:
        list_lessons(all_reads, all_posts)
    else:
        result = build(all_posts, all_transcripts, all_reads)
        (ROOT / "data/lessons.json").write_text(json.dumps(result, ensure_ascii=False, indent=1))
        summary(result)
