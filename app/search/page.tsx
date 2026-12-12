import type { Metadata } from "next";
import { SearchPage } from "@/features/search/SearchPage";
import { copy } from "@/lib/copy";
import { searchIndex } from "@/lib/data";

export const metadata: Metadata = { title: copy.search.title };

export default function Search() {
  return <SearchPage index={searchIndex()} />;
}
