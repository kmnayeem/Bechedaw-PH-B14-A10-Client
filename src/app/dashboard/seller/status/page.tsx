"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, getMe, type AppUser } from "@/lib/api";
import { btnPrimary, ErrorBox, StatusBadge } from "@/components/ui";

type Application = { _id: string; businessName: string; status: string; createdAt?: string; reviewedAt?: string | null };

export default function SellerStatus() {
  const [me, setMe] = useState<AppUser | null>(null);
  const [apps, setApps] = useState<Application[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    (async () => {
      try {
        const [m, a] = await Promise.all([getMe(), api.get<{ applications: Application[] }>("/api/seller-applications/me")]);
        setMe(m.user); setApps(a.applications || []);
      } catch (e) { setError(e instanceof Error ? e.message : "Could not load your application status."); }
    })();
  }, []);
  if (error) return <ErrorBox message={error} retry={() => window.location.reload()} />;
  if (!me) return <div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />;
  const latest = apps[0];
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-extrabold tracking-tight">Seller Application Status</h1>
      <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-semibold capitalize">{me.role}{me.role === "seller" ? ` · ${me.sellerStatus || "pending"}` : ""}</p>
          {latest && <StatusBadge value={latest.status} />}
        </div>
        {me.sellerStatus === "approved" ? (
          <>
            <p className="mt-3 text-sm leading-6 text-stone-500 dark:text-stone-400">You are approved to sell. Create listings from your seller dashboard — each new listing is moderated before it goes public.</p>
            <Link href="/dashboard/seller" className={`${btnPrimary} mt-4`}>Open seller dashboard</Link>
          </>
        ) : latest?.status === "rejected" ? (
          <>
            <p className="mt-3 text-sm leading-6 text-stone-500 dark:text-stone-400">Your application for “{latest.businessName}” was rejected{latest.reviewedAt ? ` on ${new Date(latest.reviewedAt).toLocaleDateString()}` : ""}. Your buyer account remains active and you can submit a new application.</p>
            <Link href="/dashboard/user/become-seller" className={`${btnPrimary} mt-4`}>Apply again</Link>
          </>
        ) : (
          <>
            <p className="mt-3 text-sm leading-6 text-stone-500 dark:text-stone-400">Your application{latest ? ` for “${latest.businessName}”` : ""} is waiting for admin review. You can log in and buy right away, but creating listings unlocks after approval. We&apos;ll notify you here and in your notifications.</p>
            <Link href="/dashboard/user/become-seller" className={`${btnPrimary} mt-4`}>View application details</Link>
          </>
        )}
      </div>
      {apps.length > 1 && (
        <div className="mt-4 space-y-2">
          {apps.slice(1).map((a) => <p key={a._id} className="text-sm text-stone-500">“{a.businessName}” — <StatusBadge value={a.status} /></p>)}
        </div>
      )}
    </div>
  );
}
