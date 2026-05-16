import Link from "next/link";
import { Medal, Star, Trophy } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/shell/PageHeader";
import { NigeriaChoropleth } from "@/components/charts/NigeriaMap";
import { SimpleBarChart } from "@/components/charts/BarChart";
import { Kpi, KpiValue } from "@/components/ui/Kpi";
import { RatingBadge } from "@/components/ui/RatingBadge";
import { ExportButton } from "@/components/ui/ExportButton";
import { getRepository } from "@/lib/data/repository";
import { RATING_WEIGHTS } from "@/lib/data/institution-rating";
import { fmtPct } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function RatingsPage() {
  const repo = getRepository();
  const stateRows = repo.getStateRatingRows();
  const institutions = repo.getInstitutionRows();
  const top = institutions.slice(0, 12);
  const champions = repo.getZoneChampions();
  const examYear = institutions[0]?.rating.examYear;

  const nationalAvg =
    institutions.length === 0
      ? 0
      : institutions.reduce((s, r) => s + r.rating.overallScore, 0) / institutions.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Institutional ratings"
        description={
          <>
            Composite grades (A–E) from accreditation posture, latest council exam pass rates by
            state and program, educator headcount strength, and student-to-educator load. Weights:{" "}
            <span className="num">
              {fmtPct(RATING_WEIGHTS.accreditation * 100)} accreditation ·{" "}
              {fmtPct(RATING_WEIGHTS.exam * 100)} exams · {fmtPct(RATING_WEIGHTS.staff * 100)}{" "}
              staff · {fmtPct(RATING_WEIGHTS.ratio * 100)} student ratio
            </span>
            .
          </>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <ExportButton dataset="state-ratings" label="Export states" />
            <ExportButton dataset="institution-ratings" label="Export schools" />
            <ExportButton dataset="zone-champions" label="Export zone tops" />
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Kpi
          label="National avg score"
          value={<span className="num">{nationalAvg.toFixed(1)}</span>}
          hint="All institutions"
          icon={<Star className="h-4 w-4" />}
        />
        <Kpi
          label="Top state (avg)"
          value={<span className="num">{stateRows[0]?.avgOverall.toFixed(1) ?? "—"}</span>}
          hint={stateRows[0]?.stateName ?? "—"}
          icon={<Medal className="h-4 w-4" />}
        />
        <Kpi
          label="Exam year used"
          value={examYear !== undefined ? String(examYear) : "—"}
          hint="Latest seeded cohort"
        />
        <Kpi
          label="Rated institutions"
          value={<KpiValue value={institutions.length} />}
          hint="In sample dataset"
        />
      </div>

      <Card>
        <CardHeader
          title="Zone champions"
          subtitle="Highest composite-rated nursing school in each geopolitical zone and the FCT (same rating model as the national table)"
          right={
            <Badge tone="brand">
              <Trophy className="h-3 w-3" /> {champions.length} zones
            </Badge>
          }
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {champions.map(({ zone, institution: i }) => (
            <div
              key={zone}
              className="rounded-2xl border border-border bg-surface-muted/50 p-4 dark:border-border-dark dark:bg-surface-mutedDark/35"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">
                    {zone}
                  </div>
                  <Link
                    href={`/institutions/${i.id}`}
                    className="mt-1 block text-sm font-semibold leading-snug text-ink hover:text-brand-700 dark:text-ink-dark dark:hover:text-brand-300"
                  >
                    {i.name}
                  </Link>
                  <div className="mt-1 text-xs text-ink-muted">
                    {i.stateName} · {i.lgaName}
                  </div>
                </div>
                <RatingBadge band={i.rating.band} score={i.rating.overallScore} size="sm" />
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-ink-muted">
                <dt>Exam pillar</dt>
                <dd className="num text-right text-ink dark:text-ink-dark">
                  {i.rating.examPerformanceScore.toFixed(1)}
                </dd>
                <dt>Accreditation</dt>
                <dd className="text-right">
                  <Badge tone="neutral">{i.accreditation}</Badge>
                </dd>
                <dt>Students / educator</dt>
                <dd className="num text-right text-ink dark:text-ink-dark">
                  {i.rating.studentsPerEducator.toFixed(1)}
                </dd>
              </dl>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Average rating by state"
            subtitle="Mean composite score — click through to institutions in each state"
          />
          <NigeriaChoropleth
            data={stateRows.map((s) => ({
              stateId: s.stateId,
              value: s.avgOverall,
            }))}
            label="Mean rating (0–100)"
            hrefBase="/institutions"
          />
        </Card>
        <Card>
          <CardHeader title="Top states" subtitle="By mean institutional score" />
          <SimpleBarChart
            data={stateRows.slice(0, 10).map((s) => ({
              name: s.stateName,
              avg: s.avgOverall,
            }))}
            xKey="name"
            yKey="avg"
            color="#059669"
            height={320}
          />
        </Card>
      </div>

      <Card>
        <CardHeader
          title="State performance summary"
          subtitle="Pillar averages rolled up from accreditation reports and exam registers"
          right={<Badge tone="info">Sorted by avg overall</Badge>}
        />
        <DataTable
          rows={stateRows}
          maxRows={37}
          columns={[
            {
              key: "stateName",
              header: "State",
              align: "left",
              render: (r) => (
                <Link
                  href={`/institutions?state=${r.stateId}`}
                  className="font-medium text-brand-700 hover:underline dark:text-brand-300"
                >
                  {r.stateName}
                </Link>
              ),
            },
            { key: "zone", header: "Zone", align: "left" },
            { key: "institutions", header: "Schools", align: "right", render: (r) => r.institutions },
            {
              key: "avgOverall",
              header: "Avg score",
              align: "right",
              render: (r) => <span className="num font-semibold">{r.avgOverall.toFixed(1)}</span>,
            },
            {
              key: "medianOverall",
              header: "Median",
              align: "right",
              render: (r) => <span className="num">{r.medianOverall.toFixed(1)}</span>,
            },
            {
              key: "pctBandA",
              header: "% band A",
              align: "right",
              render: (r) => <span className="num">{r.pctBandA.toFixed(1)}%</span>,
            },
            {
              key: "pctBandBOrBetter",
              header: "% A or B",
              align: "right",
              render: (r) => <span className="num">{r.pctBandBOrBetter.toFixed(1)}%</span>,
            },
            {
              key: "avgExamScore",
              header: "Avg exam",
              align: "right",
              render: (r) => <span className="num">{r.avgExamScore.toFixed(1)}</span>,
            },
            {
              key: "avgRatioScore",
              header: "Avg ratio",
              align: "right",
              render: (r) => <span className="num">{r.avgRatioScore.toFixed(1)}</span>,
            },
          ]}
        />
      </Card>

      <Card>
        <CardHeader title="Top institutions" subtitle="Highest composite scores nationally" />
        <DataTable
          rows={top}
          columns={[
            {
              key: "name",
              header: "Institution",
              align: "left",
              render: (r) => (
                <Link
                  href={`/institutions/${r.id}`}
                  className="font-medium text-brand-700 hover:underline dark:text-brand-300"
                >
                  {r.name}
                </Link>
              ),
            },
            { key: "stateName", header: "State", align: "left" },
            {
              key: "rating",
              header: "Grade",
              align: "left",
              render: (r) => (
                <RatingBadge band={r.rating.band} score={r.rating.overallScore} size="sm" />
              ),
            },
            {
              key: "exam",
              header: "Exam %",
              align: "right",
              render: (r) => (
                <span className="num">{r.rating.examPerformanceScore.toFixed(1)}</span>
              ),
            },
            {
              key: "spe",
              header: "Stud / staff",
              align: "right",
              render: (r) => <span className="num">{r.rating.studentsPerEducator.toFixed(1)}</span>,
            },
            {
              key: "acc",
              header: "Accreditation",
              align: "left",
              render: (r) => <Badge tone="neutral">{r.accreditation}</Badge>,
            },
          ]}
        />
      </Card>
    </div>
  );
}
