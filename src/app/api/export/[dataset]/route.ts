import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth/session";
import { getRepository } from "@/lib/data/repository";
import { toCsv } from "@/lib/csv";
import { recordAudit } from "@/lib/audit";

export const runtime = "nodejs";

type Dataset =
  | "states"
  | "lgas"
  | "institutions"
  | "registrations"
  | "quotas"
  | "exams-by-year"
  | "exams-by-program"
  | "exams-by-state"
  | "licences-monthly"
  | "licences-yearly"
  | "verifications"
  | "educators"
  | "education-events"
  | "state-ratings"
  | "institution-ratings"
  | "zone-champions";

export async function GET(
  _req: Request,
  { params }: { params: { dataset: string } },
) {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const repo = getRepository();
  const dataset = params.dataset as Dataset;
  let rows: Record<string, unknown>[] = [];

  switch (dataset) {
    case "states":
      rows = repo.getStateRows() as unknown as Record<string, unknown>[];
      break;
    case "lgas":
      rows = repo.getLgaRows() as unknown as Record<string, unknown>[];
      break;
    case "institutions":
      rows = repo.getInstitutionRows() as unknown as Record<string, unknown>[];
      break;
    case "registrations":
      rows = repo.getRegistrationsByCadre() as unknown as Record<string, unknown>[];
      break;
    case "quotas":
      rows = repo.getInstitutionProgramQuotas() as unknown as Record<string, unknown>[];
      break;
    case "exams-by-year":
      rows = repo.getExamsByYear() as unknown as Record<string, unknown>[];
      break;
    case "exams-by-program":
      rows = repo.getExamsByProgram() as unknown as Record<string, unknown>[];
      break;
    case "exams-by-state":
      rows = repo.getExamsByState() as unknown as Record<string, unknown>[];
      break;
    case "licences-monthly":
      rows = repo.getLicenceMonthly() as unknown as Record<string, unknown>[];
      break;
    case "licences-yearly":
      rows = repo.getLicenceYearly() as unknown as Record<string, unknown>[];
      break;
    case "verifications":
      rows = repo.getVerificationsBreakdown() as unknown as Record<string, unknown>[];
      break;
    case "educators":
      rows = repo.getEducators() as unknown as Record<string, unknown>[];
      break;
    case "education-events":
      rows = repo.getEducationEvents() as unknown as Record<string, unknown>[];
      break;
    case "state-ratings":
      rows = repo.getStateRatingRows() as unknown as Record<string, unknown>[];
      break;
    case "institution-ratings":
      rows = repo.getInstitutionRows().map((r) => ({
        id: r.id,
        name: r.name,
        stateId: r.stateId,
        stateName: r.stateName,
        lgaName: r.lgaName,
        type: r.type,
        accreditation: r.accreditation,
        educators: r.educators,
        students: r.total,
        studentsPerEducator: r.rating.studentsPerEducator,
        overallScore: r.rating.overallScore,
        band: r.rating.band,
        accreditationScore: r.rating.accreditationScore,
        examPerformanceScore: r.rating.examPerformanceScore,
        staffStrengthScore: r.rating.staffStrengthScore,
        studentRatioScore: r.rating.studentRatioScore,
        examYear: r.rating.examYear,
      }));
      break;
    case "zone-champions":
      rows = repo.getZoneChampions().map((r) => {
        const i = r.institution;
        return {
          zone: r.zone,
          institutionId: i.id,
          institutionName: i.name,
          stateId: i.stateId,
          stateName: i.stateName,
          overallScore: i.rating.overallScore,
          band: i.rating.band,
          accreditation: i.accreditation,
        };
      });
      break;
    default:
      return NextResponse.json({ error: "Unknown dataset" }, { status: 400 });
  }

  recordAudit({
    actor: session.sub,
    role: session.role,
    action: "csv_export",
    target: dataset,
    rows: rows.length,
  });

  const csv = toCsv(rows);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nmcn-${dataset}-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
