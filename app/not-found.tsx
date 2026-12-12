import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { copy } from "@/lib/copy";

export default function NotFound() {
  return (
    <Container>
      <h1 className="mt-16 font-display text-4xl text-ink">
        {copy.notFound.text}
      </h1>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 items-center text-sm font-medium text-accent-ink"
      >
        {copy.notFound.home} →
      </Link>
    </Container>
  );
}
