const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const compact2 = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 2,
});
const full = new Intl.NumberFormat("en");

/** 1.2M / 450K style for view counts. */
export function compactViews(n: number): string {
  return compact.format(n);
}

export function fullNumber(n: number): string {
  return full.format(n);
}

/** Compact with up to two decimals, for the single headline views stat. */
export function compactViewsPrecise(n: number): string {
  return compact2.format(n);
}

const dayFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const monthFmt = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
});

/** "2026-11-13" -> "13 Nov 2026" */
export function fullDate(iso: string): string {
  // Same "Sept" quirk as the month formatter below.
  return dayFmt.format(new Date(iso + "T00:00:00Z")).replace("Sept", "Sep");
}

/** "2021-09-12" -> "Sep 2021" */
export function monthYear(iso: string): string {
  // en-GB short month renders September as "Sept"; the design uses "Sep".
  return monthFmt.format(new Date(iso + "T00:00:00Z")).replace("Sept", "Sep");
}

/** "1 creator" / "5 creators" */
export function creatorCount(n: number): string {
  return n === 1 ? "1 creator" : `${n} creators`;
}

/** 212.4 -> "3:32" */
export function secondsToClock(s: number): string {
  const total = Math.round(s);
  const m = Math.floor(total / 60);
  const sec = total % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

const LANG_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  ur: "Urdu",
  ar: "Arabic",
  ml: "Malayalam",
  bn: "Bengali",
  ta: "Tamil",
  tl: "Tagalog",
  fil: "Filipino",
};

export function languageName(code: string): string {
  return LANG_NAMES[code] ?? code;
}

/** Display label for the two official pages used in steps[]. */
export function hostLabel(url: string): string {
  if (url.includes("u.ae")) return "u.ae";
  if (url.includes("admobility.gov.ae")) return "Abu Dhabi Mobility";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
