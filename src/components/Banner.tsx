"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ShieldCheck,
  Search,
  Recycle,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";

import bannerImage from "@/assets/banner.jpg";

const Banner = () => {
  const { data: session } = useSession();
  const user = session?.user as { role?: string; sellerStatus?: string } | undefined;

  const sellCta = !user
    ? { href: "/signup", label: "Start Selling" }
    : user.role === "admin"
      ? { href: "/dashboard/admin", label: "Admin Dashboard" }
      : user.role === "seller"
        ? { href: "/dashboard/seller/listings/create", label: "Sell an Item" }
        : { href: "/listings", label: "Explore Products" };

  return (
    <section className="relative overflow-hidden bg-[#FFF7ED] text-[#302521] transition-colors duration-300 dark:bg-[#211A17] dark:text-[#FFF7ED]">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#D96C4F]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-24">
        {/* Left content */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="z-10"
        >
          {/* Small label */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D96C4F]/20 bg-white/80 px-4 py-2 text-sm font-semibold text-[#B6533C] shadow-sm dark:border-[#F08A70]/20 dark:bg-white/5 dark:text-[#F08A70]">
            <Recycle size={17} />
            Buy Smart. Sell Easy. Live Better.
          </div>

          {/* Heading */}
          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
            Give Your Things
            <br />
            <span className="text-[#D96C4F] dark:text-[#F08A70]">
              A Second Life.
            </span>
          </h1>

          {/* Description */}
          <p className="mt-6 max-w-xl text-base leading-8 text-[#75665E] sm:text-lg dark:text-[#D1C2B9]">
            Discover pre-loved treasures, find amazing deals, and turn unused
            items into extra cash. Buy and sell with confidence in a trusted
            community marketplace built for you.
          </p>

          {/* CTA buttons */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link
              href={sellCta.href}
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[#D96C4F] px-7 py-4 font-semibold text-white shadow-lg shadow-[#D96C4F]/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#BF553A] hover:shadow-xl"
            >
              {sellCta.label}
              <ArrowRight
                size={19}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/listings"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8C5B8] bg-white px-7 py-4 font-semibold text-[#302521] transition-all duration-300 hover:-translate-y-1 hover:border-[#D96C4F] hover:text-[#D96C4F] dark:border-[#66534A] dark:bg-[#302521] dark:text-[#FFF7ED] dark:hover:border-[#F08A70] dark:hover:text-[#F08A70]"
            >
              <Search size={19} />
              Explore Listings
            </Link>
          </div>

          {/* Trust indicators */}
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-4 border-t border-[#E8D9CE] pt-6 dark:border-[#493830]">
            <div className="flex items-center gap-2">
              <ShieldCheck
                size={22}
                className="shrink-0 text-[#D96C4F] dark:text-[#F08A70]"
              />
              <div>
                <p className="text-sm font-bold">Verified Sellers</p>
                <p className="text-xs text-[#75665E] dark:text-[#BFAFA5]">
                  Shop with confidence
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Recycle
                size={22}
                className="shrink-0 text-[#D96C4F] dark:text-[#F08A70]"
              />
              <div>
                <p className="text-sm font-bold">Sustainable Shopping</p>
                <p className="text-xs text-[#75665E] dark:text-[#BFAFA5]">
                  Give products new life
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.15 }}
          className="relative mx-auto w-full max-w-xl lg:max-w-none"
        >
          {/* Image frame */}
          <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] bg-[#EAD8C8] shadow-2xl shadow-[#302521]/15">
            <Image
              src={bannerImage}
              alt="Discover and shop quality pre-owned products on Bechedaw"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 hover:scale-105"
            />

            {/* Image overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#211A17]/40 via-transparent to-transparent" />

            {/* Image caption */}
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/30 bg-white/90 p-4 shadow-lg backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-6 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D96C4F]/10 text-[#D96C4F]">
                  <ShieldCheck size={26} />
                </div>

                <div className="min-w-0">
                  <p className="font-bold text-[#302521]">
                    A Marketplace You Can Trust
                  </p>
                  <p className="mt-1 text-sm text-[#75665E]">
                    Better deals. Trusted people. Less waste.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Floating badge */}
          <div className="absolute -left-3 top-6 rounded-2xl border border-[#E8D9CE] bg-white px-4 py-3 shadow-xl sm:-left-6 sm:top-10 sm:px-5">
            <p className="text-xs font-medium text-[#75665E]">
              Your community marketplace
            </p>
            <p className="mt-1 text-sm font-extrabold text-[#302521]">
              Buy More. Waste Less.
            </p>
          </div>

          {/* Decorative circle */}
          <div className="absolute -bottom-5 -right-3 -z-0 h-24 w-24 rounded-full border-[10px] border-[#D96C4F]/15 sm:-right-5 sm:h-32 sm:w-32" />
        </motion.div>
      </div>
    </section>
  );
};

export default Banner;
