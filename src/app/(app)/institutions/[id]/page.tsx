import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Kpi, KpiValue } from "@/components/ui/Kpi";
import { PageHeader } from "@/components/shell/PageHeader";
import { Donut, DonutLegend } from "@/components/charts/Donut";
import { StackedBarChart } from "@/components/charts/BarChart";
import { RatingBadge } from "@/components/ui/RatingBadge";
import { RATING_WEIGHTS } from "@/lib/data/institution-rating";
import { getRepository } from "@/lib/data/repository";
import { fmtInt, fmtPct, fmtDate } from "@/lib/utils";

const TYPE_LABEL: Record<string, string> = {
  college_of_nursing: "College of Nursing",
  school_of_midwifery: "School of Midwifery",
  school_of_post_basic: "Post-Basic School",
  university_nursing: "University (Nursing)",
  community_nursing_midwifery: "Community Nursing & Midwifery",
};

export default function InstitutionDetail({ params }: { params: { id: string } }) {
  const repo = getRepository();
  const inst = repo.getInstitutionById(params.id);
  if (!inst) notFound();

  const quotas = repo.getInstitutionProgramQuotas().filter((q) => q.institutionId === inst.id);
  const accTone =
    inst.accreditation === "full" ? "ok" : inst.accreditation === "partial" ? "warn" : "danger";

  const programChart = quotas.map((q) => ({
    program: q.programCode,
    intake: q.intake,
    headroom: Math.max(0, q.quota - q.intake),
  }));

  const utilization = quotas.reduce((s, q) => s + q.intake, 0);
  const quotaSum = quotas.reduce((s, q) => s + q.quota, 0);

  const gender = [
    { label: "Female", value: inst.female, color: "#a855f7" },
    { label: "Male", value: inst.male, color: "#2563eb" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={inst.name}
        description={
          <span>
            {TYPE_LABEL[inst.type]} · <Link href={`/geography?state=${inst.stateId}`} className="text-brand-700 hover:underline dark:text-brand-300">{inst.stateName}</Link> · {inst.lgaName} · Established {inst.established}
          </span>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <RatingBadge band={inst.rating.band} score={inst.rating.overallScore} />
            <Badge tone={accTone}>
              Accreditation: {inst.accreditation.toUpperCase()}
            </Badge>
            {inst.accreditationExpires && (
              <Badge tone="neutral">Expires {fmtDate(inst.accreditationExpires)}</Badge>
            )}
          </div>
        }
      />

      <Card>
        <CardHeader
          title="Institutional rating"
          subtitle={
            <>
              Composite score from accreditation, exam results ({inst.rating.examYear} cohorts in{" "}
              {inst.stateName}), staff strength and student-to-educator ratio. Weights:{" "}
              <span className="num">
                {fmtPct(RATING_WEIGHTS.accreditation * 100)} / {fmtPct(RATING_WEIGHTS.exam * 100)} /{" "}
                {fmtPct(RATING_WEIGHTS.staff * 100)} / {fmtPct(RATING_WEIGHTS.ratio * 100)}
              </span>
              .
            </>
          }
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Pillar label="Accreditation" value={inst.rating.accreditationScore} />
          <Pillar label="Exam performance" value={inst.rating.examPerformanceScore} hint="State × programs" />
          <Pillar label="Staff strength" value={inst.rating.staffStrengthScore} hint="Educator percentile" />
          <Pillar
            label="Student ratio"
            value={inst.rating.studentRatioScore}
            hint={`${inst.rating.studentsPerEducator} stud / staff`}
          />
        </div>
        <p className="mt-3 text-xs text-ink-muted dark:text-ink-mutedDark">
          Exam pillar uses council qualifying examination pass rates for this state matched to every
          program the institution runs. Staff pillar ranks absolute educator headcount against all
          schools; ratio pillar rewards healthier student loads per educator.
        </p>
      </Card>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Kpi label="Students" value={<KpiValue value={inst.total} />} hint={`${fmtInt(inst.female)} F · ${fmtInt(inst.male)} M`} />
        <Kpi label="Educators" value={<KpiValue value={inst.educators} />} hint="Teaching staff" />
        <Kpi label="Programs" value={<KpiValue value={inst.programs} />} hint="Accredited tracks" />
        <Kpi
          label="Quota utilization"
          value={fmtPct(quotaSum === 0 ? 0 : (utilization / quotaSum) * 100)}
          hint={`${fmtInt(utilization)} of ${fmtInt(quotaSum)}`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Programs & quotas"
            subtitle="Intake against approved quota by program"
          />
          <StackedBarChart
            data={programChart}
            xKey="program"
            series={[
              { key: "intake", label: "Intake", color: "#059669" },
              { key: "headroom", label: "Headroom", color: "#d1d5db" },
            ]}
            height={260}
          />
        </Card>
        <Card>
          <CardHeader title="Gender mix" subtitle="Active enrolment across all programs" />
          <Donut data={gender} centerValue={fmtInt(inst.total)} centerLabel="Students" />
          <DonutLegend data={gender} />
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Program detail"
          subtitle="Quota, intake and utilization per accredited program"
        />
        <DataTable
          rows={quotas}
          columns={[
            {
              key: "programCode",
              header: "Code",
              align: "left",
              render: (r) => <Badge tone="brand">{r.programCode}</Badge>,
            },
            { key: "programName", header: "Program", align: "left" },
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

function Pillar({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface-muted/60 p-3 dark:border-border-dark dark:bg-surface-mutedDark/40">
      <div className="text-[11px] uppercase tracking-wide text-ink-muted">{label}</div>
      <div className="num mt-1 text-xl font-semibold text-ink dark:text-ink-dark">{value.toFixed(1)}</div>
      {hint && <div className="text-[11px] text-ink-muted mt-0.5">{hint}</div>}
    </div>
  );
}
