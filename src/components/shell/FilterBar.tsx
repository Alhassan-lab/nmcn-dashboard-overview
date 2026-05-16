"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Filter, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterDef {
  key: string;
  label: string;
  options: FilterOption[];
}

export function FilterBar({ filters }: { filters: FilterDef[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}?${next.toString()}`);
  }

  function reset() {
    router.replace(pathname);
  }

  const active = filters.some((f) => params.get(f.key));

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
        <Filter className="h-3.5 w-3.5" /> Filters
      </span>
      {filters.map((f) => {
        const current = params.get(f.key) ?? "";
        return (
          <label
            key={f.key}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2 py-1 text-xs dark:border-border-dark dark:bg-surface-dark"
          >
            <span className="text-ink-muted">{f.label}</span>
            <select
              value={current}
              onChange={(e) => update(f.key, e.target.value)}
              className={cn(
                "h-7 bg-transparent text-xs focus:outline-none",
                current ? "font-medium text-ink dark:text-ink-dark" : "text-ink-muted",
              )}
            >
              <option value="">All</option>
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        );
      })}
      {active && (
        <button
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2 py-1 text-xs text-ink-muted hover:text-rose-600 hover:border-rose-200 dark:border-border-dark dark:bg-surface-dark"
        >
          <X className="h-3 w-3" /> Reset
        </button>
      )}
    </div>
  );
}
