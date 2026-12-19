import { DashboardSkeleton } from "@/components/dashboard-view";

export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-[1080px] px-5 py-14 sm:px-6 md:py-20">
      <DashboardSkeleton />
    </div>
  );
}
