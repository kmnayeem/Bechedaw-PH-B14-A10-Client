"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CategoryIcon } from "@/components/CategoryIcon";
import { api, type Category } from "@/lib/api";
import { EmptyState, ErrorBox, PageWrap } from "@/components/ui";

export default function CategoriesPage() {
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setError("");
      try {
        const res = await api.get<{ categories: Category[] }>("/api/categories", false);
        if (!cancelled) setCats(res.categories || []);
      } catch (e) { if (!cancelled) setError(e instanceof Error ? e.message : "Could not load categories."); }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [attempt]);

  return (
    <PageWrap title="Categories" subtitle="Browse the marketplace by category. Counts show live, approved listings.">
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-52 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>
      ) : cats.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cats.map((c) => (
            <Link key={c._id} href={`/categories/${c._id}`} className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-stone-800 dark:bg-stone-900">
              <span className="relative block aspect-[16/8] bg-stone-100 dark:bg-stone-800">
                {c.image ? <Image src={c.image} alt={c.name} fill sizes="400px" className="object-cover transition group-hover:scale-105" /> : <span className="flex h-full items-center justify-center text-amber-700 dark:text-amber-400"><CategoryIcon name={c.name} className="h-9 w-9 transition-transform group-hover:scale-110" /></span>}
              </span>
              <span className="block p-5">
                <span className="text-lg font-bold">{c.name}</span>
                {c.description && <span className="mt-1 line-clamp-2 block text-sm text-stone-500 dark:text-stone-400">{c.description}</span>}
                <span className="mt-2 block text-xs font-medium text-amber-700 dark:text-amber-400">{c.listingCount || 0} live listing(s)</span>
              </span>
            </Link>
          ))}
        </div>
      ) : <EmptyState title="No categories yet" text="Admins manage categories from the admin dashboard. New categories will appear here automatically." />}
    </PageWrap>
  );
}
