"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-sm font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
        Something went wrong
      </p>
      <h1 className="mt-3 text-2xl font-extrabold">
        We hit an unexpected error
      </h1>
      <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
        Please try again, or return to the Bechedaw.com homepage.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-xl bg-stone-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 dark:bg-amber-100 dark:text-stone-900"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold hover:border-amber-600 dark:border-stone-700"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
