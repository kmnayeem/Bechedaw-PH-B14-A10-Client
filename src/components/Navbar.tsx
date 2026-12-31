
"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  ArrowRight,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Sun,
  UserRound,
  X,
} from "lucide-react";

import logo from "@/assets/A10_logo.png";
import { useSession, signOut } from "@/lib/auth-client";
import { useTheme } from "@/components/ThemeProvider";

// ======================================
// TYPES
// ======================================

type NavbarUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  profileImage?: string | null;
  role?: "admin" | "user" | "seller";
  sellerStatus?: "pending" | "approved" | "rejected";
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
  closeMenus: () => void;
  handleLogout: () => void;
  loggingOut: boolean;
};

// ======================================
// NAVIGATION
// ======================================

const navigation = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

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
          : "hidden min-w-0 max-w-[230px] flex-1 px-3 lg:flex"
      }`}
    >
      <Search
        size={17}
        className="shrink-0 text-stone-400"
      />

      <input
        type="search"
        aria-label="Search listings"
        placeholder={
          mobile ? "Search products..." : "Find something..."
        }
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="w-full min-w-0 bg-transparent px-2 py-3 text-sm text-stone-800 outline-none placeholder:text-stone-400 dark:text-stone-100"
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
  closeMenus,
  handleLogout,
  loggingOut,
}: AccountLinksProps) {
  return (
    <>
      {/* DASHBOARD */}

      <Link
        href={dashboardHref}
        onClick={closeMenus}
        className={linkStyle}
      >
        <LayoutDashboard
          size={17}
          className="text-amber-700 dark:text-amber-400"
        />
        Dashboard
      </Link>

      {/* MY LISTINGS */}

      {user.role === "seller" &&
        user.sellerStatus === "approved" && (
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
        )}

      {/* MY ORDERS */}

      {user.role !== "admin" && (
        <Link
          href={
            user.role === "seller"
              ? "/dashboard/seller/purchases"
              : "/dashboard/user/orders"
          }
          onClick={closeMenus}
          className={linkStyle}
        >
          <ShoppingBag
            size={17}
            className="text-amber-700 dark:text-amber-400"
          />
          My Orders
        </Link>
      )}

      {/* WISHLIST */}

      {user.role !== "admin" && (
        <Link
          href="/dashboard/user/wishlist"
          onClick={closeMenus}
          className={linkStyle}
        >
          <Heart
            size={17}
            className="text-amber-700 dark:text-amber-400"
          />
          My Wishlist
        </Link>
      )}

      {/* NOTIFICATIONS */}
      <Link
        href="/dashboard/user/notifications"
        onClick={closeMenus}
        className={linkStyle}
      >
        <Settings size={17} className="text-amber-700 dark:text-amber-400" />
        Notifications
      </Link>

      {/* PROFILE SETTINGS */}

      <Link
        href={
          user.role === "seller"
            ? "/dashboard/seller/profile"
            : user.role === "admin"
              ? "/dashboard/admin"
              : "/dashboard/user/profile"
        }
        onClick={closeMenus}
        className={linkStyle}
      >
        <Settings
          size={17}
          className="text-amber-700 dark:text-amber-400"
        />
        Profile Settings
      </Link>

      {/* LOGOUT */}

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
// MAIN NAVBAR
// ======================================

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = useSession();
  const { dark, toggleTheme } = useTheme();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const user = session?.user as unknown as
    | NavbarUser
    | undefined;

  const avatar = user?.profileImage || user?.image || undefined;

  // ======================================
  // DASHBOARD ROUTE
  // ======================================

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
        ? user.sellerStatus === "approved"
          ? "/dashboard/seller"
          : "/dashboard/seller/status"
        : "/dashboard/user";

  // ======================================
  // CLOSE MENUS
  // ======================================

  const closeMenus = () => {
    setMobileOpen(false);
    setProfileOpen(false);
  };

  // ======================================
  // ACTIVE NAVIGATION
  // ======================================

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  };

  // ======================================
  // SEARCH HANDLER
  // ======================================

  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const query = search.trim();

    router.push(
      query
        ? `/listings?search=${encodeURIComponent(query)}`
        : "/listings"
    );

    setSearch("");
    setMobileOpen(false);
  };

  // ======================================
  // LOGOUT HANDLER
  // ======================================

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

        <div className="flex min-h-[76px] items-center justify-between gap-3">

          {/* LOGO */}

          <Link
            href="/"
            onClick={closeMenus}
            aria-label="Bechedaw.com home"
            className="flex shrink-0 items-center transition hover:opacity-90"
          >
            <Image
              src={logo}
              alt="Bechedaw.com Logo"
              priority
              sizes="(max-width: 640px) 140px, 180px"
              className="h-11 w-auto object-contain sm:h-14"
            />
          </Link>

          {/* DESKTOP NAVIGATION */}

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-4 xl:flex"
          >
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-[13px] font-semibold transition ${
                  isActive(item.href)
                    ? "text-amber-700 dark:text-amber-400"
                    : "text-stone-600 hover:text-amber-700 dark:text-stone-300 dark:hover:text-amber-400"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* DESKTOP SEARCH */}

          <SearchForm
            search={search}
            setSearch={setSearch}
            onSubmit={handleSearch}
          />

          {/* THEME TOGGLE */}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              dark
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            title={dark ? "Light mode" : "Dark mode"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white transition hover:border-amber-500 hover:text-amber-700 dark:border-stone-700 dark:bg-stone-900 dark:hover:text-amber-400"
          >
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>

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
                  {/* PROFILE IMAGE */}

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
                      (
                        user.name ||
                        user.email ||
                        "U"
                      )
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

                {/* PROFILE DROPDOWN */}

                {profileOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Close account menu"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setProfileOpen(false)}
                    />

                    <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl shadow-black/10 dark:border-stone-700 dark:bg-stone-900">

                      {/* USER INFORMATION */}

                      <div className="border-b border-stone-100 bg-stone-50 p-4 dark:border-stone-800 dark:bg-stone-950">

                        <p className="truncate text-sm font-bold">
                          {user.name || "Bechedaw Member"}
                        </p>

                        <p className="mt-1 truncate text-xs text-stone-500">
                          {user.email}
                        </p>

                        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold capitalize text-amber-800 dark:bg-stone-800 dark:text-amber-300">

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

                      {/* ACCOUNT MENU */}

                      <div className="p-2">
                        <AccountLinks
                          user={user}
                          dashboardHref={dashboardHref}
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
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-stone-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-amber-700 dark:bg-amber-100 dark:text-stone-900 dark:hover:bg-amber-200"
                >
                  Join Bechedaw
                  <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            aria-label={
              mobileOpen ? "Close menu" : "Open menu"
            }
            aria-expanded={mobileOpen}
            onClick={() =>
              setMobileOpen((previous) => !previous)
            }
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white transition hover:border-amber-500 dark:border-stone-700 dark:bg-stone-900 md:hidden"
          >
            {mobileOpen ? (
              <X size={21} />
            ) : (
              <Menu size={21} />
            )}
          </button>
        </div>

        {/* MOBILE MENU */}

        {mobileOpen && (
          <div className="border-t border-stone-200 py-5 dark:border-stone-800 md:hidden">

            {/* MOBILE SEARCH */}

            <SearchForm
              mobile
              search={search}
              setSearch={setSearch}
              onSubmit={handleSearch}
            />

            {/* MOBILE NAVIGATION */}

            <nav
              aria-label="Mobile navigation"
              className="space-y-1"
            >
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  className={`block rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    isActive(item.href)
                      ? "bg-amber-100 text-amber-800 dark:bg-stone-800 dark:text-amber-300"
                      : "text-stone-600 hover:bg-white dark:text-stone-300 dark:hover:bg-stone-900"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="my-4 border-t border-stone-200 dark:border-stone-800" />

            {/* MOBILE ACCOUNT */}

            {isPending ? (
              <div className="h-10 animate-pulse rounded-xl bg-stone-200 dark:bg-stone-800" />
            ) : user ? (
              <>
                {/* MOBILE USER INFORMATION */}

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
                      (
                        user.name ||
                        user.email ||
                        "U"
                      )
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

                {/* MOBILE ACCOUNT LINKS */}

                <div className="space-y-1">
                  <AccountLinks
                    user={user}
                    dashboardHref={dashboardHref}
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
