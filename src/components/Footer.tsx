"use client";

import Link from "next/link";
import { useState } from "react";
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

  const currentYear = new Date().getFullYear();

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
    <footer className="relative overflow-hidden border-t border-[#E8E2D9] bg-[#F8F6F1] text-[#292D2A]">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[#E5A85D]/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Newsletter section */}
        <div className="border-b border-[#E5DED3] py-12 md:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E6D7BE] bg-white px-3 py-1.5 text-xs font-semibold text-[#96652F]">
                <Sparkles size={14} />
                THE SMARTER WAY TO SHOP
              </div>

              <h2 className="max-w-xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
                Good finds.{" "}
                <span className="text-[#B96F2C]">Better prices.</span>
                <br />
                Less waste.
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-[#74766F] sm:text-base">
                Discover pre-loved treasures, find great local deals, and give
                your unused items a second life with Bechedaw.com.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8E0D4] bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-5 flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F8EBDD] text-[#A7662D]">
                  <Mail size={21} />
                </div>

                <div>
                  <h3 className="text-lg font-bold">
                    A little good news in your inbox
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[#777970]">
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
                  className="min-w-0 flex-1 rounded-xl border border-[#E5E2DB] bg-[#FBFAF7] px-4 py-3 text-sm outline-none transition placeholder:text-[#A2A39B] focus:border-[#B96F2C] focus:ring-2 focus:ring-[#B96F2C]/10"
                />

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#292D2A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#B96F2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B96F2C] focus-visible:ring-offset-2"
                >
                  Subscribe
                  <ArrowRight size={16} />
                </button>
              </form>

              {subscribed ? (
                <p
                  role="status"
                  className="mt-3 text-xs font-medium text-green-700"
                >
                  Thanks for your interest! Newsletter signup is a UI demo and
                  has not been saved.
                </p>
              ) : (
                <p className="mt-3 text-xs text-[#898A82]">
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
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#292D2A] text-[#F2C58D] transition group-hover:bg-[#B96F2C]">
                <Recycle size={27} strokeWidth={1.8} />
              </span>

              <span className="text-2xl font-extrabold tracking-tight text-[#292D2A]">
                bechedaw
                <span className="text-[#B96F2C]">.com</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-[#74766F]">
              Your neighborhood marketplace for pre-loved treasures. Buy
              smarter, sell what you no longer need, and help good things find
              a new home.
            </p>

            <div className="mt-5 flex items-center gap-2 text-sm text-[#62665E]">
              <MapPin size={17} className="shrink-0 text-[#B96F2C]" />
              <span>Connecting communities across Bangladesh</span>
            </div>

            {/* Trust highlights */}
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DED3] bg-white px-3 py-2 text-xs font-medium text-[#62665E]">
                <BadgeCheck size={15} className="text-[#548263]" />
                Seller verification
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DED3] bg-white px-3 py-2 text-xs font-medium text-[#62665E]">
                <ShieldCheck size={15} className="text-[#548263]" />
                Moderated listings
              </span>
            </div>
          </div>

          {/* Marketplace */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-[#292D2A]">
              Explore Marketplace
            </h3>

            <ul className="mt-5 space-y-3.5">
              {marketplaceLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-[#74766F] transition hover:text-[#B96F2C]"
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
            <h3 className="text-sm font-bold tracking-wide text-[#292D2A]">
              Your Account
            </h3>

            <ul className="mt-5 space-y-3.5">
              {accountLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-[#74766F] transition hover:text-[#B96F2C]"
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
            <h3 className="text-sm font-bold tracking-wide text-[#292D2A]">
              Help & Support
            </h3>

            <ul className="mt-5 space-y-3.5">
              {supportLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-[#74766F] transition hover:text-[#B96F2C]"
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
              <h4