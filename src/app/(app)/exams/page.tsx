import { Card, CardHeader } from "@/components/ui/Card";
import { Kpi, KpiValue } from "@/components/ui/Kpi";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/shell/PageHeader";
import { StackedBarChart } from "@/components/charts/BarChart";
import { AreaTrend } from "@/components/charts/AreaTrend";
import { NigeriaChoropleth } from "@/components/charts/NigeriaMap";
import { ExportButton } from "@/components/ui/ExportButton";
import { getRepository } from "@/lib/data/repository";
import { fmtInt, fmtPct } from "@/lib/utils";

export default function ExamsPage() {
  const repo = getRepository();
  const years = repo.getExamsByYear();
  const programs = repo.getExamsByProgram();
  const stateRows = repo.getExamsByState();

  const latest = years[years.length - 1];
  const overallPass = years.reduce((s, y) => s + y.passed, 0);
  const overallCand = years.reduce((s, y) => s + y.candidates, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Examinations"
        description="Candidates, pass rates and outcomes for the NMCN qualifying examination."
        actions={
          <div className="flex items-center gap-2">
            <ExportButton dataset="exams-by-year" label="Export yearly" />
            <ExportButton dataset="exams-by-state" label="Export state" />
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label={`Candidates · ${latest?.year}`}
          value={<KpiValue value={latest?.candidates ?? 0} />}
          hint="Latest exam year"
        />
        <Kpi
          label={`Pass rate · ${latest?.year}`}
          value={fmtPct(latest?.passPct ?? 0)}
          hint={`${fmtInt(latest?.passed ?? 0)} passed`}
        />
        <Kpi
          label="All-time candidates"
          value={<KpiValue value={overallCand} />}
          hint="Across recorded years"
        />
        <Kpi
          label="All-time pass rate"
          value={fmtPct(overallCand === 0 ? 0 : (overallPass / overallCand) * 100)}
          hint="Cumulative"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Candidates and outcomes by year" subtitle="Stacked passed vs failed" />
          <StackedBarChart
            data={years.map((y) => ({
              year: String(y.year),
              passed: y.passed,
              failed: y.candidates - y.passed,
            }))}
            xKey="year"
            series={[
              { key: "passed", label: "Passed", color: "#059669" },
              { key: "failed", label: "Failed", color: "#f87171" },
            ]}
            height={280}
          />
        </Card>
        <Card>
          <CardHeader title="Pass rate trend" subtitle="Year-on-year %" />
          <AreaTrend
            data={years.map((y) => ({ year: String(y.year), passPct: y.passPct }))}
            xKey="year"
            series={[{ key: "passPct", label: "Pass %", color: "#2563eb" }]}
            height={280}
          />
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Pass rate map"
          subtitle={`States ranked by pass rate · ${latest?.year}`}
        />
        <NigeriaChoropleth
          data={stateRows.map((s) => ({ stateId: s.stateId, value: Math.round(s.passPct) }))}
          label="Pass %"
        />
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="By program" subtitle={`${latest?.year} cycle`} />
          <DataTable
            rows={programs}
            columns={[
              {
                key: "programCode",
                header: "Code",
                align: "left",
                render: (r) => <Badge tone="brand">{r.programCode}</Badge>,
              },
              { key: "programName", header: "Program", align: "left" },
              { key: "candidates", header: "Candidates", align: "right", render: (r) => fmtInt(r.candidates) },
              { key: "passed", header: "Passed", align: "right", render: (r) => fmtInt(r.passed) },
              {
                key: "passPct",
                header: "Pass %",
                align: "right",
                render: (r) => (
                  <Badge tone={r.passPct >= 80 ? "ok" : r.passPct >= 65 ? "info" : "warn"}>
                    {fmtPct(r.passPct)}
                  </Badge>
                ),
              },
            ]}
          />
        </Card>
        <Card>
          <CardHeader title="By state" subtitle={`Top performers · ${latest?.year}`} />
          <DataTable
            rows={stateRows}
            maxRows={15}
            columns={[
              { key: "stateName", header: "State", align: "left", render: (r) => <span className="font-medium">{r.stateName}</span> },
              { key: "candidates", header: "Candidates", align: "right", render: (r) => fmtInt(r.candidates) },
              { key: "passed", header: "Passed", align: "right", render: (r) => fmtInt(r.passed) },
              {
                key: "passPct",
                header: "Pass %",
                align: "right",
                render: (r) => (
                  <Badge tone={r.passPct >= 80 ? "ok" : r.passPct >= 65 ? "info" : "warn"}>
                    {fmtPct(r.passPct)}
                  </Badge>
                ),
              },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
