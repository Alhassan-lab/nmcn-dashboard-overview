"use client";

import { LogOut, Moon, Search, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ROLE_LABEL, type Role } from "@/lib/auth/users";
import { cn } from "@/lib/utils";

interface SessionLite {
  name: string;
  role: Role;
  unit: string;
}

export function Topbar({ session }: { session: SessionLite }) {
  const router = useRouter();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const saved = localStorage.getItem("nmcn-theme");
    const initial = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(initial);
    document.documentElement.classList.toggle("dark", initial);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("nmcn-theme", next ? "dark" : "light");
  }

  async function signOut() {
    await fetch("/api/sign-out", { method: "POST" });
    router.replace("/sign-in");
    router.refresh();
  }

  const initials = session.name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("");

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-surface/85 px-4 backdrop-blur dark:border-border-dark dark:bg-surface-dark/85 lg:px-6">
      <div className="flex flex-1 items-center gap-3">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            placeholder="Search institutions, states, programs…"
            className={cn(
              "h-9 w-full rounded-lg border border-border bg-surface-muted pl-8 pr-3 text-sm",
              "placeholder:text-ink-muted/80 focus:outline-none focus:ring-2 focus:ring-brand-500/40",
              "dark:border-border-dark dark:bg-surface-mutedDark dark:placeholder:text-ink-mutedDark/70",
            )}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="grid h-9 w-9 place-items-center rounded-lg border border-border text-ink-muted hover:text-ink hover:bg-surface-muted dark:border-border-dark dark:hover:bg-surface-mutedDark"
          aria-label="Toggle theme"
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <div className="hidden sm:block text-right leading-tight">
          <div className="text-xs font-medium">{session.name}</div>
          <div className="text-[11px] text-ink-muted dark:text-ink-mutedDark">
            {ROLE_LABEL[session.role]} · {session.unit}
          </div>
        </div>
        <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800 dark:bg-brand-900/60 dark:text-brand-200">
          {initials}
        </div>
        <button
          onClick={signOut}
          className="grid h-9 w-9 place-items-center rounded-lg border border-border text-ink-muted hover:text-rose-600 hover:bg-rose-50 dark:border-border-dark dark:hover:bg-rose-900/30"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
