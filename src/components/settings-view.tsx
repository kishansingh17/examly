"use client";

import * as React from "react";
import { signOut, useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AuthGate, ErrorState } from "@/components/state-views";
import { cn } from "@/lib/utils";
import type { TestMode, UserPreferences } from "@/types/examly";

interface SettingsPayload {
  profile: {
    name: string;
    email: string;
    image: string | null;
    createdAt: string;
  };
  preferences: UserPreferences;
}

export function SettingsView() {
  const { status: authStatus } = useSession();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  const [profile, setProfile] = React.useState<SettingsPayload["profile"] | null>(null);
  const [defaultMode, setDefaultMode] = React.useState<TestMode>("study");
  const [defaultQuestionCount, setDefaultQuestionCount] = React.useState<5 | 10 | 20>(10);
  const [dailyGoal, setDailyGoal] = React.useState<string>("20");

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/settings", { cache: "no-store" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Unable to load preferences.");
      }
      const json: SettingsPayload = await res.json();
      setProfile(json.profile);
      setDefaultMode(json.preferences.defaultMode);
      setDefaultQuestionCount(json.preferences.defaultQuestionCount);
      setDailyGoal(String(json.preferences.dailyGoal));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load preferences.");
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

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);

    const parsedGoal = Number(dailyGoal);
    if (!Number.isInteger(parsedGoal) || parsedGoal < 5 || parsedGoal > 200) {
      setError("Daily goal must be a whole number between 5 and 200 questions.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          defaultMode,
          defaultQuestionCount,
          dailyGoal: parsedGoal,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || "Could not save preferences.");
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save preferences.");
    } finally {
      setSaving(false);
    }
  }

  if (authStatus === "loading" || (authStatus === "authenticated" && loading)) {
    return <SettingsSkeleton />;
  }

  if (authStatus === "unauthenticated") {
    return (
      <AuthGate
        title="Sign in to manage preferences"
        description="Configure your default test mode, session length, daily question target, and appearance."
        callbackUrl="/settings"
      />
    );
  }

  if (error && !profile) {
    return <ErrorState title="Settings unavailable" message={error} onRetry={load} />;
  }

  return (
    <div className="max-w-[680px] flex flex-col gap-10 animate-fade-in">
      <div>
        <p className="text-[13px] font-medium text-muted-foreground">Settings</p>
        <h1 className="mt-1 text-[32px] sm:text-[40px] font-semibold leading-[1.1] tracking-[-0.02em] text-foreground">
          Preferences
        </h1>
      </div>

      {/* Account section */}
      {profile && (
        <section className="rounded-[12px] border border-border bg-surface-elevated p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[16px] font-medium text-foreground">{profile.name}</p>
            <p className="text-[14px] text-muted-foreground">{profile.email}</p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            Sign out
          </Button>
        </section>
      )}

      {/* Appearance */}
      <section className="rounded-[12px] border border-border bg-surface-elevated p-6 flex flex-col gap-4">
        <div>
          <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-foreground">
            Appearance
          </h2>
          <p className="mt-1 text-[14px] text-muted-foreground">
            Choose a light or dark neutral palette, or match your device setting.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Color theme">
          {(["light", "dark", "system"] as const).map((option) => {
            const active = mounted && theme === option;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTheme(option)}
                className={cn(
                  "rounded-[8px] border px-3 py-2 text-[14px] font-medium capitalize transition-colors",
                  active
                    ? "border-accent bg-accent-tint text-accent"
                    : "border-border bg-background text-foreground hover:bg-surface"
                )}
              >
                {option}
              </button>
            );
          })}
        </div>
      </section>

      {/* Study defaults */}
      <form
        onSubmit={handleSave}
        className="rounded-[12px] border border-border bg-surface-elevated p-6 flex flex-col gap-6"
      >
        <div>
          <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-foreground">
            Study defaults
          </h2>
          <p className="mt-1 text-[14px] text-muted-foreground">
            Used to pre-populate new sessions and track your daily target.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="default-mode">Default mode</Label>
            <Select
              value={defaultMode}
              onValueChange={(v) => setDefaultMode(v as TestMode)}
            >
              <SelectTrigger id="default-mode">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="study">Study (instant feedback)</SelectItem>
                <SelectItem value="exam">Exam (timed)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="default-count">Default question count</Label>
            <Select
              value={String(defaultQuestionCount)}
              onValueChange={(v) => setDefaultQuestionCount(Number(v) as 5 | 10 | 20)}
            >
              <SelectTrigger id="default-count">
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

        <div className="flex flex-col gap-2 max-w-[220px]">
          <Label htmlFor="daily-goal">Daily question goal</Label>
          <Input
            id="daily-goal"
            type="number"
            min={5}
            max={200}
            value={dailyGoal}
            onChange={(e) => setDailyGoal(e.target.value)}
          />
          <p className="text-[12px] text-muted-foreground">Between 5 and 200 questions per day.</p>
        </div>

        {error && (
          <p role="alert" className="rounded-[8px] border border-border bg-surface px-3.5 py-2.5 text-[13px] text-foreground">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save preferences"}
          </Button>
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-[13px] text-accent">
              <Check className="h-3.5 w-3.5" />
              Saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="max-w-[680px] flex flex-col gap-8">
      <div className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-10 w-44" />
      </div>
      <Skeleton className="h-24 w-full rounded-[12px]" />
      <Skeleton className="h-36 w-full rounded-[12px]" />
      <Skeleton className="h-64 w-full rounded-[12px]" />
    </div>
  );
}
