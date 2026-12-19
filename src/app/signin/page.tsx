import * as React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthSession, isGoogleAuthConfigured } from "@/lib/auth";
import { SignInPanel } from "@/components/signin-panel";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function SignInPage() {
  const session = await getAuthSession();
  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto max-w-[1080px] px-5 py-24 sm:px-6 md:py-32">
      <React.Suspense
        fallback={
          <div className="mx-auto max-w-[420px] rounded-[12px] border border-border p-8">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="mt-3 h-10 w-full" />
            <Skeleton className="mt-6 h-11 w-full rounded-full" />
          </div>
        }
      >
        <SignInPanel googleConfigured={isGoogleAuthConfigured()} />
      </React.Suspense>
    </div>
  );
}
