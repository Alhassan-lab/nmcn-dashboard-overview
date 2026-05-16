import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/shell/PageHeader";
import { NigeriaChoropleth } from "@/components/charts/NigeriaMap";
import { StackedBarChart, SimpleBarChart } from "@/components/charts/BarChart";
import { getRepository } from "@/lib/data/repository";
import { findState } from "@/lib/data/geo";
import { fmtInt, fmtPct } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function GeographyPage({
  searchParams,
}: {
  searchParams: { state?: string };
}) {
  const repo = getRepository();
  const selectedStateId = searchParams.state;
  const state = selectedStateId ? findState(selectedStateId) : undefined;
  const stateRows = repo.getStateRows();
  const lgaRows = repo.getLgaRows(state?.id);

  const mapMode = state ? "institutions" : "institutions";
  const mapData = stateRows.map((s) => ({ stateId: s.stateId, value: s.institutions }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={state ? `${state.name} — geographic detail` : "Geography"}
        description={
          state
            ? `${state.zone} · ${state.lgaCount} LGAs · indicators rolled up across local government areas.`
            : "Distribution of institutions, students and educators across Nigeria's 36 states and the FCT."
        }
        actions={
          state ? (
            <Link
              href="/geography"
              className="text-sm text-brand-700 hover:underline dark:text-brand-300"
            >
              ← All states
            </Link>
          ) : null
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title={state ? `${state.name} in context` : "Institutions by state"}
            subtitle="Cartogram tiles are clickable for drill-down"
          />
          <NigeriaChoropleth data={mapData} label="Institutions" hrefBase="/geography" />
        </Card>

        <Card>
          <CardHeader
            title="Top 10 states by enrolment"
            subtitle="Total active nursing students"
          />
          <SimpleBarChart
            data={stateRows.slice(0, 10).map((s) => ({ stateName: s.stateName, total: s.total }))}
            xKey="stateName"
            yKey="total"
            color="#059669"
            height={300}
          />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Accreditation mix by state"
            subtitle="Stacked counts of full / partial / none"
          />
          <StackedBarChart
            data={stateRows.slice(0, 16).map((s) => ({
              stateName: s.stateName,
              full: s.fullAccreditation,
              partial: s.partialAccreditation,
              none: s.noAccreditation,
            }))}
            xKey="stateName"
            series={[
              { key: "full", label: "Full", color: "#059669" },
              { key: "partial", label: "Partial", color: "#f59e0b" },
              { key: "none", label: "None", color: "#ef4444" },
            ]}
            height={320}
          />
        </Card>
        <Card>
          <CardHeader
            title="Female student share by state"
            subtitle="Top 16 by enrolment volume"
          />
          <SimpleBarChart
            data={stateRows
              .slice(0, 16)
              .map((s) => ({
                stateName: s.stateName,
                femalePct: s.total === 0 ? 0 : (s.female / s.total) * 100,
              }))}
            xKey="stateName"
            yKey="femalePct"
            color="#a855f7"
            height={320}
          />
        </Card>
      </div>

      <Card>
        <CardHeader
          title={state ? `Local government areas — ${state.name}` : "States — full list"}
          subtitle={
            state ? "Institutions per LGA (representative sample)" : "Sortable view across all states"
          }
          right={
            state ? (
              <Badge tone="neutral">{lgaRows.length} LGAs shown</Badge>
            ) : (
              <Badge tone="neutral">{stateRows.length} states + FCT</Badge>
            )
          }
        />
        {state ? (
          <DataTable
            rows={lgaRows}
            columns={[
              {
                key: "lgaName",
                header: "LGA",
                align: "left",
                render: (r) => (
                  <span className="font-medium text-ink dark:text-ink-dark">{r.lgaName}</span>
                ),
              },
              { key: "institutions", header: "Schools", align: "right", render: (r) => fmtInt(r.institutions) },
              { key: "total", header: "Students", align: "right", render: (r) => fmtInt(r.total) },
              { key: "male", header: "Male", align: "right", render: (r) => fmtInt(r.male) },
              { key: "female", header: "Female", align: "right", render: (r) => fmtInt(r.female) },
              {
                key: "femalePct",
                header: "Female %",
                align: "right",
                render: (r) => fmtPct(r.total === 0 ? 0 : (r.female / r.total) * 100),
              },
              { key: "educators", header: "Educators", align: "right", render: (r) => fmtInt(r.educators) },
            ]}
          />
        ) : (
          <DataTable
            rows={stateRows}
            columns={[
              {
                key: "stateName",
                header: "State",
                align: "left",
                render: (r) => (
                  <Link
                    href={`/geography?state=${r.stateId}`}
                    className="inline-flex items-center gap-1 font-medium text-ink hover:text-brand-700 dark:text-ink-dark dark:hover:text-brand-300"
                  >
                    {r.stateName}
                    <ChevronRight className="h-3 w-3" />
                  </Link>
                ),
              },
              { key: "zone", header: "Zone", align: "left" },
              { key: "institutions", header: "Schools", align: "right", render: (r) => fmtInt(r.institutions) },
              { key: "total", header: "Students", align: "right", render: (r) => fmtInt(r.total) },
              {
                key: "femalePct",
                header: "Female %",
                align: "right",
                render: (r) => fmtPct(r.total === 0 ? 0 : (r.female / r.total) * 100),
              },
              { key: "educators", header: "Educators", align: "right", render: (r) => fmtInt(r.educators) },
              {
                key: "fullAccreditation",
                header: "Accreditation",
                align: "right",
                render: (r) => (
                  <span className="num text-xs">
                    <Badge tone="ok">{r.fullAccreditation}</Badge>{" "}
                    <Badge tone="warn">{r.partialAccreditation}</Badge>{" "}
                    <Badge tone="danger">{r.noAccreditation}</Badge>
                  </span>
                ),
              },
            ]}
          />
        )}
      </Card>
    </div>
  );
}
