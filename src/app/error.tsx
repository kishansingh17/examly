"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-[1080px] px-5 py-24 sm:px-6">
      <div className="max-w-[52ch] flex flex-col items-start gap-4">
        <p className="text-[13px] font-mono text-muted-foreground">Error</p>
        <h1 className="text-[32px] font-semibold tracking-[-0.02em] text-foreground">
          Something interrupted this page.
        </h1>
        <p className="text-[16px] leading-[1.6] text-muted-foreground">
          {error.message || "An unexpected error occurred while rendering this view."}
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Button onClick={reset}>Try again</Button>
          <Button asChild variant="secondaryPill">
            <Link href="/">Return home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
