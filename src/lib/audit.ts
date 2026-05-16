interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  rows?: number;
}

const store: AuditEntry[] = [];
let nextId = 1;

export function recordAudit(entry: Omit<AuditEntry, "id" | "at">) {
  const e: AuditEntry = {
    id: `audit-${nextId++}`,
    at: new Date().toISOString(),
    ...entry,
  };
  store.unshift(e);
  if (store.length > 500) store.length = 500;
  return e;
}

export function listAudit(): AuditEntry[] {
  return [...store];
}
