"""Check every extraction against the transcript it claims to quote.

Usage: python3 scripts/lessons/verify_extractions.py [suffix ...]   (default: all)
A quote passes only if it appears word for word (ignoring runs of whitespace)
in the source it names: a chunk (c12), the caption, the title, an on-screen
line (os) or the full transcript (full). Step ids, types and tag values are
checked against the allowed lists. Exit code 1 if anything fails.
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
EXTRACTIONS = ROOT / "data/raw/extractions"
STEPS = {"ex-check-country", "eye-test", "ex-translation", "ex-exchange", "traffic-file", "gc-theory",
         "gc-road-sessions", "gc-road-test", "licence-issue", "enrol-school", "theory", "practical",
         "yard-test", "road-test"}
FAIL_REASONS = {"mirrors", "lane_discipline", "shoulder_checks", "roundabouts", "speed_control",
                "pedestrian_priority", "hesitation", "signals", "stopping", "parking_boundary", "rolling_back",
                "gear_error", "examiner_intervention", "seatbelt_setup", "nerves", "other", None}
EMIRATES = {"abu dhabi", "dubai", "sharjah", "ajman", "ras al khaimah", "fujairah", "umm al quwain", "uae-wide", None}


def squash(text) -> str:
    return " ".join((text or "").split())


def source_text(post: dict, raw_post: dict, src: str):
    if src == "caption":
        return squash(raw_post.get("caption"))
    if src == "title":
        return squash(raw_post.get("title"))
    if src == "full":
        return squash(post["transcript"])
    if src == "os":
        return "\n".join(squash(t) for t in post["on_screen_text"])
    if src.startswith("c") and src[1:].isdigit() and int(src[1:]) < len(post["chunks"]):
        return squash(post["chunks"][int(src[1:])]["text"])
    return None


def check_quote(problems, where, post, raw_post, proof, min_len=15):
    if not isinstance(proof, dict) or "src" not in proof or "quote" not in proof:
        problems.append(f"{where}: proof needs src and quote")
        return
    text = source_text(post, raw_post, proof["src"])
    quote = squash(proof["quote"])
    if text is None:
        problems.append(f"{where}: unknown source {proof['src']!r}")
    elif not (min_len <= len(quote) <= 220):
        problems.append(f"{where}: quote is {len(quote)} characters (allowed {min_len}-220)")
    elif quote not in text:
        problems.append(f"{where}: quote not found word for word in {proof['src']}: {quote[:60]!r}")


def verify(path: pathlib.Path, transcripts: dict) -> list:
    problems = []
    try:
        data = json.loads(path.read_text())
    except json.JSONDecodeError as error:
        return [f"not valid JSON: {error}"]
    post = transcripts.get(data.get("post_id"))
    if post is None or not data["post_id"].endswith(path.stem):
        return [f"post_id {data.get('post_id')!r} does not match this file"]
    raw_post = json.loads((ROOT / f"data/raw/posts/{data['post_id']}.json").read_text())["post"]
    # Pure theory-quiz videos are tagged from the title and not read for lessons.
    if data.get("read_all_chunks") is not True and not (data.get("skipped") and not data.get("lessons")):
        problems.append("read_all_chunks must be true (or the post marked skipped, with no lessons)")
    if data.get("kind") not in ("story", "tips", "other"):
        problems.append(f"kind {data.get('kind')!r}")
    if data.get("emirate") not in EMIRATES:
        problems.append(f"emirate {data.get('emirate')!r}")
    if data.get("school") not in ("edc", "yda", "both", "none"):
        problems.append(f"school {data.get('school')!r}")
    if data.get("route") not in ("exchange", "golden-chance", "full-course", "unclear"):
        problems.append(f"route {data.get('route')!r}")
    if data.get("emirate") and data.get("emirate_proof"):
        check_quote(problems, "emirate_proof", post, raw_post, data["emirate_proof"], min_len=4)
    elif data.get("emirate"):
        problems.append("emirate set without emirate_proof")
    if data.get("school") != "none" and not data.get("school_proof"):
        problems.append("school set without school_proof")
    for i, proof in enumerate(data.get("school_proof") or []):
        check_quote(problems, f"school_proof[{i}]", post, raw_post, proof, min_len=3)
    for i, proof in enumerate(data.get("sponsor_quotes") or []):
        check_quote(problems, f"sponsor_quotes[{i}]", post, raw_post, proof, min_len=4)
    for i, lesson in enumerate(data.get("lessons") or []):
        where = f"lessons[{i}]"
        if lesson.get("step_id") not in STEPS:
            problems.append(f"{where}: step_id {lesson.get('step_id')!r}")
        if lesson.get("type") not in ("mistake", "worked"):
            problems.append(f"{where}: type {lesson.get('type')!r}")
        if lesson.get("fail_reason") not in FAIL_REASONS:
            problems.append(f"{where}: fail_reason {lesson.get('fail_reason')!r}")
        words = len((lesson.get("text") or "").split())
        if not 3 <= words < 20:
            problems.append(f"{where}: text has {words} words (must be under 20)")
        check_quote(problems, where, post, raw_post, lesson.get("proof"))
        if not (lesson.get("proof") or {}).get("quote_en"):
            problems.append(f"{where}: proof.quote_en missing")
        cost = lesson.get("cost_claim")
        if cost:
            check_quote(problems, f"{where}.cost_claim", post, raw_post, cost, min_len=4)
            # The number must be in the quoted words, so no amount is made up.
            if cost.get("aed") is not None:
                digits = "".join(ch for ch in str(cost["aed"]).split(".")[0])
                plain = "".join(ch for ch in squash(cost.get("quote")) if ch not in ", ")
                if digits not in plain and not cost.get("number_in_words"):
                    problems.append(f"{where}.cost_claim: {cost['aed']} is not in the quoted words "
                                    f"(set number_in_words true only if the amount is spelled out)")
    return problems


if __name__ == "__main__":
    transcripts = json.loads((ROOT / "data/transcripts.json").read_text())
    wanted = sys.argv[1:]
    paths = [EXTRACTIONS / f"{s}.json" for s in wanted] if wanted else sorted(EXTRACTIONS.glob("*.json"))
    failed = lessons = 0
    for path in paths:
        if not path.exists():
            print(f"{path.stem}: MISSING"); failed += 1
            continue
        problems = verify(path, transcripts)
        lessons += len(json.loads(path.read_text()).get("lessons") or []) if not problems or True else 0
        if problems:
            failed += 1
            print(f"{path.stem}: {len(problems)} problem(s)")
            for problem in problems:
                print("   -", problem)
    todo = sorted(set(t[-6:] for t in transcripts) - {p.stem for p in EXTRACTIONS.glob("*.json")})
    print(f"{len(paths) - failed}/{len(paths)} files pass, {lessons} lessons; not yet extracted: {len(todo)}")
    sys.exit(1 if failed else 0)
