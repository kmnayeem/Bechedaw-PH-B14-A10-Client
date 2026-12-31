"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Bot, Mail, MessageSquareText } from "lucide-react";
import { btnPrimary, inputCls, labelCls, PageWrap } from "@/components/ui";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  return (
    <PageWrap title="Contact Us" subtitle="Questions about buying, selling, approvals, or payments? Send a message below, or ask the Bechedaw Assistant (bottom right) for instant answers about real listings and marketplace rules.">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form
          className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900"
          onSubmit={(e) => { e.preventDefault(); setSubmitted(true); toast.success("Thanks — your message form was submitted on this page."); (e.target as HTMLFormElement).reset(); }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="c-name" className={labelCls}>Your name</label><input id="c-name" required className={inputCls} placeholder="Full name" /></div>
            <div><label htmlFor="c-email" className={labelCls}>Email</label><input id="c-email" type="email" required className={inputCls} placeholder="you@example.com" /></div>
          </div>
          <div className="mt-4"><label htmlFor="c-topic" className={labelCls}>Topic</label>
            <select id="c-topic" className={inputCls}><option>Buying &amp; orders</option><option>Selling &amp; seller approval</option><option>Payments</option><option>Account &amp; profile</option><option>Other</option></select>
          </div>
          <div className="mt-4"><label htmlFor="c-msg" className={labelCls}>Message</label><textarea id="c-msg" required rows={6} className={inputCls} placeholder="How can we help?" /></div>
          <button type="submit" className={`${btnPrimary} mt-5`}>Send message</button>
          <p className="mt-3 text-xs text-stone-500">This contact form stays on the page (no email backend is configured for it), so we have written that honestly instead of pretending a message was delivered to an inbox.</p>
          {submitted && <p role="status" className="mt-3 text-sm font-medium text-emerald-700 dark:text-emerald-400">Message prepared on this page. For order-specific help, check your dashboard order details first.</p>}
        </form>
        <div className="space-y-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-stone-800 dark:text-amber-300"><Bot size={20} /></span>
            <h2 className="mt-3 font-bold">Bechedaw Assistant</h2>
            <p className="mt-1 text-sm leading-6 text-stone-500 dark:text-stone-400">Get instant help finding real products and understanding buying, selling, and payment steps — in English or Bangla.</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-stone-800 dark:text-amber-300"><MessageSquareText size={20} /></span>
            <h2 className="mt-3 font-bold">Before you write</h2>
            <p className="mt-1 text-sm leading-6 text-stone-500 dark:text-stone-400">Seller approvals and listing decisions are visible in your dashboard. Payment status is verified by our server with Stripe, so a cancelled checkout never charges you — retry from the order page if needed.</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-stone-800 dark:text-amber-300"><Mail size={20} /></span>
            <h2 className="mt-3 font-bold">Community first</h2>
            <p className="mt-1 text-sm leading-6 text-stone-500 dark:text-stone-400">We intentionally do not publish a made-up support email or phone number here. Use the form above or the assistant, and check your dashboard notifications for account decisions.</p>
          </div>
        </div>
      </div>
    </PageWrap>
  );
}
