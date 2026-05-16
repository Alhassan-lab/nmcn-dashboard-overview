import { Card, CardHeader } from "@/components/ui/Card";
import { Kpi, KpiValue } from "@/components/ui/Kpi";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/shell/PageHeader";
import { FilterBar } from "@/components/shell/FilterBar";
import { StackedBarChart, SimpleBarChart } from "@/components/charts/BarChart";
import { getRepository } from "@/lib/data/repository";
import { STATES } from "@/lib/data/geo";
import { fmtInt } from "@/lib/utils";

export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<string, string> = {
  college_of_nursing: "Colleges of Nursing",
  school_of_midwifery: "Schools of Midwifery",
  school_of_post_basic: "Post-Basic Schools",
  university_nursing: "Universities (Nursing)",
  community_nursing_midwifery: "Community Nursing & Midwifery",
};

export default function EducatorsPage({
  searchParams,
}: {
  searchParams: { state?: string };
}) {
  const repo = getRepository();
  const rows = repo.getEducators({ stateId: searchParams.state });

  const total = rows.reduce((s, r) => s + r.educators, 0);
  const avg = rows.length === 0 ? 0 : total / rows.length;

  const byType = Array.from(
    rows.reduce((m, r) => {
      const e = m.get(r.type) ?? { type: r.type, educators: 0, count: 0 };
      e.educators += r.educators;
      e.count += 1;
      m.set(r.type, e);
      return m;
    }, new Map<string, { type: string; educators: number; count: number }>()).values(),
  ).map((r) => ({ type: TYPE_LABEL[r.type] ?? r.type, educators: r.educators }));

  const stateTotals = repo.getStateRows().map((s) => ({
    stateName: s.stateName,
    educators: s.educators,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Educators"
        description="Teaching staff distribution across colleges and universities offering nursing or midwifery."
      />

      <FilterBar
        filters={[
          { key: "state", label: "State", options: STATES.map((s) => ({ value: s.id, label: s.name })) },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Total educators" value={<KpiValue value={total} />} hint="Across institutions" />
        <Kpi label="Institutions" value={<KpiValue value={rows.length} />} hint="Matching filter" />
        <Kpi label="Average per institution" value={fmtInt(avg)} hint="Headcount" />
        <Kpi
          label="Most educators (single school)"
          value={<KpiValue value={rows[0]?.educators ?? 0} />}
          hint={rows[0]?.institutionName.slice(0, 40)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Educators by institution type" subtitle="Headcount per category" />
          <StackedBarChart
            data={byType}
            xKey="type"
            series={[{ key: "educators", label: "Educators", color: "#059669" }]}
            height={260}
          />
        </Card>
        <Card>
          <CardHeader title="Educators by state" subtitle="Sum of teaching staff" />
          <SimpleBarChart
            data={stateTotals.slice(0, 16)}
            xKey="stateName"
            yKey="educators"
            color="#2563eb"
            height={260}
          />
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Institution leaderboard"
          subtitle="Sorted by educator headcount"
        />
        <DataTable
          rows={rows}
          maxRows={50}
          columns={[
            {
              key: "institutionName",
              header: "Institution",
              align: "left",
              render: (r) => <span className="font-medium">{r.institutionName}</span>,
            },
            { key: "type", header: "Type", align: "left", render: (r) => TYPE_LABEL[r.type] ?? r.type },
            { key: "stateName", header: "State", align: "left" },
            { key: "educators", header: "Educators", align: "right", render: (r) => fmtInt(r.educators) },
          ]}
        />
      </Card>
    </div>
  );
}
