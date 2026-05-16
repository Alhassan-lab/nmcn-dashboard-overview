import type { AccreditationStatus, Institution, ExamCohort } from "@/lib/types";

/** Composite institutional rating aligned with accreditation posture, exam outcomes, staffing and student load. */
export type RatingBand = "A" | "B" | "C" | "D" | "E";

export interface InstitutionRating {
  overallScore: number;
  band: RatingBand;
  /** From latest accreditation outcome (full / partial / none). */
  accreditationScore: number;
  /** Weighted council exam pass % for this state × programs offered (latest year). */
  examPerformanceScore: number;
  /** Educator headcount percentile vs all institutions (proxy for staff capacity). */
  staffStrengthScore: number;
  /** Score from student-to-educator ratio (lower crowding scores higher). */
  studentRatioScore: number;
  studentsPerEducator: number;
  examYear: number;
}

/** Weights mirror NMCN accreditation-report emphasis: outcomes and standing matter most. */
export const RATING_WEIGHTS = {
  accreditation: 0.3,
  exam: 0.35,
  staff: 0.15,
  ratio: 0.25,
} as const;

export function bandFromScore(s: number): RatingBand {
  if (s >= 85) return "A";
  if (s >= 72) return "B";
  if (s >= 58) return "C";
  if (s >= 45) return "D";
  return "E";
}

export function accreditationSubscore(status: AccreditationStatus): number {
  switch (status) {
    case "full":
      return 100;
    case "partial":
      return 58;
    case "none":
      return 18;
  }
}

/** Higher score = more balanced staffing load (fewer students per educator). */
export function studentRatioSubscore(totalStudents: number, educators: number): number {
  const e = Math.max(educators, 1);
  if (totalStudents === 0) return 72;
  const r = totalStudents / e;
  if (r <= 10) return 100;
  if (r <= 15) return 100 - (r - 10) * 6;
  if (r <= 25) return 70 - (r - 15) * 3.5;
  return Math.max(8, 35 - (r - 25) * 1.5);
}

function percentileRank(value: number, sortedAsc: number[]): number {
  if (sortedAsc.length === 0) return 50;
  let below = 0;
  for (const v of sortedAsc) {
    if (v < value) below++;
    else break;
  }
  return (below / sortedAsc.length) * 100;
}

export interface RatingContext {
  latestExamYear: number;
  /** `${stateId}\t${programId}` → pass % (0–100) */
  stateProgramPassPct: Map<string, number>;
  /** Fallback when an institution offers no exam-mapped programs. */
  statePassPct: Map<string, number>;
  educatorSorted: number[];
}

export function buildRatingContext(
  exams: ExamCohort[],
  institutions: Institution[],
): RatingContext {
  const years = exams.map((e) => e.year);
  const latestExamYear =
    years.length > 0 ? Math.max(...years) : new Date().getFullYear() - 1;
  const filtered = exams.filter((e) => e.year === latestExamYear);

  const byKey = new Map<string, { cand: number; pass: number }>();
  const byState = new Map<string, { cand: number; pass: number }>();
  for (const e of filtered) {
    const k = `${e.stateId}\t${e.programId}`;
    const cur = byKey.get(k) ?? { cand: 0, pass: 0 };
    cur.cand += e.candidates;
    cur.pass += e.passed;
    byKey.set(k, cur);
    const st = byState.get(e.stateId) ?? { cand: 0, pass: 0 };
    st.cand += e.candidates;
    st.pass += e.passed;
    byState.set(e.stateId, st);
  }

  const stateProgramPassPct = new Map<string, number>();
  for (const [k, v] of byKey) {
    stateProgramPassPct.set(k, v.cand === 0 ? 0 : (v.pass / v.cand) * 100);
  }
  const statePassPct = new Map<string, number>();
  for (const [sid, v] of byState) {
    statePassPct.set(sid, v.cand === 0 ? 0 : (v.pass / v.cand) * 100);
  }
  const educatorSorted = [...institutions.map((i) => i.educators)].sort((a, b) => a - b);
  return { latestExamYear, stateProgramPassPct, statePassPct, educatorSorted };
}

export function examSubscoreForInstitution(
  stateId: string,
  programIds: string[],
  ctx: RatingContext,
): number {
  if (programIds.length === 0) {
    return ctx.statePassPct.get(stateId) ?? 65;
  }
  let w = 0;
  let sum = 0;
  for (const pid of programIds) {
    const pct = ctx.stateProgramPassPct.get(`${stateId}\t${pid}`);
    if (pct !== undefined) {
      sum += pct;
      w += 1;
    }
  }
  if (w === 0) return ctx.statePassPct.get(stateId) ?? 65;
  return sum / w;
}

export function computeInstitutionRating(
  inst: Institution,
  programIds: string[],
  totalStudents: number,
  ctx: RatingContext,
): InstitutionRating {
  const acc = accreditationSubscore(inst.accreditation);
  const exam = examSubscoreForInstitution(inst.stateId, programIds, ctx);
  const staff = percentileRank(inst.educators, ctx.educatorSorted);
  const ratio = studentRatioSubscore(totalStudents, inst.educators);
  const w = RATING_WEIGHTS;
  const overall =
    w.accreditation * acc + w.exam * exam + w.staff * staff + w.ratio * ratio;
  const spe = Math.round((totalStudents / Math.max(inst.educators, 1)) * 10) / 10;
  return {
    overallScore: Math.round(overall * 10) / 10,
    band: bandFromScore(overall),
    accreditationScore: Math.round(acc * 10) / 10,
    examPerformanceScore: Math.round(exam * 10) / 10,
    staffStrengthScore: Math.round(staff * 10) / 10,
    studentRatioScore: Math.round(ratio * 10) / 10,
    studentsPerEducator: spe,
    examYear: ctx.latestExamYear,
  };
}
