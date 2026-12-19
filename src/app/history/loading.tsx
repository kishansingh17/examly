import { HistorySkeleton } from "@/components/history-view";

export default function HistoryLoading() {
  return (
    <div className="mx-auto max-w-[1080px] px-5 py-14 sm:px-6 md:py-20">
      <HistorySkeleton />
    </div>
  );
}
