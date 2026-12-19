"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { Bookmark, Check, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthGate, EmptyState, ErrorState } from "@/components/state-views";
import { getOptionLabel } from "@/lib/utils";
import type { BookmarkDTO } from "@/types/examly";

export function BookmarksView() {
  const { status: authStatus } = useSession();

  const [items, setItems] = React.useState<BookmarkDTO[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");
  const [draftNotes, setDraftNotes] = React.useState<Record<string, string>>({});
  const [savingId, setSavingId] = React.useState<string | null>(null);
  const [savedId, setSavedId] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/bookmarks", { cache: "no-store" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Unable to load saved questions.");
      }
      const json: { bookmarks: BookmarkDTO[] } = await res.json();
      setItems(json.bookmarks);
      const notes: Record<string, string> = {};
      for (const b of json.bookmarks) {
        notes[b.questionId] = b.note;
      }
      setDraftNotes(notes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load saved questions.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (authStatus === "authenticated") {
      load();
    } else if (authStatus === "unauthenticated") {
      setLoading(false);
    }
  }, [authStatus, load]);

  async function saveNote(questionId: string) {
    setSavingId(questionId);
    setError(null);
    try {
      const note = draftNotes[questionId] ?? "";
      const res = await fetch(`/api/bookmarks/${encodeURIComponent(questionId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to save note.");
      }
      setItems((prev) =>
        prev.map((item) =>
          item.questionId === questionId ? { ...item, note } : item
        )
      );
      setSavedId(questionId);
      setTimeout(() => {
        setSavedId((curr) => (curr === questionId ? null : curr));
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save note.");
    } finally {
      setSavingId(null);
    }
  }

  async function removeBookmark(questionId: string) {
    const res = await fetch(`/api/bookmarks/${encodeURIComponent(questionId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.questionId !== questionId));
    }
  }

  if (authStatus === "loading" || (authStatus === "authenticated" && loading)) {
    return <BookmarksSkeleton />;
  }

  if (authStatus === "unauthenticated") {
    return (
      <AuthGate
        title="Sign in to access bookmarks"
        description="Save challenging problems from any subject bank or completed test and attach concise revision notes."
        callbackUrl="/bookmarks"
      />
    );
  }

  if (error && items.length === 0) {
    return <ErrorState title="Bookmarks unavailable" message={error} onRetry={load} />;
  }

  const query = search.trim().toLowerCase();
  const visible = query
    ? items.filter(
        (b) =>
          b.question.prompt.toLowerCase().includes(query) ||
          b.subjectName.toLowerCase().includes(query) ||
          b.topicName.toLowerCase().includes(query) ||
          (draftNotes[b.questionId] ?? "").toLowerCase().includes(query)
      )
    : items;

  return (
    <div className="flex flex-col gap-10 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-medium text-muted-foreground">Bookmarks</p>
          <h1 className="mt-1 text-[32px] sm:text-[40px] font-semibold leading-[1.1] tracking-[-0.02em] text-foreground">
            Saved questions
          </h1>
          <p className="mt-2 text-[15px] text-muted-foreground">
            Review tricky questions and maintain short personal notes for exam revision.
          </p>
        </div>

        {items.length > 0 && (
          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="search"
              placeholder="Search saved items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              aria-label="Search bookmarked questions"
            />
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-[8px] border border-border bg-surface px-4 py-3 text-[13px] text-foreground">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <EmptyState
          title="No saved questions yet"
          description="Use the bookmark icon in any subject bank or during test review to keep important questions and notes here."
          actionLabel="Browse subjects"
          actionHref="/practice"
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No matching bookmarks"
          description="Nothing in your saved questions matched your search."
          actionLabel="Clear search"
          onAction={() => setSearch("")}
        />
      ) : (
        <ul className="flex flex-col gap-5">
          {visible.map((b) => {
            const noteValue = draftNotes[b.questionId] ?? "";
            const isDirty = noteValue !== b.note;
            const correctIdx = b.question.correctIndex;

            return (
              <li
                key={b.id}
                className="rounded-[12px] border border-border bg-surface-elevated p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-medium text-foreground">
                      {b.subjectName}
                    </span>
                    <span className="text-muted-foreground text-[13px]">/</span>
                    <span className="text-[13px] text-muted-foreground">{b.topicName}</span>
                    <Badge variant="neutral" className="capitalize">
                      {b.question.difficulty}
                    </Badge>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeBookmark(b.questionId)}
                    aria-label="Remove bookmark"
                    className="rounded-[8px] p-1.5 text-accent transition-colors hover:bg-surface"
                  >
                    <Bookmark className="h-4 w-4" fill="currentColor" />
                  </button>
                </div>

                <p className="mt-3 text-[16px] leading-[1.6] text-foreground">
                  {b.question.prompt}
                </p>

                {b.question.codeSnippet && (
                  <pre className="mt-3 overflow-x-auto rounded-[8px] border border-border-subtle bg-surface p-3.5 text-[13px] font-mono">
                    <code>{b.question.codeSnippet}</code>
                  </pre>
                )}

                {correctIdx !== undefined && (
                  <div className="mt-4 rounded-[8px] border border-border-subtle bg-surface/60 px-4 py-3 text-[14px]">
                    <p className="font-medium text-foreground">
                      Answer {getOptionLabel(correctIdx)}: {b.question.options[correctIdx]}
                    </p>
                    {b.question.explanation && (
                      <p className="mt-1 text-muted-foreground leading-relaxed">
                        {b.question.explanation}
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-5 pt-4 border-t border-border-subtle flex flex-col gap-2.5">
                  <Label htmlFor={`note-${b.questionId}`} className="text-[13px] text-muted-foreground">
                    Revision note
                  </Label>
                  <Textarea
                    id={`note-${b.questionId}`}
                    value={noteValue}
                    maxLength={1000}
                    placeholder="Write down the formula, trap, or intuition to remember..."
                    onChange={(e) =>
                      setDraftNotes((prev) => ({
                        ...prev,
                        [b.questionId]: e.target.value,
                      }))
                    }
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-muted-foreground">
                      {noteValue.length}/1000 characters
                    </span>
                    <Button
                      variant={isDirty ? "primaryControl" : "secondary"}
                      size="sm"
                      disabled={savingId === b.questionId || (!isDirty && savedId !== b.questionId)}
                      onClick={() => saveNote(b.questionId)}
                    >
                      {savedId === b.questionId ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Saved
                        </>
                      ) : savingId === b.questionId ? (
                        "Saving..."
                      ) : (
                        "Save note"
                      )}
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function BookmarksSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-5 w-80 max-w-full" />
      </div>
      <Skeleton className="h-56 w-full rounded-[12px]" />
      <Skeleton className="h-56 w-full rounded-[12px]" />
    </div>
  );
}
