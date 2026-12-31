import { Suspense } from "react";
import DashboardShell from "@/components/DashboardShell";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /></div>}>
      <DashboardShell area="seller">{children}</DashboardShell>
    </Suspense>
  );
}
