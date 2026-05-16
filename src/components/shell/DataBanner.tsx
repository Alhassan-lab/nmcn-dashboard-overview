import { TriangleAlert } from "lucide-react";
import { fmtDateTime } from "@/lib/utils";
import { getRepository } from "@/lib/data/repository";

export function DataBanner() {
  const meta = getRepository().getMeta();
  return (
    <div className="border-b border-amber-200/70 bg-amber-50 px-4 py-2 text-xs text-amber-900 dark:border-amber-900/30 dark:bg-amber-950/40 dark:text-amber-200 lg:px-6">
      <div className="flex items-center gap-2">
        <TriangleAlert className="h-3.5 w-3.5 shrink-0" />
        <span>
          <strong>Sample data</strong> — dataset {" "}
          <code className="font-mono text-[11px] rounded bg-amber-100 px-1 py-0.5 dark:bg-amber-900/50">
            {meta.version}
          </code>{" "}
          generated {fmtDateTime(meta.generatedAt)}. Numbers are illustrative pending live NMCN
          API integration.
        </span>
      </div>
    </div>
  );
}
