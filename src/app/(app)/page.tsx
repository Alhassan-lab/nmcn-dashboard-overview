import {
  Activity,
  BookOpenCheck,
  CheckCircle2,
  FileBadge,
  GraduationCap,
  IdCard,
  Layers,
  MapPinned,
  School,
  ShieldCheck,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Card, CardHeader } from "@/components/ui/Card";
import { Kpi, KpiValue } from "@/components/ui/Kpi";
import { Badge } from "@/components/ui/Badge";
import { RatingBadge } from "@/components/ui/RatingBadge";
import { AreaTrend } from "@/components/charts/AreaTrend";
import { Donut, DonutLegend } from "@/components/charts/Donut";
import { StackedBarChart } from "@/components/charts/BarChart";
import { NigeriaChoropleth } from "@/components/charts/NigeriaMap";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/shell/PageHeader";
import { getRepository } from "@/lib/data/repository";
import { fmtCompact, fmtInt, fmtPct } from "@/lib/utils";

export default function OverviewPage() {
  const repo = getRepository();
  const overview = repo.getNationalOverview();
  const states = repo.getStateRows();
  const cadres = repo.getRegistrationsByCadre();
  const licenceMonthly = repo.getLicenceMonthly().slice(-18);
  const examYears = repo.getExamsByYear();

  const accreditationDonut = [
    { label: "Full", value: overview.fullAccreditation, color: "#059669" },
    { label: "Partial", value: overview.partialAccreditation, color: "#f59e0b" },
    { label: "None", value: overview.noAccreditation, color: "#ef4444" },
  ];

  const cadreLatest = cadres
    .filter((c) => c.year === Math.max(...cadres.map((c) => c.year)))
    .sort((a, b) => b.total - a.total);
  const zoneChampions = repo.getZoneChampions();

  return (
    <div className="space-y-6">
      <PageHeader
        title="National overview"
        description="Headline indicators across nursing and midwifery education, registration, licensing, and verification."
        actions={
          <Badge tone="info">
            <Activity className="h-3 w-3" /> Sample data — internal only
          </Badge>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          emphasis="brand"
          label="Nursing education institutions"
          value={<KpiValue value={overview.totalInstitutions} />}
          hint={`${fmtInt(overview.collegesNursing)} colleges · ${fmtInt(
            overview.universitiesOfferingNursing,
          )} universities`}
          icon={<School className="h-4 w-4" />}
        />
        <Kpi
          label="Active students"
          value={<KpiValue value={overview.totalActiveStudents} />}
          hint={`${fmtInt(overview.indexedStudents)} indexed`}
          icon={<Users className="h-4 w-4" />}
        />
        <Kpi
          label="Educators"
          value={<KpiValue value={overview.totalEducators} />}
          hint="Across all institutions"
          icon={<GraduationCap className="h-4 w-4" />}
        />
        <Kpi
          label="Exam-eligible cohort"
          value={<KpiValue value={overview.examEligibleStudents} />}
          hint="Year 3 + internship streams"
          icon={<BookOpenCheck className="h-4 w-4" />}
        />
        <Kpi
          label="Licences this year"
          value={<KpiValue value={overview.licencesThisYear} />}
          hint="YTD vs prior year"
          delta={overview.licencesYtdDelta.deltaPct}
          icon={<FileBadge className="h-4 w-4" />}
        />
        <Kpi
          label="Registrations this year"
          value={<KpiValue value={overview.registrationsThisYear} />}
          hint={`${fmtInt(overview.foreignTrainedThisYear)} foreign-trained`}
          delta={overview.registrationsDelta.deltaPct}
          icon={<IdCard className="h-4 w-4" />}
        />
        <Kpi
          label="Verification backlog"
          value={<KpiValue value={overview.verificationsBacklog} />}
          hint={`${fmtInt(overview.verificationsThisMonth)} received this month`}
          icon={<ShieldCheck className="h-4 w-4" />}
          trendInverse
        />
        <Kpi
          label="Full accreditation"
          value={
            <>
              {fmtInt(overview.fullAccreditation)}
              <span className="ml-1 text-base font-medium text-ink-muted">
                /{fmtInt(overview.totalInstitutions)}
              </span>
            </>
          }
          hint={`${fmtPct(
            (overview.fullAccreditation / overview.totalInstitutions) * 100,
          )} of institutions`}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Licences issued — monthly"
            subtitle="Initial, renewal and reissue volumes over the last 18 months"
          />
          <AreaTrend
            data={licenceMonthly}
            xKey="bucket"
            series={[
              { key: "initial", label: "Initial", color: "#059669" },
              { key: "renewal", label: "Renewal", color: "#2563eb" },
              { key: "reissue", label: "Reissue", color: "#a855f7" },
            ]}
            xFormat="yearMonthShort"
            height={260}
          />
        </Card>
        <Card>
          <CardHeader
            title="Accreditation status"
            subtitle="Institutions by latest accreditation outcome"
          />
          <Donut
            data={accreditationDonut}
            centerValue={fmtCompact(overview.totalInstitutions)}
            centerLabel="Institutions"
          />
          <DonutLegend data={accreditationDonut} />
        </Card>
      </section>

      <section>
        <Card>
          <CardHeader
            title="Zone champions"
            subtitle="Best-rated school per geopolitical zone and the FCT — same composite score as Ratings"
            right={
              <div className="flex items-center gap-2">
                <Badge tone="brand">
                  <Trophy className="h-3 w-3" /> {zoneChampions.length} zones
                </Badge>
                <Link
                  href="/ratings"
                  className="text-xs font-medium text-brand-700 hover:underline dark:text-brand-300"
                >
                  Details →
                </Link>
              </div>
            }
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {zoneChampions.map(({ zone, institution: i }) => (
              <div
                key={zone}
                className="flex items-start justify-between gap-2 rounded-xl border border-border bg-surface-muted/50 px-3 py-2.5 dark:border-border-dark dark:bg-surface-mutedDark/40"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">
                    {zone}
                  </div>
                  <Link
                    href={`/institutions/${i.id}`}
                    className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug text-ink hover:text-brand-700 dark:text-ink-dark dark:hover:text-brand-300"
                  >
                    {i.name}
                  </Link>
                  <div className="text-[10px] text-ink-muted">{i.stateName}</div>
                </div>
                <RatingBadge band={i.rating.band} score={i.rating.overallScore} size="sm" />
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Schools by state"
            subtitle="Cartogram of institutions per state — click a tile to drill down"
          />
          <NigeriaChoropleth
            data={states.map((s) => ({ stateId: s.stateId, value: s.institutions }))}
            label="Institutions per state"
            hrefBase="/geography"
          />
        </Card>
        <Card>
          <CardHeader
            title="Registrations by cadre"
            subtitle="Latest year — domestic vs foreign-trained"
          />
          <StackedBarChart
            data={cadreLatest}
            xKey="cadre"
            series={[
              { key: "domestic", label: "Domestic", color: "#059669" },
              { key: "foreign", label: "Foreign-trained", color: "#2563eb" },
            ]}
            height={260}
          />
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="States by enrolment"
            subtitle="Top states by total active students"
            right={
              <Badge tone="neutral">
                <MapPinned className="h-3 w-3" /> {states.length} states + FCT
              </Badge>
            }
          />
          <DataTable
            rows={states}
            maxRows={10}
            columns={[
              {
                key: "stateName",
                header: "State",
                align: "left",
                render: (r) => (
                  <div className="flex flex-col">
                    <span className="font-medium text-ink dark:text-ink-dark">{r.stateName}</span>
                    <span className="text-[11px] text-ink-muted">{r.zone}</span>
                  </div>
                ),
              },
              { key: "institutions", header: "Schools", align: "right", render: (r) => fmtInt(r.institutions) },
              { key: "total", header: "Students", align: "right", render: (r) => fmtInt(r.total) },
              {
                key: "female",
                header: "Female %",
                align: "right",
                render: (r) =>
                  fmtPct(r.total === 0 ? 0 : (r.female / r.total) * 100),
              },
              { key: "educators", header: "Educators", align: "right", render: (r) => fmtInt(r.educators) },
              {
                key: "fullAccreditation",
                header: "Full",
                align: "right",
                render: (r) => (
                  <Badge tone="ok">{r.fullAccreditation}</Badge>
                ),
              },
            ]}
          />
        </Card>
        <Card>
          <CardHeader
            title="Exam pass rate by year"
            subtitle="Council qualifying examination outcomes"
          />
          <StackedBarChart
            data={examYears.map((e) => ({
              year: String(e.year),
              passed: e.passed,
              failed: e.candidates - e.passed,
            }))}
            xKey="year"
            series={[
              { key: "passed", label: "Passed", color: "#059669" },
              { key: "failed", label: "Failed", color: "#f87171" },
            ]}
            height={220}
          />
          <ul className="mt-3 space-y-1 text-xs">
            {examYears.slice(-4).map((e) => (
              <li key={e.year} className="flex items-center justify-between">
                <span className="text-ink-muted">{e.year}</span>
                <span className="num">
                  {fmtInt(e.candidates)} candidates · <span className="font-medium text-ink dark:text-ink-dark">{fmtPct(e.passPct)} pass</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section>
        <Card>
          <CardHeader
            title="Institution mix"
            subtitle="Distribution by institution type"
            right={
              <Badge tone="brand">
                <Layers className="h-3 w-3" /> 5 types tracked
              </Badge>
            }
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <MixTile label="Colleges of Nursing" value={overview.collegesNursing} />
            <MixTile label="Schools of Midwifery" value={overview.schoolsMidwifery} />
            <MixTile label="Post-basic schools" value={overview.schoolsPostBasic} />
            <MixTile label="Universities (Nursing)" value={overview.universitiesOfferingNursing} />
            <MixTile label="Community Nursing & Midwifery" value={overview.communityProgramsInstitutions} />
          </div>
        </Card>
      </section>
    </div>
  );
}

function MixTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-surface-muted/60 p-3 dark:border-border-dark dark:bg-surface-mutedDark/40">
      <div className="text-[11px] uppercase tracking-wide text-ink-muted">{label}</div>
      <div className="num mt-1 text-xl font-semibold">{fmtInt(value)}</div>
    </div>
  );
}
