"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, getOptionLabel } from "@/lib/utils";
import type { SeedQuestion } from "@/lib/seed-data";

interface LandingPreviewProps {
  question: SeedQuestion;
}

export function LandingPreview({ question }: LandingPreviewProps) {
  const [selected, setSelected] = React.useState<number | null>(null);
  const [checked, setChecked] = React.useState(false);

  const isCorrect = checked && selected === question.correctIndex;

  return (
    <div className="rounded-[12px] border border-border bg-surface-elevated p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium text-foreground">
            Operating Systems
          </span>
          <span className="text-muted-foreground text-[13px]">/</span>
          <span className="text-[13px] text-muted-foreground">Deadlocks</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="neutral">{question.examTag}</Badge>
          <Badge variant="neutral" className="capitalize">
            {question.difficulty}
          </Badge>
        </div>
      </div>

      <p className="mt-6 text-[16px] sm:text-[17px] leading-[1.6] text-foreground">
        {question.prompt}
      </p>

      <div className="mt-6 flex flex-col gap-2.5" role="radiogroup" aria-label="Answer options">
        {question.options.map((option, index) => {
          const isSelected = selected === index;
          const isRightOption = checked && index === question.correctIndex;
          const isWrongSelection = checked && isSelected && index !== question.correctIndex;

          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                if (!checked) setSelected(index);
              }}
              className={cn(
                "flex w-full items-center justify-between gap-4 rounded-[8px] border px-4 py-3 text-left text-[15px] transition-colors duration-150 ease-calm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                !checked && isSelected && "border-accent bg-accent-tint text-foreground",
                !checked && !isSelected && "border-border bg-background text-foreground hover:bg-surface",
                isRightOption && "border-accent bg-accent-tint text-foreground",
                isWrongSelection && "border-foreground bg-surface text-foreground",
                checked && !isRightOption && !isWrongSelection && "border-border-subtle bg-background text-muted-foreground"
              )}
            >
              <span className="flex items-center gap-3">
                <span
                  className={cn(
                    "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[12px] font-medium",
                    isSelected && !checked && "border-accent bg-accent text-accent-foreground",
                    isRightOption && "border-accent bg-accent text-accent-foreground",
                    isWrongSelection && "border-foreground bg-foreground text-background",
                    !isSelected && !isRightOption && "border-border text-muted-foreground"
                  )}
                >
                  {getOptionLabel(index)}
                </span>
                <span>{option}</span>
              </span>
              {isRightOption && <Check className="h-4 w-4 text-accent shrink-0" />}
              {isWrongSelection && <X className="h-4 w-4 text-foreground shrink-0" />}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {!checked ? (
            <Button
              size="sm"
              disabled={selected === null}
              onClick={() => setChecked(true)}
            >
              Check answer
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSelected(null);
                setChecked(false);
              }}
            >
              Try again
            </Button>
          )}
          <span className="text-[13px] text-muted-foreground">
            {checked
              ? isCorrect
                ? "Correct answer"
                : "Incorrect — review the explanation below"
              : "Select an option to preview instant study feedback"}
          </span>
        </div>
      </div>

      {checked && (
        <div className="mt-6 border-t border-border-subtle pt-5 animate-fade-in">
          <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
            Explanation
          </p>
          <p className="mt-2 text-[15px] leading-[1.6] text-foreground">
            {question.explanation}
          </p>
        </div>
      )}
    </div>
  );
}
