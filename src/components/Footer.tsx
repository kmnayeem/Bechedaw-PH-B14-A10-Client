"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Heart,
  Mail,
  MapPin,
  Recycle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SiFacebook, SiInstagram, SiX, SiYoutube } from "react-icons/si";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const [currentYear, setCurrentYear] = useState<number | string>("");
  useEffect(() => { setCurrentYear(new Date().getFullYear()); }, []);

  const marketplaceLinks = [
    { label: "Browse Listings", href: "/listings" },
    { label: "Categories", href: "/categories" },
    { label: "Featured Items", href: "/listings?featured=true" },
    { label: "Recently Added", href: "/listings?sort=newest" },
  ];

  const accountLinks = [
    { label: "My Dashboard", href: "/dashboard/user" },
    { label: "My Orders", href: "/dashboard/user/orders" },
    { label: "My Wishlist", href: "/dashboard/user/wishlist" },
    { label: "Start Selling", href: "/dashboard/user/become-seller" },
  ];

  const supportLinks = [
    { label: "About Us", href: "/about" },
    { label: "Contact Us", href: "/contact" },
    { label: "Help Center", href: "/help" },
    { label: "Safety Guidelines", href: "/safety" },
  ];

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return;
    }

    // Newsletter UI only. Connect your backend when ready.
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="relative overflow-hidden border-t border-[#E8E2D9] bg-[#F8F6F1] text-[#292D2A] dark:border-[#39362F] dark:bg-[#171714] dark:text-[#F5F2EB]">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[#E5A85D]/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Newsletter section */}
        <div className="border-b border-[#E5DED3] py-12 dark:border-[#39362F] md:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E6D7BE] bg-white px-3 py-1.5 text-xs font-semibold text-[#96652F] dark:border-[#39362F] dark:bg-[#211F1B] dark:text-[#E6A15D]">
                <Sparkles size={14} />
                THE SMARTER WAY TO SHOP
              </div>

              <h2 className="max-w-xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
                Good finds.{" "}
                <span className="text-[#B96F2C] dark:text-[#E6A15D]">Better prices.</span>
                <br />
                Less waste.
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-[#74766F] dark:text-[#AAA69B] sm:text-base">
                Discover pre-loved treasures, find great local deals, and give
                your unused items a second life with Bechedaw.com.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8E0D4] bg-white p-5 shadow-sm dark:border-[#39362F] dark:bg-[#211F1B] sm:p-7">
              <div className="mb-5 flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F8EBDD] text-[#A7662D] dark:bg-[#39362F] dark:text-[#E6A15D]">
                  <Mail size={21} />
                </div>

                <div>
                  <h3 className="text-lg font-bold">
                    A little good news in your inbox
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[#777970] dark:text-[#AAA69B]">
                    Get marketplace updates, smart shopping tips, and
                    community highlights.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSubscribe}
                className="flex flex-col gap-3 sm:flex-row"
              >
                <label htmlFor="footer-email" className="sr-only">
                  Email address
                </label>

                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSubscribed(false);
                  }}
                  placeholder="Enter your email address"
                  required
                  className="min-w-0 flex-1 rounded-xl border border-[#E5E2DB] bg-[#FBFAF7] px-4 py-3 text-sm outline-none transition placeholder:text-[#A2A39B] focus:border-[#B96F2C] focus:ring-2 focus:ring-[#B96F2C]/10 dark:border-[#39362F] dark:bg-[#171714] dark:text-[#F5F2EB] dark:placeholder:text-[#8A877F] dark:focus:border-[#E6A15D] dark:focus:ring-[#E6A15D]/10"
                />

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#292D2A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#B96F2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B96F2C] focus-visible:ring-offset-2 dark:bg-[#E6A15D] dark:text-[#211A17] dark:hover:bg-[#F2C58D] dark:focus-visible:ring-[#E6A15D]"
                >
                  Subscribe
                  <ArrowRight size={16} />
                </button>
              </form>

              {subscribed ? (
                <p
                  role="status"
                  className="mt-3 text-xs font-medium text-green-700 dark:text-green-400"
                >
                  Thanks for your interest! Newsletter signup is a UI demo and
                  has not been saved.
                </p>
              ) : (
                <p className="mt-3 text-xs text-[#898A82] dark:text-[#AAA69B]">
                  No spam. Just good finds and useful updates.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Main footer */}
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.45fr_1fr_1fr_1fr] lg:gap-12 lg:py-14">
          {/* Brand */}
          <div>
            <Link
              href="/"
              aria-label="Bechedaw.com home"
              className="group inline-flex items-center gap-3"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#292D2A] text-[#F2C58D] transition group-hover:bg-[#B96F2C] dark:bg-[#F2C58D] dark:text-[#211A17] dark:group-hover:bg-[#E6A15D]">
                <Recycle size={27} strokeWidth={1.8} />
              </span>

              <span className="text-2xl font-extrabold tracking-tight text-[#292D2A] dark:text-[#F5F2EB]">
                bechedaw
                <span className="text-[#B96F2C] dark:text-[#E6A15D]">.com</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-[#74766F] dark:text-[#AAA69B]">
              Your neighborhood marketplace for pre-loved treasures. Buy
              smarter, sell what you no longer need, and help good things find
              a new home.
            </p>

            <div className="mt-5 flex items-center gap-2 text-sm text-[#62665E] dark:text-[#C9C5BB]">
              <MapPin size={17} className="shrink-0 text-[#B96F2C] dark:text-[#E6A15D]" />
              <span>Connecting communities across Bangladesh</span>
            </div>

            {/* Trust highlights */}
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DED3] bg-white px-3 py-2 text-xs font-medium text-[#62665E] dark:border-[#39362F] dark:bg-[#211F1B] dark:text-[#C9C5BB]">
                <BadgeCheck size={15} className="text-[#548263] dark:text-emerald-400" />
                Seller verification
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DED3] bg-white px-3 py-2 text-xs font-medium text-[#62665E] dark:border-[#39362F] dark:bg-[#211F1B] dark:text-[#C9C5BB]">
                <ShieldCheck size={15} className="text-[#548263] dark:text-emerald-400" />
                Moderated listings
              </span>
            </div>
          </div>

          {/* Marketplace */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-[#292D2A] dark:text-[#F5F2EB]">
              Explore Marketplace
            </h3>

            <ul className="mt-5 space-y-3.5">
              {marketplaceLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-[#74766F] dark:text-[#AAA69B] transition hover:text-[#B96F2C] dark:hover:text-[#E6A15D]"
                  >
                    {link.label}
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-[#292D2A] dark:text-[#F5F2EB]">
              Your Account
            </h3>

            <ul className="mt-5 space-y-3.5">
              {accountLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-[#74766F] dark:text-[#AAA69B] transition hover:text-[#B96F2C] dark:hover:text-[#E6A15D]"
                  >
                    {link.label}
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-[#292D2A] dark:text-[#F5F2EB]">
              Help & Support
            </h3>

            <ul className="mt-5 space-y-3.5">
              {supportLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-[#74766F] dark:text-[#AAA69B] transition hover:text-[#B96F2C] dark:hover:text-[#E6A15D]"
                  >
                    {link.label}
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-7">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8B8C83] dark:text-[#AAA69B]">
                Legal
              </h4>

              <div className="mt-3 flex flex-col items-start gap-3">
                <Link
                  href="/terms"
                  className="text-sm text-[#74766F] dark:text-[#AAA69B] transition hover:text-[#B96F2C] dark:hover:text-[#E6A15D]"
                >
                  Terms & Conditions
                </Link>

                <Link
                  href="/privacy"
                  className="text-sm text-[#74766F] dark:text-[#AAA69B] transition hover:text-[#B96F2C] dark:hover:text-[#E6A15D]"
                >
                  Privacy Policy
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Selling CTA */}
        <div className="mb-10 flex flex-col gap-5 rounded-2xl bg-[#292D2A] p-6 text-white dark:border dark:border-[#39362F] dark:bg-[#211F1B] sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#F2C58D]">
              <Heart size={23} />
            </div>

            <div>
              <h3 className="text-lg font-bold">
                Something you no longer need?
              </h3>
              <p className="mt-1 max-w-xl text-sm leading-6 text-white/65">
                Give it a second life. Join our community and turn unused
                belongings into someone else&apos;s next favorite find.
              </p>
            </div>
          </div>

          <Link
            href="/signup"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F2C58D] px-5 py-3 text-sm font-bold text-[#292D2A] transition hover:bg-white"
          >
            Start Selling
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-5 border-t border-[#E5DED3] py-7 dark:border-[#39362F] sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-xs leading-6 text-[#85867E] dark:text-[#AAA69B] sm:text-left sm:text-sm">
            © {currentYear} Bechedaw.com. All rights reserved.
          </p>

          <div className="flex items-center justify-center gap-3">
            <span className="mr-1 text-xs font-medium text-[#85867E] dark:text-[#AAA69B]">
              Follow our community
            </span>

            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DED3] bg-white text-[#62665E] transition dark:border-[#39362F] dark:bg-[#211F1B] dark:text-[#C9C5BB] hover:border-[#292D2A] hover:bg-[#292D2A] hover:text-white dark:hover:border-[#E6A15D] dark:hover:bg-[#E6A15D] dark:hover:text-[#211A17]"
            >
              <SiFacebook size={15} />
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DED3] bg-white text-[#62665E] transition dark:border-[#39362F] dark:bg-[#211F1B] dark:text-[#C9C5BB] hover:border-[#B96F2C] hover:bg-[#B96F2C] hover:text-white dark:hover:border-[#E6A15D] dark:hover:bg-[#E6A15D] dark:hover:text-[#211A17]"
            >
              <SiInstagram size={15} />
            </a>

            <a
              href="https://x.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DED3] bg-white text-[#62665E] transition dark:border-[#39362F] dark:bg-[#211F1B] dark:text-[#C9C5BB] hover:border-[#292D2A] hover:bg-[#292D2A] hover:text-white dark:hover:border-[#F5F2EB] dark:hover:bg-[#F5F2EB] dark:hover:text-[#171714]"
            >
              <SiX size={14} />
            </a>

            <a
              href="https://www.youtube.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DED3] bg-white text-[#62665E] transition dark:border-[#39362F] dark:bg-[#211F1B] dark:text-[#C9C5BB] hover:border-red-600 hover:bg-red-600 hover:text-white dark:hover:border-red-500 dark:hover:bg-red-500"
            >
              <SiYoutube size={16} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
