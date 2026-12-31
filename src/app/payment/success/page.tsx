"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { CheckCircle2, Loader2, RefreshCcw } from "lucide-react";
import { api, formatPrice, type Order } from "@/lib/api";
import { PageWrap, btnGhost, btnPrimary } from "@/components/ui";

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") || params.get("sessionId") || "";
  const [state, setState] = useState<"verifying" | "done" | "unpaid" | "error">("verifying");
  const [order, setOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!sessionId) { setState("error"); setMessage("Missing Stripe session. If you paid, open your orders and use “Sync payment status”."); return; }
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    let tries = 0;
    async function verify() {
      try {
        const res = await api.post<{ order: Order }>(`/api/payments/verify`, { sessionId });
        if (cancelled) return;
        setOrder(res.order); setState("done");
        toast.success("Payment verified by the server.");
      } catch (e) {
        if (cancelled) return;
        const status = (e as { status?: number }).status;
        if (status === 402 && tries < 3) {
          tries++;
          setState("verifying");
          setMessage("Payment not confirmed by Stripe yet. Checking again…");
          timer = setTimeout(verify, 2500);
          return;
        }
        // Network/5xx errors are not proof of failure — keep session, allow retry.
        setState("error");
        setMessage(e instanceof Error ? e.message : "Could not verify payment yet. Your login is safe — please retry.");
      }
    }
    verify();
    return () => { cancelled = true; clearTimeout(timer); };
  }, [sessionId, attempt]);

  return (
    <PageWrap title="Payment result">
      <div className="mx-auto max-w-xl rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900">
        {state === "verifying" && (
          <>
            <Loader2 className="mx-auto animate-spin text-amber-700" size={40} />
            <h2 className="mt-4 text-xl font-bold">Verifying your payment with Stripe…</h2>
            <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">{message || "Our server is checking the Stripe session. This page alone does not confirm payment."}</p>
          </>
        )}
        {state === "done" && order && (
          <>
            <CheckCircle2 className="mx-auto text-emerald-600" size={44} />
            <h2 className="mt-4 text-xl font-bold">Payment verified</h2>
            <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
              {order.listing?.title || "Your item"} · {formatPrice(order.amount)} · Order {order._id.slice(0, 8)}… is now <strong>confirmed</strong> and the seller can ship it.
            </p>
          </>
        )}
        {state === "unpaid" && <p className="text-sm">{message}</p>}
        {state === "error" && (
          <>
            <h2 className="text-xl font-bold">Verification needs attention</h2>
            <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">{message}</p>
            <p className="mt-1 text-xs text-stone-400">Your account session was not cleared. A temporary error does not mean the payment failed.</p>
          </>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {state === "error" && <button onClick={() => { setState("verifying"); setAttempt((a) => a + 1); }} className={btnPrimary}><RefreshCcw size={15} /> Retry verification</button>}
          <Link href="/dashboard/user/orders" className={btnPrimary}>View my orders</Link>
          <Link href="/listings" className={btnGhost}>Continue browsing</Link>
        </div>
      </div>
    </PageWrap>
  );
}

export default function PaymentSuccess() {
  return <Suspense fallback={<PageWrap title="Payment result"><p className="text-stone-500">Loading…</p></PageWrap>}><SuccessInner /></Suspense>;
}
