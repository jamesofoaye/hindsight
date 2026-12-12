// The single nav list; new destinations append an entry here.
export type NavIcon = "plan" | "fail" | "cvg" | "moments" | "search";

export interface NavItem {
  id: string;
  label: string;
  icon: NavIcon;
  /** Static href, or resolved from saved state at runtime. */
  href: string | (() => string);
  match: (pathname: string) => boolean;
}

function savedPlanHref(): string {
  try {
    return window.localStorage.getItem("hindsight.plan") ? "/plan/" : "/";
  } catch {
    return "/";
  }
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: "plan",
    label: "My plan",
    icon: "plan",
    href: savedPlanHref,
    match: (p) => p === "/" || p.startsWith("/plan") || p.startsWith("/path"),
  },
  {
    id: "moments",
    label: "Moments",
    icon: "moments",
    href: "/moments/",
    match: (p) => p.startsWith("/moments"),
  },
  {
    id: "search",
    label: "Search",
    icon: "search",
    href: "/search/",
    match: (p) => p.startsWith("/search"),
  },
  {
    id: "fail",
    label: "Where people fail",
    icon: "fail",
    href: "/why-people-fail/",
    match: (p) => p.startsWith("/why-people-fail"),
  },
  {
    id: "cvg",
    label: "Guide vs reality",
    icon: "cvg",
    href: "/creators-vs-guide/",
    match: (p) => p.startsWith("/creators-vs-guide"),
  },
];
