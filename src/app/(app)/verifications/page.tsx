import { Card, CardHeader } from "@/components/ui/Card";
import { Kpi, KpiValue } from "@/components/ui/Kpi";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/shell/PageHeader";
import { AreaTrend } from "@/components/charts/AreaTrend";
import { Donut, DonutLegend } from "@/components/charts/Donut";
import { ExportButton } from "@/components/ui/ExportButton";
import { getRepository } from "@/lib/data/repository";
import { fmtInt, fmtPct } from "@/lib/utils";
import type { VerificationStatus } from "@/lib/types";

const STATUS_LABEL: Record<VerificationStatus, string> = {
  submitted: "Submitted",
  in_review: "In Review",
  approved: "Approved",
  rejected: "Rejected",
};

const STATUS_TONE: Record<VerificationStatus, "info" | "warn" | "ok" | "danger"> = {
  submitted: "info",
  in_review: "warn",
  approved: "ok",
  rejected: "danger",
};

const STATUS_COLOR: Record<VerificationStatus, string> = {
  submitted: "#0ea5e9",
  in_review: "#f59e0b",
  approved: "#059669",
  rejected: "#ef4444",
};

export default function VerificationsPage() {
  const repo = getRepository();
  const breakdown = repo.getVerificationsBreakdown();
  const trend = repo.getVerificationsTrend(12);
  const byDest = repo.getVerificationsByDestination();
  const total = breakdown.reduce((s, b) => s + b.count, 0);
  const approved = breakdown.find((b) => b.status === "approved")?.count ?? 0;
  const backlog =
    (breakdown.find((b) => b.status === "submitted")?.count ?? 0) +
    (breakdown.find((b) => b.status === "in_review")?.count ?? 0);

  const donutData = breakdown.map((b) => ({
    label: STATUS_LABEL[b.status],
    value: b.count,
    color: STATUS_COLOR[b.status],
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Verifications"
        description="Applications received for credential verification by international and domestic destinations."
        actions={<ExportButton dataset="verifications" />}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="All applications" value={<KpiValue value={total} />} hint="Rolling 12+ months" />
        <Kpi label="Backlog" value={<KpiValue value={backlog} />} hint="Submitted + in review" trendInverse />
        <Kpi label="Approved" value={<KpiValue value={approved} />} hint={`${fmtPct(total === 0 ? 0 : (approved / total) * 100)}`} />
        <Kpi
          label="Top destination"
          value={byDest[0]?.destination.split("—")[0]?.trim() ?? "—"}
          hint={`${fmtInt(byDest[0]?.count ?? 0)} applications`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Applications received" subtitle="Monthly trend, last 12 months" />
          <AreaTrend
            data={trend}
            xKey="bucket"
            series={[{ key: "count", label: "Applications", color: "#2563eb" }]}
            xFormat="yearMonthShort"
            height={280}
          />
        </Card>
        <Card>
          <CardHeader title="Status breakdown" subtitle="Cumulative pipeline" />
          <Donut data={donutData} centerValue={fmtInt(total)} centerLabel="Total" />
          <DonutLegend data={donutData} />
        </Card>
      </div>

      <Card>
        <CardHeader title="Destinations" subtitle="Where verified credentials are sent" />
        <DataTable
          rows={byDest}
          columns={[
            {
              key: "destination",
              header: "Destination",
              align: "left",
              render: (r) => <span className="font-medium">{r.destination}</span>,
            },
            { key: "count", header: "Applications", align: "right", render: (r) => fmtInt(r.count) },
            {
              key: "share",
              header: "Share",
              align: "right",
              render: (r) => fmtPct(total === 0 ? 0 : (r.count / total) * 100),
            },
          ]}
        />
      </Card>

      <Card>
        <CardHeader title="Queue snapshot" subtitle="Counts per status today" />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {breakdown.map((b) => (
            <li
              key={b.status}
              className="rounded-xl border border-border bg-surface-muted/60 p-3 dark:border-border-dark dark:bg-surface-mutedDark/40"
            >
              <Badge tone={STATUS_TONE[b.status]}>{STATUS_LABEL[b.status]}</Badge>
              <div className="num mt-2 text-2xl font-semibold">{fmtInt(b.count)}</div>
              <div className="text-[11px] text-ink-muted">
                {fmtPct(total === 0 ? 0 : (b.count / total) * 100)} of pipeline
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
