"""Shortlist candidates for manual review by simple caption signals.

A post is shortlisted when its caption, title or hashtags mention driving or a
licence AND carry a sign of personal experience or of the test process. This
only decides what a person reads next; it never keeps or drops a post itself.
"""
import json
import re
import sys

import oriane
from review import JOB_AD, SHORT, one_line

DRIVING = re.compile(
    r"driv|licen[cs]e|lisensya|\brta\b|رخص|ليسن|سواق|قيادة|لائسنس|ڈرائیونگ|"
    r"लाइसेंस|ड्राइविंग|ലൈസൻസ്|ഡ്രൈവ|ලයිසන්|உரிமம்|லைசென்ஸ்", re.I)
SIGNAL = re.compile(
    r"experience|passed|pass |failed|\bfail|finally|got my|first attempt|attempt|"
    r"journey|storytime|alhamdulillah|wish me luck|road test|parking|theory|"
    r"assessment|yard|golden chance|instructor|classes|lesson|how much|cost|"
    r"\baed\b|dhs|dirham|steps|how to|tips|mistake|test|exam|learn|"
    r"نجح|رسب|فحص|اختبار|تجربت|حصلت|الفرصة الذهبية|مل گیا|پاس|ٹیسٹ|"
    r"टेस्ट|पास|മിൽ|കിട്ടി|ടെസ്റ്റ്|nakapasa|pumasa|pasado", re.I)
INSTITUTIONS = set("""edcabudhabi ecodriveuae galadarimotordrivingcentre excellence.driving
policybazaaruae drivedubai alnassirdrivingschoolmus moiuae ajmanpoliceghq emirates_news
10tenlabs skypalaceglobal gloria_international anywherejobs_ tradebani
physio_jobs_exam_preparation abudhabi24seven kmtradinguae deepakrajgirinpl tharickhr
dubaiexpress.in tuhadaludhianaa lovindubai lovinabudhabi khaleejtimes manoramanews
alainsports alainsportsofficial abudhabinews legallyyoursdubai luxurysts""".split())

if __name__ == "__main__":
    width = int(sys.argv[1]) if len(sys.argv) > 1 else 110
    entries = json.loads((oriane.ROOT / "data/raw/candidates.json").read_text()).values()
    shown = []
    for e in entries:
        row = e["row"]
        text = " ".join(filter(None, [row.get("title"), row.get("caption"),
                                      " ".join(row.get("hashtags") or [])]))
        if row["profileHandle"] in INSTITUTIONS or JOB_AD.search(text):
            continue
        if DRIVING.search(text) and SIGNAL.search(text):
            shown.append(e)
    shown.sort(key=lambda e: (e["row"]["profileHandle"], -(e["row"]["viewsCount"] or 0)))
    print(f"# {len(shown)} shortlisted of {len(entries)}")
    for e in shown:
        row = e["row"]
        dur = (row.get("media") or [{}])[0].get("duration")
        title = f"[{one_line(row.get('title'), 50)}] " if row.get("title") else ""
        print(f"{row['id'][-6:]} {SHORT[row['platform']]} @{row['profileHandle']} "
              f"v={row['viewsCount']} {(row['publishedAt'] or '')[:7]} {row['format'][:3]}"
              f"{'' if dur is None else f' {dur:.0f}s'} {','.join(f[:3] for f in e['fields'])} | "
              f"{title}{one_line(row.get('caption'), width)}")
