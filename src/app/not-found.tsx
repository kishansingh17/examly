import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1080px] px-5 py-24 sm:px-6 md:py-32">
      <div className="max-w-[48ch] flex flex-col items-start gap-4">
        <p className="text-[13px] font-mono text-muted-foreground">404</p>
        <h1 className="text-[36px] sm:text-[44px] font-semibold leading-[1.1] tracking-[-0.02em] text-foreground">
          Page not found.
        </h1>
        <p className="text-[16px] leading-[1.6] text-muted-foreground">
          The route you requested does not exist or may have been moved.
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/">Go home</Link>
          </Button>
          <Button asChild variant="secondaryPill">
            <Link href="/practice">Browse subjects</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
