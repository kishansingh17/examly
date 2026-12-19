import type { Metadata } from "next";
import { TestRunnerView } from "@/components/test-runner-view";

export const metadata: Metadata = {
  title: "Test Session",
};

export default async function TestSessionPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;

  return (
    <div className="mx-auto max-w-[1080px] px-5 py-10 sm:px-6 md:py-14">
      <TestRunnerView attemptId={attemptId} />
    </div>
  );
}
