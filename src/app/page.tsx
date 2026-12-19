import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LandingPreview } from "@/components/landing-preview";
import { SEED_QUESTIONS, SEED_SUBJECTS } from "@/lib/seed-data";

const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "Select subjects and topics",
    body: "Filter by core course, specific syllabus unit, and difficulty level before starting a session.",
  },
  {
    number: "02",
    title: "Study or sit timed exams",
    body: "Check explanations immediately in Study mode, or simulate midsem and GATE pacing in Exam mode.",
  },
  {
    number: "03",
    title: "Track weak areas and notes",
    body: "Review every attempt, bookmark questions worth revisiting, and attach concise revision notes.",
  },
];

export default function HomePage() {
  const sampleQuestion = SEED_QUESTIONS[2]; // Banker's / Deadlock resource calculation
  const questionCountBySubject = new Map<string, number>();
  for (const q of SEED_QUESTIONS) {
    questionCountBySubject.set(
      q.subjectSlug,
      (questionCountBySubject.get(q.subjectSlug) ?? 0) + 1
    );
  }

  return (
    <div className="bg-background">
      {/* Hero section */}
      <section className="mx-auto max-w-[1080px] px-5 pt-24 pb-20 sm:px-6 md:pt-32 md:pb-24">
        <div className="max-w-[720px]">
          <p className="text-[13px] font-medium text-muted-foreground tracking-[0.01em]">
            Computer Science &amp; Engineering
          </p>
          <h1 className="mt-4 text-[44px] sm:text-[56px] md:text-[64px] font-semibold leading-[1.06] tracking-[-0.02em] text-foreground">
            Focused test practice for core CSE exams.
          </h1>
          <p className="mt-6 max-w-[58ch] text-[17px] leading-[1.6] text-muted-foreground">
            Examly organizes Operating Systems, DBMS, Networks, Algorithms, Computer
            Organization, and Theory of Computation into clean timed tests and
            topic-level review sessions.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button asChild size="lg">
              <Link href="/practice">Start practicing</Link>
            </Button>
            <Button asChild variant="secondaryPill" size="lg">
              <Link href="/dashboard">
                View overview
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Interactive question preview */}
      <section className="border-t border-border-subtle bg-surface">
        <div className="mx-auto max-w-[1080px] px-5 py-24 sm:px-6 md:py-28">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <h2 className="text-[28px] sm:text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] text-foreground">
                Built for calm, distraction-free reading.
              </h2>
              <p className="mt-4 text-[16px] leading-[1.6] text-muted-foreground">
                One question at a time, clear monospace code snippets, keyboard
                navigation, and direct explanations when you check an answer.
              </p>
            </div>
            <div className="lg:col-span-8">
              <LandingPreview question={sampleQuestion} />
            </div>
          </div>
        </div>
      </section>

      {/* Subject index as hairline-separated editorial rows */}
      <section className="mx-auto max-w-[1080px] px-5 py-24 sm:px-6 md:py-32">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-10 border-b border-border-subtle">
          <div>
            <h2 className="text-[28px] sm:text-[36px] font-semibold leading-[1.12] tracking-[-0.02em] text-foreground">
              Six core subjects
            </h2>
            <p className="mt-2 text-[16px] text-muted-foreground">
              Curated question banks structured by standard undergraduate syllabus units.
            </p>
          </div>
          <Link
            href="/practice"
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-accent hover:underline"
          >
            Open practice builder
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ul className="divide-y divide-border-subtle">
          {SEED_SUBJECTS.map((subject) => {
            const qCount = questionCountBySubject.get(subject.slug) ?? 0;
            return (
              <li key={subject.slug}>
                <Link
                  href={`/practice/${subject.slug}`}
                  className="group grid gap-2 py-6 transition-colors duration-150 sm:grid-cols-12 sm:items-center sm:gap-4"
                >
                  <span className="text-[13px] font-mono text-muted-foreground sm:col-span-2">
                    {subject.code}
                  </span>
                  <div className="sm:col-span-6">
                    <h3 className="text-[18px] font-medium tracking-[-0.01em] text-foreground group-hover:text-accent transition-colors">
                      {subject.name}
                    </h3>
                    <p className="mt-0.5 text-[14px] text-muted-foreground">
                      {subject.shortDescription}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-[13px] text-muted-foreground sm:col-span-4 sm:justify-end">
                    <span>{subject.topics.length} topics</span>
                    <span>{qCount} questions</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Workflow strip */}
      <section className="border-t border-border-subtle bg-surface">
        <div className="mx-auto max-w-[1080px] px-5 py-24 sm:px-6 md:py-28">
          <div className="grid gap-10 md:grid-cols-3 md:gap-12">
            {WORKFLOW_STEPS.map((step) => (
              <div key={step.number} className="flex flex-col gap-3">
                <span className="text-[13px] font-mono text-muted-foreground">
                  {step.number}
                </span>
                <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-foreground">
                  {step.title}
                </h3>
                <p className="text-[15px] leading-[1.6] text-muted-foreground">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
