"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowRight, BadgeCheck, Bot, CreditCard, MessageSquareHeart, Recycle, Search, ShieldCheck, Sparkles } from "lucide-react";
import Banner from "@/components/Banner";
import ListingCard, { ListingSkeleton } from "@/components/ListingCard";
import { EmptyState, ErrorBox } from "@/components/ui";
import { api, type Category, type Listing } from "@/lib/api";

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
                    {cat.image ? <Image src={cat.image} alt={cat.name} fill sizes="200px" className="object-cover transition group-hover:scale-105" /> : <span className="flex h-full items-center justify-center text-amber-700"><Recycle size={30} /></span>}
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
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 id="feat-heading" className="flex items-center gap-2 text-2xl font-extrabold tracking-tight sm:text-3xl"><Sparkles className="text-amber-600" size={24} /> Featured listings</h2>
              <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Hand-picked by the marketplace team from approved, available listings.</p>
            </div>
            <Link href="/listings" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400">Browse all <ArrowRight size={15} /></Link>
          </div>
          {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : loading ? (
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
