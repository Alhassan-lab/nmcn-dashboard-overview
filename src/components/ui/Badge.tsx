import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Tone = "neutral" | "brand" | "ok" | "warn" | "danger" | "info";

const TONES: Record<Tone, string> = {
  neutral:
    "bg-surface-muted text-ink-muted dark:bg-surface-mutedDark dark:text-ink-mutedDark",
  brand: "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300",
  ok: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  warn: "bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  danger: "bg-rose-50 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
  info: "bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
};

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return <span className={cn("chip", TONES[tone], className)}>{children}</span>;
}
