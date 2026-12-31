"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";
import { PageWrap, btnGhost, btnPrimary } from "@/components/ui";

function CancelInner() {
  const params = useSearchParams();
  const orderId = params.get("orderId") || "";
  return (
    <PageWrap title="Checkout cancelled">
      <div className="mx-auto max-w-xl rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <XCircle className="mx-auto text-amber-600" size={44} />
        <h2 className="mt-4 text-xl font-bold">You cancelled Stripe Checkout</h2>
        <p className="mt-2 text-sm leading-6 text-stone-500 dark:text-stone-400">
          No payment was confirmed and your login session is untouched. {orderId ? <>Your pending order <span className="font-mono">{orderId.slice(0, 8)}…</span> stays saved — you can retry payment from your orders without creating a duplicate.</> : "You can retry payment from your orders without creating a duplicate."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/user/orders" className={btnPrimary}>View my orders</Link>
          <Link href="/listings" className={btnGhost}>Back to listings</Link>
        </div>
      </div>
    </PageWrap>
  );
}

export default function PaymentCancel() {
  return <Suspense fallback={<PageWrap title="Checkout cancelled"><p className="text-stone-500">Loading…</p></PageWrap>}><CancelInner /></Suspense>;
}
