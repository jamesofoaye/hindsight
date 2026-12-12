export interface Totals {
  posts: number;
  creators: number;
  views: number;
  from: string;
  to: string;
}

export interface RouteCost {
  min: number;
  max: number;
}

export interface RouteDef {
  id: string;
  title: string;
  who: string;
  duration: string;
  cost_estimate_aed: RouteCost;
  step_ids: string[];
  note: string | null;
}

export type StepStatus = "confirmed" | "changes-2027";

export interface Step {
  id: string;
  order: number;
  title: string;
  routes: string[];
  official_url: string;
  status: StepStatus;
}

export interface GuideCost {
  item: string;
  step_id: string;
  step_ids: string[];
  aed: string;
}

export interface Rule2027 {
  label: string;
  pass_mark_percent: number;
  automatic_fails: string[];
}

export interface Guide {
  source: string;
  costs_label: string;
  costs: GuideCost[];
  rule_2027: Rule2027;
  examiners_mark: string[];
}

export type Platform = "youtube" | "instagram" | "tiktok";
export type Sponsored = "true" | "false" | "unknown";
export type PostSet = "current" | "archive";

export interface Post {
  id: string;
  url: string;
  platform: Platform;
  creator_handle: string;
  creator_name: string;
  creator_url: string;
  views: number;
  published: string;
  language: string;
  emirate: string | null;
  school: string;
  kind: string;
  sponsored: Sponsored;
  set: PostSet;
  self_promotion: boolean;
  title: string | null;
  applies_in_abu_dhabi: string | null;
  proof_in_lessons: number;
  thumbnail_url: string | null;
  oriane_thumbnail_url: string | null;
  creator_picture_url: string | null;
  duration_seconds: number | null;
  platform_type: string | null;
  embed: Embed;
}

export interface Embed {
  url: string;
  allowed: boolean;
  reason: string | null;
  supports_start: boolean;
  poster_url: string | null;
}

export interface Flags {
  stale: boolean;
  single_source: boolean;
  sponsored: boolean;
  contradicts_guide: boolean;
}

export interface CostClaim {
  aed: number | null;
  for: string;
  creator_handle: string;
  post_id: string;
  quote: string;
}

export interface Proof {
  post_id: string;
  creator_handle: string;
  quote: string;
  quote_en: string;
  timestamp: number | null;
  source: string;
}

export type LessonType = "mistake" | "worked";
export type LessonSource = "creators" | "guide" | "both";

export interface Lesson {
  id: string;
  step_id: string;
  type: LessonType;
  text: string;
  do_instead: string | null;
  cost_claim: CostClaim | null;
  creators: number;
  views: number;
  newest: string | null;
  languages: string[];
  source: LessonSource;
  fail_reason: string | null;
  also_steps: string[];
  flags: Flags;
  guide_note: string | null;
  proof: Proof[];
  after_fail: boolean;
  versus: Versus | null;
}

export interface Versus {
  topic: string;
  creators: string;
  guide: string;
}

export interface WhyFail {
  lesson_id: string;
  rank: number;
}

export interface LessonsData {
  generated_at: string;
  totals: Totals;
  routes: RouteDef[];
  steps: Step[];
  guide: Guide;
  posts: Post[];
  lessons: Lesson[];
  why_people_fail: WhyFail[];
}

export interface TranscriptChunk {
  i: number;
  start: number;
  end: number;
  text: string;
}

export interface Transcript {
  set: string;
  url: string;
  platform: Platform;
  creator_handle: string;
  published: string;
  duration_seconds: number | null;
  language: { caption: string; transcript: string[] };
  has_transcript: boolean;
  transcript: string | null;
  chunks: TranscriptChunk[];
  on_screen_text: string[];
  audio: unknown;
  visual_tags: unknown;
  oriane_refreshed_at: string;
}
