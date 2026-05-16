import { redirect } from "next/navigation";
import { readSession } from "@/lib/auth/session";
import { Sidebar } from "@/components/shell/Sidebar";
import { Topbar } from "@/components/shell/Topbar";
import { DataBanner } from "@/components/shell/DataBanner";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await readSession();
  if (!session) redirect("/sign-in");

  return (
    <div className="flex min-h-dvh bg-canvas text-ink dark:bg-canvas-dark dark:text-ink-dark">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar session={session} />
        <DataBanner />
        <main className="min-w-0 flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
