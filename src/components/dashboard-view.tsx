"use client";

import * as React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthGate, EmptyState, ErrorState } from "@/components/state-views";
import { formatDuration, formatPercent, formatRelativeDate, capitalize } from "@/lib/utils";
import type { DashboardDTO } from "@/types/examly";

export function DashboardView() {
  const { status, data: session } = useSession();
  const [data, setData] = React.useState<DashboardDTO | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Unable to load your overview.");
      }
      const json: DashboardDTO = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load your overview.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (status === "authenticated") {
      load();
    } else if (status === "unauthenticated") {
      setLoading(false);
    }
  }, [status, load]);

  if (status === "loading" || (status === "authenticated" && loading)) {
    return <DashboardSkeleton />;
  }

  if (status === "unauthenticated") {
    return (
      <AuthGate
        title="Sign in to track your progress"
        description="Your overview aggregates accuracy across subjects, surfaces weak topics, and keeps your recent test attempts ready to review."
        callbackUrl="/dashboard"
      />
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Overview unavailable"
        message={error || "Could not retrieve your study statistics right now."}
        onRetry={load}
      />
    );
  }

  const dailyPct =
    data.metrics.dailyGoal > 0
      ? Math.min(100, Math.round((data.metrics.todayAttempted / data.metrics.dailyGoal) * 100))
      : 0;

  const firstName = session?.user?.name?.split(" ")[0];
  const hasActivity = data.recentAttempts.length > 0;

  return (
    <div className="flex flex-col gap-12 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-medium text-muted-foreground">Overview</p>
          <h1 className="mt-1 text-[32px] sm:text-[40px] font-semibold leading-[1.1] tracking-[-0.02em] text-foreground">
            {firstName ? `Welcome back, ${firstName}` : "Study overview"}
          </h1>
        </div>
        <Button asChild>
          <Link href="/practice">New practice test</Link>
        </Button>
      </div>

      {/* Metrics strip */}
      <div className="grid grid-cols-2 gap-6 border-y border-border-subtle py-8 lg:grid-cols-4">
        <MetricCell
          label="Questions attempted"
          value={String(data.metrics.questionsAttempted)}
          detail={`${data.metrics.todayAttempted} today`}
        />
        <MetricCell
          label="Overall accuracy"
          value={formatPercent(data.metrics.accuracy)}
          detail={
            data.metrics.questionsAttempted > 0
              ? "Across completed tests"
              : "No scored answers yet"
          }
        />
        <MetricCell
          label="Completed tests"
          value={String(data.metrics.completedTests)}
          detail={
            data.metrics.inProgressTests > 0
              ? `${data.metrics.inProgressTests} in progress`
              : "All caught up"
          }
        />
        <MetricCell
          label="Bookmarks"
          value={String(data.metrics.bookmarkCount)}
          detail="Saved for revision"
        />
      </div>

      {/* Daily goal */}
      <div className="rounded-[12px] border border-border bg-surface-elevated p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-foreground">
              Daily goal
            </h2>
            <p className="mt-0.5 text-[14px] text-muted-foreground">
              {data.metrics.todayAttempted} of {data.metrics.dailyGoal} questions completed today
            </p>
          </div>
          <Link
            href="/settings"
            className="text-[13px] font-medium text-accent hover:underline"
          >
            Adjust goal
          </Link>
        </div>
        <Progress value={dailyPct} className="mt-4" aria-label="Daily goal progress" />
      </div>

      {!hasActivity ? (
        <EmptyState
          title="No practice sessions yet"
          description="Complete your first short test in Operating Systems, DBMS, Networks, or Algorithms to populate subject mastery and weak-topic recommendations."
          actionLabel="Start a practice test"
          actionHref="/practice"
        />
      ) : (
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Recent attempts */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-foreground">
                Recent attempts
              </h2>
              <Link
                href="/history"
                className="text-[13px] font-medium text-accent hover:underline"
              >
                View all
              </Link>
            </div>
            <ul className="divide-y divide-border-subtle rounded-[12px] border border-border bg-surface-elevated">
              {data.recentAttempts.map((attempt) => (
                <li key={attempt.id}>
                  <Link
                    href={`/tests/${attempt.id}`}
                    className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface/60"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-medium text-foreground truncate">
                          {attempt.subjectName}
                        </span>
                        <Badge variant="neutral">{capitalize(attempt.mode)}</Badge>
                        {attempt.status === "in_progress" && (
                          <Badge variant="accent">In progress</Badge>
                        )}
                      </div>
                      <p className="mt-1 text-[13px] text-muted-foreground">
                        {attempt.totalQuestions} questions ·{" "}
                        {attempt.durationSeconds
                          ? formatDuration(attempt.durationSeconds)
                          : "Unfinished"}{" "}
                        · {formatRelativeDate(attempt.startedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[15px] font-medium tabular-nums text-foreground">
                        {attempt.status === "completed" && attempt.score !== null
                          ? formatPercent(attempt.score)
                          : "Resume"}
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Weak topics */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-foreground">
              Topics to revisit
            </h2>
            {data.weakTopics.length === 0 ? (
              <div className="rounded-[12px] border border-border bg-surface/50 p-6">
                <p className="text-[14px] text-muted-foreground">
                  Submit a completed test to identify topics with lower accuracy.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border-subtle rounded-[12px] border border-border bg-surface-elevated">
                {data.weakTopics.map((topic) => (
                  <li key={`${topic.subjectSlug}:${topic.topicSlug}`}>
                    <Link
                      href={`/practice/${topic.subjectSlug}?topic=${encodeURIComponent(
                        topic.topicSlug
                      )}`}
                      className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface/60"
                    >
                      <div className="min-w-0">
                        <p className="text-[15px] font-medium text-foreground truncate">
                          {topic.topicName}
                        </p>
                        <p className="text-[13px] text-muted-foreground truncate">
                          {topic.subjectName} · {topic.attempted} answered
                        </p>
                      </div>
                      <span className="text-[14px] font-medium tabular-nums text-foreground shrink-0">
                        {formatPercent(topic.accuracy)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Subject mastery */}
      <section className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-foreground">
            Subject accuracy
          </h2>
          <Link
            href="/practice"
            className="text-[13px] font-medium text-accent hover:underline"
          >
            Browse subjects
          </Link>
        </div>
        <div className="divide-y divide-border-subtle border-y border-border-subtle">
          {data.subjectMastery.map((subject) => (
            <div
              key={subject.slug}
              className="grid gap-3 py-4 sm:grid-cols-12 sm:items-center sm:gap-4"
            >
              <div className="sm:col-span-5">
                <Link
                  href={`/practice/${subject.slug}`}
                  className="text-[15px] font-medium text-foreground hover:text-accent transition-colors"
                >
                  {subject.name}
                </Link>
                <p className="text-[12px] text-muted-foreground font-mono">
                  {subject.code} · {subject.attempted} answered
                </p>
              </div>
              <div className="sm:col-span-5">
                <Progress
                  value={subject.attempted > 0 ? subject.accuracy : 0}
                  aria-label={`${subject.name} accuracy`}
                />
              </div>
              <div className="sm:col-span-2 sm:text-right">
                <span className="text-[14px] font-medium tabular-nums text-foreground">
                  {subject.attempted > 0 ? formatPercent(subject.accuracy) : "—"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function MetricCell({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[13px] text-muted-foreground">{label}</span>
      <span className="text-[32px] font-semibold leading-tight tracking-[-0.02em] tabular-nums text-foreground">
        {value}
      </span>
      <span className="text-[12px] text-muted-foreground">{detail}</span>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-64" />
        </div>
        <Skeleton className="h-10 w-40 rounded-full" />
      </div>
      <div className="grid grid-cols-2 gap-6 border-y border-border-subtle py-8 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>
      <Skeleton className="h-24 w-full rounded-[12px]" />
      <div className="grid gap-8 lg:grid-cols-12">
        <Skeleton className="h-64 w-full rounded-[12px] lg:col-span-7" />
        <Skeleton className="h-64 w-full rounded-[12px] lg:col-span-5" />
      </div>
    </div>
  );
}
