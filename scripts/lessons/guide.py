"""Ground truth for step 2: the DrivingInstructor.ae guide (February 2026).

Routes, step ids, cost estimates and seed lessons were supplied by James from
that guide and are used exactly as given. Nothing here comes from a creator.
The only links used are the two official pages below.
"""
GUIDE_SOURCE = "DrivingInstructor.ae guide, February 2026"
# James gave .../transportation/get-a-driving-licence, which now returns 404. This
# is the same page ("Getting a driving licence") at its current address on u.ae.
U_AE = "https://u.ae/en/information-and-services/transportation/driving-and-licensing/get-a-driving-licence"
AD_MOBILITY = "https://admobility.gov.ae/en/driver-licensing-services"
RULE_2027 = "Federal rule from 1 Jan 2027 (Cabinet Resolution 174/2026); Abu Dhabi procedures to be confirmed"

ROUTES = [
    {"id": "exchange", "title": "Exchange", "who": "Licence from one of the 55 listed countries",
     "duration": "same day", "cost_estimate_aed": {"min": 700, "max": 900},
     "step_ids": ["ex-check-country", "eye-test", "ex-translation", "ex-exchange"], "note": None},
    {"id": "golden-chance", "title": "Golden Chance",
     "who": "Any valid licence from a country that is not on the exchange list (not only 10 countries)",
     "duration": "2-4 weeks", "cost_estimate_aed": {"min": 2500, "max": 4500},
     "step_ids": ["eye-test", "traffic-file", "gc-theory", "gc-road-sessions", "gc-road-test", "licence-issue"],
     "note": "One road test attempt and no yard training. A fail means the full course, plus 1-2 months."},
    {"id": "full-course", "title": "Full course", "who": "No licence, or a failed Golden Chance",
     "duration": "3-6 months", "cost_estimate_aed": {"min": 5400, "max": 7500},
     "step_ids": ["eye-test", "traffic-file", "enrol-school", "theory", "practical", "yard-test", "road-test",
                  "licence-issue"],
     "note": "Practical minimum: 13 lessons at YDA, 19 at EDC."},
]

# order is global, so sorting a route's steps by it gives that route's sequence.
# status: "confirmed" = as in the guide; "changes-2027" = touched by the federal
# rule from 1 Jan 2027, with Abu Dhabi procedures still to be confirmed.
STEPS = [
    {"id": "ex-check-country", "order": 1, "title": "Check your licence can be exchanged", "official_url": U_AE, "status": "confirmed"},
    {"id": "eye-test", "order": 2, "title": "Eye test", "official_url": AD_MOBILITY, "status": "confirmed"},
    {"id": "ex-translation", "order": 3, "title": "Translate your licence", "official_url": U_AE, "status": "confirmed"},
    {"id": "ex-exchange", "order": 4, "title": "Exchange the licence", "official_url": AD_MOBILITY, "status": "confirmed"},
    {"id": "traffic-file", "order": 5, "title": "Open your traffic file in TAMM", "official_url": AD_MOBILITY, "status": "confirmed"},
    {"id": "enrol-school", "order": 6, "title": "Enrol at EDC or YDA", "official_url": U_AE, "status": "confirmed"},
    {"id": "gc-theory", "order": 7, "title": "Theory class and test (Golden Chance)", "official_url": U_AE, "status": "changes-2027"},
    {"id": "theory", "order": 8, "title": "Theory classes and test", "official_url": U_AE, "status": "changes-2027"},
    {"id": "gc-road-sessions", "order": 9, "title": "Six road sessions", "official_url": U_AE, "status": "confirmed"},
    {"id": "practical", "order": 10, "title": "Practical lessons", "official_url": U_AE, "status": "confirmed"},
    {"id": "yard-test", "order": 11, "title": "Yard test", "official_url": AD_MOBILITY, "status": "changes-2027"},
    {"id": "gc-road-test", "order": 12, "title": "Road test, one attempt (Golden Chance)", "official_url": AD_MOBILITY, "status": "changes-2027"},
    {"id": "road-test", "order": 13, "title": "Road test", "official_url": AD_MOBILITY, "status": "changes-2027"},
    {"id": "licence-issue", "order": 14, "title": "Licence issued", "official_url": AD_MOBILITY, "status": "confirmed"},
]

# AED, all "guide estimate". step_ids lists every step the cost is shown on: the
# Golden Chance steps share the guide's theory, permit and road test figures.
COSTS = [
    {"item": "Eye test", "step_id": "eye-test", "step_ids": ["eye-test"], "aed": "100"},
    {"item": "Traffic file", "step_id": "traffic-file", "step_ids": ["traffic-file"], "aed": "200"},
    {"item": "Theory", "step_id": "theory", "step_ids": ["theory", "gc-theory"], "aed": "819 (YDA) / 1,019 (EDC)"},
    {"item": "Practical", "step_id": "practical", "step_ids": ["practical"], "aed": "from 1,774.50 (YDA) / 2,982-4,032 (EDC)"},
    {"item": "Learner permit", "step_id": "practical", "step_ids": ["practical", "gc-road-sessions"], "aed": "100"},
    {"item": "Road test", "step_id": "road-test", "step_ids": ["road-test", "gc-road-test"], "aed": "200"},
    {"item": "Licence", "step_id": "licence-issue", "step_ids": ["licence-issue"], "aed": "100 (under 21) or 300 (21+)"},
    {"item": "Exchange", "step_id": "ex-exchange", "step_ids": ["ex-exchange"], "aed": "600"},
    {"item": "Translation", "step_id": "ex-translation", "step_ids": ["ex-translation", "traffic-file"], "aed": "150-200"},
]

RULE_2027_AUTOMATIC_FAILS = ["touching boundaries", "rolling back", "gear error", "not stopping where told",
                             "breaking signals", "examiner intervention"]
EXAMINERS_MARK = ["mirrors", "lane discipline", "shoulder checks", "roundabouts", "speed control",
                  "pedestrian priority"]
