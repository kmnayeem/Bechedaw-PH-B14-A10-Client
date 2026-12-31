"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { api, formatPrice, type Listing } from "@/lib/api";
import { useAdminPendingCount } from "@/lib/useAdminPendingCount";
import { EmptyState, ErrorBox, StatusBadge, btnGhost, inputCls } from "@/components/ui";

function AdminListingsInner() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") || "pending";
  const pendingCount = useAdminPendingCount(true);

  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    setStatus(searchParams.get("status") || "pending");
    setPage(1);
  }, [searchParams]);

  async function load() {
    setLoading(true);
    try {
      const sp = new URLSearchParams({ page: String(page), limit: "20" });
      if (status) sp.set("status", status);
      if (search) sp.set("search", search);
      const r = await api.get<{ items: Listing[]; pagination: { totalPages: number } }>(
        `/api/admin/listings?${sp}`,
      );
      setItems(r.items || []);
      setTotalPages(r.pagination?.totalPages || 1);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load listings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // Auto-refresh when the real-time pending count changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, page, attempt, pendingCount]);

  async function act(
    id: string,
    kind: "status" | "feature" | "delete",
    payload?: Record<string, unknown>,
  ) {
    if (busyId) return;
    let body = payload;
    if (kind === "status" && payload?.status === "rejected") {
      if (!confirm("Reject this listing? It will not be publicly visible.")) return;
      const reason = prompt("Optional rejection reason (shown to the seller):", "") ?? "";
      body = { ...payload, rejectionReason: reason.trim() };
    }
    if (kind === "delete" && !confirm("Remove this listing permanently?")) return;

    setBusyId(id);
    const toastId = toast.loading(
      kind === "delete"
        ? "Removing product..."
        : payload?.status === "approved"
          ? "Approving product..."
          : payload?.status === "rejected"
            ? "Rejecting product..."
            : "Updating listing...",
    );
    try {
      if (kind === "status") {
        await api.patch(`/api/admin/listings/${id}/status`, body);
        toast.success(
          payload?.status === "approved"
            ? "Product approved successfully!"
            : payload?.status === "rejected"
              ? "Product request rejected."
              : "Listing status updated.",
          { id: toastId },
        );
      } else if (kind === "feature") {
        await api.patch(`/api/admin/listings/${id}/feature`, body);
        toast.success(
          body?.isFeatured ? "Listing featured!" : "Listing unfeatured.",
          { id: toastId },
        );
      } else {
        await api.del(`/api/admin/listings/${id}`);
        toast.success("Listing removed successfully!", { id: toastId });
      }
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed.", { id: toastId });
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <div className="mb-1 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">
          {status === "pending" ? "Pending Requests" : "Listings Moderation"}
        </h1>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-stone-800 dark:text-amber-300">
          Pending ({pendingCount})
        </span>
      </div>
      <p className="mb-5 text-sm text-stone-500 dark:text-stone-400">
        Approve or reject pending listings, feature favorites, and remove inappropriate items.
      </p>

      <form
        className="mb-5 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          load();
        }}
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search listings…"
          aria-label="Search listings"
          className={`${inputCls} max-w-xs`}
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className={`${inputCls} max-w-[180px]`}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="sold">Sold</option>
        </select>
        <button className={btnGhost}>Search</button>
      </form>

      {error ? (
        <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} />
      ) : loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />
      ) : items.length ? (
        <>
          <div className="space-y-3">
            {items.map((l) => (
              <article
                key={l._id}
                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{l.title}</p>
                    <p className="text-xs text-stone-500">
                      {formatPrice(l.price)} · {l.location} · {l.category?.name || "—"} ·{" "}
                      {l.views || 0} views · seller {l.seller?.name || l.sellerId.slice(0, 8)}
                    </p>
                    <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-stone-500">
                      {l.description}
                    </p>
                  </div>
                  <span className="flex items-center gap-2">
                    <StatusBadge value={l.status} />
                    {l.isFeatured && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                        Featured
                      </span>
                    )}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {l.status === "pending" && (
                    <button
                      disabled={busyId === l._id}
                      onClick={() => act(l._id, "status", { status: "approved" })}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {busyId === l._id ? "Working…" : "Approve"}
                    </button>
                  )}
                  {(l.status === "pending" || l.status === "approved") && (
                    <button
                      disabled={busyId === l._id}
                      onClick={() => act(l._id, "status", { status: "rejected" })}
                      className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  )}
                  {l.status === "approved" && (
                    <button
                      disabled={busyId === l._id}
                      onClick={() => act(l._id, "feature", { isFeatured: !l.isFeatured })}
                      className="rounded-lg border border-amber-500 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50 disabled:opacity-50"
                    >
                      {l.isFeatured ? "Unfeature" : "Feature"}
                    </button>
                  )}
                  <button
                    disabled={busyId === l._id}
                    onClick={() => act(l._id, "delete")}
                    className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-stone-100 disabled:opacity-50 dark:border-stone-700"
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className={`${btnGhost} disabled:opacity-40`}
              >
                Prev
              </button>
              <span className="text-sm">
                Page {page} / {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className={`${btnGhost} disabled:opacity-40`}
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title="No listings found"
          text="Try another status filter or search term."
        />
      )}
    </div>
  );
}

export default function AdminListings() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />}>
      <AdminListingsInner />
    </Suspense>
  );
}
