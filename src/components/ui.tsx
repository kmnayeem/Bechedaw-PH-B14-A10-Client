"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export function PageWrap({ children, title, subtitle }: { children: ReactNode; title?: string; subtitle?: string }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {title && (
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 max-w-2xl text-stone-500 dark:text-stone-400">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
}

export function EmptyState({ title, text, href, cta }: { title: string; text: string; href?: string; cta?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center dark:border-stone-700 dark:bg-stone-900">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-stone-500 dark:text-stone-400">{text}</p>
      {href && cta && <Link href={href} className="mt-5 inline-flex rounded-xl bg-stone-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 dark:bg-amber-100 dark:text-stone-900">{cta}</Link>}
    </div>
  );
}

export function ErrorBox({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center dark:border-red-900 dark:bg-red-950/40">
      <p className="font-semibold text-red-700 dark:text-red-300">{message}</p>
      {retry && <button onClick={retry} className="mt-4 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">Try again</button>}
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <p className="text-sm text-stone-500 dark:text-stone-400">{label}</p>
      <p className="mt-1 text-3xl font-extrabold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-stone-400">{hint}</p>}
    </div>
  );
}

export const inputCls = "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-600/15 dark:border-stone-700 dark:bg-stone-900";
export const labelCls = "mb-1.5 block text-sm font-medium";
export const btnPrimary = "inline-flex items-center justify-center gap-2 rounded-xl bg-stone-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50 dark:bg-amber-100 dark:text-stone-900 dark:hover:bg-amber-200";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold transition hover:border-amber-600 hover:text-amber-700 disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900";

export function StatusBadge({ value }: { value: string }) {
  const colors: Record<string, string> = {
    approved: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    delivered: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    unpaid: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    confirmed: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
    shipped: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
    failed: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
    cancelled: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
    refunded: "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300",
    sold: "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300",
  };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${colors[value] || "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-200"}`}>{String(value).replace("-", " ")}</span>;
}

export function ConfirmButton({ label, confirmLabel, onConfirm, className }: { label: string; confirmLabel: string; onConfirm: () => void | Promise<void>; className?: string }) {
  return (
    <button
      type="button"
      className={className || btnGhost}
      onClick={async (e) => {
        const btn = e.currentTarget;
        if (btn.dataset.armed === "1") { await onConfirm(); return; }
        btn.dataset.armed = "1";
        btn.textContent = confirmLabel;
        setTimeout(() => { btn.dataset.armed = ""; btn.textContent = label; }, 3500);
      }}
    >
      {label}
    </button>
  );
}
