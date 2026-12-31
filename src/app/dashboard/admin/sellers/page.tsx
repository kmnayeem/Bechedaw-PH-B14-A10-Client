"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { EmptyState, ErrorBox, StatusBadge, btnGhost } from "@/components/ui";
import type { SellerApplication } from "@/types/type";

export default function AdminSellers() {
  const [apps, setApps] = useState<SellerApplication[] | null>(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  async function load() {
    try {
      const r = await api.get<{ applications: SellerApplication[] }>(`/api/admin/seller-applications${filter ? `?status=${filter}` : ""}`);
      setApps(r.applications); setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load applications."); }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [filter, attempt]);

  async function decide(a: SellerApplication, decision: "approved" | "rejected") {
    if (!confirm(`${decision === "approved" ? "Approve" : "Reject"} seller application from ${a.applicant?.name || a.businessName}?`)) return;
    const toastId = toast.loading(decision === "approved" ? "Approving seller..." : "Rejecting application...");
    try {
      await api.patch(`/api/admin/seller-applications/${a._id}`, { decision });
      toast.success(`Seller application ${decision}!`, { id: toastId });
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Decision failed.", { id: toastId });
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Seller Applications</h1>
      <p className="mb-5 mt-1 text-sm text-stone-500 dark:text-stone-400">Review business details and documents, then approve or reject. Approval promotes the applicant to seller.</p>
      <div className="mb-5 flex flex-wrap gap-2">
        {["", "pending", "approved", "rejected"].map((s) => (
          <button key={s || "all"} onClick={() => setFilter(s)} className={`rounded-xl px-4 py-2 text-sm font-semibold ${filter === s ? "bg-stone-800 text-white dark:bg-amber-100 dark:text-stone-900" : "border border-stone-300 dark:border-stone-700"}`}>{s || "All"}</button>
        ))}
      </div>
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : !apps ? <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : apps.length ? (
        <div className="space-y-4">
          {apps.map((a) => (
            <article key={a._id} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold">{a.businessName}</h2>
                  <p className="text-xs text-stone-500">{a.applicant?.name || "Applicant"} · {a.applicant?.email || ""} · {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : ""}</p>
                </div>
                <StatusBadge value={a.status} />
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-stone-600 dark:text-stone-300">{a.businessDescription}</p>
              {a.nidOrDocument ? (
                /^https?:\/\//i.test(a.nidOrDocument)
                  ? <p className="mt-3 text-sm">Document: <a href={a.nidOrDocument} target="_blank" rel="noreferrer" className="font-semibold text-amber-700 hover:underline dark:text-amber-400">view submitted document</a> <span className="text-xs text-stone-400">(admins only)</span></p>
                  : <p className="mt-3 text-sm text-stone-500">Document reference: {a.nidOrDocument.slice(0, 120)}</p>
              ) : <p className="mt-3 text-sm text-stone-400">No document submitted.</p>}
              {a.status === "pending" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button onClick={() => decide(a, "approved")} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Approve seller</button>
                  <button onClick={() => decide(a, "rejected")} className={btnGhost}>Reject</button>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : <EmptyState title="No applications in this filter" text="New seller applications will appear here for review." />}
    </div>
  );
}
