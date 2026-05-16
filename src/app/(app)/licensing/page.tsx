import { Card, CardHeader } from "@/components/ui/Card";
import { Kpi, KpiValue } from "@/components/ui/Kpi";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/shell/PageHeader";
import { AreaTrend } from "@/components/charts/AreaTrend";
import { StackedBarChart } from "@/components/charts/BarChart";
import { Donut, DonutLegend } from "@/components/charts/Donut";
import { CalendarHeatmap } from "@/components/charts/Heatmap";
import { ExportButton } from "@/components/ui/ExportButton";
import { getRepository } from "@/lib/data/repository";
import { fmtInt, fmtPct } from "@/lib/utils";
import type { LicenceType } from "@/lib/types";

const TYPE_LABEL: Record<LicenceType, string> = {
  initial: "Initial",
  renewal: "Renewal",
  reissue: "Reissue",
};

const TYPE_COLOR: Record<LicenceType, string> = {
  initial: "#059669",
  renewal: "#2563eb",
  reissue: "#a855f7",
};

export default function LicensingPage() {
  const repo = getRepository();
  const daily = repo.getLicenceDaily(180);
  const monthly = repo.getLicenceMonthly().slice(-24);
  const yearly = repo.getLicenceYearly();
  const typeShare = repo.getLicenceTypeShare();
  const totalAll = typeShare.reduce((s, t) => s + t.count, 0);

  const heatmap = daily.map((d) => ({ date: d.bucket, value: d.total }));

  const thisYearRow = yearly[yearly.length - 1];
  const lastYearRow = yearly[yearly.length - 2];
  const delta =
    lastYearRow && lastYearRow.total > 0
      ? ((thisYearRow.total - lastYearRow.total) / lastYearRow.total) * 100
      : 0;

  const donutData = typeShare.map((t) => ({
    label: TYPE_LABEL[t.type],
    value: t.count,
    color: TYPE_COLOR[t.type],
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Licensing"
        description="Licences issued by the Registration & Licensing unit — daily, monthly and yearly throughput."
        actions={
          <div className="flex items-center gap-2">
            <ExportButton dataset="licences-monthly" label="Export monthly" />
            <ExportButton dataset="licences-yearly" label="Export yearly" />
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label={`Licences · ${thisYearRow?.bucket}`}
          value={<KpiValue value={thisYearRow?.total ?? 0} />}
          hint="Year-to-date"
          delta={delta}
        />
        <Kpi
          label="Initial"
          value={<KpiValue value={typeShare.find((t) => t.type === "initial")?.count ?? 0} />}
          hint="All time"
        />
        <Kpi
          label="Renewal"
          value={<KpiValue value={typeShare.find((t) => t.type === "renewal")?.count ?? 0} />}
          hint={`${fmtPct(
            (typeShare.find((t) => t.type === "renewal")?.count ?? 0) /
              (totalAll || 1) *
              100,
          )} share`}
        />
        <Kpi
          label="Reissue"
          value={<KpiValue value={typeShare.find((t) => t.type === "reissue")?.count ?? 0} />}
          hint="All time"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Monthly output" subtitle="Last 24 months by licence type" />
          <AreaTrend
            data={monthly}
            xKey="bucket"
            series={[
              { key: "initial", label: "Initial", color: TYPE_COLOR.initial },
              { key: "renewal", label: "Renewal", color: TYPE_COLOR.renewal },
              { key: "reissue", label: "Reissue", color: TYPE_COLOR.reissue },
            ]}
            xFormat="yearMonthShort"
            height={300}
          />
        </Card>
        <Card>
          <CardHeader title="Type mix" subtitle="All-time share" />
          <Donut data={donutData} centerValue={fmtInt(totalAll)} centerLabel="Licences" />
          <DonutLegend data={donutData} />
        </Card>
      </div>

      <Card>
        <CardHeader title="Daily licence calendar" subtitle="Last 26 weeks — darker = more licences issued" />
        <CalendarHeatmap data={heatmap} weeks={26} />
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Annual licences" subtitle="By type" />
          <StackedBarChart
            data={yearly}
            xKey="bucket"
            series={[
              { key: "initial", label: "Initial", color: TYPE_COLOR.initial },
              { key: "renewal", label: "Renewal", color: TYPE_COLOR.renewal },
              { key: "reissue", label: "Reissue", color: TYPE_COLOR.reissue },
            ]}
            height={260}
          />
        </Card>
        <Card>
          <CardHeader title="Latest 14 days" subtitle="Day-level breakdown" />
          <DataTable
            rows={daily.slice(-14).reverse()}
            columns={[
              { key: "bucket", header: "Date", align: "left" },
              { key: "initial", header: "Initial", align: "right", render: (r) => fmtInt(r.initial) },
              { key: "renewal", header: "Renewal", align: "right", render: (r) => fmtInt(r.renewal) },
              { key: "reissue", header: "Reissue", align: "right", render: (r) => fmtInt(r.reissue) },
              { key: "total", header: "Total", align: "right", render: (r) => fmtInt(r.total) },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
