import { BookmarksSkeleton } from "@/components/bookmarks-view";

export default function BookmarksLoading() {
  return (
    <div className="mx-auto max-w-[1080px] px-5 py-14 sm:px-6 md:py-20">
      <BookmarksSkeleton />
    </div>
  );
}
