"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserRound,
  X,
} from "lucide-react";
// import { useSession, signOut } from "@/lib/auth-client";

type NavbarUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  profileImage?: string | null;
  role?: "admin" | "user" | "seller";
  sellerStatus?: "pending" | "approved" | "rejected";
};

const navigation = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const user = session?.user as NavbarUser | undefined;

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
        ? user.sellerStatus === "approved"
          ? "/dashboard/seller"
          : "/dashboard/seller/status"
        : "/dashboard/user";

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const query = search.trim();

    if (!query) {
      router.push("/listings");
      setMobileOpen(false);
      return;
    }

    router.push(`/listings?search=${encodeURIComponent(query)}`);
    setSearch("");
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await signOut();
      setProfileOpen(false);
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const closeMenus = () => {
    setMobileOpen(false);
    setProfileOpen(false);
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const avatar =
    user?.profileImage || user?.image || undefined;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E8E2D9] bg-[#F8F6F1]/95 text-[#292D2A] shadow-[0_2px_15px_rgba(41,45,42,0.04)] backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main navbar */}
        <div className="flex min-h-[76px] items-center justify-between gap-4">
          {/* Logo */}
          <Link
            href="/"
            onClick={closeMenus}
            aria-label="Bechedaw.com home"
            className="group flex shrink-0 items-center gap-2.5"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#292D2A] text-[#F2C58D] transition-colors group-hover:bg-[#B96F2C]">
              <ShoppingBag size={23} strokeWidth={1.8} />
            </span>

            <span className="text-xl font-extrabold tracking-tight sm:text-2xl">
              bechedaw
              <span className="text-[#B96F2C]">.com</span>
              <span className="mt-0.5 hidden text-[9px] font-semibold uppercase tracking-[0.22em] text-[#85867E] sm:block">
                Buy better. Sell smarter.
              </span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-5 xl:flex"
          >
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-[13px] font-semibold transition-colors ${
                  isActive(item.href)
                    ? "text-[#B96F2C]"
                    : "text-[#62665E] hover:text-[#B96F2C]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop search */}
          <form
            onSubmit={handleSearch}
            role="search"
            className="hidden min-w-0 max-w-[230px] flex-1 items-center rounded-xl border border-[#E5DED3] bg-white px-3 transition focus-within:border-[#B96F2C] focus-within:ring-2 focus-within:ring-[#B96F2C]/10 lg:flex"
          >
            <Search
              size={17}
              className="shrink-0 text-[#85867E]"
            />

            <input
              type="search"
              aria-label="Search listings"
              placeholder="Find something..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full min-w-0 bg-transparent px-2 py-2.5 text-xs outline-none placeholder:text-[#A2A39B]"
            />

            <button
              type="submit"
              aria-label="Submit search"
              className="rounded-lg p-1.5 text-[#B96F2C] transition hover:bg-[#F8EBDD]"
            >
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Desktop authentication */}
          <div className="hidden shrink-0 items-center gap-3 md:flex">
            {isPending ? (
              <div
                aria-label="Loading account"
                className="h-10 w-24 animate-pulse rounded-xl bg-[#E8E2D9]"
              />
            ) : user ? (
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={profileOpen}
                  aria-label="Open account menu"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-xl border border-[#E5DED3] bg-white p-1.5 pr-3 transition hover:border-[#D5B58C]"
                >
                  <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-[#F2E5D4] text-sm font-bold text-[#8D5929]">
                    {avatar ? (
                      <Image
                        src={avatar}
                        alt={user.name || "Profile"}
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    ) : (
                      (user.name || user.email || "U")
                        .charAt(0)
                        .toUpperCase()
                    )}
                  </span>

                  <span className="max-w-[100px] truncate text-xs font-bold">
                    {user.name || "My Account"}
                  </span>

                  <ChevronDown
                    size={15}
                    className={`text-[#85867E] transition-transform ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {profileOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Close account menu"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setProfileOpen(false)}
                    />

                    <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-[#E8E2D9] bg-white shadow-xl shadow-black/10">
                      <div className="border-b border-[#F0ECE5] bg-[#FBFAF7] p-4">
                        <p className="truncate text-sm font-bold">
                          {user.name || "Bechedaw Member"}
                        </p>

                        <p className="mt-1 truncate text-xs text-[#85867E]">
                          {user.email}
                        </p>

                        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#F8EBDD] px-2.5 py-1 text-[10px] font-bold capitalize text-[#96652F]">
                          {user.role === "admin" ? (
                            <ShieldCheck size={12} />
                          ) : user.role === "seller" ? (
                            <Store size={12} />
                          ) : (
                            <UserRound size={12} />
                          )}
                          {user.role || "user"}
                          {user.role === "seller" &&
                            ` · ${user.sellerStatus || "pending"}`}
                        </span>
                      </div>

                      <div className="p-2">
                        <Link
                          href={dashboardHref}
                          onClick={closeMenus}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-[#F8F6F1]"
                        >
                          <LayoutDashboard
                            size={17}
                            className="text-[#B96F2C]"
                          />
                          Dashboard
                        </Link>

                        {user.role === "seller" &&
                          user.sellerStatus === "approved" && (
                            <Link
                              href="/dashboard/seller/listings"
                              onClick={closeMenus}
                              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-[#F8F6F1]"
                            >
                              <Package
                                size={17}
                                className="text-[#B96F2C]"
                              />
                              My Listings
                            </Link>
                          )}

                        {user.role !== "admin" && (
                          <Link
                            href={
                              user.role === "seller"
                                ? "/dashboard/seller/purchases"
                                : "/dashboard/user/orders"
                            }
                            onClick={closeMenus}
                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-[#F8F6F1]"
                          >
                            <ShoppingBag
                              size={17}
                              className="text-[#B96F2C]"
                            />
                            My Orders
                          </Link>
                        )}

                        {user.role !== "admin" && (
                          <Link
                            href="/dashboard/user/wishlist"
                            onClick={closeMenus}
                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-[#F8F6F1]"
                          >
                            <Heart
                              size={17}
                              className="text-[#B96F2C]"
                            />
                            My Wishlist
                          </Link>
                        )}

                        <Link
                          href={
                            user.role === "seller"
                              ? "/dashboard/seller/profile"
                              : user.role === "admin"
                                ? "/dashboard/admin"
                                : "/dashboard/user/profile"
                          }
                          onClick={closeMenus}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-[#F8F6F1]"
                        >
                          <Settings
                            size={17}
                            className="text-[#B96F2C]"
                          />
                          Profile Settings
                        </Link>
                      </div>

                      <div className="border-t border-[#F0ECE5] p-2">
                        <button
                          type="button"
                          onClick={handleLogout}
                          disabled={loggingOut}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          <LogOut size={17} />
                          {loggingOut ? "Logging out..." : "Logout"}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold text-[#62665E] transition hover:text-[#B96F2C]"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-[#292D2A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#B96F2C]"
                >
                  Join Bechedaw
                  <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5DED3] bg-white transition hover:border-[#D5B58C] xl:hidden"
          >
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="border-t border-[#E8E2D9] py-5 xl:hidden">
            {/* Mobile search */}
            <form
              onSubmit={handleSearch}
              role="search"
              className="mb-5 flex items-center rounded-xl border border-[#E5DED3] bg-white px-3 focus-within:border-[#B96F2C]"
            >
              <Search size={18} className="text-[#85867E]" />

              <input
                type="search"
                aria-label="Search listings"
                placeholder="Search pre-owned products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent px-3 py-3 text-sm outline-none"
              />

              <button
                type="submit"
                aria-label="Submit search"
                className="text-[#B96F2C]"
              >
                <ArrowRight size={18} />
              </button>
            </form>

            {/* Mobile navigation links */}
            <nav aria-label="Mobile navigation" className="space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  className={`block rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    isActive(item.href)
                      ? "bg-[#F2E5D4] text-[#96652F]"
                      : "text-[#62665E] hover:bg-white"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="my-4 border-t border-[#E8E2D9]" />

            {isPending ? (
              <div className="h-10 animate-pulse rounded-xl bg-[#E8E2D9]" />
            ) : user ? (
              <div>
                <div className="mb-4 flex items-center gap-3 px-3">
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F2E5D4] font-bold text-[#8D5929]">
                    {avatar ? (
                      <Image
                        src={avatar}
                        alt={user.name || "Profile"}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    ) : (
                      (user.name || user.email || "U")
                        .charAt(0)
                        .toUpperCase()
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {user.name || "My Account"}
                    </p>
                    <p className="truncate text-xs text-[#85867E]">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Link
                  href={dashboardHref}
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold hover:bg-white"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                {user.role === "seller" &&
                  user.sellerStatus === "approved" && (
                    <Link
                      href="/dashboard/seller/listings"
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold hover:bg-white"
                    >
                      <Package size={18} />
                      My Listings
                    </Link>
                  )}

                {user.role !== "admin" && (
                  <Link
                    href={
                      user.role === "seller"
                        ? "/dashboard/seller/purchases"
                        : "/dashboard/user/orders"
                    }
                    onClick={closeMenus}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold hover:bg-white"
                  >
                    <ShoppingBag size={18} />
                    My Orders
                  </Link>
                )}

                {user.role !== "admin" && (
                  <Link
                    href="/dashboard/user/wishlist"
                    onClick={closeMenus}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold hover:bg-white"
                  >
                    <Heart size={18} />
                    My Wishlist
                  </Link>
                )}

                <Link
                  href={
                    user.role === "seller"
                      ? "/dashboard/seller/profile"
                      : user.role === "admin"
                        ? "/dashboard/admin"
                        : "/dashboard/user/profile"
                  }
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold hover:bg-white"
                >
                  <Settings size={18} />
                  Profile Settings
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <LogOut size={18} />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className="rounded-xl border border-[#E5DED3] bg-white px-4 py-3 text-center text-sm font-semibold transition hover:border-[#B96F2C]"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={closeMenus}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#292D2A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#B96F2C]"
                >
                  Register
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
