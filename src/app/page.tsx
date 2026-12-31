"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowRight, BadgeCheck, Bot, CreditCard, MessageSquareHeart, Search, ShieldCheck, Sparkles, X } from "lucide-react";
import Banner from "@/components/Banner";
import { CategoryIcon } from "@/components/CategoryIcon";
import ListingCard, { ListingSkeleton } from "@/components/ListingCard";
import { EmptyState, ErrorBox } from "@/components/ui";
import { api, API_URL, type Category, type Listing } from "@/lib/api";

const steps = [
  { n: "Create your account", text: "Sign up as a buyer, or choose Sell to start your seller application." },
  { n: "Browse or list an item", text: "Search moderated listings, or list your pre-owned item after seller approval." },
  { n: "Pay securely", text: "Checkout with Stripe. Payment is verified by our server before an order is confirmed." },
  { n: "Receive and review", text: "The seller ships your item. Mark it delivered, then leave a review." },
];

const why = [
  { icon: <BadgeCheck size={22} />, title: "Verified sellers", text: "Seller accounts are reviewed and approved by an admin before they can list anything." },
  { icon: <ShieldCheck size={22} />, title: "Moderated listings", text: "Listings are approved before they appear publicly, so you browse real, reviewed items." },
  { icon: <CreditCard size={22} />, title: "Secure payments", text: "Prices come from the database and payments are verified server-side with Stripe — never from the browser." },
  { icon: <MessageSquareHeart size={22} />, title: "Community reviews", text: "Buyers review delivered orders, helping the next person shop with confidence." },
  { icon: <Bot size={22} />, title: "AI shopping assistant", text: "Ask the Bechedaw Assistant in English or Bangla and get answers grounded in real listings." },
];

export default function Home() {
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [searchResults, setSearchResults] = useState<Listing[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchAttempt, setSearchAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setError("");
      try {
        const [f, c] = await Promise.all([
          api.get<{ items: Listing[] }>("/api/listings/featured", false),
          api.get<{ categories: Category[] }>("/api/categories", false),
        ]);
        if (cancelled) return;
        setFeatured(f.items || []);
        setCategories((c.categories || []).filter((x) => x.isActive !== false));
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not load featured listings.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [attempt]);

  useEffect(() => {
    const source = new EventSource(`${API_URL}/api/listings/featured-stream`);
    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as { updatedAt?: number };
        if (data.updatedAt) setAttempt((a) => a + 1);
      } catch {
        // Ignore keep-alive frames.
      }
    };
    return () => {
      source.close();
    };
  }, []);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (!trimmed) {
      setActiveSearch("");
      setSearchResults([]);
      setSearchError("");
      setSearching(false);
      return;
    }

    const timer = setTimeout(() => {
      setActiveSearch(trimmed);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!activeSearch) return;
    let cancelled = false;
    (async () => {
      setSearching(true);
      setSearchError("");
      try {
        const res = await api.get<{ items: Listing[] }>(
          `/api/listings?search=${encodeURIComponent(activeSearch)}&limit=8`,
          false,
        );
        if (!cancelled) setSearchResults(res.items || []);
      } catch (e) {
        if (!cancelled) {
          setSearchError(
            e instanceof Error ? e.message : "Could not search listings.",
          );
        }
      } finally {
        if (!cancelled) setSearching(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeSearch, searchAttempt]);

  function handleFeaturedSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) {
      setActiveSearch("");
      setSearchResults([]);
      setSearchError("");
      return;
    }
    setActiveSearch(trimmed);
  }

  function clearFeaturedSearch() {
    setSearchInput("");
    setActiveSearch("");
    setSearchResults([]);
    setSearchError("");
  }

  const showingSearch = Boolean(activeSearch);
  const displayedListings = showingSearch ? searchResults : featured;

  return (
    <>
      <Banner />
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Categories */}
        <section className="py-14" aria-labelledby="cat-heading">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 id="cat-heading" className="text-2xl font-extrabold tracking-tight sm:text-3xl">Popular categories</h2>
              <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Live categories from the marketplace database.</p>
            </div>
            <Link href="/categories" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400">View all <ArrowRight size={15} /></Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>
          ) : categories.length ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {categories.slice(0, 6).map((cat) => (
                <Link key={cat._id} href={`/categories/${cat._id}`} className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-stone-800 dark:bg-stone-900">
                  <span className="relative block aspect-[4/3] bg-stone-100 dark:bg-stone-800">
                    {cat.image ? <Image src={cat.image} alt={cat.name} fill sizes="200px" className="object-cover transition group-hover:scale-105" /> : <span className="flex h-full items-center justify-center text-amber-700 dark:text-amber-400"><CategoryIcon name={cat.name} className="h-8 w-8 transition-transform group-hover:scale-110" /></span>}
                  </span>
                  <span className="block p-3">
                    <span className="block truncate font-semibold">{cat.name}</span>
                    <span className="text-xs text-stone-500">{cat.listingCount || 0} live listing(s)</span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title="No categories yet" text="Categories are managed by the admin in the dashboard. Once added, they will appear here automatically." />
          )}
        </section>

        {/* Featured */}
        <section className="border-t border-stone-200 py-14 dark:border-stone-800" aria-labelledby="feat-heading">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="feat-heading" className="flex items-center gap-2 text-2xl font-extrabold tracking-tight sm:text-3xl"><Sparkles className="text-amber-600" size={24} /> Featured listings</h2>
              <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                {showingSearch
                  ? `Showing approved results for "${activeSearch}".`
                  : "Hand-picked by the marketplace team from approved, available listings."}
              </p>
            </div>
            <Link href="/listings" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400">Browse all <ArrowRight size={15} /></Link>
          </div>

          <form
            onSubmit={handleFeaturedSearchSubmit}
            role="search"
            aria-label="Search featured listings"
            className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products, categories, or locations..."
                aria-label="Search products, categories, or locations"
                className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-10 text-sm text-stone-800 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-600/10 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={clearFeaturedSearch}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                >
                  <X size={15} />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 dark:bg-amber-100 dark:text-stone-900 dark:hover:bg-amber-200"
            >
              <Search size={15} />
              Search
            </button>
          </form>

          {showingSearch ? (
            searchError ? (
              <ErrorBox message={searchError} retry={() => setSearchAttempt((a) => a + 1)} />
            ) : searching ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <ListingSkeleton key={i} />)}</div>
            ) : displayedListings.length ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{displayedListings.map((l) => <ListingCard key={l._id} listing={l} />)}</div>
            ) : (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center dark:border-stone-700 dark:bg-stone-900">
                <p className="font-semibold text-stone-800 dark:text-stone-100">
                  No listings found. Try another product or category.
                </p>
                <button
                  type="button"
                  onClick={clearFeaturedSearch}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
                >
                  Reset search
                </button>
              </div>
            )
          ) : error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <ListingSkeleton key={i} />)}</div>
          ) : featured.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{featured.map((l) => <ListingCard key={l._id} listing={l} />)}</div>
          ) : (
            <EmptyState title="No featured listings yet" text="Featured listings are chosen by admins from approved items. Browse all listings to see what is available now." href="/listings" cta="Browse listings" />
          )}
        </section>

        {/* How it works */}
        <section className="border-t border-stone-200 py-14 dark:border-stone-800" aria-labelledby="how-heading">
          <h2 id="how-heading" className="text-2xl font-extrabold tracking-tight sm:text-3xl">How Bechedaw works</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <motion.div key={s.n} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 font-bold text-amber-800 dark:bg-stone-800 dark:text-amber-300">{i + 1}</span>
                <h3 className="mt-4 font-bold">{s.n}</h3>
                <p className="mt-1.5 text-sm leading-6 text-stone-500 dark:text-stone-400">{s.text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Why */}
        <section className="border-t border-stone-200 py-14 dark:border-stone-800" aria-labelledby="why-heading">
          <h2 id="why-heading" className="text-2xl font-extrabold tracking-tight sm:text-3xl">Why choose Bechedaw?</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {why.map((w) => (
              <div key={w.title} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-stone-800 dark:text-amber-300">{w.icon}</span>
                <h3 className="mt-4 font-bold">{w.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-stone-500 dark:text-stone-400">{w.text}</p>
              </div>
            ))}
            <div className="flex flex-col justify-center rounded-2xl bg-stone-900 p-6 text-white dark:bg-stone-800">
              <h3 className="text-xl font-bold">Have something to sell?</h3>
              <p className="mt-2 text-sm leading-6 text-stone-300">Apply to become a seller, get approved, and list your pre-owned items for the community.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/become-seller" className="inline-flex items-center gap-2 rounded-xl bg-amber-100 px-5 py-2.5 text-sm font-bold text-stone-900 hover:bg-white">Start selling <ArrowRight size={15} /></Link>
                <Link href="/listings" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold hover:bg-white/10"><Search size={15} /> Explore</Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
