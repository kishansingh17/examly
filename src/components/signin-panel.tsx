"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SignInPanelProps {
  googleConfigured: boolean;
}

export function SignInPanel({ googleConfigured }: SignInPanelProps) {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const authError = searchParams.get("error");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleGoogleSignIn() {
    setSubmitting(true);
    try {
      await signIn("google", { callbackUrl });
    } catch {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[420px] rounded-[12px] border border-border bg-surface-elevated p-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-foreground">
          Sign in to Examly
        </h1>
        <p className="text-[15px] leading-[1.6] text-muted-foreground">
          Use your Google account to save test attempts, bookmarks, and topic accuracy.
        </p>
      </div>

      {authError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-[8px] border border-border bg-surface p-3.5 text-[13px] text-foreground"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-foreground" />
          <span>
            Sign-in did not complete. Verify your Google OAuth configuration and try again.
          </span>
        </div>
      )}

      {!googleConfigured && (
        <div
          role="status"
          className="mt-5 rounded-[8px] border border-border bg-surface p-4 text-[13px] leading-relaxed text-muted-foreground"
        >
          Google OAuth is not configured in this environment yet. Set{" "}
          <code className="font-mono text-foreground">GOOGLE_CLIENT_ID</code>,{" "}
          <code className="font-mono text-foreground">GOOGLE_CLIENT_SECRET</code>, and{" "}
          <code className="font-mono text-foreground">NEXTAUTH_SECRET</code> in{" "}
          <code className="font-mono text-foreground">.env.local</code> to enable sign-in.
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3">
        <Button
          type="button"
          size="lg"
          className="w-full"
          disabled={!googleConfigured || submitting}
          onClick={handleGoogleSignIn}
        >
          {submitting ? "Redirecting to Google..." : "Continue with Google"}
        </Button>

        <Button asChild variant="secondary" className="w-full">
          <Link href="/practice">Continue browsing subjects</Link>
        </Button>
      </div>

      <p className="mt-6 text-[12px] leading-relaxed text-muted-foreground">
        Examly requests only your name, email address, and profile avatar to identify
        your study record.
      </p>
    </div>
  );
}
