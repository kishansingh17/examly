"use client";

import * as React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AuthGate, EmptyState, ErrorState } from "@/components/state-views";
import { capitalize, formatDuration, formatPercent, formatRelativeDate } from "@/lib/utils";
import type { AttemptSummaryDTO } from "@/types/examly";

export function HistoryView() {
  const { status: authStatus } = useSession();

  const [attempts, setAttempts] = React.useState<AttemptSummaryDTO[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [mode, setMode] = React.useState<"all" | "study" | "exam">("all");
  const [statusFilter, setStatusFilter] = React.useState<"all" | "completed" | "in_progress">("all");
  const [sort, setSort] = React.useState<"recent" | "score">("recent");
  const [deleteTarget, setDeleteTarget] = React.useState<AttemptSummaryDTO | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ mode, status: statusFilter, sort });
      const res = await fetch(`/api/attempts?${qs.toString()}`, { cache: "no-store" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Unable to load attempt history.");
      }
      const json: { attempts: AttemptSummaryDTO[] } = await res.json();
      setAttempts(json.attempts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load attempt history.");
    } finally {
      setLoading(false);
    }
  }, [mode, statusFilter, sort]);

  React.useEffect(() => {
    if (authStatus === "authenticated") {
      load();
    } else if (authStatus === "unauthenticated") {
      setLoading(false);
    }
  }, [authStatus, load]);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/attempts/${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to delete attempt.");
      }
      setAttempts((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete attempt.");
    } finally {
      setDeleting(false);
    }
  }

  if (authStatus === "loading" || (authStatus === "authenticated" && loading)) {
    return <HistorySkeleton />;
  }

  if (authStatus === "unauthenticated") {
    return (
      <AuthGate
        title="Sign in to view your attempt history"
        description="Every practice session and timed exam you start is stored here so you can resume unfinished work or revisit explanations."
        callbackUrl="/history"
      />
    );
  }

  if (error) {
    return <ErrorState title="History unavailable" message={error} onRetry={load} />;
  }

  return (
    <div className="flex flex-col gap-10 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-medium text-muted-foreground">History</p>
          <h1 className="mt-1 text-[32px] sm:text-[40px] font-semibold leading-[1.1] tracking-[-0.02em] text-foreground">
            Past attempts
          </h1>
        </div>
        <Button asChild>
          <Link href="/practice">New test</Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <Select value={mode} onValueChange={(v) => setMode(v as typeof mode)}>
          <SelectTrigger className="w-[140px]" aria-label="Filter by mode">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All modes</SelectItem>
            <SelectItem value="study">Study</SelectItem>
            <SelectItem value="exam">Exam</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}
        >
          <SelectTrigger className="w-[155px]" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="in_progress">In progress</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
          <SelectTrigger className="w-[155px]" aria-label="Sort attempts">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Most recent</SelectItem>
            <SelectItem value="score">Highest score</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {attempts.length === 0 ? (
        <EmptyState
          title="No attempts found"
          description={
            mode !== "all" || statusFilter !== "all"
              ? "No test attempts matched the current filters. Reset them to view everything."
              : "Start your first practice session to begin tracking scores and review timing."
          }
          actionLabel={
            mode !== "all" || statusFilter !== "all" ? "Reset filters" : "Start practicing"
          }
          actionHref={mode !== "all" || statusFilter !== "all" ? undefined : "/practice"}
          onAction={() => {
            setMode("all");
            setStatusFilter("all");
          }}
        />
      ) : (
        <ul className="divide-y divide-border-subtle rounded-[12px] border border-border bg-surface-elevated">
          {attempts.map((a) => (
            <li
              key={a.id}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/tests/${a.id}`}
                    className="text-[16px] font-medium text-foreground hover:text-accent transition-colors"
                  >
                    {a.subjectName}
                  </Link>
                  <Badge variant="neutral">{capitalize(a.mode)}</Badge>
                  {a.status === "in_progress" ? (
                    <Badge variant="accent">In progress</Badge>
                  ) : (
                    <Badge variant="neutral" className="capitalize">
                      {a.difficulty === "all" ? "Mixed" : a.difficulty}
                    </Badge>
                  )}
                </div>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  {a.totalQuestions} questions ·{" "}
                  {a.durationSeconds ? formatDuration(a.durationSeconds) : "Unfinished"} ·{" "}
                  {formatRelativeDate(a.startedAt)}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span className="text-[16px] font-semibold tabular-nums text-foreground w-14 sm:text-right">
                  {a.status === "completed" && a.score !== null
                    ? formatPercent(a.score)
                    : "—"}
                </span>

                <Button asChild variant="secondary" size="sm">
                  <Link href={`/tests/${a.id}`}>
                    {a.status === "completed" ? "Review" : "Resume"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(a)}
                  aria-label={`Delete attempt for ${a.subjectName}`}
                  className="rounded-[8px] p-2 text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this attempt?</DialogTitle>
            <DialogDescription>
              This permanently removes your {deleteTarget?.subjectName} attempt record
              from your history and accuracy metrics.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button onClick={confirmDelete} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete attempt"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function HistorySkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-10 w-52" />
        </div>
        <Skeleton className="h-10 w-28 rounded-full" />
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-10 w-36" />
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-10 w-40" />
      </div>
      <Skeleton className="h-72 w-full rounded-[12px]" />
    </div>
  );
}
