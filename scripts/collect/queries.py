"""The Oriane searches for step 1 (collect).

Shape of every query: a licence-process phrase in one field, AND a UAE signal
anywhere (caption, speech, on-screen text, hashtags, or Oriane's location
country code). Each field gets its own named group, so `matchedQueries` on a
result says where the phrase was found (caption / said / onscreen / hashtag)
and review can tell a caption match from a speech-only match.

Exact phrases are used because Oriane's fuzzy match only needs the words to
appear somewhere in a long caption, which returned job ads and news stories.

The first Abu Dhabi-only version of these searches matched 91 posts, almost
all noise (shops "near Emirates Driving School", F1, job ads). Oriane holds
only ~1,500 captions worldwide with "driving licence/license" in them, so the
searches are UAE-wide and the emirate is recorded per post instead.
"""
from __future__ import annotations


def exact(phrases: list[str]) -> dict:
    return {"includesExactly": {"values": phrases}}


def fuzzy(stems: list[str]) -> dict:
    return {"includesFuzzy": {"values": stems, "operator": "or"}}


def place_group(phrases: list[str], hashtag_stems: list[str]) -> dict:
    """UAE signal anywhere. At an "or" level each filter is its own alternative."""
    return {"operator": "or", "filters": {
        "caption": exact(phrases),
        "transcript": exact(phrases),
        "onScreenText": exact(phrases),
        "hashtags": fuzzy(hashtag_stems),
        "locationCountryCode": {"includes": ["AE"]},
    }}


def by_field(phrases: list[str], place: dict, hashtag_stems: list[str] | None = None,
             context: dict | None = None) -> dict:
    """`phrases` in one field AND `place` (AND `context` when given), per field."""
    extra = [place] + ([context] if context else [])
    groups = [
        {"name": name, "operator": "and", "filters": {field: exact(phrases)},
         "queries": extra}
        for name, field in (("caption", "caption"), ("said", "transcript"),
                            ("onscreen", "onScreenText"))
    ]
    if hashtag_stems:
        groups.append({"name": "hashtag", "operator": "and",
                       "filters": {"hashtags": fuzzy(hashtag_stems)}, "queries": extra})
    return {"operator": "or", "queries": groups}


def anywhere(phrases: list[str]) -> dict:
    return {"operator": "or", "filters": {
        "caption": exact(phrases), "transcript": exact(phrases),
        "onScreenText": exact(phrases)}}


UAE = place_group(
    ["uae", "u.a.e", "dubai", "abu dhabi", "abudhabi", "sharjah", "ajman", "al ain",
     "ras al khaimah", "fujairah", "mussafah", "emirates driving"],
    ["uae", "dubai", "abudhabi", "sharjah"])
UAE_AR = place_group(
    ["الإمارات", "الامارات", "أبوظبي", "ابوظبي", "أبو ظبي", "ابو ظبي", "دبي",
     "الشارقة", "العين", "uae", "abu dhabi", "dubai"],
    ["uae", "abudhabi", "dubai", "الامارات", "ابوظبي"])
UAE_SOUTH_ASIA = place_group(
    ["अबू धाबी", "अबूधाबी", "आबू धाबी", "यूएई", "दुबई",
     "ابوظہبی", "ابو ظہبی", "ابوظبی", "ابو ظبی", "دبئی", "متحدہ عرب امارات",
     "അബുദാബി", "അബൂദാബി", "യുഎഇ", "ദുബായ്", "ദുബൈ",
     "uae", "abu dhabi", "abudhabi", "dubai", "sharjah"],
    ["uae", "abudhabi", "dubai", "sharjah"])

# Words that tie an ambiguous phrase ("road test", "golden chance", "EDC") to
# learning to drive rather than car reviews, raffles or the music festival.
DRIVING_CONTEXT = anywhere([
    "licence", "license", "driving school", "driving test", "driving class",
    "driving classes", "driving lessons", "driving instructor", "instructor",
    "learner", "rta", "driving institute", "driving academy", "driving center",
    "driving centre"])

LICENCE_PHRASES = [
    "driving licence", "driving license", "driver's license", "drivers license",
    "driver license", "driving test", "driving school", "driving lessons",
    "driving classes", "driving class", "driving instructor", "learning to drive",
    "uae license", "uae licence", "dubai license", "dubai licence",
]
LICENCE_HASHTAGS = [
    "drivinglicense", "drivinglicence", "drivingtest", "drivingschool",
    "uaedrivinglicense", "dubaidrivinglicense", "abudhabidrivinglicense",
    "uaedrivinglicence", "dubaidrivingschool", "rtadrivingtest", "drivinginstructor",
]

QUERIES: dict[str, dict] = {
    "20_licence_uae": by_field(LICENCE_PHRASES, UAE, LICENCE_HASHTAGS),
    "21_edc_yas_named_schools": by_field([
        "emirates driving company", "emirates driving", "edc mussafah", "edc abu dhabi",
        "edc smart yard", "yas driving academy", "yas driving", "emirates driving institute",
        "belhasa driving", "galadari driving", "dubai driving center", "eco drive",
        "ecodrive", "excellence driving", "sharjah driving institute", "al ahli driving",
        "bin yaber", "drive dubai", "first driving", "emirates driving school",
    ], UAE, ["emiratesdriving", "edcabudhabi", "yasdriving", "belhasadriving",
             "galadaridriving", "ecodrive", "excellencedriving"], context=DRIVING_CONTEXT),
    "22_edc_bare": by_field(["edc"], place_group(
        ["abu dhabi", "abudhabi", "mussafah", "al ain"], ["abudhabi"]),
        context=DRIVING_CONTEXT),
    "23_golden_chance": by_field(["golden chance", "golden opportunity"], UAE,
                                 ["goldenchance"], context=DRIVING_CONTEXT),
    "24_tests": by_field([
        "theory test", "theory exam", "theory class", "theory classes", "signal test",
        "yard test", "parking test", "smart yard", "garage parking", "parallel parking",
        "hill test", "internal test", "assessment test", "road test", "final road test",
        "final test", "rta test", "rta road test", "rta parking test", "rta theory",
        "retest", "failed my driving", "passed my driving",
    ], UAE, ["theorytest", "parkingtest", "yardtest", "smartyard", "roadtest", "rtatest"],
        context=DRIVING_CONTEXT),
    "25_female_instructor": by_field([
        "female instructor", "female driving instructor", "lady instructor",
        "lady driving instructor", "women driving instructor", "female trainer",
        "lady trainer", "lady driver", "female driving",
    ], UAE, ["femaleinstructor", "ladyinstructor"], context=DRIVING_CONTEXT),
    "26_foreign_licence_exchange": by_field([
        "license exchange", "licence exchange", "exchange your license",
        "exchange your licence", "exchange my license", "exchange my licence",
        "convert your license", "convert your licence", "license conversion",
        "licence conversion", "convert my license", "convert my licence",
        "transfer your license", "transfer your licence", "license transfer",
        "foreign license", "foreign licence", "international license",
        "international licence", "home country license", "exchanging your",
    ], UAE, ["licenseexchange", "licenceexchange"], context=DRIVING_CONTEXT),
    "27_ar_licence": by_field([
        "رخصة القيادة", "رخصة قيادة", "رخصة السواقة", "رخصة سواقة", "رخصة السياقة",
        "الليسن", "ليسن", "الفرصة الذهبية", "اختبار الطريق", "فحص الطريق",
        "فحص الشارع", "اختبار الشارع", "امتحان الطريق", "اختبار القيادة",
        "فحص السواقة", "مدرسة القيادة", "تعليم القيادة", "تعليم السواقة",
    ], UAE_AR, ["رخصة_القيادة", "الفرصة_الذهبية", "تعليم_القيادة"]),
    "28_hi_ur_ml_licence": by_field([
        "ड्राइविंग लाइसेंस", "ड्राइविंग लाइसेन्स", "ड्राइविंग टेस्ट", "गोल्डन चांस",
        "ڈرائیونگ لائسنس", "ڈرائیونگ لائسینس", "ڈرائیونگ ٹیسٹ", "گولڈن چانس",
        "ഡ്രൈവിംഗ് ലൈസൻസ്", "ഡ്രൈവിങ് ലൈസൻസ്", "ഡ്രൈവിംഗ് ടെസ്റ്റ്", "ലൈസൻസ്",
    ], UAE_SOUTH_ASIA),
    "29_tl_licence": by_field(["lisensya", "driving lisensya", "lisensya sa dubai"], UAE),
}


# --- Round 2: first-person Abu Dhabi stories from 2026, and anything on Yas ---
ABU_DHABI = {"operator": "or", "filters": {
    "caption": exact(["abu dhabi", "abudhabi", "mussafah", "musaffah", "al ain", "yas driving",
                      "emirates driving company", "أبوظبي", "ابوظبي", "أبو ظبي", "ابو ظبي"]),
    "transcript": exact(["abu dhabi", "mussafah", "al ain", "yas driving academy",
                         "emirates driving company", "أبوظبي", "ابوظبي", "أبو ظبي", "ابو ظبي"]),
    "onScreenText": exact(["abu dhabi", "abudhabi", "mussafah", "yas driving", "emirates driving company"]),
    "hashtags": fuzzy(["abudhabi", "ابوظبي"]),
    "locationCity": exact(["abu dhabi", "al ain"]),
}}
STORY_PHRASES = [
    "passed my driving test", "failed my driving test", "passed my road test", "failed my road test",
    "failed the road test", "passed the road test", "got my license", "got my licence",
    "got my driving license", "got my driving licence", "my driving license", "my driving licence",
    "license journey", "licence journey", "driving journey", "my driving test", "my road test",
    "golden chance", "driving license", "driving licence", "road test", "parking test", "theory test",
    "تجربتي", "رخصة القيادة", "رخصة السواقة", "الليسن", "الفرصة الذهبية", "اختبار الطريق",
]


def since_2026(query: dict) -> dict:
    """Limit every named field group to posts published from 1 January 2026."""
    for group in query["queries"]:
        group["filters"]["publishedAt"] = {"after": "2026-01-01"}
    return query


QUERIES["30_abu_dhabi_stories_2026"] = since_2026(by_field(STORY_PHRASES, ABU_DHABI))
QUERIES["31_yas_driving_academy"] = {"operator": "or", "filters": {
    "caption": exact(["yas driving academy", "yas driving school", "yas driving", "yda.ae"]),
    "transcript": exact(["yas driving academy", "yas driving school", "yas driving"]),
    "onScreenText": exact(["yas driving academy", "yas driving school", "yas driving"]),
    # No hashtag or mention filter: a fuzzy "yda_ae" matched 12,000 unrelated posts.
}}
