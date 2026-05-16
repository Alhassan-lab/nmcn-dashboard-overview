"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpenCheck,
  FileBadge,
  GraduationCap,
  LayoutDashboard,
  MapPinned,
  Network,
  ScrollText,
  School,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Star,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV: { href: string; label: string; icon: typeof LayoutDashboard }[] = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/institutions", label: "Institutions", icon: School },
  { href: "/ratings", label: "Ratings", icon: Star },
  { href: "/geography", label: "Geography", icon: MapPinned },
  { href: "/people", label: "People & Pipeline", icon: Users },
  { href: "/registrations", label: "Registrations", icon: ScrollText },
  { href: "/community", label: "Community Nursing", icon: Stethoscope },
  { href: "/quotas", label: "Capacity & Quotas", icon: Network },
  { href: "/exams", label: "Examinations", icon: BookOpenCheck },
  { href: "/licensing", label: "Licensing", icon: FileBadge },
  { href: "/verifications", label: "Verifications", icon: ShieldCheck },
  { href: "/educators", label: "Educators", icon: GraduationCap },
  { href: "/education-unit", label: "Education Unit", icon: Sparkles },
  { href: "/methodology", label: "Methodology & Data", icon: Award },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col gap-3 px-4 py-6 border-r border-border dark:border-border-dark bg-surface dark:bg-surface-dark">
      <div className="flex items-center gap-2.5 px-1.5">
        <div className="grid h-8 w-8 place-items-center rounded-xl bg-brand-600 text-white shadow-sm">
          <Stethoscope className="h-4 w-4" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-tight">NMCN Insights</div>
          <div className="text-[11px] text-ink-muted">Council Data Portal</div>
        </div>
      </div>
      <nav className="mt-4 flex flex-col gap-0.5">
        {NAV.map((n) => {
          const active =
            n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
          const Icon = n.icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200"
                  : "text-ink-muted hover:bg-surface-muted hover:text-ink dark:text-ink-mutedDark dark:hover:bg-surface-mutedDark dark:hover:text-ink-dark",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  active ? "text-brand-700 dark:text-brand-300" : "",
                )}
              />
              <span className="truncate">{n.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto rounded-xl border border-border bg-surface-muted p-3 text-xs text-ink-muted dark:border-border-dark dark:bg-surface-mutedDark dark:text-ink-mutedDark">
        <div className="font-medium text-ink dark:text-ink-dark">Internal portal</div>
        <p className="mt-1 leading-relaxed">
          For council staff only. Numbers shown are draft pending live API integration.
        </p>
      </div>
    </aside>
  );
}
