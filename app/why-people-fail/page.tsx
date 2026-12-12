import { Banner2027 } from "@/components/ui/Banner2027";
import { Container } from "@/components/ui/Container";
import { FailList } from "@/features/fail/FailList";
import type { Metadata } from "next";
import { copy } from "@/lib/copy";

export const metadata: Metadata = { title: "Why people fail" };

export default function WhyPeopleFailPage() {
  return (
    <Container>
      <h1 className="mt-12 font-display text-4xl text-ink md:text-5xl">
        {copy.fail.heading}
      </h1>
      <p className="mt-3 text-ink-soft">{copy.fail.sub}</p>
      <div className="mt-6">
        <Banner2027 />
      </div>
      <FailList />
    </Container>
  );
}
