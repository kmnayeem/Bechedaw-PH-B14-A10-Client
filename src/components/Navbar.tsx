"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  ArrowRight,
  Bell,
  ChevronDown,
  ClipboardList,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  PlusCircle,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Sun,
  UserRound,
  Users,
  X,
} from "lucide-react";

import logo from "@/assets/logofora10.png";
import { useSession, signOut } from "@/lib/auth-client";
import { useAdminPendingCount } from "@/lib/useAdminPendingCount";
import { useTheme } from "@/components/ThemeProvider";
import type { AppUser } from "@/types/type";

// ======================================
// TYPES
// ======================================

type NavbarUser = Partial<AppUser>;

type NavLinkItem = {
  label: string;
  href: string;
  badge?: number;
  highlight?: boolean;
};

type SearchFormProps = {
  mobile?: boolean;
  search: string;
  setSearch: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

type AccountLinksProps = {
  user: NavbarUser;
  dashboardHref: string;
  pendingCount: number;
  closeMenus: () => void;
  handleLogout: () => void;
  loggingOut: boolean;
};

// ======================================
// ROLE-BASED NAVIGATION
// ======================================

const guestNavigation: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const buyerNavigation: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "My Purchases", href: "/dashboard/user/orders" },
  { label: "Favorites", href: "/dashboard/user/wishlist" },
];

const sellerNavigation: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "My Listings", href: "/dashboard/seller/listings" },
  { label: "Orders Received", href: "/dashboard/seller/sales" },
  { label: "Sales Overview", href: "/dashboard/seller" },
  {
    label: "Sell an Item",
    href: "/dashboard/seller/listings/create",
    highlight: true,
  },
];

function getAdminNavigation(pendingCount: number): NavLinkItem[] {
  return [
    { label: "Admin Dashboard", href: "/dashboard/admin" },
    { label: "Manage Users", href: "/dashboard/admin/users" },
    {
      label: "Pending Requests",
      href: "/dashboard/admin/listings?status=pending",
      badge: pendingCount,
    },
    { label: "All Orders", href: "/dashboard/admin/orders" },
    { label: "Payments", href: "/dashboard/admin/transactions" },
  ];
}

const linkStyle =
  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-stone-100 dark:hover:bg-stone-800";

// ======================================
// SEARCH FORM
// ======================================

function SearchForm({
  mobile = false,
  search,
  setSearch,
  onSubmit,
}: SearchFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      role="search"
      className={`flex items-center rounded-xl border border-stone-200 bg-white transition focus-within:border-amber-600 focus-within:ring-2 focus-within:ring-amber-600/10 dark:border-stone-700 dark:bg-stone-900 ${
        mobile
          ? "mb-5 w-full px-3"
          : "hidden min-w-0 max-w-[210px] flex-1 px-3 lg:flex"
      }`}
    >
      <Search size={17} className="shrink-0 text-stone-400" />

      <input
        type="search"
        aria-label="Search listings"
        placeholder={mobile ? "Search products..." : "Find something..."}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="w-full min-w-0 bg-transparent px-2 py-2.5 text-sm text-stone-800 outline-none placeholder:text-stone-400 dark:text-stone-100"
      />

      <button
        type="submit"
        aria-label="Submit search"
        className="rounded-lg p-1.5 text-amber-700 transition hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-stone-800"
      >
        <ArrowRight size={17} />
      </button>
    </form>
  );
}

// ======================================
// ACCOUNT LINKS
// ======================================

function AccountLinks({
  user,
  dashboardHref,
  pendingCount,
  closeMenus,
  handleLogout,
  loggingOut,
}: AccountLinksProps) {
  const role = user.role || "user";

  return (
    <>
      <Link href={dashboardHref} onClick={closeMenus} className={linkStyle}>
        <LayoutDashboard
          size={17}
          className="text-amber-700 dark:text-amber-400"
        />
        {role === "admin"
          ? "Admin Dashboard"
          : role === "seller"
            ? "Sales Overview"
            : "Buyer Dashboard"}
      </Link>

      {role === "seller" && (
        <>
          <Link
            href="/dashboard/seller/listings/create"
            onClick={closeMenus}
            className={linkStyle}
          >
            <PlusCircle
              size={17}
              className="text-amber-700 dark:text-amber-400"
            />
            Sell an Item
          </Link>

          <Link
            href="/dashboard/seller/listings"
            onClick={closeMenus}
            className={linkStyle}
          >
            <Package
              size={17}
              className="text-amber-700 dark:text-amber-400"
            />
            My Listings
          </Link>

          <Link
            href="/dashboard/seller/sales"
            onClick={closeMenus}
            className={linkStyle}
          >
            <ShoppingBag
              size={17}
              className="text-amber-700 dark:text-amber-400"
            />
            Orders Received
          </Link>
        </>
      )}

      {role === "user" && (
        <>
          <Link
            href="/dashboard/user/orders"
            onClick={closeMenus}
            className={linkStyle}
          >
            <ShoppingBag
              size={17}
              className="text-amber-700 dark:text-amber-400"
            />
            My Purchases
          </Link>

          <Link
            href="/dashboard/user/wishlist"
            onClick={closeMenus}
            className={linkStyle}
          >
            <Heart
              size={17}
              className="text-amber-700 dark:text-amber-400"
            />
            Favorites
          </Link>
        </>
      )}

      {role === "admin" && (
        <>
          <Link
            href="/dashboard/admin/listings?status=pending"
            onClick={closeMenus}
            className={linkStyle}
          >
            <ClipboardList
              size={17}
              className="text-amber-700 dark:text-amber-400"
            />

            <span className="flex-1">Pending Requests</span>

            <span className="rounded-full bg-amber-700 px-2 py-0.5 text-[11px] font-bold text-white">
              {pendingCount}
            </span>
          </Link>

          <Link
            href="/dashboard/admin/users"
            onClick={closeMenus}
            className={linkStyle}
          >
            <Users
              size={17}
              className="text-amber-700 dark:text-amber-400"
            />
            Manage Users
          </Link>

          <Link
            href="/dashboard/admin/transactions"
            onClick={closeMenus}
            className={linkStyle}
          >
            <Store
              size={17}
              className="text-amber-700 dark:text-amber-400"
            />
            Payments
          </Link>
        </>
      )}

      <Link
        href={
          role === "admin"
            ? "/dashboard/admin/sellers?status=pending"
            : "/dashboard/user/notifications"
        }
        onClick={closeMenus}
        className={linkStyle}
      >
        <Bell size={17} className="text-amber-700 dark:text-amber-400" />
        Notifications
      </Link>

      <Link
        href={
          role === "seller"
            ? "/dashboard/seller/profile"
            : role === "admin"
              ? "/dashboard/admin"
              : "/dashboard/user/profile"
        }
        onClick={closeMenus}
        className={linkStyle}
      >
        <Settings size={17} className="text-amber-700 dark:text-amber-400" />
        Profile Settings
      </Link>

      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        className={`${linkStyle} w-full text-left text-red-600 disabled:opacity-50 dark:text-red-400`}
      >
        <LogOut size={17} />
        {loggingOut ? "Logging out..." : "Logout"}
      </button>
    </>
  );
}

// ======================================
// THEME TOGGLE
// ======================================

type ThemeToggleProps = {
  dark: boolean;
  toggleTheme: () => void;
  mobile?: boolean;
};

function ThemeToggle({
  dark,
  toggleTheme,
  mobile = false,
}: ThemeToggleProps) {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className={`h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white transition hover:border-amber-500 hover:text-amber-700 dark:border-stone-700 dark:bg-stone-900 dark:hover:text-amber-400 ${
        mobile ? "flex md:hidden" : "hidden md:flex"
      }`}
    >
      {dark ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}

// ======================================
// MAIN NAVBAR
// ======================================

export default function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const { data: session, isPending } = useSession();
  const { dark, toggleTheme } = useTheme();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const user = session?.user as unknown as NavbarUser | undefined;
  const role = user?.role;
  const isAdmin = role === "admin";
  const pendingCount = useAdminPendingCount(isAdmin);

  const avatar = user?.profileImage || user?.image || undefined;

  const dashboardHref =
    role === "admin"
      ? "/dashboard/admin"
      : role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/user";

  const navigation: NavLinkItem[] = !user
    ? guestNavigation
    : role === "admin"
      ? getAdminNavigation(pendingCount)
      : role === "seller"
        ? sellerNavigation
        : buyerNavigation;

  const closeMenus = () => {
    setMobileOpen(false);
    setProfileOpen(false);
  };

  const isActive = (href: string) => {
    const [basePath, query] = href.split("?");

    if (query) {
      return (
        pathname === basePath &&
        searchParams.toString() === query
      );
    }

    if (basePath === "/") {
      return pathname === "/";
    }

    if (
      basePath === "/dashboard/admin/listings" &&
      searchParams.get("status") === "pending"
    ) {
      return false;
    }

    return (
      pathname === basePath ||
      pathname.startsWith(`${basePath}/`)
    );
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = search.trim();

    router.push(
      query
        ? `/listings?search=${encodeURIComponent(query)}`
        : "/listings",
    );

    setSearch("");
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const result = await signOut();

      if (result.error) {
        throw new Error(result.error.message);
      }

      closeMenus();
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-stone-200 bg-[#F8F6F1]/95 text-stone-800 shadow-sm backdrop-blur-xl dark:border-stone-800 dark:bg-stone-950/95 dark:text-stone-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* NAVBAR HEIGHT UNCHANGED */}
        <div className="flex h-[76px] items-center justify-between gap-3">

          {/* LOGO - INCREASED SIZE ONLY */}
          <Link
            href="/"
            onClick={closeMenus}
            aria-label="Bechedaw.com home"
            className="flex min-w-0 shrink-0 items-center transition hover:opacity-90"
          >
            <Image
              src={logo}
              alt="Bechedaw.com Logo"
              priority
              sizes="(max-width: 640px) 100px, (max-width: 1024px) 120px, 140px"
              className="h-[66px] w-auto max-w-[120px] object-contain sm:h-[70px] sm:max-w-[145px] lg:h-[74px] lg:max-w-[165px]"
            />
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-3.5 xl:flex"
          >
            {navigation.map((item) =>
              item.highlight ? (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#D96C4F] px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#BF553A] dark:bg-[#F08A70] dark:text-[#18222F] dark:hover:bg-[#FFAB91]"
                >
                  <PlusCircle size={15} />
                  {item.label}
                </Link>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold transition ${
                    isActive(item.href)
                      ? "text-[#D96C4F] dark:text-[#F08A70]"
                      : "text-[#18222F]/80 hover:text-[#D96C4F] dark:text-stone-300 dark:hover:text-[#F08A70]"
                  }`}
                >
                  <span>{item.label}</span>

                  {typeof item.badge === "number" && (
                    <span
                      aria-label={`${item.badge} pending requests`}
                      className="rounded-full bg-amber-700 px-2 py-0.5 text-[11px] font-bold text-white dark:bg-amber-500 dark:text-stone-950"
                    >
                      ({item.badge})
                    </span>
                  )}
                </Link>
              ),
            )}
          </nav>

          {/* DESKTOP SEARCH */}
          {role !== "admin" && (
            <SearchForm
              search={search}
              setSearch={setSearch}
              onSubmit={handleSearch}
            />
          )}

          {/* DESKTOP THEME TOGGLE */}
          <ThemeToggle
            dark={dark}
            toggleTheme={toggleTheme}
          />

          {/* DESKTOP ACCOUNT */}
          <div className="hidden shrink-0 items-center gap-3 md:flex">
            {isPending ? (
              <div className="h-10 w-24 animate-pulse rounded-xl bg-stone-200 dark:bg-stone-800" />
            ) : user ? (
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={profileOpen}
                  aria-label="Open account menu"
                  onClick={() =>
                    setProfileOpen((previous) => !previous)
                  }
                  className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white p-1.5 pr-3 transition hover:border-amber-500 dark:border-stone-700 dark:bg-stone-900"
                >
                  <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-amber-100 text-sm font-bold text-amber-800 dark:bg-stone-700 dark:text-amber-300">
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
                    className={`text-stone-500 transition-transform ${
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

                    <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl shadow-black/10 dark:border-stone-700 dark:bg-stone-900">
                      <div className="border-b border-stone-100 bg-stone-50 p-4 dark:border-stone-800 dark:bg-stone-950">
                        <p className="truncate text-sm font-bold">
                          {user.name || "Bechedaw Member"}
                        </p>

                        <p className="mt-1 truncate text-xs text-stone-500">
                          {user.email}
                        </p>

                        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold capitalize text-amber-800 dark:bg-stone-800 dark:text-amber-300">
                          {role === "admin" ? (
                            <ShieldCheck size={12} />
                          ) : role === "seller" ? (
                            <Store size={12} />
                          ) : (
                            <UserRound size={12} />
                          )}

                          {role === "user" ? "Buyer" : role || "Buyer"}
                        </span>
                      </div>

                      <div className="p-2">
                        <AccountLinks
                          user={user}
                          dashboardHref={dashboardHref}
                          pendingCount={pendingCount}
                          closeMenus={closeMenus}
                          handleLogout={handleLogout}
                          loggingOut={loggingOut}
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/signin"
                  className="whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-600 transition hover:text-amber-700 dark:text-stone-300 dark:hover:text-amber-400"
                >
                  Login
                </Link>

                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-[#18222F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#D96C4F] dark:bg-[#F08A70] dark:text-[#18222F] dark:hover:bg-[#FFAB91]"
                >
                  Join Bechedaw
                  <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>

          {/* MOBILE THEME + MENU BUTTONS */}
          <div className="ml-auto flex shrink-0 items-center justify-end gap-2 md:hidden">
            <ThemeToggle
              dark={dark}
              toggleTheme={toggleTheme}
              mobile
            />

            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() =>
                setMobileOpen((previous) => !previous)
              }
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white transition hover:border-amber-500 dark:border-stone-700 dark:bg-stone-900"
            >
              {mobileOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}
        {mobileOpen && (
          <div className="border-t border-stone-200 py-5 dark:border-stone-800 md:hidden">
            {role !== "admin" && (
              <SearchForm
                mobile
                search={search}
                setSearch={setSearch}
                onSubmit={handleSearch}
              />
            )}

            <nav
              aria-label="Mobile navigation"
              className="space-y-1"
            >
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    item.highlight
                      ? "bg-amber-700 text-white hover:bg-amber-800"
                      : isActive(item.href)
                        ? "bg-amber-100 text-amber-800 dark:bg-stone-800 dark:text-amber-300"
                        : "text-stone-600 hover:bg-white dark:text-stone-300 dark:hover:bg-stone-900"
                  }`}
                >
                  <span>{item.label}</span>

                  {typeof item.badge === "number" && (
                    <span className="rounded-full bg-amber-700 px-2 py-0.5 text-[11px] font-bold text-white">
                      ({item.badge})
                    </span>
                  )}
                </Link>
              ))}
            </nav>

            <div className="my-4 border-t border-stone-200 dark:border-stone-800" />

            {isPending ? (
              <div className="h-10 animate-pulse rounded-xl bg-stone-200 dark:bg-stone-800" />
            ) : user ? (
              <>
                <div className="mb-4 flex items-center gap-3 px-3">
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-amber-100 font-bold text-amber-800 dark:bg-stone-800 dark:text-amber-300">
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

                    <p className="truncate text-xs text-stone-500">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <AccountLinks
                    user={user}
                    dashboardHref={dashboardHref}
                    pendingCount={pendingCount}
                    closeMenus={closeMenus}
                    handleLogout={handleLogout}
                    loggingOut={loggingOut}
                  />
                </div>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/signin"
                  onClick={closeMenus}
                  className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-center text-sm font-semibold dark:border-stone-700 dark:bg-stone-900"
                >
                  Login
                </Link>

                <Link
                  href="/signup"
                  onClick={closeMenus}
                  className="flex items-center justify-center gap-2 rounded-xl bg-stone-800 px-4 py-3 text-sm font-semibold text-white dark:bg-amber-100 dark:text-stone-900"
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
