import { redirect } from "next/navigation";
import { readSession } from "@/lib/auth/session";
import { SignInForm } from "./SignInForm";
import { Stethoscope } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  const session = await readSession();
  if (session) redirect(searchParams.next || "/");

  return (
    <div className="min-h-dvh bg-canvas text-ink dark:bg-canvas-dark dark:text-ink-dark">
      <div className="mx-auto grid min-h-dvh max-w-6xl grid-cols-1 lg:grid-cols-2">
        <section className="hidden flex-col justify-between bg-gradient-to-br from-brand-700 via-brand-600 to-emerald-700 p-10 text-white lg:flex">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 backdrop-blur">
              <Stethoscope className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight">NMCN Insights</div>
              <div className="text-[11px] text-brand-100/90">Council Data Portal</div>
            </div>
          </div>
          <div className="space-y-4">
            <h2 className="text-3xl font-semibold leading-tight">
              One trusted view of nursing & midwifery education in Nigeria.
            </h2>
            <p className="max-w-md text-sm text-brand-100/90">
              Institutions, accreditation, registrations, examinations, licensing and
              verification — all in a single internal portal. NEDI-inspired for the council.
            </p>
            <ul className="space-y-2 text-sm text-brand-100/90">
              <li>• 36 states + FCT geographic drill-down</li>
              <li>• Quotas, gender, indexing and exam pipelines</li>
              <li>• Time-series licensing and verification throughput</li>
            </ul>
          </div>
          <p className="text-xs text-brand-100/80">
            Restricted system. Authorized council staff only. v0.1 — sample data.
          </p>
        </section>
        <section className="flex items-center justify-center p-6 lg:p-10">
          <div className="w-full max-w-sm">
            <div className="lg:hidden mb-6 flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
                <Stethoscope className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">NMCN Insights</div>
                <div className="text-[11px] text-ink-muted">Council Data Portal</div>
              </div>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Sign in to your account</h1>
            <p className="mt-1 text-sm text-ink-muted">
              Use your council email to access the dashboard.
            </p>
            <div className="mt-6">
              <SignInForm defaultNext={searchParams.next} />
            </div>
            <div className="mt-6 rounded-xl border border-border bg-surface-muted p-3 text-xs text-ink-muted">
              <div className="font-medium text-ink">Demo accounts (sample data)</div>
              <ul className="mt-1 space-y-0.5 font-mono text-[11px]">
                <li>admin@nmcn.gov.ng / admin1234</li>
                <li>education@nmcn.gov.ng / education1234</li>
                <li>licensing@nmcn.gov.ng / license1234</li>
                <li>viewer@nmcn.gov.ng / viewer1234</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
