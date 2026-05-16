import { cn, fmtCompact, fmtDelta } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { ReactNode } from "react";

export interface KpiProps {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  delta?: number;
  icon?: ReactNode;
  emphasis?: "default" | "brand";
  trendInverse?: boolean;
}

export function Kpi({ label, value, hint, delta, icon, emphasis = "default", trendInverse }: KpiProps) {
  const positive = delta !== undefined && delta > 0;
  const negative = delta !== undefined && delta < 0;
  const goodIsUp = !trendInverse;
  const trendTone =
    delta === undefined || delta === 0
      ? "text-ink-muted dark:text-ink-mutedDark"
      : (positive && goodIsUp) || (negative && !goodIsUp)
        ? "text-emerald-600 dark:text-emerald-400"
        : "text-rose-600 dark:text-rose-400";

  return (
    <div
      className={cn(
        "card flex flex-col gap-2",
        emphasis === "brand" &&
          "bg-gradient-to-br from-brand-600 to-brand-700 text-white border-brand-700 shadow-none",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "text-[11px] font-medium uppercase tracking-wide",
            emphasis === "brand" ? "text-brand-100" : "text-ink-muted dark:text-ink-mutedDark",
          )}
        >
          {label}
        </span>
        {icon && (
          <span
            className={cn(
              "shrink-0 rounded-lg p-1.5",
              emphasis === "brand"
                ? "bg-white/15 text-white"
                : "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300",
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <div className={cn("num text-2xl font-semibold tracking-tight", emphasis === "brand" && "text-white")}>{value}</div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className={cn(emphasis === "brand" ? "text-brand-100/90" : "text-ink-muted dark:text-ink-mutedDark")}>{hint}</span>
        {delta !== undefined && (
          <span className={cn("inline-flex items-center gap-0.5 font-medium num", trendTone)}>
            {delta > 0 ? (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ) : delta < 0 ? (
              <ArrowDownRight className="h-3.5 w-3.5" />
            ) : (
              <Minus className="h-3.5 w-3.5" />
            )}
            {fmtDelta(delta)}
          </span>
        )}
      </div>
    </div>
  );
}

export function KpiValue({ value }: { value: number }) {
  return <>{fmtCompact(value)}</>;
}
