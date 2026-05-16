import { Card, CardHeader } from "@/components/ui/Card";
import { Kpi, KpiValue } from "@/components/ui/Kpi";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/shell/PageHeader";
import { AreaTrend } from "@/components/charts/AreaTrend";
import { StackedBarChart } from "@/components/charts/BarChart";
import { Donut, DonutLegend } from "@/components/charts/Donut";
import { ExportButton } from "@/components/ui/ExportButton";
import { getRepository } from "@/lib/data/repository";
import { fmtInt, fmtPct } from "@/lib/utils";

export default function RegistrationsPage() {
  const repo = getRepository();
  const byCadre = repo.getRegistrationsByCadre();
  const byYear = repo.getRegistrationsByYear();
  const latestYear = Math.max(...byYear.map((y) => y.year));
  const latest = byCadre.filter((c) => c.year === latestYear);

  const totalThis = latest.reduce((s, r) => s + r.total, 0);
  const foreignThis = latest.reduce((s, r) => s + r.foreign, 0);
  const domesticThis = latest.reduce((s, r) => s + r.domestic, 0);

  const yearsChart = byYear.map((y) => ({
    year: String(y.year),
    domestic: y.domestic,
    foreign: y.foreign,
  }));

  const cadreShare = latest
    .sort((a, b) => b.total - a.total)
    .map((c, i) => ({
      label: c.cadre,
      value: c.total,
      color: [
        "#059669",
        "#2563eb",
        "#a855f7",
        "#f59e0b",
        "#ef4444",
        "#0ea5e9",
        "#22c55e",
        "#f97316",
      ][i % 8],
    }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Registrations"
        description="Practitioner registrations by NMCN cadre, including foreign-trained nurses and midwives."
        actions={<ExportButton dataset="registrations" />}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label={`Registrations · ${latestYear}`} value={<KpiValue value={totalThis} />} hint="All cadres" />
        <Kpi
          label="Domestic-trained"
          value={<KpiValue value={domesticThis} />}
          hint={fmtPct(totalThis === 0 ? 0 : (domesticThis / totalThis) * 100)}
        />
        <Kpi
          label="Foreign-trained"
          value={<KpiValue value={foreignThis} />}
          hint={fmtPct(totalThis === 0 ? 0 : (foreignThis / totalThis) * 100)}
        />
        <Kpi
          label="Top cadre"
          value={latest.sort((a, b) => b.total - a.total)[0]?.cadre ?? "—"}
          hint={`${fmtInt(latest.sort((a, b) => b.total - a.total)[0]?.total ?? 0)} registered`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Registrations over time" subtitle="Domestic vs foreign-trained by year" />
          <AreaTrend
            data={yearsChart}
            xKey="year"
            series={[
              { key: "domestic", label: "Domestic", color: "#059669" },
              { key: "foreign", label: "Foreign-trained", color: "#2563eb" },
            ]}
            height={260}
          />
        </Card>
        <Card>
          <CardHeader title="Cadre share" subtitle={`Latest year (${latestYear})`} />
          <Donut data={cadreShare} centerValue={fmtInt(totalThis)} centerLabel="Registrations" />
          <DonutLegend data={cadreShare} />
        </Card>
      </div>

      <Card>
        <CardHeader title="Registrations by cadre — latest year" subtitle="Side-by-side pathway counts" />
        <StackedBarChart
          data={latest.sort((a, b) => b.total - a.total)}
          xKey="cadre"
          series={[
            { key: "domestic", label: "Domestic", color: "#059669" },
            { key: "foreign", label: "Foreign-trained", color: "#2563eb" },
          ]}
          height={300}
        />
      </Card>

      <Card>
        <CardHeader title="Full ledger" subtitle="Year × cadre × pathway breakdown" />
        <DataTable
          rows={byCadre}
          maxRows={50}
          columns={[
            { key: "year", header: "Year", align: "left" },
            {
              key: "cadre",
              header: "Cadre",
              align: "left",
              render: (r) => <Badge tone="brand">{r.cadre}</Badge>,
            },
            { key: "domestic", header: "Domestic", align: "right", render: (r) => fmtInt(r.domestic) },
            {
              key: "foreign",
              header: "Foreign-trained",
              align: "right",
              render: (r) => fmtInt(r.foreign),
            },
            { key: "total", header: "Total", align: "right", render: (r) => fmtInt(r.total) },
          ]}
        />
      </Card>
    </div>
  );
}
