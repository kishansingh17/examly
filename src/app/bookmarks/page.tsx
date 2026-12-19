import type { Metadata } from "next";
import { BookmarksView } from "@/components/bookmarks-view";

export const metadata: Metadata = {
  title: "Bookmarks",
};

export default function BookmarksPage() {
  return (
    <div className="mx-auto max-w-[1080px] px-5 py-14 sm:px-6 md:py-20">
      <BookmarksView />
    </div>
  );
}
