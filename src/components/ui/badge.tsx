import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-medium leading-tight tracking-[0.01em] border transition-colors",
  {
    variants: {
      variant: {
        neutral: "border-border-subtle bg-surface text-muted-foreground",
        ink: "border-foreground/15 bg-background text-foreground",
        solid: "border-foreground bg-foreground text-background",
        accent: "border-accent/25 bg-accent-tint text-accent",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
