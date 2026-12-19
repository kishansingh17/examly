import { TestRunnerSkeleton } from "@/components/test-runner-view";

export default function TestSessionLoading() {
  return (
    <div className="mx-auto max-w-[1080px] px-5 py-10 sm:px-6 md:py-14">
      <TestRunnerSkeleton />
    </div>
  );
}
