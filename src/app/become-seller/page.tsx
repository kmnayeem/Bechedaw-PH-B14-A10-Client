"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { getMe } from "@/lib/api";
import { PageWrap } from "@/components/ui";

export default function BecomeSellerPublic() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  useEffect(() => {
    (async () => {
      if (isPending) return;
      if (!session?.user) { router.replace("/signup"); return; }
      try {
        const me = await getMe();
        if (me.user.role === "admin") router.replace("/dashboard/admin");
        else if (me.user.role === "seller" && me.user.sellerStatus === "approved") router.replace("/dashboard/seller");
        else if (me.user.role === "seller") router.replace("/dashboard/seller/status");
        else router.replace("/dashboard/user/become-seller");
      } catch { router.replace("/dashboard/user/become-seller"); }
    })();
  }, [isPending, session, router]);
  return <PageWrap title="Become a Seller"><p className="text-stone-500">Taking you to the seller application…</p></PageWrap>;
}
