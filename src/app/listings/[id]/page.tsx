"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Eye, Heart, MapPin, Package, ShieldCheck, Store } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { api, formatPrice, type Listing, type Review } from "@/lib/api";
import { btnPrimary, ErrorBox, inputCls, StatusBadge } from "@/components/ui";

function ListingDetailsInner() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = useSession();
  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [address, setAddress] = useState("");
  const [buying, setBuying] = useState(false);
  const [wished, setWished] = useState(false);
  const [activeImg, setActiveImg] = useState(0);

  async function load() {
    setLoading(true); setError("");
    try {
      const res = await api.get<{ listing: Listing }>(`/api/listings/${params.id}`, false);
      setListing(res.listing);
      if (res.listing.sellerId) {
        api.get<{ reviews: Review[] }>(`/api/reviews/seller/${res.listing.sellerId}`, false)
          .then((r) => setReviews(r.reviews || [])).catch(() => {});
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load this listing.");
    } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [params.id]);

  async function toggleWishlist() {
    if (!session?.user) { router.push("/signin"); return; }
    try {
      if (wished) { await api.del(`/api/wishlist/${listing!._id}`); setWished(false); toast.success("Removed from wishlist"); }
      else { await api.post("/api/wishlist", { listingId: listing!._id }); setWished(true); toast.success("Saved to your wishlist"); }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Wishlist failed";
      if ((e as { status?: number }).status === 409) { setWished(true); return; }
      toast.error(msg);
    }
  }

  async function buyNow() {
    if (!session?.user) { router.push(`/signin?callbackUrl=${encodeURIComponent(`/listings/${params.id}`)}`); return; }
    if (!address.trim()) { toast.error("Please enter a shipping address to continue."); return; }
    setBuying(true);
    try {
      const res = await api.post<{ url: string; orderId: string }>("/api/payments/create-checkout", { listingId: listing!._id, shippingAddress: address.trim() });
      toast.success("Redirecting to secure Stripe checkout…");
      window.location.href = res.url;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Checkout could not be started.");
      setBuying(false);
    }
  }

  if (loading) return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><div className="grid gap-8 lg:grid-cols-2"><div className="aspect-[4/3] animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /><div className="space-y-4"><div className="h-8 animate-pulse rounded bg-stone-200 dark:bg-stone-800" /><div className="h-24 animate-pulse rounded bg-stone-200 dark:bg-stone-800" /></div></div></div>;
  if (error || !listing) return <div className="mx-auto max-w-3xl px-4 py-10"><ErrorBox message={error || "Listing not found."} retry={load} /></div>;

  const images = listing.images?.length ? listing.images : [];
  const sessionUser = session?.user as { id?: string; role?: string } | undefined;
  const isOwn = Boolean(sessionUser?.id && String(sessionUser.id) === String(listing.sellerId));
  const isNonBuyerRole = Boolean(sessionUser?.role && sessionUser.role !== "user");

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/listings" className="text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400">← Back to listings</Link>
      <div className="mt-5 grid items-start gap-8 lg:grid-cols-2">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 dark:border-stone-800 dark:bg-stone-800">
            {images[activeImg] ? <Image src={images[activeImg]} alt={listing.title} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" /> : <span className="flex h-full items-center justify-center text-stone-400"><Package size={56} /></span>}
            {listing.isFeatured && <span className="absolute left-4 top-4 rounded-full bg-amber-600 px-3 py-1 text-xs font-semibold text-white">Featured</span>}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {images.map((src, i) => (
                <button key={i} onClick={() => setActiveImg(i)} aria-label={`Photo ${i + 1}`} className={`relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 ${i === activeImg ? "border-amber-600" : "border-transparent"}`}>
                  <Image src={src} alt="" fill sizes="96px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge value={listing.status} />
            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold capitalize dark:bg-stone-800">{listing.condition.replace("-", " ")}</span>
            {listing.category && <Link href={`/categories/${listing.category._id}`} className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold hover:bg-amber-100 dark:bg-stone-800">{listing.category.name}</Link>}
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight">{listing.title}</h1>
          <p className="mt-2 text-3xl font-extrabold text-amber-700 dark:text-amber-400">{formatPrice(listing.price)}</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-stone-500 dark:text-stone-400">
            <span className="inline-flex items-center gap-1.5"><MapPin size={15} /> {listing.location}</span>
            <span className="inline-flex items-center gap-1.5"><Eye size={15} /> {listing.views || 0} views</span>
          </div>
          <p className="mt-5 whitespace-pre-wrap leading-7 text-stone-600 dark:text-stone-300">{listing.description}</p>

          {listing.seller && (
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-stone-800 dark:text-amber-300"><Store size={20} /></span>
              <div>
                <p className="font-semibold">{listing.seller.businessName || listing.seller.name}</p>
                <p className="text-xs text-stone-500">Seller · {reviews.length} review(s){reviews.length ? ` · ★ ${(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)}` : ""}</p>
              </div>
              <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400"><ShieldCheck size={14} /> {listing.seller.businessName ? "Approved seller" : "Seller"}</span>
            </div>
          )}

          <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
            {isOwn ? (
              <p className="text-sm font-medium">This is your listing. <Link href="/dashboard/seller/listings" className="font-semibold text-amber-700 hover:underline">Manage it in your seller dashboard</Link>.</p>
            ) : isNonBuyerRole ? (
              <p className="text-sm font-medium text-stone-600 dark:text-stone-300">
                {sessionUser?.role === "seller"
                  ? "Seller accounts can list and sell products, but cannot purchase items."
                  : "Only buyer accounts can purchase marketplace listings."}
              </p>
            ) : (
              <>
                <label htmlFor="ship" className="mb-1.5 block text-sm font-medium">Shipping address</label>
                <textarea id="ship" rows={2} className={inputCls} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, road, area, city…" />
                <div className="mt-4 flex flex-wrap gap-3">
                  <button onClick={buyNow} disabled={buying} className={`${btnPrimary} flex-1`}>{buying ? "Starting secure checkout…" : "Buy Now — pay with Stripe"}</button>
                  <button onClick={toggleWishlist} aria-pressed={wished} className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${wished ? "border-amber-600 bg-amber-50 text-amber-700 dark:bg-stone-800" : "border-stone-300 hover:border-amber-600 dark:border-stone-700"}`}>
                    <Heart size={16} fill={wished ? "currentColor" : "none"} /> {wished ? "Saved" : "Wishlist"}
                  </button>
                </div>
                <p className="mt-3 text-xs leading-5 text-stone-500">Price is taken from the listing record on our server. You will be redirected to Stripe Checkout; payment is verified by our server afterwards — the browser redirect alone never confirms payment.</p>
              </>
            )}
          </div>
        </div>
      </div>

      <section className="mt-12 border-t border-stone-200 pt-8 dark:border-stone-800" aria-labelledby="reviews-heading">
        <h2 id="reviews-heading" className="text-xl font-extrabold">Seller reviews</h2>
        {reviews.length ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {reviews.map((r) => (
              <article key={r._id} className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
                <p className="text-amber-600" aria-label={`${r.rating} of 5 stars`}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</p>
                <p className="mt-2 text-sm leading-6">{r.comment}</p>
                <p className="mt-2 text-xs text-stone-500">{r.reviewer?.name || "Buyer"}</p>
              </article>
            ))}
          </div>
        ) : <p className="mt-3 text-sm text-stone-500">No reviews for this seller yet. Reviews appear here after buyers receive their orders.</p>}
      </section>
    </div>
  );
}

export default function ListingDetails() { return <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /></div>}><ListingDetailsInner /></Suspense>; }
