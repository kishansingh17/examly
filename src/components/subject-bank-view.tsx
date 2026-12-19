"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft, Bookmark, ChevronDown, ChevronUp, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/state-views";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, formatPercent, getOptionLabel } from "@/lib/utils";
import type { Difficulty, QuestionDTO, SubjectDTO } from "@/types/examly";

interface SubjectBankPayload {
  subject: SubjectDTO;
  questions: QuestionDTO[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  authenticated: boolean;
}

export function SubjectBankView({ slug }: { slug: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status: authStatus } = useSession();

  const initialTopic = searchParams.get("topic") || "all";

  const [data, setData] = React.useState<SubjectBankPayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [topic, setTopic] = React.useState(initialTopic);
  const [difficulty, setDifficulty] = React.useState<"all" | Difficulty>("all");
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [expandedIds, setExpandedIds] = React.useState<Set<string>>(new Set());
  const [startingTest, setStartingTest] = React.useState(false);
  const [bookmarkBusyId, setBookmarkBusyId] = React.useState<string | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (topic !== "all") qs.set("topic", topic);
      if (difficulty !== "all") qs.set("difficulty", difficulty);
      if (debouncedSearch) qs.set("search", debouncedSearch);

      const res = await fetch(`/api/subjects/${encodeURIComponent(slug)}?${qs.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Could not load subject bank.");
      }
      const json: SubjectBankPayload = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load subject bank.");
    } finally {
      setLoading(false);
    }
  }, [slug, topic, difficulty, debouncedSearch]);

  React.useEffect(() => {
    load();
  }, [load]);

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function toggleBookmark(questionId: string) {
    if (authStatus !== "authenticated") {
      router.push(`/signin?callbackUrl=${encodeURIComponent(`/practice/${slug}`)}`);
      return;
    }
    setBookmarkBusyId(questionId);
    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId }),
      });
      if (res.ok) {
        const result: { bookmarked: boolean } = await res.json();
        setData((prev) =>
          prev
            ? {
                ...prev,
                questions: prev.questions.map((q) =>
                  q.id === questionId ? { ...q, bookmarked: result.bookmarked } : q
                ),
              }
            : prev
        );
      }
    } finally {
      setBookmarkBusyId(null);
    }
  }

  async function startSubjectTest(mode: "study" | "exam") {
    if (authStatus !== "authenticated") {
      router.push(`/signin?callbackUrl=${encodeURIComponent(`/practice/${slug}`)}`);
      return;
    }
    setStartingTest(true);
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectSlug: slug,
          topicSlugs: topic !== "all" ? [topic] : [],
          mode,
          difficulty,
          questionCount: 10,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "Failed to start test.");
        setStartingTest(false);
        return;
      }
      router.push(`/tests/${body.id}`);
    } catch {
      setError("Failed to start test.");
      setStartingTest(false);
    }
  }

  if (loading && !data) {
    return <SubjectBankSkeleton />;
  }

  if (error && !data) {
    return <ErrorState title="Subject unavailable" message={error} onRetry={load} />;
  }

  if (!data) return null;

  return (
    <div className="flex flex-col gap-10 animate-fade-in">
      <div className="flex flex-col gap-4">
        <Link
          href="/practice"
          className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground w-fit"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All subjects
        </Link>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[60ch]">
            <p className="text-[13px] font-mono text-muted-foreground">
              {data.subject.code} · Semester {data.subject.semester}
            </p>
            <h1 className="mt-1 text-[32px] sm:text-[40px] font-semibold leading-[1.1] tracking-[-0.02em] text-foreground">
              {data.subject.name}
            </h1>
            <p className="mt-2.5 text-[16px] leading-[1.6] text-muted-foreground">
              {data.subject.shortDescription}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="secondaryPill"
              onClick={() => startSubjectTest("exam")}
              disabled={startingTest}
            >
              Timed exam
            </Button>
            <Button onClick={() => startSubjectTest("study")} disabled={startingTest}>
              {startingTest ? "Starting..." : "Practice topic"}
            </Button>
          </div>
        </div>
      </div>

      {/* Topic strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 border-y border-border-subtle py-6">
        {data.subject.topics.map((t) => {
          const active = topic === t.slug;
          return (
            <button
              key={t.slug}
              type="button"
              onClick={() => setTopic(active ? "all" : t.slug)}
              className={cn(
                "flex flex-col items-start gap-1 rounded-[10px] border p-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                active
                  ? "border-accent bg-accent-tint"
                  : "border-border-subtle bg-background hover:bg-surface"
              )}
            >
              <span className="text-[14px] font-medium text-foreground">{t.name}</span>
              <span className="text-[12px] text-muted-foreground">
                {t.questionCount ?? 0} questions
                {t.accuracy !== null && t.accuracy !== undefined
                  ? ` · ${formatPercent(t.accuracy)}`
                  : ""}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="search"
            placeholder="Search questions or tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            aria-label="Search questions"
          />
        </div>

        <div className="flex items-center gap-3">
          <Select
            value={topic}
            onValueChange={(v) => setTopic(v)}
          >
            <SelectTrigger className="w-[170px]" aria-label="Filter by topic">
              <SelectValue placeholder="All topics" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All topics</SelectItem>
              {data.subject.topics.map((t) => (
                <SelectItem key={t.slug} value={t.slug}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={difficulty}
            onValueChange={(v) => setDifficulty(v as "all" | Difficulty)}
          >
            <SelectTrigger className="w-[130px]" aria-label="Filter by difficulty">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All levels</SelectItem>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-[13px] border border-border rounded-[8px] px-4 py-3 bg-surface">
          {error}
        </p>
      )}

      {/* Question list */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-[12px]" />
          ))}
        </div>
      ) : data.questions.length === 0 ? (
        <EmptyState
          title="No matching questions"
          description="Try clearing your search query or selecting a broader topic and difficulty level."
          actionLabel="Reset filters"
          onAction={() => {
            setTopic("all");
            setDifficulty("all");
            setSearch("");
          }}
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {data.questions.map((q) => {
            const expanded = expandedIds.has(q.id);
            return (
              <li
                key={q.id}
                className="rounded-[12px] border border-border bg-surface-elevated p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[12px] font-medium text-muted-foreground">
                      {q.topicName}
                    </span>
                    <Badge variant="neutral" className="capitalize">
                      {q.difficulty}
                    </Badge>
                    {q.examTag && <Badge variant="neutral">{q.examTag}</Badge>}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(q.id)}
                    disabled={bookmarkBusyId === q.id}
                    aria-label={q.bookmarked ? "Remove bookmark" : "Bookmark question"}
                    className={cn(
                      "rounded-[8px] p-1.5 transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                      q.bookmarked ? "text-accent" : "text-muted-foreground"
                    )}
                  >
                    <Bookmark
                      className="h-4 w-4"
                      fill={q.bookmarked ? "currentColor" : "none"}
                    />
                  </button>
                </div>

                <p className="mt-3 text-[16px] leading-[1.6] text-foreground">
                  {q.prompt}
                </p>

                {q.codeSnippet && (
                  <pre className="mt-4 overflow-x-auto rounded-[8px] border border-border-subtle bg-surface p-4 text-[13px] leading-relaxed font-mono text-foreground">
                    <code>{q.codeSnippet}</code>
                  </pre>
                )}

                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, idx) => {
                    const isAnswer = expanded && idx === q.correctIndex;
                    return (
                      <li
                        key={opt}
                        className={cn(
                          "rounded-[8px] border px-3.5 py-2.5 text-[14px] flex items-start gap-2.5",
                          isAnswer
                            ? "border-accent bg-accent-tint text-foreground"
                            : "border-border-subtle bg-background text-foreground"
                        )}
                      >
                        <span className="font-mono text-[12px] text-muted-foreground mt-0.5">
                          {getOptionLabel(idx)}.
                        </span>
                        <span>{opt}</span>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => toggleExpand(q.id)}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-accent hover:underline"
                  >
                    {expanded ? (
                      <>
                        Hide answer <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        Show answer &amp; explanation <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>

                {expanded && q.explanation && (
                  <p className="mt-3 text-[14px] leading-[1.6] text-muted-foreground animate-fade-in">
                    <strong className="font-medium text-foreground">
                      Answer {q.correctIndex !== undefined ? getOptionLabel(q.correctIndex) : ""}:
                    </strong>{" "}
                    {q.explanation}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function SubjectBankSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-5 w-[440px] max-w-full" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-20 w-full rounded-[10px]" />
        ))}
      </div>
      <Skeleton className="h-10 w-full max-w-sm" />
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-40 w-full rounded-[12px]" />
        ))}
      </div>
    </div>
  );
}
