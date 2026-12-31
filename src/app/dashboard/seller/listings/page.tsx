"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { api, formatPrice, type Listing } from "@/lib/api";
import { EmptyState, ErrorBox, StatusBadge, btnPrimary } from "@/components/ui";

export default function SellerListings() {
  const [items, setItems] = useState<Listing[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  async function load() {
    try { const r = await api.get<{ items: Listing[] }>("/api/seller/listings"); setItems(r.items); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load your listings."); }
  }
  useEffect(() => { load(); }, [attempt]);

  async function remove(l: Listing) {
    if (!confirm(`Delete "${l.title}"? This cannot be undone.`)) return;
    try { await api.del(`/api/seller/listings/${l._id}`); toast.success("Listing deleted."); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Delete failed."); }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold tracking-tight">My Listings</h1><p className="mt-1 text-sm text-stone-500">Manage your active and sold marketplace listings.</p></div>
        <Link href="/dashboard/seller/listings/create" className={btnPrimary}>Sell an Item</Link>
      </div>
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : !items ? <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : items.length ? (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500 dark:border-stone-800"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Views</th><th className="px-4 py-3">Created</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody>
              {items.map((l) => (
                <tr key={l._id} className="border-b border-stone-100 last:border-0 dark:border-stone-800">
                  <td className="px-4 py-3 font-medium">{l.title}</td>
                  <td className="px-4 py-3">{formatPrice(l.price)}</td>
                  <td className="px-4 py-3"><StatusBadge value={l.status === "approved" ? "active" : l.status} /></td>
                  <td className="px-4 py-3">{l.views || 0}</td>
                  <td className="px-4 py-3 text-xs">{l.createdAt ? new Date(l.createdAt).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3">
                    <span className="flex gap-2">
                      {l.status === "approved" && <Link href={`/listings/${l._id}`} className="font-semibold text-amber-700 hover:underline">View</Link>}
                      {l.status !== "sold" && <Link href={`/dashboard/seller/listings/${l._id}/edit`} className="font-semibold text-amber-700 hover:underline">Edit</Link>}
                      <button onClick={() => remove(l)} className="font-semibold text-red-600 hover:underline">Delete</button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="No listings yet" text="Publish your first listing to start selling on Bechedaw.com." href="/dashboard/seller/listings/create" cta="Sell an Item" />}
    </div>
  );
}
