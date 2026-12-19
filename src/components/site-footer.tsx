import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-background">
      <div className="mx-auto flex max-w-[1080px] flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold tracking-[-0.015em] text-foreground">
            Examly
          </span>
          <p className="text-xs text-muted-foreground">
            Structured practice for core Computer Science coursework.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
          <Link
            href="/practice"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Subjects
          </Link>
          <Link
            href="/dashboard"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Overview
          </Link>
          <Link
            href="/history"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            History
          </Link>
          <Link
            href="/bookmarks"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Bookmarks
          </Link>
          <Link
            href="/settings"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Settings
          </Link>
        </nav>
      </div>
    </footer>
  );
}
