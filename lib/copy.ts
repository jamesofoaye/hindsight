// Every user-facing string lives here so the UI can be translated later.
export const copy = {
  siteName: "Hindsight",
  tagline: "Their hindsight, your foresight.",
  heroKicker: "Abu Dhabi driving licence",
  heroIntro:
    "Lessons from people who have already been through it, with the posts to prove it.",
  nav: { routes: "Routes", whyFail: "Why people fail" },
  banner2027: (passMark: number) =>
    `Federal rule from 1 Jan 2027: ${passMark}% pass mark and automatic fails. Abu Dhabi procedures to be confirmed.`,
  footer: {
    before: "Built with ",
    oriane: "Oriane",
    after: " data. Not official advice; check TAMM and your school.",
    orianeUrl: "https://www.oriane.xyz/",
  },
  meta: {
    defaultTitle: "Hindsight: Abu Dhabi driving licence, from people who did it",
    description: (creators: number, posts: number, views: string) =>
      `Lessons from ${creators} creators who have been through the Abu Dhabi driving licence, with the posts to prove it. ${posts} posts, ${views} views.`,
    ogAlt: "Hindsight: lessons from people who have been through the Abu Dhabi driving licence",
    notFoundTitle: "Page not found",
  },
  stats: {
    posts: "Posts read",
    creators: "Creators",
    views: "Views",
    published: "Published",
    sources: (current: number, archive: number) =>
      `${current} posts from 2026 are the main source. ${archive} older stories back them up, and lessons that rest only on those are marked stale.`,
  },
  external: {
    newTab: " (opens in a new tab)",
  },
  platforms: {
    youtube: "YouTube",
    instagram: "Instagram",
    tiktok: "TikTok",
  } as Record<string, string>,
  routes: {
    heading: "Which route are you on?",
    guideEstimate: (duration: string, min: string, max: string, label: string) =>
      `${duration} · AED ${min}–${max} ${label}`,
    stepsLessons: (steps: number, lessons: number) =>
      `${steps} ${steps === 1 ? "step" : "steps"} · ${lessons} ${lessons === 1 ? "lesson" : "lessons"}`,
    back: "All routes",
  },
  home: {
    failHeading: "Why people fail",
    failMeta: (creators: number, views: string) =>
      `${creators} ${creators === 1 ? "creator" : "creators"} · ${views} views`,
    seeAll: (n: number) => `See all ${n} reasons`,
  },
  step: {
    changes2027: "Changes 2027",
    officialPage: "Official page",
    showAll: (n: number) => `Show all ${n} lessons`,
    guideCost: (item: string, aed: string, label: string) =>
      `${item} · AED ${aed} · ${label}`,
  },
  lesson: {
    mistake: "Mistake",
    worked: "What worked",
    doInstead: "Do instead",
    // newest is null only when no post backs the lesson; say nothing rather than a dash.
    meta: (creators: number, views: string, newest: string | null) =>
      `${creators} ${creators === 1 ? "creator" : "creators"} · ${views} views` +
      (newest ? ` · newest post ${newest}` : ""),
    guideOnlyMeta: "From the guide. No creator backs this yet.",
    fromGuide: "From the guide",
    appearsOn: "Appears on:",
    backTo: (title: string) => `Back to ${title}`,
    guideSays: "The guide says",
    creatorSaid: "A creator said",
    costFor: (what: string) => `for ${what}`,
    costDisclaimer: "A creator's own figure, not an official fee.",
    proofHeading: "Proof",
    showingN: (shown: number, creators: number) =>
      `Showing ${shown} of the ${creators} creators behind this lesson.`,
    creatorViews: (creators: number, views: string) =>
      `${creators} ${creators === 1 ? "creator" : "creators"} · ${views} views`,
    noProof: "No posts yet. This lesson comes from the guide.",
    translated: "translated",
    sponsored: "Sponsored",
    sellsLessons: "Sells own lessons",
    before2026: "Before 2026",
    emiratePost: (emirate: string) =>
      `${emirate.charAt(0).toUpperCase()}${emirate.slice(1)} post`,
    saidAt: (t: string) => `Said at ${t}`,
    saidTo: (t: string) => `to ${t}`,
    fromSource: (source: string) => `From the ${source}`,
    openOn: (platform: string) => `Open on ${platform}`,
    appliesWhy: "Why it still applies in Abu Dhabi:",
    translation: "Translation",
    views: (v: string) => `${v} views`,
  },
  flags: {
    stale: "Stale",
    singleSource: "Single source",
    guideOnly: "Guide only",
    sponsored: "Sponsored",
    differs: "Differs from the guide",
    staleExplain: (year: string) =>
      `Stale: the newest post behind this is from ${year}.`,
    singleExplain: "Single source: only one creator says this.",
    guideOnlyExplain: "Guide only: no creator has backed this yet.",
    sponsoredExplain:
      "Sponsored: every post behind this sells its own lessons or is paid.",
    differsExplain: "Differs from the guide.",
  },
  cvg: {
    heading: "Creators vs the guide",
    sub: "Where creators and the guide disagree. Neither is official.",
    creatorsSay: "Creators say",
    guideSays: "The guide says",
    seePosts: "See the posts",
    scrollLabel: "Disagreements between creators and the guide",
  },
  fail: {
    heading: "Why people fail",
    sub: "Yard and road test mistakes, ranked by how many creators describe them.",
    meta: (creators: number, views: string) =>
      `${creators} ${creators === 1 ? "creator" : "creators"} · ${views} views`,
  },
  versusTeaser: {
    heading: "Creators vs the guide",
    seeAll: (n: number) => `See all ${n} differences`,
  },
  notFound: {
    heading: "Page not found",
    text: "That page is not in the data.",
    home: "Go home",
    routes: "See the routes",
  },
} as const;
