"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import ListingCard from "@/components/ListingCard";
import { api, type Listing } from "@/lib/api";
import { EmptyState, ErrorBox, btnGhost } from "@/components/ui";

export default function WishlistPage() {
  const [items, setItems] = useState<Listing[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  async function load() {
    try { const r = await api.get<{ items: Listing[] }>("/api/wishlist"); setItems(r.items); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load wishlist."); }
  }
  useEffect(() => { load(); }, [attempt]);

  async function remove(id: string) {
    try { await api.del(`/api/wishlist/${id}`); setItems((v) => (v || []).filter((x) => x._id !== id)); toast.success("Removed from wishlist"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not remove."); }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">My Wishlist</h1>
      <p className="mb-6 mt-1 text-sm text-stone-500 dark:text-stone-400">Saved listings you&apos;re keeping an eye on.</p>
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : !items ? <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((l) => (
            <div key={l._id}>
              <ListingCard listing={l} />
              <button onClick={() => remove(l._id)} className={`${btnGhost} mt-2 w-full`}>Remove from wishlist</button>
            </div>
          ))}
        </div>
      ) : <EmptyState title="Your wishlist is empty" text="Tap the heart on any listing to save it here." href="/listings" cta="Browse listings" />}
    </div>
  );
}
