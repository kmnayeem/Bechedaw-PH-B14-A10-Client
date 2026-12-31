"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ListingCard, { ListingSkeleton } from "@/components/ListingCard";
import { EmptyState, ErrorBox, PageWrap } from "@/components/ui";
import { api, type Category, type Listing } from "@/lib/api";

function CategoryDetailsInner() {
  const params = useParams<{ id: string }>();
  const [cat, setCat] = useState<Category | null>(null);
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setError("");
      try {
        const [c, l] = await Promise.all([
          api.get<{ category: Category }>(`/api/categories/${params.id}`, false),
          api.get<{ items: Listing[] }>(`/api/listings?categoryId=${encodeURIComponent(params.id)}&limit=24`, false),
        ]);
        if (cancelled) return;
        setCat(c.category); setItems(l.items || []);
      } catch (e) { if (!cancelled) setError(e instanceof Error ? e.message : "Could not load this category."); }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [params.id, attempt]);

  return (
    <PageWrap title={cat?.name || "Category"} subtitle={cat?.description || "Approved listings in this category."}>
      <Link href="/categories" className="mb-6 inline-block text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400">← All categories</Link>
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <ListingSkeleton key={i} />)}</div>
      ) : items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map((l) => <ListingCard key={l._id} listing={l} />)}</div>
      ) : <EmptyState title="No live listings in this category yet" text="When approved sellers list items here, they will show up on this page." href="/listings" cta="Browse all listings" />}
    </PageWrap>
  );
}

export default function CategoryDetails() { return <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /></div>}><CategoryDetailsInner /></Suspense>; }
