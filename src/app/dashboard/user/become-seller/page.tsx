"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { api, API_URL, getMe, type AppUser } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { btnPrimary, ErrorBox, inputCls, labelCls, StatusBadge } from "@/components/ui";

type Application = { _id: string; businessName: string; businessDescription: string; status: string; createdAt?: string; reviewedAt?: string | null };

export default function BecomeSeller() {
  const [me, setMe] = useState<AppUser | null>(null);
  const [apps, setApps] = useState<Application[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [docUrl, setDocUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  async function load() {
    try {
      const [m, a] = await Promise.all([
        getMe(),
        api.get<{ applications: Application[] }>("/api/seller-applications/me"),
      ]);
      setMe(m.user);
      setApps(a.applications || []);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load seller status."); }
  }
  useEffect(() => { load(); }, []);

  async function uploadDoc(file: File) {
    setUploading(true);
    try {
      const { data } = await authClient.token();
      const form = new FormData();
      form.append("image", file);
      const res = await fetch(`${API_URL}/api/upload/image`, { method: "POST", headers: data?.token ? { Authorization: `Bearer ${data.token}` } : {}, body: form });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || "Upload failed");
      setDocUrl(body.imageUrl);
      toast.success("Document uploaded. It will be sent with your application.");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Document upload failed."); }
    finally { setUploading(false); }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await api.post("/api/seller-applications", {
        businessName: String(fd.get("businessName") || ""),
        businessDescription: String(fd.get("businessDescription") || ""),
        nidOrDocument: docUrl || String(fd.get("nidOrDocument") || ""),
      });
      toast.success("Seller application submitted. An admin will review it.");
      (e.target as HTMLFormElement).reset();
      setDocUrl("");
      load();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not submit application."); }
    finally { setBusy(false); }
  }

  if (error) return <ErrorBox message={error} retry={load} />;
  if (!me) return <div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />;

  const latest = apps[0];
  const isApproved = me.role === "seller" && me.sellerStatus === "approved";
  const isPending = latest?.status === "pending" || (me.role === "seller" && me.sellerStatus === "pending");

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Become a Seller</h1>
      <p className="mb-6 mt-1 max-w-2xl text-sm text-stone-500 dark:text-stone-400">Tell us about your shop. An admin reviews every application — approved sellers can then create listings (which are moderated before going public). You can keep buying as a buyer either way.</p>

      {isApproved ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900 dark:bg-emerald-950/40">
          <p className="font-bold text-emerald-800 dark:text-emerald-300">You are an approved seller.</p>
          <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-400">Head to your seller dashboard to create and manage listings.</p>
          <Link href="/dashboard/seller" className={`${btnPrimary} mt-4`}>Open seller dashboard</Link>
        </div>
      ) : isPending ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-900 dark:bg-amber-950/40">
          <p className="font-bold text-amber-800 dark:text-amber-300">Application pending review</p>
          <p className="mt-1 text-sm text-amber-700 dark:text-amber-400">{latest ? `"${latest.businessName}" submitted ${latest.createdAt ? new Date(latest.createdAt).toLocaleDateString() : ""}.` : "Your seller account is waiting for admin approval."} You can log in and buy, but listing creation unlocks after approval.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="max-w-xl space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          {latest?.status === "rejected" && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">Your previous application was rejected. You can submit a new one below — your buyer account stays active.</p>}
          <div><label htmlFor="bn" className={labelCls}>Business / shop name *</label><input id="bn" name="businessName" required className={inputCls} placeholder="e.g. Nayem's Electronics" /></div>
          <div><label htmlFor="bd" className={labelCls}>Business description *</label><textarea id="bd" name="businessDescription" required rows={4} className={inputCls} placeholder="What do you sell, and where?" /></div>
          <div>
            <label htmlFor="nid" className={labelCls}>NID / document</label>
            <input id="nid" name="nidOrDocument" className={inputCls} placeholder="Document image URL (or upload below)" value={docUrl} onChange={(e) => setDocUrl(e.target.value)} />
            <label className={`${inputCls} mt-2 flex cursor-pointer items-center justify-between`}>
              <span className="text-stone-500">{uploading ? "Uploading…" : "Or upload a document image (JPG/PNG/WEBP, max 5 MB)"}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadDoc(f); }} />
            </label>
            <p className="mt-1 text-xs text-stone-400">Only admins can see this document. It is never shared with the AI assistant.</p>
          </div>
          <button disabled={busy || uploading} className={btnPrimary}>{busy ? "Submitting…" : "Submit seller application"}</button>
        </form>
      )}

      {apps.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold">Your applications</h2>
          <div className="mt-3 space-y-3">
            {apps.map((a) => (
              <div key={a._id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white px-5 py-4 dark:border-stone-800 dark:bg-stone-900">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{a.businessName}</p>
                  <p className="text-xs text-stone-500">{a.createdAt ? new Date(a.createdAt).toLocaleString() : ""}{a.reviewedAt ? ` · reviewed ${new Date(a.reviewedAt).toLocaleDateString()}` : ""}</p>
                </div>
                <StatusBadge value={a.status} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
