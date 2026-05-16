import type {
  AccreditationStatus,
  Cadre,
  DatasetMeta,
  EducationUnitEvent,
  Institution,
  InstitutionType,
  KpiDelta,
  LicenceType,
  RegistrationPathway,
  StudentLevel,
  VerificationStatus,
} from "@/lib/types";
import { buildSeed } from "@/lib/data/seed";
import { STATES, LGAS, findState, GEO_POLITICAL_ZONE_ORDER } from "@/lib/data/geo";
import { PROGRAMS, findProgram } from "@/lib/data/programs";
import {
  buildRatingContext,
  computeInstitutionRating,
  type InstitutionRating,
  type RatingContext,
} from "@/lib/data/institution-rating";

export interface NationalOverview {
  totalInstitutions: number;
  collegesNursing: number;
  universitiesOfferingNursing: number;
  schoolsMidwifery: number;
  schoolsPostBasic: number;
  communityProgramsInstitutions: number;
  fullAccreditation: number;
  partialAccreditation: number;
  noAccreditation: number;
  totalEducators: number;
  totalActiveStudents: number;
  indexedStudents: number;
  examEligibleStudents: number;
  verificationsBacklog: number;
  verificationsThisMonth: number;
  licencesThisYear: number;
  licencesYtdDelta: KpiDelta;
  registrationsThisYear: number;
  registrationsDelta: KpiDelta;
  foreignTrainedThisYear: number;
}

export interface StateRow {
  stateId: string;
  stateName: string;
  zone: string;
  institutions: number;
  educators: number;
  male: number;
  female: number;
  total: number;
  fullAccreditation: number;
  partialAccreditation: number;
  noAccreditation: number;
}

export interface LgaRow {
  lgaId: string;
  lgaName: string;
  stateId: string;
  stateName: string;
  institutions: number;
  male: number;
  female: number;
  total: number;
  educators: number;
}

export interface InstitutionRow extends Institution {
  stateName: string;
  lgaName: string;
  programs: number;
  totalQuota: number;
  totalIntake: number;
  male: number;
  female: number;
  total: number;
  rating: InstitutionRating;
}

export interface StateRatingRow {
  stateId: string;
  stateName: string;
  zone: string;
  institutions: number;
  avgOverall: number;
  medianOverall: number;
  pctBandA: number;
  pctBandBOrBetter: number;
  avgAccreditationScore: number;
  avgExamScore: number;
  avgStaffScore: number;
  avgRatioScore: number;
}

/** Highest composite-rated institution within each geopolitical zone (+ FCT). */
export interface ZoneChampionRow {
  zone: string;
  institution: InstitutionRow;
}

export interface QuotaRow {
  institutionId: string;
  institutionName: string;
  programCode: Cadre;
  programName: string;
  quota: number;
  intake: number;
  utilizationPct: number;
}

export interface RegistrationsByCadreRow {
  cadre: Cadre;
  year: number;
  domestic: number;
  foreign: number;
  total: number;
}

export interface ExamYearRow {
  year: number;
  candidates: number;
  passed: number;
  passPct: number;
}

export interface ExamByProgramRow {
  programCode: Cadre;
  programName: string;
  candidates: number;
  passed: number;
  passPct: number;
}

export interface VerificationBreakdown {
  status: VerificationStatus;
  count: number;
}

export interface LicenceSeriesRow {
  bucket: string;
  initial: number;
  renewal: number;
  reissue: number;
  total: number;
}

export interface EducatorRow {
  institutionId: string;
  institutionName: string;
  stateName: string;
  educators: number;
  type: InstitutionType;
}

export interface Repository {
  getMeta(): DatasetMeta;
  getNationalOverview(): NationalOverview;
  getStateRows(): StateRow[];
  getLgaRows(filterStateId?: string): LgaRow[];
  getInstitutionRows(filter?: {
    stateId?: string;
    lgaId?: string;
    type?: InstitutionType;
    accreditation?: AccreditationStatus;
  }): InstitutionRow[];
  getInstitutionById(id: string): InstitutionRow | undefined;
  getInstitutionProgramQuotas(filter?: { stateId?: string }): QuotaRow[];
  getRegistrationsByCadre(): RegistrationsByCadreRow[];
  getRegistrationsByYear(): { year: number; domestic: number; foreign: number; total: number }[];
  getCommunityNursingTotals(): {
    institutions: number;
    students: number;
    enrolledThisYearEstimate: number;
  };
  getYearlyEducationEvents(): { year: number; events: number; participants: number }[];
  getEducationEvents(): EducationUnitEvent[];
  getExamsByYear(): ExamYearRow[];
  getExamsByProgram(): ExamByProgramRow[];
  getExamsByState(): { stateId: string; stateName: string; candidates: number; passed: number; passPct: number }[];
  getLicenceDaily(days: number): LicenceSeriesRow[];
  getLicenceMonthly(): LicenceSeriesRow[];
  getLicenceYearly(): LicenceSeriesRow[];
  getLicenceTypeShare(): { type: LicenceType; count: number }[];
  getVerificationsBreakdown(): VerificationBreakdown[];
  getVerificationsTrend(months: number): { bucket: string; count: number }[];
  getVerificationsByDestination(): { destination: string; count: number }[];
  getEducators(filter?: { stateId?: string }): EducatorRow[];
  getStudentLevelDistribution(): { level: StudentLevel; count: number }[];
  getGenderBySchool(filter?: { stateId?: string; lgaId?: string }): {
    institutionId: string;
    institutionName: string;
    male: number;
    female: number;
    total: number;
  }[];
  getStateRatingRows(): StateRatingRow[];
  /** Best-rated school in each of the six geopolitical zones and the FCT (ties: stable by id). */
  getZoneChampions(): ZoneChampionRow[];
}

class MockRepository implements Repository {
  private snap = buildSeed();
  private ratingCtx: RatingContext | null = null;

  private getRatingContext(): RatingContext {
    if (!this.ratingCtx) {
      this.ratingCtx = buildRatingContext(this.snap.exams, this.snap.institutions);
    }
    return this.ratingCtx;
  }

  getMeta(): DatasetMeta {
    return this.snap.meta;
  }

  getNationalOverview(): NationalOverview {
    const insts = this.snap.institutions;
    const enrollByInst = groupBy(this.snap.enrollment, (e) => e.institutionId);
    const totalActive = sum(this.snap.enrollment, (e) => e.male + e.female);
    const indexed = sum(this.snap.enrollment, (e) => e.indexed);
    const examEligible = sum(this.snap.enrollment, (e) => e.examEligible);
    const educators = sum(insts, (i) => i.educators);

    const accreditationCount = (s: AccreditationStatus) =>
      insts.filter((i) => i.accreditation === s).length;

    const thisYear = new Date().getFullYear();
    const lastYear = thisYear - 1;

    const licencesByYear = aggregateByYear(this.snap.licences);
    const licencesThisYear = licencesByYear[thisYear] ?? 0;
    const licencesLastYear = licencesByYear[lastYear] ?? 1;

    const regs = this.snap.registrations;
    const regsByYear = (year: number) =>
      sum(
        regs.filter((r) => new Date(r.date).getFullYear() === year),
        (r) => r.count,
      );
    const regsThis = regsByYear(thisYear);
    const regsPrev = regsByYear(lastYear) || regsByYear(lastYear - 1);
    const foreignThis = sum(
      regs.filter(
        (r) =>
          new Date(r.date).getFullYear() === thisYear && r.pathway === "foreign_trained",
      ),
      (r) => r.count,
    );

    const verBacklog = this.snap.verifications.filter(
      (v) => v.status === "submitted" || v.status === "in_review",
    ).length;
    const verThisMonth = this.snap.verifications.filter((v) => {
      const d = new Date(v.receivedAt);
      const now = new Date();
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }).length;

    const communityInst = insts.filter(
      (i) =>
        i.type === "community_nursing_midwifery" ||
        this.snap.institutionPrograms.some(
          (link) => link.institutionId === i.id && link.programId === "p-rphn",
        ),
    ).length;

    return {
      totalInstitutions: insts.length,
      collegesNursing: insts.filter((i) => i.type === "college_of_nursing").length,
      universitiesOfferingNursing: insts.filter((i) => i.type === "university_nursing").length,
      schoolsMidwifery: insts.filter((i) => i.type === "school_of_midwifery").length,
      schoolsPostBasic: insts.filter((i) => i.type === "school_of_post_basic").length,
      communityProgramsInstitutions: communityInst,
      fullAccreditation: accreditationCount("full"),
      partialAccreditation: accreditationCount("partial"),
      noAccreditation: accreditationCount("none"),
      totalEducators: educators,
      totalActiveStudents: totalActive,
      indexedStudents: indexed,
      examEligibleStudents: examEligible,
      verificationsBacklog: verBacklog,
      verificationsThisMonth: verThisMonth,
      licencesThisYear,
      licencesYtdDelta: makeDelta(licencesThisYear, licencesLastYear),
      registrationsThisYear: regsThis,
      registrationsDelta: makeDelta(regsThis, regsPrev),
      foreignTrainedThisYear: foreignThis,
    };
  }

  getStateRows(): StateRow[] {
    const insts = this.snap.institutions;
    const byState = groupBy(insts, (i) => i.stateId);
    return STATES.map((s) => {
      const stateInsts = byState.get(s.id) ?? [];
      const enr = this.snap.enrollment.filter((e) =>
        stateInsts.some((i) => i.id === e.institutionId),
      );
      return {
        stateId: s.id,
        stateName: s.name,
        zone: s.zone,
        institutions: stateInsts.length,
        educators: sum(stateInsts, (i) => i.educators),
        male: sum(enr, (e) => e.male),
        female: sum(enr, (e) => e.female),
        total: sum(enr, (e) => e.male + e.female),
        fullAccreditation: stateInsts.filter((i) => i.accreditation === "full").length,
        partialAccreditation: stateInsts.filter((i) => i.accreditation === "partial").length,
        noAccreditation: stateInsts.filter((i) => i.accreditation === "none").length,
      };
    }).sort((a, b) => b.total - a.total);
  }

  getLgaRows(filterStateId?: string): LgaRow[] {
    const lgas = filterStateId ? LGAS.filter((l) => l.stateId === filterStateId) : LGAS;
    return lgas
      .map((l) => {
        const lgaInsts = this.snap.institutions.filter((i) => i.lgaId === l.id);
        const enr = this.snap.enrollment.filter((e) =>
          lgaInsts.some((i) => i.id === e.institutionId),
        );
        const s = findState(l.stateId);
        return {
          lgaId: l.id,
          lgaName: l.name,
          stateId: l.stateId,
          stateName: s?.name ?? l.stateId,
          institutions: lgaInsts.length,
          male: sum(enr, (e) => e.male),
          female: sum(enr, (e) => e.female),
          total: sum(enr, (e) => e.male + e.female),
          educators: sum(lgaInsts, (i) => i.educators),
        };
      })
      .sort((a, b) => b.total - a.total);
  }

  getInstitutionRows(filter?: {
    stateId?: string;
    lgaId?: string;
    type?: InstitutionType;
    accreditation?: AccreditationStatus;
  }): InstitutionRow[] {
    return this.snap.institutions
      .filter((i) => !filter?.stateId || i.stateId === filter.stateId)
      .filter((i) => !filter?.lgaId || i.lgaId === filter.lgaId)
      .filter((i) => !filter?.type || i.type === filter.type)
      .filter((i) => !filter?.accreditation || i.accreditation === filter.accreditation)
      .map((i) => this.enrichInstitution(i))
      .sort((a, b) => b.rating.overallScore - a.rating.overallScore);
  }

  getInstitutionById(id: string): InstitutionRow | undefined {
    const i = this.snap.institutions.find((x) => x.id === id);
    return i ? this.enrichInstitution(i) : undefined;
  }

  private enrichInstitution(i: Institution): InstitutionRow {
    const links = this.snap.institutionPrograms.filter((l) => l.institutionId === i.id);
    const enr = this.snap.enrollment.filter((e) => e.institutionId === i.id);
    const total = sum(enr, (e) => e.male + e.female);
    const programIds = links.map((l) => l.programId);
    const rating = computeInstitutionRating(i, programIds, total, this.getRatingContext());
    return {
      ...i,
      stateName: findState(i.stateId)?.name ?? i.stateId,
      lgaName: LGAS.find((l) => l.id === i.lgaId)?.name ?? i.lgaId,
      programs: links.length,
      totalQuota: sum(links, (l) => l.quota),
      totalIntake: sum(links, (l) => l.intake),
      male: sum(enr, (e) => e.male),
      female: sum(enr, (e) => e.female),
      total,
      rating,
    };
  }

  getInstitutionProgramQuotas(filter?: { stateId?: string }): QuotaRow[] {
    return this.snap.institutionPrograms
      .map((link) => {
        const inst = this.snap.institutions.find((i) => i.id === link.institutionId)!;
        if (filter?.stateId && inst.stateId !== filter.stateId) return null;
        const program = findProgram(link.programId)!;
        return {
          institutionId: inst.id,
          institutionName: inst.name,
          programCode: program.code,
          programName: program.name,
          quota: link.quota,
          intake: link.intake,
          utilizationPct: (link.intake / link.quota) * 100,
        };
      })
      .filter(Boolean) as QuotaRow[];
  }

  getRegistrationsByCadre(): RegistrationsByCadreRow[] {
    const out: Record<string, RegistrationsByCadreRow> = {};
    for (const r of this.snap.registrations) {
      const year = new Date(r.date).getFullYear();
      const key = `${r.cadre}-${year}`;
      if (!out[key])
        out[key] = { cadre: r.cadre, year, domestic: 0, foreign: 0, total: 0 };
      if (r.pathway === "domestic") out[key].domestic += r.count;
      else out[key].foreign += r.count;
      out[key].total = out[key].domestic + out[key].foreign;
    }
    return Object.values(out).sort((a, b) =>
      a.year !== b.year ? a.year - b.year : a.cadre.localeCompare(b.cadre),
    );
  }

  getRegistrationsByYear() {
    const out: Record<number, { year: number; domestic: number; foreign: number; total: number }> = {};
    for (const r of this.snap.registrations) {
      const year = new Date(r.date).getFullYear();
      if (!out[year]) out[year] = { year, domestic: 0, foreign: 0, total: 0 };
      if (r.pathway === "domestic") out[year].domestic += r.count;
      else out[year].foreign += r.count;
      out[year].total = out[year].domestic + out[year].foreign;
    }
    return Object.values(out).sort((a, b) => a.year - b.year);
  }

  getCommunityNursingTotals() {
    const communityInst = this.snap.institutions.filter(
      (i) =>
        i.type === "community_nursing_midwifery" ||
        this.snap.institutionPrograms.some(
          (l) => l.institutionId === i.id && (l.programId === "p-rphn" || l.programId === "p-rm"),
        ),
    );
    const students = sum(
      this.snap.enrollment.filter((e) =>
        communityInst.some((i) => i.id === e.institutionId),
      ),
      (e) => e.male + e.female,
    );
    const enrolledThisYearEstimate = sum(
      this.snap.institutionPrograms.filter(
        (l) => l.programId === "p-rphn" || l.programId === "p-rm",
      ),
      (l) => l.intake,
    );
    return {
      institutions: communityInst.length,
      students,
      enrolledThisYearEstimate,
    };
  }

  getYearlyEducationEvents() {
    const out: Record<number, { year: number; events: number; participants: number }> = {};
    for (const e of this.snap.educationEvents) {
      if (!out[e.year]) out[e.year] = { year: e.year, events: 0, participants: 0 };
      out[e.year].events += 1;
      out[e.year].participants += e.participants;
    }
    return Object.values(out).sort((a, b) => a.year - b.year);
  }

  getEducationEvents() {
    return this.snap.educationEvents;
  }

  getExamsByYear(): ExamYearRow[] {
    const out: Record<number, ExamYearRow> = {};
    for (const e of this.snap.exams) {
      if (!out[e.year]) out[e.year] = { year: e.year, candidates: 0, passed: 0, passPct: 0 };
      out[e.year].candidates += e.candidates;
      out[e.year].passed += e.passed;
    }
    return Object.values(out)
      .map((r) => ({ ...r, passPct: (r.passed / r.candidates) * 100 }))
      .sort((a, b) => a.year - b.year);
  }

  getExamsByProgram(): ExamByProgramRow[] {
    const out: Record<string, ExamByProgramRow> = {};
    const latestYear = Math.max(...this.snap.exams.map((e) => e.year));
    for (const e of this.snap.exams.filter((x) => x.year === latestYear)) {
      const p = findProgram(e.programId)!;
      if (!out[p.code])
        out[p.code] = {
          programCode: p.code,
          programName: p.name,
          candidates: 0,
          passed: 0,
          passPct: 0,
        };
      out[p.code].candidates += e.candidates;
      out[p.code].passed += e.passed;
    }
    return Object.values(out).map((r) => ({
      ...r,
      passPct: (r.passed / r.candidates) * 100,
    }));
  }

  getExamsByState() {
    const latestYear = Math.max(...this.snap.exams.map((e) => e.year));
    const out: Record<
      string,
      { stateId: string; stateName: string; candidates: number; passed: number; passPct: number }
    > = {};
    for (const e of this.snap.exams.filter((x) => x.year === latestYear)) {
      const s = findState(e.stateId)!;
      if (!out[s.id])
        out[s.id] = {
          stateId: s.id,
          stateName: s.name,
          candidates: 0,
          passed: 0,
          passPct: 0,
        };
      out[s.id].candidates += e.candidates;
      out[s.id].passed += e.passed;
    }
    return Object.values(out)
      .map((r) => ({ ...r, passPct: (r.passed / r.candidates) * 100 }))
      .sort((a, b) => b.passPct - a.passPct);
  }

  getLicenceDaily(days: number): LicenceSeriesRow[] {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const filtered = this.snap.licences.filter((l) => new Date(l.date) >= cutoff);
    return rollLicences(filtered, (l) => l.date);
  }

  getLicenceMonthly(): LicenceSeriesRow[] {
    return rollLicences(this.snap.licences, (l) => l.date.slice(0, 7));
  }

  getLicenceYearly(): LicenceSeriesRow[] {
    return rollLicences(this.snap.licences, (l) => l.date.slice(0, 4));
  }

  getLicenceTypeShare() {
    const out: Record<LicenceType, number> = { initial: 0, renewal: 0, reissue: 0 };
    for (const l of this.snap.licences) out[l.type] += l.count;
    return (Object.entries(out) as [LicenceType, number][]).map(([type, count]) => ({
      type,
      count,
    }));
  }

  getVerificationsBreakdown(): VerificationBreakdown[] {
    const out: Record<VerificationStatus, number> = {
      submitted: 0,
      in_review: 0,
      approved: 0,
      rejected: 0,
    };
    for (const v of this.snap.verifications) out[v.status] += 1;
    return (Object.entries(out) as [VerificationStatus, number][]).map(
      ([status, count]) => ({ status, count }),
    );
  }

  getVerificationsTrend(months: number) {
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - months);
    const buckets: Record<string, number> = {};
    for (const v of this.snap.verifications) {
      const d = new Date(v.receivedAt);
      if (d < cutoff) continue;
      const k = v.receivedAt.slice(0, 7);
      buckets[k] = (buckets[k] ?? 0) + 1;
    }
    return Object.entries(buckets)
      .map(([bucket, count]) => ({ bucket, count }))
      .sort((a, b) => (a.bucket < b.bucket ? -1 : 1));
  }

  getVerificationsByDestination() {
    const out: Record<string, number> = {};
    for (const v of this.snap.verifications) out[v.destination] = (out[v.destination] ?? 0) + 1;
    return Object.entries(out)
      .map(([destination, count]) => ({ destination, count }))
      .sort((a, b) => b.count - a.count);
  }

  getEducators(filter?: { stateId?: string }) {
    return this.snap.institutions
      .filter((i) => !filter?.stateId || i.stateId === filter.stateId)
      .map((i) => ({
        institutionId: i.id,
        institutionName: i.name,
        stateName: findState(i.stateId)?.name ?? i.stateId,
        educators: i.educators,
        type: i.type,
      }))
      .sort((a, b) => b.educators - a.educators);
  }

  getStudentLevelDistribution() {
    const out: Record<StudentLevel, number> = {
      year_1: 0,
      year_2: 0,
      year_3: 0,
      internship: 0,
    };
    for (const e of this.snap.enrollment) out[e.level] += e.male + e.female;
    return (Object.entries(out) as [StudentLevel, number][]).map(([level, count]) => ({
      level,
      count,
    }));
  }

  getGenderBySchool(filter?: { stateId?: string; lgaId?: string }) {
    return this.snap.institutions
      .filter((i) => !filter?.stateId || i.stateId === filter.stateId)
      .filter((i) => !filter?.lgaId || i.lgaId === filter.lgaId)
      .map((i) => {
        const enr = this.snap.enrollment.filter((e) => e.institutionId === i.id);
        const male = sum(enr, (e) => e.male);
        const female = sum(enr, (e) => e.female);
        return {
          institutionId: i.id,
          institutionName: i.name,
          male,
          female,
          total: male + female,
        };
      })
      .sort((a, b) => b.total - a.total);
  }

  getStateRatingRows(): StateRatingRow[] {
    const enriched = this.snap.institutions.map((i) => this.enrichInstitution(i));
    const byState = groupBy(enriched, (r) => r.stateId);
    return STATES.map((s) => {
      const list = byState.get(s.id) ?? [];
      if (list.length === 0) {
        return {
          stateId: s.id,
          stateName: s.name,
          zone: s.zone,
          institutions: 0,
          avgOverall: 0,
          medianOverall: 0,
          pctBandA: 0,
          pctBandBOrBetter: 0,
          avgAccreditationScore: 0,
          avgExamScore: 0,
          avgStaffScore: 0,
          avgRatioScore: 0,
        };
      }
      const scores = list.map((r) => r.rating.overallScore).sort((a, b) => a - b);
      const avgOverall = sum(list, (r) => r.rating.overallScore) / list.length;
      const n = scores.length;
      const medianOverall =
        n % 2 === 1
          ? scores[Math.floor(n / 2)]
          : (scores[n / 2 - 1] + scores[n / 2]) / 2;
      const aCount = list.filter((r) => r.rating.band === "A").length;
      const bOrBetter = list.filter((r) => r.rating.band === "A" || r.rating.band === "B").length;
      return {
        stateId: s.id,
        stateName: s.name,
        zone: s.zone,
        institutions: list.length,
        avgOverall: Math.round(avgOverall * 10) / 10,
        medianOverall,
        pctBandA: Math.round((aCount / list.length) * 1000) / 10,
        pctBandBOrBetter: Math.round((bOrBetter / list.length) * 1000) / 10,
        avgAccreditationScore:
          Math.round((sum(list, (r) => r.rating.accreditationScore) / list.length) * 10) / 10,
        avgExamScore:
          Math.round((sum(list, (r) => r.rating.examPerformanceScore) / list.length) * 10) / 10,
        avgStaffScore:
          Math.round((sum(list, (r) => r.rating.staffStrengthScore) / list.length) * 10) / 10,
        avgRatioScore:
          Math.round((sum(list, (r) => r.rating.studentRatioScore) / list.length) * 10) / 10,
      };
    }).sort((a, b) => b.avgOverall - a.avgOverall);
  }

  getZoneChampions(): ZoneChampionRow[] {
    const institutions = this.snap.institutions.map((i) => this.enrichInstitution(i));
    const stateZone = new Map(STATES.map((s) => [s.id, s.zone]));
    const grouped = new Map<string, InstitutionRow[]>();
    for (const inst of institutions) {
      const z = stateZone.get(inst.stateId) ?? "Unknown";
      const list = grouped.get(z) ?? [];
      list.push(inst);
      grouped.set(z, list);
    }
    const rank = new Map<string, number>(
      GEO_POLITICAL_ZONE_ORDER.map((z, i) => [z, i] as [string, number]),
    );
    function pickBest(list: InstitutionRow[]): InstitutionRow {
      return list.reduce((a, b) => {
        const ds = b.rating.overallScore - a.rating.overallScore;
        if (ds > 0) return b;
        if (ds < 0) return a;
        return a.id <= b.id ? a : b;
      });
    }
    const zones = [...grouped.keys()].sort((a, b) => {
      const ra = rank.get(a) ?? 999;
      const rb = rank.get(b) ?? 999;
      if (ra !== rb) return ra - rb;
      return a.localeCompare(b);
    });
    return zones.map((zone) => ({
      zone,
      institution: pickBest(grouped.get(zone)!),
    }));
  }
}

function sum<T>(arr: T[], f: (x: T) => number): number {
  let s = 0;
  for (const x of arr) s += f(x);
  return s;
}

function groupBy<T, K>(arr: T[], k: (x: T) => K): Map<K, T[]> {
  const m = new Map<K, T[]>();
  for (const x of arr) {
    const key = k(x);
    const list = m.get(key);
    if (list) list.push(x);
    else m.set(key, [x]);
  }
  return m;
}

function aggregateByYear(licences: { date: string; count: number }[]) {
  const out: Record<number, number> = {};
  for (const l of licences) {
    const y = Number(l.date.slice(0, 4));
    out[y] = (out[y] ?? 0) + l.count;
  }
  return out;
}

function makeDelta(current: number, previous: number): KpiDelta {
  const deltaPct =
    previous === 0 ? (current === 0 ? 0 : 100) : ((current - previous) / previous) * 100;
  return { current, previous, deltaPct };
}

function rollLicences(
  source: { date: string; type: LicenceType; count: number }[],
  bucketFn: (l: { date: string }) => string,
): LicenceSeriesRow[] {
  const out: Record<
    string,
    { bucket: string; initial: number; renewal: number; reissue: number; total: number }
  > = {};
  for (const l of source) {
    const b = bucketFn(l);
    if (!out[b]) out[b] = { bucket: b, initial: 0, renewal: 0, reissue: 0, total: 0 };
    out[b][l.type] += l.count;
    out[b].total += l.count;
  }
  return Object.values(out).sort((a, b) => (a.bucket < b.bucket ? -1 : 1));
}

let singleton: Repository | null = null;
export function getRepository(): Repository {
  if (!singleton) singleton = new MockRepository();
  return singleton;
}

export const PROGRAM_CATALOG = PROGRAMS;
