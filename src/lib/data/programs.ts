import type { Program } from "@/lib/types";

export const PROGRAMS: Program[] = [
  {
    id: "p-rn",
    code: "RN",
    name: "Registered Nurse (General Nursing)",
    level: "diploma",
    stream: "general",
  },
  {
    id: "p-rm",
    code: "RM",
    name: "Registered Midwife",
    level: "diploma",
    stream: "general",
  },
  {
    id: "p-rphn",
    code: "RPHN",
    name: "Registered Public Health Nurse",
    level: "post_basic",
    stream: "post_basic",
  },
  {
    id: "p-rpsn",
    code: "RPSN",
    name: "Registered Peri-Operative & Specialty Nurse",
    level: "post_basic",
    stream: "post_basic",
  },
  {
    id: "p-rna",
    code: "RNA",
    name: "Registered Nurse Anaesthetist",
    level: "post_basic",
    stream: "post_basic",
  },
  {
    id: "p-rnt",
    code: "RNT",
    name: "Registered Nurse Tutor",
    level: "post_basic",
    stream: "post_basic",
  },
  {
    id: "p-rpn",
    code: "RPN",
    name: "Registered Psychiatric Nurse",
    level: "post_basic",
    stream: "post_basic",
  },
  {
    id: "p-bnsc",
    code: "BNSc",
    name: "Bachelor of Nursing Science (University)",
    level: "degree",
    stream: "degree",
  },
];

export const COMMUNITY_PROGRAMS_CODES = new Set(["RPHN"]);

export function findProgram(id: string) {
  return PROGRAMS.find((p) => p.id === id);
}

export function findProgramByCode(code: string) {
  return PROGRAMS.find((p) => p.code === code);
}
