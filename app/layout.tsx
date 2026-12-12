import type { Metadata } from "next";
import { copy } from "@/lib/copy";
import { totals } from "@/lib/data";
import { compactViewsPrecise } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { Geist, Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { BottomTabs } from "@/components/ui/BottomTabs";
import { ReaderProvider } from "@/features/reader/ReaderContext";
import { ReaderOverlay } from "@/features/reader/ReaderOverlay";
import { allReaderLessons } from "@/lib/data";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-instrument-serif",
});

const t = totals();
const description = copy.meta.description(
  t.creators,
  t.posts,
  compactViewsPrecise(t.views),
);

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: copy.meta.defaultTitle,
    template: "%s · Hindsight",
  },
  description,
  openGraph: {
    title: copy.meta.defaultTitle,
    description,
    url: SITE_URL,
    siteName: "Hindsight",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: copy.meta.ogAlt,
      },
    ],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${instrument.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <ReaderProvider items={allReaderLessons()}>
          <SiteHeader />
          {/* pb-20 keeps content clear of the phone tab bar. */}
          <main className="flex-1 pb-20 md:pb-0">{children}</main>
          <SiteFooter />
          <BottomTabs />
          <ReaderOverlay />
        </ReaderProvider>
      </body>
    </html>
  );
}
