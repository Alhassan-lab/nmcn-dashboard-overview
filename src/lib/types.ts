export type AccreditationStatus = "full" | "partial" | "none";

export type InstitutionType =
  | "college_of_nursing"
  | "school_of_midwifery"
  | "school_of_post_basic"
  | "university_nursing"
  | "community_nursing_midwifery";

export type Cadre =
  | "RN"
  | "RM"
  | "RPHN"
  | "RPSN"
  | "RNA"
  | "RNT"
  | "RPN"
  | "BNSc";

export type RegistrationPathway = "domestic" | "foreign_trained";

export type ProgramLevel = "certificate" | "diploma" | "post_basic" | "degree";

export type StudentLevel = "year_1" | "year_2" | "year_3" | "internship";

export type ExamCycle = "march" | "june" | "october" | "december";

export type VerificationStatus =
  | "submitted"
  | "in_review"
  | "approved"
  | "rejected";

export type LicenceType = "initial" | "renewal" | "reissue";

export interface GeoState {
  id: string;
  name: string;
  zone:
    | "North Central"
    | "North East"
    | "North West"
    | "South East"
    | "South South"
    | "South West"
    | "FCT";
  lgaCount: number;
}

export interface GeoLga {
  id: string;
  stateId: string;
  name: string;
}

export interface Institution {
  id: string;
  name: string;
  shortName: string;
  type: InstitutionType;
  stateId: string;
  lgaId: string;
  accreditation: AccreditationStatus;
  accreditationExpires?: string;
  established: number;
  educators: number;
}

export interface Program {
  id: string;
  code: Cadre;
  name: string;
  level: ProgramLevel;
  stream: "general" | "community" | "post_basic" | "degree";
}

export interface InstitutionProgram {
  institutionId: string;
  programId: string;
  quota: number;
  intake: number;
}

export interface EnrollmentSnapshot {
  asOf: string;
  institutionId: string;
  programId: string;
  level: StudentLevel;
  male: number;
  female: number;
  indexed: number;
  examEligible: number;
}

export interface RegistrationFact {
  id: string;
  date: string;
  cadre: Cadre;
  pathway: RegistrationPathway;
  stateId?: string;
  count: number;
}

export interface VerificationRequest {
  id: string;
  receivedAt: string;
  status: VerificationStatus;
  destination: string;
  cadre: Cadre;
}

export interface ExamCohort {
  id: string;
  year: number;
  cycle: ExamCycle;
  programId: string;
  stateId: string;
  candidates: number;
  passed: number;
}

export interface LicenceIssue {
  date: string;
  type: LicenceType;
  count: number;
}

export interface EducationUnitEvent {
  id: string;
  year: number;
  title: string;
  type: "workshop" | "cme" | "accreditation_visit" | "curriculum_review";
  participants: number;
  facilitators: number;
  date: string;
}

export interface DatasetMeta {
  version: string;
  generatedAt: string;
  mode: "mock" | "live";
}

export interface KpiDelta {
  current: number;
  previous: number;
  deltaPct: number;
}
