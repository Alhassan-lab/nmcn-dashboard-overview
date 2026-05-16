import Link from "next/link";
import { Download } from "lucide-react";

export function ExportButton({ dataset, label }: { dataset: string; label?: string }) {
  return (
    <Link
      href={`/api/export/${dataset}`}
      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface-muted dark:border-border-dark dark:bg-surface-dark dark:hover:bg-surface-mutedDark"
    >
      <Download className="h-3.5 w-3.5" /> {label ?? "Export CSV"}
    </Link>
  );
}
