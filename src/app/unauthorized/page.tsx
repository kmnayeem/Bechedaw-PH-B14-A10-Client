import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"><ShieldAlert size={30} /></span>
      <h1 className="mt-5 text-3xl font-extrabold">You don&apos;t have access to this page</h1>
      <p className="mt-2 text-stone-500 dark:text-stone-400">Your role doesn&apos;t include this area. If an admin should have approved your seller account, check your application status in your dashboard.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard/user" className="rounded-xl bg-stone-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 dark:bg-amber-100 dark:text-stone-900">Go to my dashboard</Link>
        <Link href="/" className="rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold hover:border-amber-600 dark:border-stone-700">Back to home</Link>
      </div>
    </div>
  );
}
