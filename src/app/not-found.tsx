import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-amber-700 dark:text-amber-400">404</p>
      <h1 className="mt-3 text-2xl font-extrabold">This page has already found a new home</h1>
      <p className="mt-2 text-stone-500 dark:text-stone-400">The page or listing you&apos;re looking for doesn&apos;t exist or is no longer available.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/listings" className="rounded-xl bg-stone-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 dark:bg-amber-100 dark:text-stone-900">Browse listings</Link>
        <Link href="/" className="rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold hover:border-amber-600 dark:border-stone-700">Go home</Link>
      </div>
    </div>
  );
}
