import * as React from "react";
import type { Metadata } from "next";
import { SubjectBankSkeleton, SubjectBankView } from "@/components/subject-bank-view";

export const metadata: Metadata = {
  title: "Subject Bank",
};

export default async function SubjectDetailPage({
  params,
}: {
  params: Promise<{ subjectSlug: string }>;
}) {
  const { subjectSlug } = await params;

  return (
    <div className="mx-auto max-w-[1080px] px-5 py-14 sm:px-6 md:py-20">
      <React.Suspense fallback={<SubjectBankSkeleton />}>
        <SubjectBankView slug={subjectSlug} />
      </React.Suspense>
    </div>
  );
}
