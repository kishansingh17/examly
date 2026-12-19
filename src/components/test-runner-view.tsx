"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Flag,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AuthGate, ErrorState } from "@/components/state-views";
import { cn, formatDuration, formatPercent, getOptionLabel } from "@/lib/utils";
import type { AttemptDTO, AttemptItemDTO } from "@/types/examly";

export function TestRunnerView({ attemptId }: { attemptId: string }) {
  const router = useRouter();
  const { status: authStatus } = useSession();

  const [attempt, setAttempt] = React.useState<AttemptDTO | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [saving, setSaving] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [submitDialogOpen, setSubmitDialogOpen] = React.useState(false);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);
  const [reviewFilter, setReviewFilter] = React.useState<"all" | "incorrect" | "correct" | "skipped">("all");
  const autoSubmittedRef = React.useRef(false);

  const loadAttempt = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/attempts/${encodeURIComponent(attemptId)}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Unable to load this test session.");
      }
      const json: { attempt: AttemptDTO } = await res.json();
      setAttempt(json.attempt);

      if (json.attempt.status === "in_progress") {
        const elapsed = Math.max(
          0,
          Math.floor((Date.now() - new Date(json.attempt.startedAt).getTime()) / 1000)
        );
        setElapsedSeconds(elapsed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load this test session.");
    } finally {
      setLoading(false);
    }
  }, [attemptId]);

  React.useEffect(() => {
    if (authStatus === "authenticated") {
      loadAttempt();
    } else if (authStatus === "unauthenticated") {
      setLoading(false);
    }
  }, [authStatus, loadAttempt]);

  const handleSubmit = React.useCallback(async () => {
    if (!attempt || submitting || attempt.status === "completed") return;
    setSubmitting(true);
    setSubmitDialogOpen(false);
    try {
      const res = await fetch(`/api/attempts/${encodeURIComponent(attempt.id)}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ durationSeconds: elapsedSeconds }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Could not submit attempt.");
      }
      await loadAttempt();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit attempt.");
    } finally {
      setSubmitting(false);
    }
  }, [attempt, submitting, elapsedSeconds, loadAttempt]);

  // Timer for active sessions
  React.useEffect(() => {
    if (!attempt || attempt.status !== "in_progress") return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [attempt]);

  // Auto-submit when timed exam hits 0
  React.useEffect(() => {
    if (
      attempt &&
      attempt.status === "in_progress" &&
      attempt.mode === "exam" &&
      attempt.timeLimitSeconds !== null &&
      elapsedSeconds >= attempt.timeLimitSeconds &&
      !autoSubmittedRef.current
    ) {
      autoSubmittedRef.current = true;
      handleSubmit();
    }
  }, [attempt, elapsedSeconds, handleSubmit]);

  const currentItem: AttemptItemDTO | null =
    attempt && attempt.items[currentIndex] ? attempt.items[currentIndex] : null;

  const persistItem = React.useCallback(
    async (
      questionId: string,
      payload: { selectedIndex?: number | null; flagged?: boolean; checkAnswer?: boolean }
    ) => {
      if (!attempt || attempt.status !== "in_progress") return;
      setSaving(true);
      try {
        const res = await fetch(`/api/attempts/${encodeURIComponent(attempt.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questionId, ...payload }),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          setError(body.error || "Failed to save response.");
          return;
        }
        const json: {
          revealed?: { correctIndex: number; explanation: string };
        } = await res.json();

        setAttempt((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            items: prev.items.map((item) => {
              if (item.questionId !== questionId) return item;
              return {
                ...item,
                selectedIndex:
                  payload.selectedIndex !== undefined
                    ? payload.selectedIndex
                    : item.selectedIndex,
                flagged: payload.flagged !== undefined ? payload.flagged : item.flagged,
                checked: payload.checkAnswer ? true : item.checked,
                question: json.revealed
                  ? {
                      ...item.question,
                      correctIndex: json.revealed.correctIndex,
                      explanation: json.revealed.explanation,
                    }
                  : item.question,
              };
            }),
          };
        });
      } finally {
        setSaving(false);
      }
    },
    [attempt]
  );

  const selectOption = React.useCallback(
    (optionIndex: number) => {
      if (!attempt || !currentItem || attempt.status !== "in_progress") return;
      if (attempt.mode === "study" && currentItem.checked) return;

      // Optimistic selection update
      setAttempt((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items.map((item) =>
            item.questionId === currentItem.questionId
              ? { ...item, selectedIndex: optionIndex }
              : item
          ),
        };
      });
      persistItem(currentItem.questionId, { selectedIndex: optionIndex });
    },
    [attempt, currentItem, persistItem]
  );

  const toggleFlag = React.useCallback(() => {
    if (!currentItem || !attempt || attempt.status !== "in_progress") return;
    const nextFlag = !currentItem.flagged;
    setAttempt((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((i) =>
              i.questionId === currentItem.questionId ? { ...i, flagged: nextFlag } : i
            ),
          }
        : prev
    );
    persistItem(currentItem.questionId, { flagged: nextFlag });
  }, [attempt, currentItem, persistItem]);

  const toggleBookmark = React.useCallback(async (questionId: string) => {
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId }),
    });
    if (res.ok) {
      const json: { bookmarked: boolean } = await res.json();
      setAttempt((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((i) =>
                i.questionId === questionId
                  ? { ...i, question: { ...i.question, bookmarked: json.bookmarked } }
                  : i
              ),
            }
          : prev
      );
    }
  }, []);

  // Keyboard shortcuts during an active test
  React.useEffect(() => {
    if (!attempt || attempt.status !== "in_progress" || !currentItem || submitDialogOpen) {
      return;
    }

    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const key = e.key.toLowerCase();
      if (key === "1" || key === "a") selectOption(0);
      else if (key === "2" || key === "b") {
        if (e.key === "B") toggleBookmark(currentItem!.questionId);
        else selectOption(1);
      } else if (key === "3" || key === "c") selectOption(2);
      else if (key === "4" || key === "d") selectOption(3);
      else if (key === "n" || key === "arrowright") {
        setCurrentIndex((i) => Math.min(attempt!.items.length - 1, i + 1));
      } else if (key === "p" || key === "arrowleft") {
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (key === "f") {
        toggleFlag();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [attempt, currentItem, submitDialogOpen, selectOption, toggleFlag, toggleBookmark]);

  if (authStatus === "loading" || (authStatus === "authenticated" && loading)) {
    return <TestRunnerSkeleton />;
  }

  if (authStatus === "unauthenticated") {
    return (
      <AuthGate
        title="Sign in to open this test session"
        description="Test sessions are private to your account so your answers, timing, and explanations stay synced."
        callbackUrl={`/tests/${attemptId}`}
      />
    );
  }

  if (error && !attempt) {
    return <ErrorState title="Session unavailable" message={error} onRetry={loadAttempt} />;
  }

  if (!attempt) return null;

  // Completed review screen
  if (attempt.status === "completed") {
    return (
      <AttemptReviewView
        attempt={attempt}
        filter={reviewFilter}
        onFilterChange={setReviewFilter}
        onToggleBookmark={toggleBookmark}
      />
    );
  }

  const answeredCount = attempt.items.filter((i) => i.selectedIndex !== null).length;
  const unansweredCount = attempt.totalQuestions - answeredCount;
  const progressPct = Math.round((answeredCount / attempt.totalQuestions) * 100);
  const remainingSeconds =
    attempt.mode === "exam" && attempt.timeLimitSeconds !== null
      ? Math.max(0, attempt.timeLimitSeconds - elapsedSeconds)
      : null;

  const isRevealed =
    attempt.mode === "study" &&
    Boolean(currentItem?.checked && currentItem.question.correctIndex !== undefined);

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      {/* Top control strip */}
      <div className="flex flex-col gap-4 border-b border-border-subtle pb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[12px] font-medium text-muted-foreground uppercase tracking-[0.04em]">
              {attempt.mode === "exam" ? "Timed Exam" : "Study Session"}
            </p>
            <h1 className="mt-0.5 text-[22px] font-semibold tracking-[-0.015em] text-foreground">
              {attempt.subjectName}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-[13px] font-mono tabular-nums text-foreground">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              {remainingSeconds !== null
                ? formatDuration(remainingSeconds)
                : formatDuration(elapsedSeconds)}
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => router.push("/history")}
            >
              Save &amp; exit
            </Button>
            <Button size="sm" onClick={() => setSubmitDialogOpen(true)} disabled={submitting}>
              {submitting ? "Submitting..." : "Submit test"}
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Progress value={progressPct} className="flex-1" aria-label="Test completion progress" />
          <span className="text-[12px] font-mono tabular-nums text-muted-foreground shrink-0">
            {answeredCount}/{attempt.totalQuestions} answered
          </span>
        </div>

        {/* Question navigator pills */}
        <div
          className="flex flex-wrap gap-1.5"
          role="navigation"
          aria-label="Question navigator"
        >
          {attempt.items.map((item, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = item.selectedIndex !== null;
            return (
              <button
                key={item.questionId}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Question ${idx + 1}${isAnswered ? ", answered" : ""}${
                  item.flagged ? ", flagged" : ""
                }`}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "relative h-8 w-8 rounded-[8px] border text-[12px] font-mono tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  isCurrent && "border-accent bg-accent text-accent-foreground",
                  !isCurrent && isAnswered && "border-foreground/25 bg-surface text-foreground font-medium",
                  !isCurrent && !isAnswered && "border-border-subtle bg-background text-muted-foreground hover:bg-surface"
                )}
              >
                {idx + 1}
                {item.flagged && (
                  <span
                    className={cn(
                      "absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full",
                      isCurrent ? "bg-background border border-accent" : "bg-accent"
                    )}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-[8px] border border-border bg-surface px-4 py-3 text-[13px] text-foreground">
          {error}
        </p>
      )}

      {/* Active question reading layout */}
      {currentItem && (
        <article className="mx-auto w-full max-w-[720px] flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-mono text-muted-foreground">
                Question {currentIndex + 1} of {attempt.totalQuestions}
              </span>
              <span className="text-muted-foreground">·</span>
              <span className="text-[13px] text-muted-foreground">
                {currentItem.question.topicName}
              </span>
              <Badge variant="neutral" className="capitalize">
                {currentItem.question.difficulty}
              </Badge>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleFlag}
                className={cn(currentItem.flagged && "text-accent")}
              >
                <Flag className="h-3.5 w-3.5" fill={currentItem.flagged ? "currentColor" : "none"} />
                {currentItem.flagged ? "Flagged" : "Flag"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleBookmark(currentItem.questionId)}
                className={cn(currentItem.question.bookmarked && "text-accent")}
              >
                <Bookmark
                  className="h-3.5 w-3.5"
                  fill={currentItem.question.bookmarked ? "currentColor" : "none"}
                />
                {currentItem.question.bookmarked ? "Saved" : "Save"}
              </Button>
            </div>
          </div>

          <h2 className="text-[19px] sm:text-[21px] font-medium leading-[1.5] tracking-[-0.01em] text-foreground">
            {currentItem.question.prompt}
          </h2>

          {currentItem.question.codeSnippet && (
            <pre className="overflow-x-auto rounded-[10px] border border-border-subtle bg-surface p-4 text-[13px] leading-relaxed font-mono text-foreground">
              <code>{currentItem.question.codeSnippet}</code>
            </pre>
          )}

          <div
            className="flex flex-col gap-2.5"
            role="radiogroup"
            aria-label={`Options for question ${currentIndex + 1}`}
          >
            {currentItem.question.options.map((opt, idx) => {
              const selected = currentItem.selectedIndex === idx;
              const isRight = isRevealed && idx === currentItem.question.correctIndex;
              const isWrong =
                isRevealed && selected && idx !== currentItem.question.correctIndex;

              return (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={isRevealed}
                  onClick={() => selectOption(idx)}
                  className={cn(
                    "flex w-full items-center justify-between gap-4 rounded-[10px] border px-4 py-3.5 text-left text-[15px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    !isRevealed && selected && "border-accent bg-accent-tint text-foreground",
                    !isRevealed && !selected && "border-border bg-background text-foreground hover:bg-surface",
                    isRight && "border-accent bg-accent-tint text-foreground",
                    isWrong && "border-foreground bg-surface text-foreground",
                    isRevealed && !isRight && !isWrong && "border-border-subtle bg-background text-muted-foreground"
                  )}
                >
                  <span className="flex items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[12px] font-mono",
                        selected && !isRevealed && "border-accent bg-accent text-accent-foreground",
                        isRight && "border-accent bg-accent text-accent-foreground",
                        isWrong && "border-foreground bg-foreground text-background",
                        !selected && !isRight && "border-border text-muted-foreground"
                      )}
                    >
                      {getOptionLabel(idx)}
                    </span>
                    <span className="leading-snug">{opt}</span>
                  </span>
                  {isRight && <Check className="h-4 w-4 text-accent shrink-0" />}
                  {isWrong && <X className="h-4 w-4 text-foreground shrink-0" />}
                </button>
              );
            })}
          </div>

          {attempt.mode === "study" && !isRevealed && (
            <div className="flex items-center gap-3">
              <Button
                disabled={currentItem.selectedIndex === null || saving}
                onClick={() =>
                  persistItem(currentItem.questionId, { checkAnswer: true })
                }
              >
                Check answer
              </Button>
              <span className="text-[12px] text-muted-foreground">
                {saving ? "Saving..." : "Keys 1–4 select · N/P navigate · F flag"}
              </span>
            </div>
          )}

          {isRevealed && currentItem.question.explanation && (
            <div className="rounded-[12px] border border-border bg-surface p-5 animate-fade-in">
              <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
                {currentItem.selectedIndex === currentItem.question.correctIndex
                  ? "Correct"
                  : `Incorrect — Answer is ${getOptionLabel(currentItem.question.correctIndex!)}`}
              </p>
              <p className="mt-2 text-[15px] leading-[1.6] text-foreground">
                {currentItem.question.explanation}
              </p>
            </div>
          )}

          {/* Bottom prev/next controls */}
          <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-6">
            <Button
              variant="secondary"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>

            {currentIndex < attempt.items.length - 1 ? (
              <Button
                variant="secondary"
                onClick={() =>
                  setCurrentIndex((i) => Math.min(attempt.items.length - 1, i + 1))
                }
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={() => setSubmitDialogOpen(true)}>
                Finish &amp; submit
              </Button>
            )}
          </div>
        </article>
      )}

      {/* Submit confirmation modal */}
      <Dialog open={submitDialogOpen} onOpenChange={setSubmitDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit this test?</DialogTitle>
            <DialogDescription>
              {unansweredCount > 0
                ? `You have ${unansweredCount} unanswered question${
                    unansweredCount > 1 ? "s" : ""
                  }. Unanswered items are counted as skipped.`
                : "All questions have been answered. Submitting will grade the attempt and reveal all explanations."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setSubmitDialogOpen(false)}>
              Keep reviewing
            </Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? "Grading..." : "Submit test"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AttemptReviewView({
  attempt,
  filter,
  onFilterChange,
  onToggleBookmark,
}: {
  attempt: AttemptDTO;
  filter: "all" | "incorrect" | "correct" | "skipped";
  onFilterChange: (val: "all" | "incorrect" | "correct" | "skipped") => void;
  onToggleBookmark: (questionId: string) => void;
}) {
  const topicBreakdown = React.useMemo(() => {
    const map = new Map<string, { name: string; total: number; correct: number }>();
    for (const item of attempt.items) {
      const slug = item.question.topicSlug;
      const entry = map.get(slug) ?? {
        name: item.question.topicName ?? slug,
        total: 0,
        correct: 0,
      };
      entry.total += 1;
      if (
        item.selectedIndex !== null &&
        item.selectedIndex === item.question.correctIndex
      ) {
        entry.correct += 1;
      }
      map.set(slug, entry);
    }
    return Array.from(map.values());
  }, [attempt.items]);

  const filteredItems = attempt.items.filter((item) => {
    if (filter === "all") return true;
    const skipped = item.selectedIndex === null;
    const correct =
      !skipped && item.selectedIndex === item.question.correctIndex;
    if (filter === "skipped") return skipped;
    if (filter === "correct") return correct;
    return !skipped && !correct;
  });

  return (
    <div className="flex flex-col gap-10 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-border-subtle pb-8">
        <div>
          <Link
            href="/history"
            className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground mb-3"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All attempts
          </Link>
          <p className="text-[13px] font-medium text-muted-foreground">
            Completed {attempt.mode} review · {attempt.subjectName}
          </p>
          <h1 className="mt-1 text-[40px] sm:text-[52px] font-semibold leading-none tracking-[-0.025em] tabular-nums text-foreground">
            {formatPercent(attempt.score ?? 0)}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondaryPill">
            <Link href={`/practice/${attempt.subjectSlug}`}>Practice subject</Link>
          </Button>
          <Button asChild>
            <Link href="/practice">New test</Link>
          </Button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 border-b border-border-subtle pb-8">
        <div>
          <span className="text-[13px] text-muted-foreground">Correct</span>
          <p className="mt-1 text-[24px] font-semibold tabular-nums text-foreground">
            {attempt.correctCount ?? 0}
          </p>
        </div>
        <div>
          <span className="text-[13px] text-muted-foreground">Incorrect</span>
          <p className="mt-1 text-[24px] font-semibold tabular-nums text-foreground">
            {attempt.incorrectCount ?? 0}
          </p>
        </div>
        <div>
          <span className="text-[13px] text-muted-foreground">Skipped</span>
          <p className="mt-1 text-[24px] font-semibold tabular-nums text-foreground">
            {attempt.skippedCount ?? 0}
          </p>
        </div>
        <div>
          <span className="text-[13px] text-muted-foreground">Time taken</span>
          <p className="mt-1 text-[24px] font-semibold tabular-nums text-foreground">
            {formatDuration(attempt.durationSeconds ?? 0)}
          </p>
        </div>
      </div>

      {/* Topic breakdown */}
      <section className="flex flex-col gap-3">
        <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-foreground">
          Breakdown by topic
        </h2>
        <div className="divide-y divide-border-subtle rounded-[12px] border border-border bg-surface-elevated">
          {topicBreakdown.map((t) => {
            const pct = t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0;
            return (
              <div
                key={t.name}
                className="grid gap-2 px-5 py-3.5 sm:grid-cols-12 sm:items-center"
              >
                <span className="text-[14px] font-medium text-foreground sm:col-span-5">
                  {t.name}
                </span>
                <div className="sm:col-span-5">
                  <Progress value={pct} />
                </div>
                <span className="text-[13px] font-mono tabular-nums text-muted-foreground sm:col-span-2 sm:text-right">
                  {t.correct}/{t.total} ({pct}%)
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Question-by-question review */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-foreground">
            Answer review
          </h2>
          <Tabs
            value={filter}
            onValueChange={(v) =>
              onFilterChange(v as "all" | "incorrect" | "correct" | "skipped")
            }
          >
            <TabsList>
              <TabsTrigger value="all">All ({attempt.items.length})</TabsTrigger>
              <TabsTrigger value="incorrect">
                Incorrect ({attempt.incorrectCount ?? 0})
              </TabsTrigger>
              <TabsTrigger value="correct">
                Correct ({attempt.correctCount ?? 0})
              </TabsTrigger>
              <TabsTrigger value="skipped">
                Skipped ({attempt.skippedCount ?? 0})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {filteredItems.length === 0 ? (
          <div className="rounded-[12px] border border-border bg-surface/50 p-8 text-[14px] text-muted-foreground">
            No questions in this filter.
          </div>
        ) : (
          <ol className="flex flex-col gap-4">
            {filteredItems.map((item) => {
              const skipped = item.selectedIndex === null;
              const isCorrect =
                !skipped && item.selectedIndex === item.question.correctIndex;
              const statusLabel = skipped
                ? "Skipped"
                : isCorrect
                ? "Correct"
                : "Incorrect";

              return (
                <li
                  key={item.questionId}
                  className="rounded-[12px] border border-border bg-surface-elevated p-5 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={isCorrect ? "accent" : "neutral"}>
                        {statusLabel}
                      </Badge>
                      <span className="text-[12px] text-muted-foreground">
                        {item.question.topicName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(item.questionId)}
                      aria-label={
                        item.question.bookmarked
                          ? "Remove bookmark"
                          : "Bookmark question"
                      }
                      className={cn(
                        "rounded-[8px] p-1.5 transition-colors hover:bg-surface",
                        item.question.bookmarked
                          ? "text-accent"
                          : "text-muted-foreground"
                      )}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={item.question.bookmarked ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  <p className="mt-3 text-[16px] leading-[1.6] text-foreground">
                    {item.question.prompt}
                  </p>

                  {item.question.codeSnippet && (
                    <pre className="mt-3 overflow-x-auto rounded-[8px] border border-border-subtle bg-surface p-3.5 text-[13px] font-mono">
                      <code>{item.question.codeSnippet}</code>
                    </pre>
                  )}

                  <ul className="mt-4 flex flex-col gap-2">
                    {item.question.options.map((opt, idx) => {
                      const chosen = item.selectedIndex === idx;
                      const answer = idx === item.question.correctIndex;
                      return (
                        <li
                          key={opt}
                          className={cn(
                            "flex items-center justify-between gap-3 rounded-[8px] border px-3.5 py-2.5 text-[14px]",
                            answer && "border-accent bg-accent-tint text-foreground",
                            chosen && !answer && "border-foreground bg-surface text-foreground",
                            !answer && !chosen && "border-border-subtle bg-background text-muted-foreground"
                          )}
                        >
                          <span>
                            <span className="font-mono text-[12px] mr-2">
                              {getOptionLabel(idx)}.
                            </span>
                            {opt}
                          </span>
                          <span className="text-[11px] font-medium shrink-0">
                            {answer ? "Answer" : chosen ? "Your choice" : ""}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {item.question.explanation && (
                    <p className="mt-4 pt-4 border-t border-border-subtle text-[14px] leading-[1.6] text-muted-foreground">
                      <strong className="font-medium text-foreground">
                        Explanation:
                      </strong>{" "}
                      {item.question.explanation}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}

export function TestRunnerSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div className="space-y-4 border-b border-border-subtle pb-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-9 w-44 rounded-full" />
        </div>
        <Skeleton className="h-2 w-full" />
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-8 w-8 rounded-[8px]" />
          ))}
        </div>
      </div>
      <div className="mx-auto w-full max-w-[720px] space-y-4">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-16 w-full" />
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-14 w-full rounded-[10px]" />
        ))}
      </div>
    </div>
  );
}
