"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/state-views";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Difficulty, SubjectDTO, TestMode } from "@/types/examly";

export function PracticeBuilder() {
  const router = useRouter();
  const { status: authStatus } = useSession();

  const [subjects, setSubjects] = React.useState<SubjectDTO[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [selectedSlug, setSelectedSlug] = React.useState<string>("");
  const [selectedTopics, setSelectedTopics] = React.useState<string[]>([]);
  const [difficulty, setDifficulty] = React.useState<"all" | Difficulty>("all");
  const [mode, setMode] = React.useState<TestMode>("study");
  const [questionCount, setQuestionCount] = React.useState<number>(5);
  const [creating, setCreating] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const loadSubjects = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/subjects", { cache: "no-store" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to load subjects.");
      }
      const json: { subjects: SubjectDTO[] } = await res.json();
      setSubjects(json.subjects);
      if (json.subjects.length > 0) {
        setSelectedSlug((prev) => prev || json.subjects[0].slug);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load subjects.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  const activeSubject = subjects.find((s) => s.slug === selectedSlug) ?? null;

  function toggleTopic(slug: string) {
    setSelectedTopics((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  }

  async function handleStartTest(e: React.FormEvent) {
    e.preventDefault();
    if (!activeSubject) return;
    setSubmitError(null);

    if (authStatus !== "authenticated") {
      router.push(`/signin?callbackUrl=${encodeURIComponent("/practice")}`);
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectSlug: activeSubject.slug,
          topicSlugs: selectedTopics,
          mode,
          difficulty,
          questionCount,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || "Could not start test session.");
      }
      router.push(`/tests/${body.id}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not start test session.");
      setCreating(false);
    }
  }

  if (loading) {
    return <PracticeSkeleton />;
  }

  if (error) {
    return (
      <ErrorState
        title="Subjects unavailable"
        message={error}
        onRetry={loadSubjects}
      />
    );
  }

  if (subjects.length === 0) {
    return (
      <EmptyState
        title="No subjects seeded yet"
        description="Connect your MongoDB database and run npm run seed to populate the six core Computer Science courses and question bank."
      />
    );
  }

  return (
    <div className="flex flex-col gap-12 animate-fade-in">
      <div className="max-w-[60ch]">
        <p className="text-[13px] font-medium text-muted-foreground">Practice</p>
        <h1 className="mt-1 text-[32px] sm:text-[40px] font-semibold leading-[1.1] tracking-[-0.02em] text-foreground">
          Build a practice session
        </h1>
        <p className="mt-3 text-[16px] leading-[1.6] text-muted-foreground">
          Choose a course, narrow down topics and difficulty, then practice untimed
          with instant feedback or sit a timed exam.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Subject list */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <h2 className="text-[14px] font-medium text-muted-foreground">
            Core subjects
          </h2>
          <ul className="divide-y divide-border-subtle rounded-[12px] border border-border bg-surface-elevated">
            {subjects.map((subject) => {
              const selected = subject.slug === selectedSlug;
              return (
                <li key={subject.slug}>
                  <div
                    className={cn(
                      "flex flex-col gap-3 px-5 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between",
                      selected && "bg-accent-tint/60"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSlug(subject.slug);
                        setSelectedTopics([]);
                        setSubmitError(null);
                      }}
                      className="flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[6px]"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-[12px] font-mono text-muted-foreground">
                          {subject.code}
                        </span>
                        <span
                          className={cn(
                            "text-[16px] font-medium tracking-[-0.01em]",
                            selected ? "text-accent" : "text-foreground"
                          )}
                        >
                          {subject.name}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-muted-foreground">
                        {subject.shortDescription}
                      </p>
                      <p className="mt-1.5 text-[12px] text-muted-foreground">
                        Sem {subject.semester} · {subject.topics.length} topics ·{" "}
                        {subject.questionCount} questions
                      </p>
                    </button>

                    <Link
                      href={`/practice/${subject.slug}`}
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-accent shrink-0"
                    >
                      Bank
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Session configuration panel */}
        <form
          onSubmit={handleStartTest}
          className="lg:col-span-5 rounded-[12px] border border-border bg-surface-elevated p-6 flex flex-col gap-6"
        >
          <div>
            <p className="text-[12px] font-mono text-muted-foreground">
              {activeSubject?.code}
            </p>
            <h2 className="mt-0.5 text-[20px] font-semibold tracking-[-0.015em] text-foreground">
              {activeSubject?.name}
            </h2>
          </div>

          {/* Topic multi-select pills */}
          {activeSubject && (
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <Label>Topics</Label>
                {selectedTopics.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedTopics([])}
                    className="text-[12px] text-accent hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {activeSubject.topics.map((topic) => {
                  const active = selectedTopics.includes(topic.slug);
                  return (
                    <button
                      key={topic.slug}
                      type="button"
                      onClick={() => toggleTopic(topic.slug)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                        active
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-background text-foreground hover:bg-surface"
                      )}
                    >
                      {topic.name}
                    </button>
                  );
                })}
              </div>
              <p className="text-[12px] text-muted-foreground">
                {selectedTopics.length === 0
                  ? "All topics included."
                  : `${selectedTopics.length} topic${selectedTopics.length > 1 ? "s" : ""} selected.`}
              </p>
            </div>
          )}

          {/* Mode toggle */}
          <div className="flex flex-col gap-2.5">
            <Label>Mode</Label>
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Test mode">
              {(["study", "exam"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                  onClick={() => setMode(m)}
                  className={cn(
                    "rounded-[8px] border px-3 py-2.5 text-left transition-colors duration-150",
                    mode === m
                      ? "border-accent bg-accent-tint text-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-surface hover:text-foreground"
                  )}
                >
                  <span className="block text-[14px] font-medium capitalize text-foreground">
                    {m}
                  </span>
                  <span className="block text-[12px] text-muted-foreground">
                    {m === "study" ? "Instant explanations" : "90s per question timer"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="difficulty-select">Difficulty</Label>
              <Select
                value={difficulty}
                onValueChange={(val) => setDifficulty(val as "all" | Difficulty)}
              >
                <SelectTrigger id="difficulty-select">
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

            <div className="flex flex-col gap-2">
              <Label htmlFor="count-select">Questions</Label>
              <Select
                value={String(questionCount)}
                onValueChange={(val) => setQuestionCount(Number(val))}
              >
                <SelectTrigger id="count-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 questions</SelectItem>
                  <SelectItem value="10">10 questions</SelectItem>
                  <SelectItem value="20">20 questions</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {submitError && (
            <p role="alert" className="text-[13px] text-foreground border border-border bg-surface rounded-[8px] px-3 py-2.5">
              {submitError}
            </p>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={creating}>
            {creating
              ? "Preparing session..."
              : authStatus === "authenticated"
              ? `Start ${mode} session`
              : "Sign in to start"}
          </Button>
        </form>
      </div>
    </div>
  );
}

export function PracticeSkeleton() {
  return (
    <div className="flex flex-col gap-10">
      <div className="space-y-2.5">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <div className="grid gap-10 lg:grid-cols-12">
        <Skeleton className="h-96 w-full rounded-[12px] lg:col-span-7" />
        <Skeleton className="h-96 w-full rounded-[12px] lg:col-span-5" />
      </div>
    </div>
  );
}
