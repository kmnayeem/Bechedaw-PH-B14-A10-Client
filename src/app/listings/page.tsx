"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import ListingCard, { ListingSkeleton } from "@/components/ListingCard";
import { EmptyState, ErrorBox, inputCls, labelCls, PageWrap } from "@/components/ui";
import { api, type Category, type Listing } from "@/lib/api";

type Paginated = { items: Listing[]; pagination: { page: number; limit: number; totalResults: number; totalPages: number } };

function BrowseInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [data, setData] = useState<Paginated | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const search = params.get("search") || "";
  const categoryId = params.get("categoryId") || params.get("category") || "";
  const condition = params.get("condition") || "";
  const location = params.get("location") || "";
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";
  const sort = params.get("sort") || "newest";
  const page = Math.max(1, Number(params.get("page") || "1"));
  const featured = params.get("featured") || "";

  function push(next: Record<string, string>) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) sp.set(k, v); else sp.delete(k);
    }
    if (!("page" in next)) sp.delete("page");
    router.push(`/listings?${sp.toString()}`, { scroll: false });
  }

  useEffect(() => {
    api.get<{ categories: Category[] }>("/api/categories", false).then((c) => setCategories(c.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setError("");
      const sp = new URLSearchParams();
      if (search) sp.set("search", search);
      if (categoryId) sp.set("categoryId", categoryId);
      if (condition) sp.set("condition", condition);
      if (location) sp.set("location", location);
      if (minPrice) sp.set("minPrice", minPrice);
      if (maxPrice) sp.set("maxPrice", maxPrice);
      if (featured) sp.set("featured", featured);
      sp.set("sort", sort); sp.set("page", String(page)); sp.set("limit", "12");
      try {
        const res = await api.get<Paginated>(`/api/listings?${sp.toString()}`, false);
        if (!cancelled) setData(res);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not load listings.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [search, categoryId, condition, location, minPrice, maxPrice, sort, page, featured, attempt]);

  const [draftSearch, setDraftSearch] = useState(search);
  useEffect(() => setDraftSearch(search), [search]);

  return (
    <PageWrap title="Browse Listings" subtitle="Approved, available pre-owned items from verified sellers. Search and filter — results come straight from the database.">
      <form
        className="mb-8 grid gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900 md:grid-cols-3 xl:grid-cols-4"
        onSubmit={(e) => { e.preventDefault(); push({ search: draftSearch.trim(), page: "1" }); }}
      >
        <div>
          <label htmlFor="f-search" className={labelCls}>Search title or description</label>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input id="f-search" className={`${inputCls} pl-9`} value={draftSearch} onChange={(e) => setDraftSearch(e.target.value)} placeholder="e.g. iPhone, study table…" />
          </div>
        </div>
        <div>
          <label htmlFor="f-cat" className={labelCls}>Category</label>
          <select id="f-cat" className={inputCls} value={categoryId} onChange={(e) => push({ categoryId: e.target.value })}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="f-cond" className={labelCls}>Condition</label>
          <select id="f-cond" className={inputCls} value={condition} onChange={(e) => push({ condition: e.target.value })}>
            <option value="">Any condition</option><option value="new">New</option><option value="like-new">Like new</option><option value="used">Used</option><option value="refurbished">Refurbished</option>
          </select>
        </div>
        <div>
          <label htmlFor="f-sort" className={labelCls}>Sort by</label>
          <select id="f-sort" className={inputCls} value={sort} onChange={(e) => push({ sort: e.target.value })}>
            <option value="newest">Newest first</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="popular">Most popular</option>
          </select>
        </div>
        <div><label htmlFor="f-loc" className={labelCls}>Location</label><input id="f-loc" className={inputCls} value={location} placeholder="e.g. Dhaka" onChange={(e) => push({ location: e.target.value })} /></div>
        <div><label htmlFor="f-min" className={labelCls}>Min price (৳)</label><input id="f-min" type="number" min="0" className={inputCls} value={minPrice} onChange={(e) => push({ minPrice: e.target.value })} placeholder="No minimum" /></div>
        <div><label htmlFor="f-max" className={labelCls}>Max price (৳)</label><input id="f-max" type="number" min="0" className={inputCls} value={maxPrice} onChange={(e) => push({ maxPrice: e.target.value })} placeholder="No maximum" /></div>
        <div className="flex items-end gap-2">
          <button type="submit" className="flex-1 rounded-xl bg-stone-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 dark:bg-amber-100 dark:text-stone-900">Search</button>
          <button type="button" onClick={() => router.push("/listings")} className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold hover:border-amber-600 dark:border-stone-700">Clear</button>
        </div>
      </form>

      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <ListingSkeleton key={i} />)}</div>
      ) : data && data.items.length ? (
        <>
          <p className="mb-4 text-sm text-stone-500 dark:text-stone-400">{data.pagination.totalResults} listing(s) found · page {data.pagination.page} of {data.pagination.totalPages}</p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{data.items.map((l) => <ListingCard key={l._id} listing={l} />)}</div>
          {data.pagination.totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => push({ page: String(page - 1) })} className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40 dark:border-stone-700 dark:bg-stone-900"><ChevronLeft size={16} /> Prev</button>
              <span className="text-sm font-medium">Page {page} / {data.pagination.totalPages}</span>
              <button disabled={page >= data.pagination.totalPages} onClick={() => push({ page: String(page + 1) })} className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40 dark:border-stone-700 dark:bg-stone-900">Next <ChevronRight size={16} /></button>
            </nav>
          )}
        </>
      ) : (
        <EmptyState title="No listings match your filters" text="Try a different search term, widen the price range, or clear the filters to see everything available." href="/listings" cta="Clear filters" />
      )}
    </PageWrap>
  );
}

export default function BrowsePage() {
  return <Suspense fallback={<PageWrap title="Browse Listings"><div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /></PageWrap>}><BrowseInner /></Suspense>;
}
