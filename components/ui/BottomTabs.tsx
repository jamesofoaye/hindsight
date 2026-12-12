"use client";

import { useReader } from "@/features/reader/ReaderContext";
import { NavLinks } from "./NavLinks";
import { copy } from "@/lib/copy";

/** Phone tab bar; hidden while the reader sheet is open. */
export function BottomTabs() {
  const { sel } = useReader();
  // Unmounted, not just hidden, while the reader is open so its links
  // leave the tab order.
  if (sel) return null;
  return (
    <nav
      aria-label={copy.nav.tabsLabel}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper md:hidden"
    >
      <NavLinks variant="tabs" />
    </nav>
  );
}
