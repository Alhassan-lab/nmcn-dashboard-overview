import { Card, CardHeader } from "@/components/ui/Card";
import { Kpi, KpiValue } from "@/components/ui/Kpi";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/shell/PageHeader";
import { getRepository } from "@/lib/data/repository";
import { fmtInt, fmtPct } from "@/lib/utils";
import { Stethoscope } from "lucide-react";

export default function CommunityPage() {
  const repo = getRepository();
  const totals = repo.getCommunityNursingTotals();
  const all = repo.getInstitutionRows();
  const community = all.filter(
    (i) =>
      i.type === "community_nursing_midwifery" ||
      repo
        .getInstitutionProgramQuotas()
        .some(
          (q) =>
            q.institutionId === i.id &&
            (q.programCode === "RPHN" || q.programCode === "RM"),
        ),
  );

  const totalStudents = community.reduce((s, i) => s + i.total, 0);
  const female = community.reduce((s, i) => s + i.female, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Community nursing & midwifery"
        description="Schools and programs delivering RPHN, RM and community health streams to underserved areas."
        actions={
          <Badge tone="brand">
            <Stethoscope className="h-3 w-3" /> RPHN · RM · community streams
          </Badge>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Community-stream institutions"
          value={<KpiValue value={totals.institutions} />}
          hint="Offering RPHN or RM"
        />
        <Kpi label="Active students" value={<KpiValue value={totalStudents} />} hint="Community streams" />
        <Kpi
          label="Female share"
          value={fmtPct(totalStudents === 0 ? 0 : (female / totalStudents) * 100)}
          hint="Of community students"
        />
        <Kpi
          label="Intake this year (est.)"
          value={<KpiValue value={totals.enrolledThisYearEstimate} />}
          hint="RPHN + RM intakes"
        />
      </div>

      <Card>
        <CardHeader
          title="Community-stream institutions"
          subtitle={`${community.length} schools deliver community nursing and midwifery programs`}
        />
        <DataTable
          rows={community}
          maxRows={50}
          columns={[
            {
              key: "name",
              header: "Institution",
              align: "left",
              render: (r) => <span className="font-medium">{r.name}</span>,
            },
            { key: "stateName", header: "State", align: "left" },
            { key: "lgaName", header: "LGA", align: "left" },
            { key: "programs", header: "Programs", align: "right", render: (r) => fmtInt(r.programs) },
            { key: "total", header: "Students", align: "right", render: (r) => fmtInt(r.total) },
            {
              key: "femalePct",
              header: "Female %",
              align: "right",
              render: (r) => fmtPct(r.total === 0 ? 0 : (r.female / r.total) * 100),
            },
          ]}
        />
      </Card>
    </div>
  );
}
