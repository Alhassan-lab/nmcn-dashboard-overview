import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export interface Column<T> {
  key: keyof T | string;
  header: ReactNode;
  align?: "left" | "right" | "center";
  className?: string;
  render?: (row: T) => ReactNode;
}

export function DataTable<T>({
  rows,
  columns,
  empty = "No data",
  className,
  maxRows,
}: {
  rows: T[];
  columns: Column<T>[];
  empty?: string;
  className?: string;
  maxRows?: number;
}) {
  const visible = typeof maxRows === "number" ? rows.slice(0, maxRows) : rows;
  return (
    <div className={cn("overflow-x-auto scrollbar-thin", className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-wide text-ink-muted dark:text-ink-mutedDark">
            {columns.map((c) => (
              <th
                key={String(c.key)}
                className={cn(
                  "py-2 px-3 font-medium border-b border-border dark:border-border-dark",
                  c.align === "right" && "text-right",
                  c.align === "center" && "text-center",
                )}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="py-6 text-center text-ink-muted">
                {empty}
              </td>
            </tr>
          ) : (
            visible.map((row, i) => (
              <tr
                key={i}
                className={cn(
                  "border-b border-border/70 dark:border-border-dark/70 last:border-0",
                  i % 2 === 1 && "bg-surface-muted/50 dark:bg-surface-mutedDark/30",
                )}
              >
                {columns.map((c) => (
                  <td
                    key={String(c.key)}
                    className={cn(
                      "py-2 px-3 num",
                      c.align === "right" && "text-right",
                      c.align === "center" && "text-center",
                      c.className,
                    )}
                  >
                    {c.render
                      ? c.render(row)
                      : ((row as Record<string, unknown>)[String(c.key)] as ReactNode)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      {maxRows && rows.length > maxRows && (
        <p className="px-3 pt-2 text-xs text-ink-muted">
          Showing {maxRows} of {rows.length} rows
        </p>
      )}
    </div>
  );
}
