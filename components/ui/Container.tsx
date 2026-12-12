import type { ReactNode } from "react";

export function Container({
  children,
  wide = false,
  className = "",
}: {
  children: ReactNode;
  wide?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`mx-auto w-full px-5 ${wide ? "max-w-3xl" : "max-w-2xl"} ${className}`}
    >
      {children}
    </div>
  );
}
