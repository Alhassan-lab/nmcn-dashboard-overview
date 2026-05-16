import { Card, CardHeader } from "@/components/ui/Card";
import { Kpi, KpiValue } from "@/components/ui/Kpi";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/shell/PageHeader";
import { AreaTrend } from "@/components/charts/AreaTrend";
import { getRepository } from "@/lib/data/repository";
import { fmtInt, fmtDate } from "@/lib/utils";

const TYPE_LABEL: Record<string, string> = {
  workshop: "Workshop",
  cme: "CME",
  accreditation_visit: "Accreditation Visit",
  curriculum_review: "Curriculum Review",
};

const TYPE_TONE: Record<string, "brand" | "info" | "warn" | "ok"> = {
  workshop: "brand",
  cme: "info",
  accreditation_visit: "warn",
  curriculum_review: "ok",
};

export default function EducationUnitPage() {
  const repo = getRepository();
  const yearly = repo.getYearlyEducationEvents();
  const events = repo.getEducationEvents();

  const total = yearly.reduce((s, y) => s + y.events, 0);
  const participants = yearly.reduce((s, y) => s + y.participants, 0);
  const currentYear = yearly[yearly.length - 1];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Education Unit"
        description="Programs run by the Education & Research Unit — workshops, CMEs, accreditation visits and curriculum reviews."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Total events" value={<KpiValue value={total} />} hint="Tracked years" />
        <Kpi label="Total participants" value={<KpiValue value={participants} />} hint="All events" />
        <Kpi
          label={`Events · ${currentYear?.year}`}
          value={<KpiValue value={currentYear?.events ?? 0} />}
          hint={`${fmtInt(currentYear?.participants ?? 0)} participants`}
        />
        <Kpi
          label="Avg participants / event"
          value={fmtInt(total === 0 ? 0 : participants / total)}
          hint="National average"
        />
      </div>

      <Card>
        <CardHeader title="Annual programs delivered" subtitle="Events and participation by year" />
        <AreaTrend
          data={yearly.map((y) => ({ year: String(y.year), events: y.events, participants: y.participants }))}
          xKey="year"
          series={[
            { key: "events", label: "Events", color: "#2563eb" },
            { key: "participants", label: "Participants", color: "#059669" },
          ]}
          height={260}
        />
      </Card>

      <Card>
        <CardHeader title="Programs catalog" subtitle="Most recent first" />
        <DataTable
          rows={events}
          maxRows={50}
          columns={[
            { key: "date", header: "Date", align: "left", render: (r) => fmtDate(r.date) },
            {
              key: "title",
              header: "Program",
              align: "left",
              render: (r) => <span className="font-medium">{r.title}</span>,
            },
            {
              key: "type",
              header: "Type",
              align: "left",
              render: (r) => <Badge tone={TYPE_TONE[r.type] ?? "neutral"}>{TYPE_LABEL[r.type] ?? r.type}</Badge>,
            },
            { key: "participants", header: "Participants", align: "right", render: (r) => fmtInt(r.participants) },
            { key: "facilitators", header: "Facilitators", align: "right", render: (r) => fmtInt(r.facilitators) },
          ]}
        />
      </Card>
    </div>
  );
}
