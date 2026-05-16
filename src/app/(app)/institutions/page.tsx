import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/shell/PageHeader";
import { FilterBar } from "@/components/shell/FilterBar";
import { getRepository } from "@/lib/data/repository";
import { STATES } from "@/lib/data/geo";
import {
  type AccreditationStatus,
  type InstitutionType,
} from "@/lib/types";
import { fmtInt, fmtPct } from "@/lib/utils";
import { Kpi, KpiValue } from "@/components/ui/Kpi";
import { RatingBadge } from "@/components/ui/RatingBadge";
import { ExportButton } from "@/components/ui/ExportButton";

export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<InstitutionType, string> = {
  college_of_nursing: "College of Nursing",
  school_of_midwifery: "School of Midwifery",
  school_of_post_basic: "Post-Basic School",
  university_nursing: "University (Nursing)",
  community_nursing_midwifery: "Community Nursing & Midwifery",
};

const ACC_LABEL: Record<AccreditationStatus, string> = {
  full: "Full",
  partial: "Partial",
  none: "None",
};

const ACC_TONE: Record<AccreditationStatus, "ok" | "warn" | "danger"> = {
  full: "ok",
  partial: "warn",
  none: "danger",
};

export default function InstitutionsPage({
  searchParams,
}: {
  searchParams: { state?: string; type?: string; accreditation?: string };
}) {
  const repo = getRepository();
  const rows = repo.getInstitutionRows({
    stateId: searchParams.state,
    type: searchParams.type as InstitutionType | undefined,
    accreditation: searchParams.accreditation as AccreditationStatus | undefined,
  });

  const filtered = rows;
  const totalStudents = filtered.reduce((s, r) => s + r.total, 0);
  const totalEducators = filtered.reduce((s, r) => s + r.educators, 0);
  const totalQuota = filtered.reduce((s, r) => s + r.totalQuota, 0);
  const totalIntake = filtered.reduce((s, r) => s + r.totalIntake, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Institutions"
        description="Search and drill into every nursing-education institution tracked by the council."
        actions={<ExportButton dataset="institutions" />}
      />

      <FilterBar
        filters={[
          {
            key: "state",
            label: "State",
            options: STATES.map((s) => ({ value: s.id, label: s.name })),
          },
          {
            key: "type",
            label: "Type",
            options: Object.entries(TYPE_LABEL).map(([value, label]) => ({ value, label })),
          },
          {
            key: "accreditation",
            label: "Accreditation",
            options: (["full", "partial", "none"] as AccreditationStatus[]).map((v) => ({
              value: v,
              label: ACC_LABEL[v],
            })),
          },
        ]}
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Kpi label="Institutions" value={<KpiValue value={filtered.length} />} hint="Matching filters" />
        <Kpi label="Students" value={<KpiValue value={totalStudents} />} hint="Across institutions" />
        <Kpi label="Educators" value={<KpiValue value={totalEducators} />} hint="Total teaching staff" />
        <Kpi
          label="Quota utilization"
          value={fmtPct(totalQuota === 0 ? 0 : (totalIntake / totalQuota) * 100)}
          hint={`${fmtInt(totalIntake)} of ${fmtInt(totalQuota)}`}
        />
      </div>

      <Card>
        <CardHeader
          title="Institution roster"
          subtitle={`${filtered.length} institutions match the current filters`}
        />
        <DataTable
          rows={filtered}
          maxRows={50}
          columns={[
            {
              key: "name",
              header: "Institution",
              align: "left",
              render: (r) => (
                <Link
                  href={`/institutions/${r.id}`}
                  className="inline-flex max-w-md items-center gap-1 font-medium text-ink hover:text-brand-700 dark:text-ink-dark dark:hover:text-brand-300"
                >
                  <span className="truncate">{r.name}</span>
                  <ChevronRight className="h-3 w-3 shrink-0" />
                </Link>
              ),
            },
            {
              key: "type",
              header: "Type",
              align: "left",
              render: (r) => <span className="text-xs text-ink-muted">{TYPE_LABEL[r.type]}</span>,
            },
            { key: "stateName", header: "State", align: "left" },
            { key: "lgaName", header: "LGA", align: "left" },
            {
              key: "accreditation",
              header: "Accreditation",
              align: "left",
              render: (r) => <Badge tone={ACC_TONE[r.accreditation]}>{ACC_LABEL[r.accreditation]}</Badge>,
            },
            {
              key: "rating",
              header: "Rating",
              align: "left",
              render: (r) => (
                <RatingBadge band={r.rating.band} score={r.rating.overallScore} size="sm" />
              ),
            },
            { key: "programs", header: "Programs", align: "right", render: (r) => fmtInt(r.programs) },
            { key: "totalQuota", header: "Quota", align: "right", render: (r) => fmtInt(r.totalQuota) },
            { key: "total", header: "Students", align: "right", render: (r) => fmtInt(r.total) },
            { key: "educators", header: "Educators", align: "right", render: (r) => fmtInt(r.educators) },
          ]}
        />
      </Card>
    </div>
  );
}
