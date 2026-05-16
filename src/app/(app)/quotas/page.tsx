import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { Kpi, KpiValue } from "@/components/ui/Kpi";
import { PageHeader } from "@/components/shell/PageHeader";
import { StackedBarChart } from "@/components/charts/BarChart";
import { FilterBar } from "@/components/shell/FilterBar";
import { STATES } from "@/lib/data/geo";
import { getRepository } from "@/lib/data/repository";
import { fmtInt, fmtPct } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function QuotasPage({ searchParams }: { searchParams: { state?: string } }) {
  const repo = getRepository();
  const rows = repo.getInstitutionProgramQuotas({ stateId: searchParams.state });
  const totalQuota = rows.reduce((s, r) => s + r.quota, 0);
  const totalIntake = rows.reduce((s, r) => s + r.intake, 0);

  const byProgram = Array.from(
    rows.reduce((m, r) => {
      const e = m.get(r.programCode) ?? { programCode: r.programCode, quota: 0, intake: 0 };
      e.quota += r.quota;
      e.intake += r.intake;
      m.set(r.programCode, e);
      return m;
    }, new Map<string, { programCode: string; quota: number; intake: number }>()).values(),
  ).map((r) => ({
    programCode: r.programCode,
    intake: r.intake,
    headroom: Math.max(0, r.quota - r.intake),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Capacity & quotas"
        description="Approved intake quotas per institution and program, with utilization indicators."
      />

      <FilterBar
        filters={[
          { key: "state", label: "State", options: STATES.map((s) => ({ value: s.id, label: s.name })) },
        ]}
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Kpi label="Programs" value={<KpiValue value={rows.length} />} hint="Across institutions" />
        <Kpi label="Total quota" value={<KpiValue value={totalQuota} />} hint="Approved seats" />
        <Kpi label="Total intake" value={<KpiValue value={totalIntake} />} hint="Reported admissions" />
        <Kpi
          label="Utilization"
          value={fmtPct(totalQuota === 0 ? 0 : (totalIntake / totalQuota) * 100)}
          hint="Intake ÷ quota"
        />
      </div>

      <Card>
        <CardHeader
          title="Intake vs headroom by program"
          subtitle="Sum across the current filter"
        />
        <StackedBarChart
          data={byProgram}
          xKey="programCode"
          series={[
            { key: "intake", label: "Intake", color: "#059669" },
            { key: "headroom", label: "Headroom", color: "#d1d5db" },
          ]}
          height={280}
        />
      </Card>

      <Card>
        <CardHeader title="Quota detail" subtitle="Institution × program" />
        <DataTable
          rows={rows.sort((a, b) => b.intake - a.intake)}
          maxRows={50}
          columns={[
            {
              key: "institutionName",
              header: "Institution",
              align: "left",
              render: (r) => <span className="font-medium">{r.institutionName}</span>,
            },
            {
              key: "programCode",
              header: "Program",
              align: "left",
              render: (r) => <Badge tone="brand">{r.programCode}</Badge>,
            },
            { key: "quota", header: "Quota", align: "right", render: (r) => fmtInt(r.quota) },
            { key: "intake", header: "Intake", align: "right", render: (r) => fmtInt(r.intake) },
            {
              key: "utilizationPct",
              header: "Utilization",
              align: "right",
              render: (r) => (
                <Badge tone={r.utilizationPct >= 95 ? "ok" : r.utilizationPct >= 75 ? "info" : "warn"}>
                  {fmtPct(r.utilizationPct)}
                </Badge>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}
