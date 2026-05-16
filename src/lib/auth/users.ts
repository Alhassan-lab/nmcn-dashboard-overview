export type Role = "admin" | "education_unit" | "licensing" | "read_only";

export interface InternalUser {
  email: string;
  password: string;
  name: string;
  role: Role;
  unit: string;
}

export const USERS: InternalUser[] = [
  {
    email: "admin@nmcn.gov.ng",
    password: "admin1234",
    name: "Council Administrator",
    role: "admin",
    unit: "Office of the Registrar",
  },
  {
    email: "education@nmcn.gov.ng",
    password: "education1234",
    name: "Education Unit Officer",
    role: "education_unit",
    unit: "Education & Research Unit",
  },
  {
    email: "licensing@nmcn.gov.ng",
    password: "license1234",
    name: "Licensing Officer",
    role: "licensing",
    unit: "Registration & Licensing",
  },
  {
    email: "viewer@nmcn.gov.ng",
    password: "viewer1234",
    name: "Read-Only Analyst",
    role: "read_only",
    unit: "Planning, Research & Statistics",
  },
];

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Administrator",
  education_unit: "Education Unit",
  licensing: "Licensing & Registration",
  read_only: "Read-Only Analyst",
};

export function findUser(email: string, password: string): InternalUser | undefined {
  return USERS.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
  );
}
