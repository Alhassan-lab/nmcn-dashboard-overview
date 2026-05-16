import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Kpi, KpiValue } from "@/components/ui/Kpi";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/shell/PageHeader";
import { Donut, DonutLegend } from "@/components/charts/Donut";
import { SimpleBarChart, StackedBarChart } from "@/components/charts/BarChart";
import { NigeriaChoropleth } from "@/components/charts/NigeriaMap";
import { FilterBar } from "@/components/shell/FilterBar";
import { STATES, LGAS } from "@/lib/data/geo";
import { getRepository } from "@/lib/data/repository";
import { fmtInt, fmtPct } from "@/lib/utils";

export const dynamic = "force-dynamic";

const LEVEL_LABEL: Record<string, string> = {
  year_1: "Year 1",
  year_2: "Year 2",
  year_3: "Year 3",
  internship: "Internship",
};

export default function PeoplePage({
  searchParams,
}: {
  searchParams: { state?: string; lga?: string };
}) {
  const repo = getRepository();
  const stateRows = repo.getStateRows();
  const levels = repo.getStudentLevelDistribution();
  const byState = stateRows.map((s) => ({ stateId: s.stateId, value: s.total }));
  const genderBySchool = repo.getGenderBySchool({
    stateId: searchParams.state,
    lgaId: searchParams.lga,
  });

  const totalMale = stateRows.reduce((s, r) => s + r.male, 0);
  const totalFemale = stateRows.reduce((s, r) => s + r.female, 0);
  const total = totalMale + totalFemale;

  const lgaOptions = searchParams.state
    ? LGAS.filter((l) => l.stateId === searchParams.state).map((l) => ({
        value: l.id,
        label: l.name,
      }))
    : [];

  const genderDonut = [
    { label: "Female", value: totalFemale, color: "#a855f7" },
    { label: "Male", value: totalMale, color: "#2563eb" },
  ];

  const levelChart = levels.map((l) => ({ level: LEVEL_LABEL[l.level], count: l.count }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="People & pipeline"
        description="Gender distribution, students by level, indexing and exam-eligibility across institutions."
      />

      <FilterBar
        filters={[
          { key: "state", label: "State", options: STATES.map((s) => ({ value: s.id, label: s.name })) },
          ...(lgaOptions.length ? [{ key: "lga", label: "LGA", options: lgaOptions }] : []),
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Total students"
          value={<KpiValue value={total} />}
          hint={`${fmtPct((totalFemale / total) * 100)} female`}
        />
        <Kpi label="Female" value={<KpiValue value={totalFemale} />} hint="Across all programs" />
        <Kpi label="Male" value={<KpiValue value={totalMale} />} hint="Across all programs" />
        <Kpi
          label="Exam eligible"
          value={<KpiValue value={repo.getNationalOverview().examEligibleStudents} />}
          hint="Final-year & internship"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Students by state" subtitle="Cartogram of active enrolment" />
          <NigeriaChoropleth data={byState} label="Students" hrefBase="/people" />
        </Card>
        <Card>
          <CardHeader title="Gender mix" subtitle="National distribution" />
          <Donut data={genderDonut} centerValue={fmtInt(total)} centerLabel="Students" />
          <DonutLegend data={genderDonut} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Students by level" subtitle="Distribution across cohorts" />
          <SimpleBarChart data={levelChart} xKey="level" yKey="count" color="#059669" height={260} />
        </Card>
        <Card>
          <CardHeader
            title="Indexing vs active enrolment"
            subtitle="Indexed = students formally registered with the council"
          />
          <StackedBarChart
            data={stateRows.slice(0, 16).map((s) => ({ stateName: s.stateName, indexed: s.total * 0.92, gap: s.total * 0.08 }))}
            xKey="stateName"
            series={[
              { key: "indexed", label: "Indexed", color: "#059669" },
              { key: "gap", label: "Pending", color: "#fbbf24" },
            ]}
            height={260}
          />
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Gender by school"
          subtitle={
            searchParams.state || searchParams.lga
              ? "Filtered to current selection"
              : "Top schools by total enrolment"
          }
          right={<Badge tone="brand">{genderBySchool.length} schools</Badge>}
        />
        <DataTable
          rows={genderBySchool}
          maxRows={20}
          columns={[
            {
              key: "institutionName",
              header: "Institution",
              align: "left",
              render: (r) => <span className="font-medium">{r.institutionName}</span>,
            },
            { key: "male", header: "Male", align: "right", render: (r) => fmtInt(r.male) },
            { key: "female", header: "Female", align: "right", render: (r) => fmtInt(r.female) },
            { key: "total", header: "Total", align: "right", render: (r) => fmtInt(r.total) },
            {
              key: "femalePct",
              header: "Female %",
              align: "right",
              render: (r) =>
                fmtPct(r.total === 0 ? 0 : (r.female / r.total) * 100),
            },
          ]}
        />
      </Card>
    </div>
  );
}
