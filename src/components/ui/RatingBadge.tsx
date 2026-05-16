import { cn } from "@/lib/utils";
import type { RatingBand } from "@/lib/data/institution-rating";

const BAND_CLASS: Record<RatingBand, string> = {
  A: "bg-emerald-600 text-white border-emerald-700 dark:bg-emerald-700",
  B: "bg-sky-600 text-white border-sky-700 dark:bg-sky-700",
  C: "bg-amber-500 text-amber-950 border-amber-600",
  D: "bg-orange-600 text-white border-orange-700",
  E: "bg-rose-600 text-white border-rose-700",
};

export function RatingBadge({
  band,
  score,
  className,
  size = "md",
}: {
  band: RatingBand;
  score?: number;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border font-semibold tabular-nums",
        BAND_CLASS[band],
        size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs",
        className,
      )}
      title={score !== undefined ? `Overall score ${score}` : undefined}
    >
      <span>{band}</span>
      {score !== undefined && <span className="opacity-90 font-medium">{score.toFixed(1)}</span>}
    </span>
  );
}
