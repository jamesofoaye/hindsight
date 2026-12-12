"""Step 2A: write data/transcripts.json and one plain-text reading file per post.

Source is the full-detail Oriane response saved for each post in step 1
(data/raw/posts/), which already holds the complete transcript, timestamped
chunks, on-screen text and audio fields, so nothing is fetched or paid for
again. Covers every post in data/raw-posts.json plus the first-person Abu
Dhabi stories in data/archive-posts.json.

The reading files (data/raw/extraction-input/<id suffix>.txt) number every
transcript chunk as c0, c1, ... so a lesson's quote can name the chunk it came
from and be checked word for word by verify_extractions.py.
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
RAW = ROOT / "data/raw/posts"
INPUTS = ROOT / "data/raw/extraction-input"
ON_SCREEN_SHOWN = 70  # lines shown to the reader; the full list is kept in transcripts.json


def in_scope() -> list:
    current = json.loads((ROOT / "data/raw-posts.json").read_text())["posts"]
    archive = json.loads((ROOT / "data/archive-posts.json").read_text())["posts"]
    # Archive: Abu Dhabi stories, plus stories whose emirate was not settled
    # by the title (the full transcript decides).
    stories = [p for p in archive if p["kind"] == "story" and p["emirate"] in ("abu dhabi", None)
               and p["archive_reason"] == "published before 2026"]
    return [(p, "current") for p in current] + [(p, "archive") for p in stories]


if __name__ == "__main__":
    INPUTS.mkdir(parents=True, exist_ok=True)
    transcripts = {}
    for post, where in in_scope():
        raw = json.loads((RAW / f"{post['id']}.json").read_text())["post"]
        media = raw.get("media") or []
        chunks = [{"i": i, "start": c.get("startSeconds"), "end": c.get("endSeconds"), "text": c.get("text") or ""}
                  for i, c in enumerate(c for m in media for c in (m.get("transcriptChunks") or []))]
        on_screen = list(dict.fromkeys(t for m in media for t in (m.get("onScreenText") or [])))
        transcripts[post["id"]] = {
            "set": where,
            "url": post["url"], "platform": post["platform"], "creator_handle": post["creator"]["handle"],
            "published": post["published_at"], "duration_seconds": post["duration_seconds"],
            "language": {"caption": raw.get("captionLanguage"),
                         "transcript": list(dict.fromkeys(m["transcriptLanguage"] for m in media if m.get("transcriptLanguage")))},
            "has_transcript": bool(post["transcript"]),
            "transcript": post["transcript"],
            "chunks": chunks,
            "on_screen_text": on_screen,
            # Oriane returns no audio summary; these are the audio fields it does return.
            "audio": {"title": raw.get("audioTitle"), "author": raw.get("audioAuthor"), "type": raw.get("audioType"),
                      "copyrighted": raw.get("audioCopyrighted"), "platform_id": raw.get("audioPlatformId")},
            "visual_tags": [t for m in media for t in (m.get("tags") or [])],
            "oriane_refreshed_at": raw.get("updatedAt"),
        }
        lines = [
            f"POST {post['id']} | set={where} | {post['platform']} | @{post['creator']['handle']} | "
            f"published {post['published_at'][:10]} | views {post['views']} | Oriane speech label {transcripts[post['id']]['language']['transcript']}",
            f"CURRENT TAGS: kind={post['kind']} school={post['school']} emirate={post['emirate']}",
            f"TITLE: {post['title'] or ''}",
            "CAPTION: " + " ".join((post["caption"] or "").split()),
            f"ON-SCREEN TEXT ({len(on_screen)} lines, first {ON_SCREEN_SHOWN} of 4+ characters shown):",
        ]
        lines += ["os: " + " ".join(t.split()) for t in [t for t in on_screen if len(t.strip()) >= 4][:ON_SCREEN_SHOWN]]
        lines.append(f"TRANSCRIPT CHUNKS ({len(chunks)}):" if chunks else "TRANSCRIPT (no timestamped chunks):")
        if chunks:
            lines += [f"c{c['i']} [{c['start']}-{c['end']}] {' '.join(c['text'].split())}" for c in chunks]
        elif post["transcript"]:
            lines.append("full: " + " ".join(post["transcript"].split()))
        (INPUTS / f"{post['id'][-6:]}.txt").write_text("\n".join(lines) + "\n")
    (ROOT / "data/transcripts.json").write_text(json.dumps(transcripts, ensure_ascii=False, indent=1))
    with_speech = sum(t["has_transcript"] for t in transcripts.values())
    print(f"{len(transcripts)} posts written to data/transcripts.json "
          f"({sum(t['set'] == 'current' for t in transcripts.values())} current, "
          f"{sum(t['set'] == 'archive' for t in transcripts.values())} archive); "
          f"{with_speech} have speech, {sum(bool(t['chunks']) for t in transcripts.values())} have timestamped chunks, "
          f"{sum(bool(t['on_screen_text']) for t in transcripts.values())} have on-screen text")
