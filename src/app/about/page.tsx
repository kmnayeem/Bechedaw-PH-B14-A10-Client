import type { Metadata } from "next";
import { BadgeCheck, Bot, CreditCard, Recycle, ShieldCheck } from "lucide-react";
import { PageWrap } from "@/components/ui";

export const metadata: Metadata = { title: "About Us" };

export default function AboutPage() {
  const points = [
    { icon: <Recycle size={20} />, title: "A second life for good items", text: "Bechedaw.com is a community marketplace for pre-owned goods. Instead of unused items gathering dust, they move to someone who needs them — at a fair price, with less waste." },
    { icon: <BadgeCheck size={20} />, title: "People you can verify", text: "Sellers apply and are approved by an admin before they can list. Listings are moderated before they go public." },
    { icon: <CreditCard size={20} />, title: "Payments checked on the server", text: "Checkout runs through Stripe, and our backend verifies the session with Stripe before any order is confirmed. A browser redirect alone never marks an order paid." },
    { icon: <ShieldCheck size={20} />, title: "Built around trust", text: "Separate order and payment statuses, delivery confirmation, and one review per delivered order keep the community accountable." },
    { icon: <Bot size={20} />, title: "Help from the Bechedaw Assistant", text: "Our assistant answers in English or Bangla and recommends only real, approved listings returned by the database — it never invents products or prices." },
  ];
  return (
    <PageWrap title="About Bechedaw.com" subtitle="A community buy & sell marketplace for pre-owned goods, built for buyers and sellers across Bangladesh.">
      <div className="grid gap-5 md:grid-cols-2">
        {points.map((p) => (
          <article key={p.title} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-stone-800 dark:text-amber-300">{p.icon}</span>
            <h2 className="mt-4 text-lg font-bold">{p.title}</h2>
            <p className="mt-1.5 text-sm leading-6 text-stone-500 dark:text-stone-400">{p.text}</p>
          </article>
        ))}
        <article className="rounded-2xl bg-stone-900 p-6 text-white dark:bg-stone-800">
          <h2 className="text-lg font-bold">How to take part</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-stone-300">
            <li>Create a buyer account to browse, wishlist, and purchase approved listings.</li>
            <li>Choose Sell when registering, or apply from Become a Seller, to start selling.</li>
            <li>Wait for admin approval, then list items for moderation.</li>
            <li>Ship paid orders, confirm delivery, and review your experience.</li>
          </ol>
        </article>
      </div>
    </PageWrap>
  );
}
