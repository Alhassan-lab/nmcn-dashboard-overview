import {
  type Cadre,
  type DatasetMeta,
  type EducationUnitEvent,
  type EnrollmentSnapshot,
  type ExamCohort,
  type Institution,
  type InstitutionProgram,
  type InstitutionType,
  type LicenceIssue,
  type RegistrationFact,
  type RegistrationPathway,
  type StudentLevel,
  type VerificationRequest,
} from "@/lib/types";
import { STATES, LGAS } from "@/lib/data/geo";
import { PROGRAMS } from "@/lib/data/programs";
import { chance, hashString, mulberry32, pick, range, rangeFloat } from "@/lib/data/random";

const SEED_VERSION = process.env.DATASET_VERSION ?? "seed_v1";
const SEED_BASE = hashString(SEED_VERSION);

const INSTITUTION_BASES: Record<InstitutionType, string[]> = {
  college_of_nursing: [
    "College of Nursing Sciences",
    "School of Nursing",
    "College of Nursing",
    "Federal School of Nursing",
    "State College of Nursing",
  ],
  school_of_midwifery: [
    "School of Midwifery",
    "State School of Midwifery",
    "Federal School of Midwifery",
  ],
  school_of_post_basic: [
    "School of Post Basic Nursing",
    "School of Post Basic Midwifery",
    "School of Peri-Operative Nursing",
    "School of Public Health Nursing",
  ],
  university_nursing: [
    "Department of Nursing Sciences",
    "Faculty of Nursing",
    "School of Nursing Sciences",
  ],
  community_nursing_midwifery: [
    "College of Community Nursing & Midwifery",
    "School of Community Health & Midwifery",
  ],
};

const UNIVERSITY_PREFIXES = [
  "University of",
  "Federal University of",
  "State University of",
  "Bingham University,",
  "Babcock University,",
  "Ahmadu Bello University,",
  "Obafemi Awolowo University,",
  "University of Ibadan,",
  "University of Lagos,",
  "Nnamdi Azikiwe University,",
];

function institutionShortName(name: string): string {
  return name
    .replace(/[(),.]/g, "")
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 6);
}

function makeInstitutions(rng: () => number): Institution[] {
  const list: Institution[] = [];
  let counter = 1;

  for (const state of STATES) {
    const stateLgas = LGAS.filter((l) => l.stateId === state.id);
    if (stateLgas.length === 0) continue;

    const baseCount =
      state.id === "LA" || state.id === "KN"
        ? range(rng, 7, 9)
        : state.id === "FC" || state.id === "RI" || state.id === "KD"
          ? range(rng, 5, 7)
          : range(rng, 3, 5);

    for (let i = 0; i < baseCount; i++) {
      const lga = stateLgas[i % stateLgas.length];
      const t = pickInstitutionType(rng, i);
      const baseName = pick(rng, INSTITUTION_BASES[t]);
      const name =
        t === "university_nursing"
          ? `${pick(rng, UNIVERSITY_PREFIXES)} ${state.name} — ${baseName}`
          : `${baseName}, ${lga.name}`;
      const accreditation = pickAccreditation(rng, t);
      const established = range(rng, 1965, 2020);
      const educators =
        t === "university_nursing"
          ? range(rng, 18, 60)
          : t === "school_of_post_basic"
            ? range(rng, 10, 28)
            : range(rng, 14, 42);
      list.push({
        id: `inst-${counter.toString().padStart(4, "0")}`,
        name,
        shortName: institutionShortName(name),
        type: t,
        stateId: state.id,
        lgaId: lga.id,
        accreditation,
        accreditationExpires:
          accreditation === "none"
            ? undefined
            : `${range(rng, 2026, 2030)}-${String(range(rng, 1, 12)).padStart(2, "0")}-15`,
        established,
        educators,
      });
      counter += 1;
    }
  }
  return list;
}

function pickInstitutionType(rng: () => number, i: number): InstitutionType {
  const roll = rng();
  if (i === 0) return "college_of_nursing";
  if (i === 1) return "school_of_midwifery";
  if (roll < 0.4) return "college_of_nursing";
  if (roll < 0.65) return "school_of_midwifery";
  if (roll < 0.82) return "school_of_post_basic";
  if (roll < 0.94) return "university_nursing";
  return "community_nursing_midwifery";
}

function pickAccreditation(rng: () => number, t: InstitutionType) {
  const r = rng();
  if (t === "university_nursing") return r < 0.78 ? "full" : r < 0.95 ? "partial" : "none";
  if (t === "school_of_post_basic") return r < 0.62 ? "full" : r < 0.9 ? "partial" : "none";
  return r < 0.55 ? "full" : r < 0.85 ? "partial" : "none";
}

function makeInstitutionPrograms(
  institutions: Institution[],
  rng: () => number,
): InstitutionProgram[] {
  const links: InstitutionProgram[] = [];
  for (const inst of institutions) {
    const offered = relevantPrograms(inst.type, rng);
    for (const programId of offered) {
      const quota =
        inst.type === "university_nursing"
          ? range(rng, 60, 200)
          : inst.type === "school_of_post_basic"
            ? range(rng, 25, 80)
            : range(rng, 50, 150);
      const intake = Math.round(
        quota * rangeFloat(rng, inst.accreditation === "full" ? 0.85 : 0.5, 1.0),
      );
      links.push({ institutionId: inst.id, programId, quota, intake });
    }
  }
  return links;
}

function relevantPrograms(t: InstitutionType, rng: () => number): string[] {
  const result = new Set<string>();
  if (t === "college_of_nursing") {
    result.add("p-rn");
    if (chance(rng, 0.55)) result.add("p-rm");
  } else if (t === "school_of_midwifery") {
    result.add("p-rm");
  } else if (t === "school_of_post_basic") {
    if (chance(rng, 0.7)) result.add("p-rphn");
    if (chance(rng, 0.6)) result.add("p-rpsn");
    if (chance(rng, 0.4)) result.add("p-rna");
    if (chance(rng, 0.4)) result.add("p-rnt");
    if (chance(rng, 0.35)) result.add("p-rpn");
    if (result.size === 0) result.add("p-rphn");
  } else if (t === "university_nursing") {
    result.add("p-bnsc");
    if (chance(rng, 0.45)) result.add("p-rphn");
  } else if (t === "community_nursing_midwifery") {
    result.add("p-rphn");
    if (chance(rng, 0.65)) result.add("p-rm");
  }
  return [...result];
}

const STUDENT_LEVELS: StudentLevel[] = ["year_1", "year_2", "year_3", "internship"];

function makeEnrollment(
  links: InstitutionProgram[],
  institutions: Institution[],
  rng: () => number,
): EnrollmentSnapshot[] {
  const today = currentDate();
  const out: EnrollmentSnapshot[] = [];
  for (const link of links) {
    const inst = institutions.find((i) => i.id === link.institutionId)!;
    const totalActive = Math.round(link.intake * rangeFloat(rng, 2.4, 3.2));
    const distribution = [0.32, 0.28, 0.24, 0.16];
    for (let i = 0; i < STUDENT_LEVELS.length; i++) {
      const cohort = Math.round(totalActive * distribution[i]);
      const femaleShare = rangeFloat(rng, 0.7, 0.92);
      const female = Math.round(cohort * femaleShare);
      const male = cohort - female;
      const indexed = Math.round(cohort * rangeFloat(rng, 0.86, 0.99));
      const examEligible =
        STUDENT_LEVELS[i] === "year_3" || STUDENT_LEVELS[i] === "internship"
          ? Math.round(cohort * rangeFloat(rng, 0.78, 0.96))
          : 0;
      out.push({
        asOf: today,
        institutionId: inst.id,
        programId: link.programId,
        level: STUDENT_LEVELS[i],
        male,
        female,
        indexed,
        examEligible,
      });
    }
  }
  return out;
}

const CADRES: Cadre[] = ["RN", "RM", "RPHN", "RPSN", "RNA", "RNT", "RPN", "BNSc"];

function makeRegistrations(rng: () => number): RegistrationFact[] {
  const facts: RegistrationFact[] = [];
  const years = [2022, 2023, 2024, 2025, 2026];
  let i = 0;
  for (const year of years) {
    for (const cadre of CADRES) {
      const base = baseCadreVolume(cadre);
      const growth = 1 + (year - 2022) * rangeFloat(rng, 0.04, 0.08);
      const domestic = Math.round(base * growth * rangeFloat(rng, 0.85, 1.05));
      const foreign = Math.round(
        base * rangeFloat(rng, 0.05, 0.14) * (cadre === "BNSc" ? 1.4 : 1),
      );
      facts.push({
        id: `reg-${i++}`,
        date: `${year}-06-30`,
        cadre,
        pathway: "domestic" as RegistrationPathway,
        count: domestic,
      });
      facts.push({
        id: `reg-${i++}`,
        date: `${year}-06-30`,
        cadre,
        pathway: "foreign_trained" as RegistrationPathway,
        count: foreign,
      });
    }
  }
  return facts;
}

function baseCadreVolume(c: Cadre): number {
  switch (c) {
    case "RN":
      return 14500;
    case "RM":
      return 9800;
    case "RPHN":
      return 4200;
    case "RPSN":
      return 1850;
    case "RNA":
      return 1100;
    case "RNT":
      return 760;
    case "RPN":
      return 950;
    case "BNSc":
      return 3800;
  }
}

function makeExams(rng: () => number): ExamCohort[] {
  const out: ExamCohort[] = [];
  const cycles = ["june", "december"] as const;
  let id = 0;
  for (const year of [2022, 2023, 2024, 2025]) {
    for (const cycle of cycles) {
      for (const state of STATES) {
        for (const program of PROGRAMS.filter((p) =>
          ["RN", "RM", "RPHN", "BNSc"].includes(p.code),
        )) {
          const candidates =
            (state.id === "LA" ? 480 : state.id === "KN" ? 410 : 220) +
            range(rng, -60, 80) +
            (program.code === "RN" ? 90 : program.code === "RM" ? 70 : 30);
          const passRate = rangeFloat(rng, 0.62, 0.91);
          out.push({
            id: `exam-${id++}`,
            year,
            cycle,
            programId: program.id,
            stateId: state.id,
            candidates,
            passed: Math.round(candidates * passRate),
          });
        }
      }
    }
  }
  return out;
}

function makeLicences(rng: () => number): LicenceIssue[] {
  const out: LicenceIssue[] = [];
  const start = new Date("2024-01-01");
  const today = new Date(currentDate());
  for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    const dow = d.getDay();
    const weekdayBoost = dow === 0 || dow === 6 ? 0.1 : 1;
    const month = d.getMonth();
    const seasonal = month === 1 || month === 7 ? 1.3 : 1;
    const initial = Math.round(180 * weekdayBoost * seasonal * rangeFloat(rng, 0.6, 1.3));
    const renewal = Math.round(260 * weekdayBoost * seasonal * rangeFloat(rng, 0.7, 1.2));
    const reissue = Math.round(30 * weekdayBoost * rangeFloat(rng, 0.4, 1.4));
    if (initial > 0) out.push({ date: iso, type: "initial", count: initial });
    if (renewal > 0) out.push({ date: iso, type: "renewal", count: renewal });
    if (reissue > 0) out.push({ date: iso, type: "reissue", count: reissue });
  }
  return out;
}

function makeVerifications(rng: () => number): VerificationRequest[] {
  const out: VerificationRequest[] = [];
  const destinations = [
    "United Kingdom — NMC",
    "United States — NCSBN",
    "Canada — NNAS",
    "Saudi Arabia — SCFHS",
    "Ireland — NMBI",
    "Australia — AHPRA",
    "Qatar — DHP",
    "UAE — DHA",
  ];
  const today = new Date(currentDate());
  for (let i = 0; i < 1450; i++) {
    const daysAgo = range(rng, 0, 220);
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    const status =
      daysAgo > 90
        ? pick(rng, ["approved", "approved", "approved", "rejected"] as const)
        : daysAgo > 30
          ? pick(rng, ["in_review", "approved", "approved", "rejected"] as const)
          : pick(rng, ["submitted", "submitted", "in_review", "approved"] as const);
    out.push({
      id: `vr-${i}`,
      receivedAt: d.toISOString(),
      status,
      destination: pick(rng, destinations),
      cadre: pick(rng, CADRES),
    });
  }
  return out;
}

function makeEducationEvents(rng: () => number): EducationUnitEvent[] {
  const titles = [
    "National Curriculum Review",
    "Educator Capacity Building Workshop",
    "Accreditation Compliance Symposium",
    "Clinical Preceptors Training",
    "Continuing Professional Development",
    "Examination Standards Briefing",
    "Indexing Officers Retreat",
  ];
  const types: EducationUnitEvent["type"][] = [
    "workshop",
    "cme",
    "accreditation_visit",
    "curriculum_review",
  ];
  const out: EducationUnitEvent[] = [];
  let id = 0;
  for (const year of [2022, 2023, 2024, 2025, 2026]) {
    const count = range(rng, 14, 22);
    for (let i = 0; i < count; i++) {
      out.push({
        id: `evt-${id++}`,
        year,
        title: pick(rng, titles),
        type: pick(rng, types),
        participants: range(rng, 40, 320),
        facilitators: range(rng, 4, 18),
        date: `${year}-${String(range(rng, 1, 12)).padStart(2, "0")}-${String(range(rng, 1, 28)).padStart(2, "0")}`,
      });
    }
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : -1));
}

function currentDate() {
  return new Date().toISOString().slice(0, 10);
}

export interface SeedSnapshot {
  meta: DatasetMeta;
  institutions: Institution[];
  institutionPrograms: InstitutionProgram[];
  enrollment: EnrollmentSnapshot[];
  registrations: RegistrationFact[];
  exams: ExamCohort[];
  licences: LicenceIssue[];
  verifications: VerificationRequest[];
  educationEvents: EducationUnitEvent[];
}

let cache: SeedSnapshot | null = null;

export function buildSeed(): SeedSnapshot {
  if (cache) return cache;
  const rng = mulberry32(SEED_BASE);
  const institutions = makeInstitutions(rng);
  const institutionPrograms = makeInstitutionPrograms(institutions, rng);
  const enrollment = makeEnrollment(institutionPrograms, institutions, rng);
  const registrations = makeRegistrations(rng);
  const exams = makeExams(rng);
  const licences = makeLicences(rng);
  const verifications = makeVerifications(rng);
  const educationEvents = makeEducationEvents(rng);

  cache = {
    meta: {
      version: SEED_VERSION,
      generatedAt: new Date().toISOString(),
      mode: (process.env.DATASET_MODE as "mock" | "live") ?? "mock",
    },
    institutions,
    institutionPrograms,
    enrollment,
    registrations,
    exams,
    licences,
    verifications,
    educationEvents,
  };
  return cache;
}
