"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeDollarSign, Bell, ClipboardList, Heart, Home, LayoutDashboard, ListPlus,
  Package, Settings, ShieldCheck, ShoppingBag, Star, Store,
  Tags, UserRound, Users,
} from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { getMe, type AppUser } from "@/lib/api";
import { useAdminPendingCount } from "@/lib/useAdminPendingCount";
import { ErrorBox } from "@/components/ui";

type NavItem = { label: string; href: string; icon: ReactNode; exact?: boolean; badge?: number };

function navFor(
  role: AppUser["role"],
  badges?: { pendingSellers?: number; pendingListings?: number }
): NavItem[] {
  if (role === "admin") {
    return [
      { label: "Overview", href: "/dashboard/admin", icon: <LayoutDashboard size={17} />, exact: true },
      { label: "Users", href: "/dashboard/admin/users", icon: <Users size={17} /> },
      { label: "Seller Applications", href: "/dashboard/admin/sellers", icon: <Store size={17} />, badge: badges?.pendingSellers },
      { label: "Pending Requests", href: "/dashboard/admin/listings?status=pending", icon: <Package size={17} />, badge: badges?.pendingListings },
      { label: "Categories", href: "/dashboard/admin/categories", icon: <Tags size={17} /> },
      { label: "Orders", href: "/dashboard/admin/orders", icon: <ClipboardList size={17} /> },
      { label: "Transactions", href: "/dashboard/admin/transactions", icon: <BadgeDollarSign size={17} /> },
      { label: "Reviews", href: "/dashboard/admin/reviews", icon: <Star size={17} /> },
    ];
  }
  if (role === "seller") {
    return [
      { label: "Overview", href: "/dashboard/seller", icon: <LayoutDashboard size={17} />, exact: true },
      { label: "My Listings", href: "/dashboard/seller/listings", icon: <Package size={17} /> },
      { label: "Sell an Item", href: "/dashboard/seller/listings/create", icon: <ListPlus size={17} /> },
      { label: "Sales", href: "/dashboard/seller/sales", icon: <BadgeDollarSign size={17} /> },
      { label: "Profile", href: "/dashboard/seller/profile", icon: <Settings size={17} /> },
    ];
  }
  return [
    { label: "Overview", href: "/dashboard/user", icon: <LayoutDashboard size={17} />, exact: true },
    { label: "My Orders", href: "/dashboard/user/orders", icon: <ShoppingBag size={17} /> },
    { label: "My Reviews", href: "/dashboard/user/reviews", icon: <Star size={17} /> },
    { label: "Wishlist", href: "/dashboard/user/wishlist", icon: <Heart size={17} /> },
    { label: "Notifications", href: "/dashboard/user/notifications", icon: <Bell size={17} /> },
    { label: "Profile", href: "/dashboard/user/profile", icon: <UserRound size={17} /> },
  ];
}

export default function DashboardShell({ children, area }: { children: ReactNode; area: "user" | "seller" | "admin" }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [me, setMe] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const pendingListings = useAdminPendingCount(area === "admin" && me?.role === "admin");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (isPending) return;
      if (!session?.user) {
        try {
          const fresh = await authClient.getSession();
          if (cancelled) return;
          if (!fresh?.data?.user) {
            router.replace(`/signin?callbackUrl=${encodeURIComponent(pathname)}`);
            return;
          }
        } catch {
          if (!cancelled) {
            router.replace(`/signin?callbackUrl=${encodeURIComponent(pathname)}`);
          }
          return;
        }
      }
      try {
        const res = await getMe();
        if (cancelled) return;
        const u = res.user;
        setMe(u);
        // Role gate mirrors backend enforcement; backend remains authoritative.
        if (area === "admin" && u.role !== "admin") router.replace("/unauthorized");
        else if (area === "seller" && u.role !== "seller" && u.role !== "admin") router.replace("/unauthorized");
        else if (area === "user" && u.role === "admin" && !pathname.startsWith("/dashboard/user/notifications")) router.replace("/dashboard/admin");
        else if (area === "user" && u.role === "seller" && !pathname.startsWith("/dashboard/user/notifications")) router.replace("/dashboard/seller");
      } catch (e) {
        if (cancelled) return;
        const status = (e as { status?: number }).status;
        if (status === 401) {
          router.replace(`/signin?callbackUrl=${encodeURIComponent(pathname)}`);
          return;
        }
        if (status === 403) {
          router.replace("/unauthorized");
          return;
        }
        setError(e instanceof Error ? e.message : "Could not load your account.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id, isPending]);

  if (isPending || loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-[240px_1fr]">
          <div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />
          <div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />
        </div>
      </div>
    );
  }
  if (error) return <div className="mx-auto max-w-3xl px-4 py-10"><ErrorBox message={error} retry={() => window.location.reload()} /></div>;
  if (!me) return null;

  const items = navFor(me.role, { pendingListings });
  const isActive = (item: NavItem) => (item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`));

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid items-start gap-6 lg:grid-cols-[250px_1fr]">
        <aside className="rounded-2xl border border-stone-200 bg-white p-3 shadow-sm dark:border-stone-800 dark:bg-stone-900 lg:sticky lg:top-24">
          <div className="border-b border-stone-100 px-3 py-3 dark:border-stone-800">
            <p className="font-bold">{me.name}</p>
            <p className="truncate text-xs text-stone-500">{me.email}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold capitalize text-amber-800 dark:bg-stone-800 dark:text-amber-300">
              {me.role === "admin" ? <ShieldCheck size={12} /> : <UserRound size={12} />} {me.role === "user" ? "Buyer" : me.role}
            </p>
          </div>
          <nav aria-label="Dashboard" className="mt-2 flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {items.map((item) => (
              <Link key={item.href} href={item.href} className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive(item) ? "bg-amber-100 text-amber-900 dark:bg-stone-800 dark:text-amber-200" : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"}`}>
                {item.icon}
                <span className="flex-1">{item.label}</span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="rounded-full bg-amber-700 px-2 py-0.5 text-[11px] font-bold text-white dark:bg-amber-400 dark:text-stone-900">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
            <Link href="/" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"><Home size={17} /> Back to shop</Link>
          </nav>
          <div className="mt-3 border-t border-stone-100 px-3 py-3 dark:border-stone-800">
            <p className="flex items-center gap-2 text-xs text-stone-400"><Bell size={13} /> Check notifications in your account menu</p>
          </div>
        </aside>
        <section className="min-w-0">{children}</section>
      </div>
    </div>
  );
}

export function useMe() {
  const [me, setMe] = useState<AppUser | null>(null);
  useEffect(() => { getMe().then((r) => setMe(r.user)).catch(() => {}); }, []);
  return me;
}
