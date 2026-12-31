import Image from "next/image";
import Link from "next/link";
import { Eye, MapPin, Package, Sparkles } from "lucide-react";
import { formatPrice, type Listing } from "@/lib/api";

export default function ListingCard({ listing }: { listing: Listing }) {
  const img = listing.images?.[0];
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-stone-800 dark:bg-stone-900">
      <Link href={`/listings/${listing._id}`} className="relative block aspect-[4/3] overflow-hidden bg-stone-100 dark:bg-stone-800" aria-label={listing.title}>
        {img ? (
          <Image src={img} alt={listing.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="flex h-full items-center justify-center text-stone-400"><Package size={40} /></span>
        )}
        {listing.isFeatured && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white">
            <Sparkles size={12} /> Featured
          </span>
        )}
        <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold capitalize text-stone-700">
          {listing.condition?.replace("-", " ")}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 font-semibold leading-snug">
            <Link href={`/listings/${listing._id}`} className="hover:text-amber-700 dark:hover:text-amber-400">{listing.title}</Link>
          </h3>
          <p className="shrink-0 font-bold text-amber-700 dark:text-amber-400">{formatPrice(listing.price)}</p>
        </div>
        <p className="line-clamp-2 text-sm text-stone-500 dark:text-stone-400">{listing.description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-xs text-stone-500 dark:text-stone-400">
          <span className="inline-flex items-center gap-1"><MapPin size={13} /> {listing.location}</span>
          {listing.category && <span>{listing.category.name}</span>}
          <span className="inline-flex items-center gap-1"><Eye size={13} /> {listing.views || 0}</span>
        </div>
        <Link href={`/listings/${listing._id}`} className="mt-3 inline-flex items-center justify-center rounded-xl bg-stone-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 dark:bg-amber-100 dark:text-stone-900 dark:hover:bg-amber-200">
          View Details
        </Link>
      </div>
    </article>
  );
}

export function ListingSkeleton() {
  return <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900"><div className="aspect-[4/3] animate-pulse bg-stone-200 dark:bg-stone-800" /><div className="space-y-3 p-4"><div className="h-4 animate-pulse rounded bg-stone-200 dark:bg-stone-800" /><div className="h-3 w-2/3 animate-pulse rounded bg-stone-200 dark:bg-stone-800" /><div className="h-9 animate-pulse rounded-xl bg-stone-200 dark:bg-stone-800" /></div></div>;
}
