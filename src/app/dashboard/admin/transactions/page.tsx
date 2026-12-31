"use client";

import { useEffect, useState } from "react";
import { api, formatPrice, type Order } from "@/lib/api";
import { EmptyState, ErrorBox, StatusBadge, btnGhost, inputCls } from "@/components/ui";

type Payment = { _id: string; orderId: string; transactionId: string; amount: number; method: string; status: string; createdAt?: string; order?: Order | null };

export default function AdminTransactions() {
  const [rows, setRows] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [attempt, setAttempt] = useState(0);

  async function load() {
    setLoading(true);
    try {
      const sp = new URLSearchParams({ page: String(page), limit: "20" });
      if (status) sp.set("status", status);
      if (search) sp.set("search", search);
      const r = await api.get<{ payments: Payment[]; pagination: { totalPages: number } }>(`/api/admin/transactions?${sp}`);
      setRows(r.payments || []); setTotalPages(r.pagination?.totalPages || 1); setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load transactions."); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [status, page, attempt]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Transactions</h1>
      <p className="mb-5 mt-1 text-sm text-stone-500 dark:text-stone-400">Payment records created after server-side Stripe verification. Secret keys are never shown.</p>
      <form className="mb-5 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); load(); }}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transaction ID…" aria-label="Search transactions" className={`${inputCls} max-w-xs`} />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Payment status" className={`${inputCls} max-w-[170px]`}>
          <option value="">Any status</option>{["pending", "paid", "failed", "refunded"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className={btnGhost}>Search</button>
      </form>
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : loading ? <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : rows.length ? (
        <>
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500 dark:border-stone-800"><tr><th className="px-4 py-3">Transaction</th><th className="px-4 py-3">Order</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Seller</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Method</th><th className="px-4 py-3">Status</th></tr></thead>
              <tbody>{rows.map((p) => (
                <tr key={p._id} className="border-b border-stone-100 last:border-0 dark:border-stone-800">
                  <td className="max-w-[180px] truncate px-4 py-3 font-mono text-xs" title={p.transactionId}>{p.transactionId}</td>
                  <td className="px-4 py-3 font-mono text-xs">#{p.orderId.slice(0, 8)}</td>
                  <td className="px-4 py-3">{p.order?.buyer?.name || "—"}</td>
                  <td className="px-4 py-3">{p.order?.seller?.name || "—"}</td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(p.amount)}</td>
                  <td className="px-4 py-3 capitalize">{p.method}</td>
                  <td className="px-4 py-3"><StatusBadge value={p.status} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={`${btnGhost} disabled:opacity-40`}>Prev</button>
              <span className="text-sm">Page {page} / {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className={`${btnGhost} disabled:opacity-40`}>Next</button>
            </div>
          )}
        </>
      ) : <EmptyState title="No transactions yet" text="Verified Stripe payments will appear here." />}
    </div>
  );
}
