import type { Metadata } from "next";
import { HistoryView } from "@/components/history-view";

export const metadata: Metadata = {
  title: "History",
};

export default function HistoryPage() {
  return (
    <div className="mx-auto max-w-[1080px] px-5 py-14 sm:px-6 md:py-20">
      <HistoryView />
    </div>
  );
}
