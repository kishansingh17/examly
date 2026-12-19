"use client";

import Link from "next/link";
import { AlertCircle, Inbox, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-[12px] border border-border bg-surface/50 p-8 sm:p-10">
      <Inbox className="h-5 w-5 text-muted-foreground" strokeWidth={1.75} />
      <div className="flex flex-col gap-1.5 max-w-[46ch]">
        <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-foreground">
          {title}
        </h2>
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      {actionLabel && actionHref && (
        <Button asChild size="sm">
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      )}
      {actionLabel && !actionHref && onAction && (
        <Button size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Could not load this view",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-4 rounded-[12px] border border-border bg-surface/50 p-8 sm:p-10"
    >
      <AlertCircle className="h-5 w-5 text-foreground" strokeWidth={1.75} />
      <div className="flex flex-col gap-1.5 max-w-[52ch]">
        <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-foreground">
          {title}
        </h2>
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          {message}
        </p>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

interface AuthGateProps {
  title: string;
  description: string;
  callbackUrl?: string;
}

export function AuthGate({ title, description, callbackUrl = "/dashboard" }: AuthGateProps) {
  return (
    <div className="flex flex-col items-start gap-5 rounded-[12px] border border-border bg-surface/50 p-8 sm:p-12">
      <Lock className="h-5 w-5 text-muted-foreground" strokeWidth={1.75} />
      <div className="flex flex-col gap-2 max-w-[48ch]">
        <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
          {title}
        </h2>
        <p className="text-[16px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button asChild>
          <Link href={`/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`}>
            Sign in with Google
          </Link>
        </Button>
        <Button asChild variant="secondaryPill">
          <Link href="/practice">Browse subjects</Link>
        </Button>
      </div>
    </div>
  );
}
