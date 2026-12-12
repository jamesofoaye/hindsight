"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { BottomTabs } from "./BottomTabs";

/** /moments runs chromeless: no header, footer, or tab bar. */
export function AppChrome({ children }: { children: ReactNode }) {
  const bare = usePathname().startsWith("/moments");
  if (bare) {
    return <main className="flex-1">{children}</main>;
  }
  return (
    <>
      <SiteHeader />
      {/* pb-20 keeps content clear of the phone tab bar. */}
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
      <SiteFooter />
      <BottomTabs />
    </>
  );
}
