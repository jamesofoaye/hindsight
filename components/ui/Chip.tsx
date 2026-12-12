import type { ReactNode } from "react";

type Variant = "worked" | "mistake" | "flag" | "accent" | "night";

const styles: Record<Variant, string> = {
  worked: "bg-accent-soft text-accent-ink",
  mistake: "bg-ink text-surface",
  flag: "bg-transparent border border-line text-ink-soft",
  accent: "bg-accent-soft text-accent-ink",
  night: "border border-white/30 bg-night/40 text-white",
};

export function Chip({
  children,
  variant = "flag",
}: {
  children: ReactNode;
  variant?: Variant;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs leading-5 ${styles[variant]}`}
    >
      {children}
    </span>
  );
}
