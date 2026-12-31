"use client";

import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  Eye,
  EyeOff,
  ArrowRight,
  Mail,
  Lock,
} from "lucide-react";

import signBackground from "@/assets/for_sign_in_page.jpg";
import { getSafeReturnPath, signIn } from "@/lib/auth-client";
import { dashboardHref, getMe } from "@/lib/api";

function SignInForm() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get("error") === "auth_required") {
      toast.error("Please sign in to continue.", {
        id: "auth-required",
        duration: 1500,
      });

      router.replace("/signin");
    }
  }, [searchParams, router]);

  const handleSubmit = async (
    e: React.SyntheticEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (isLoading) return;

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    try {
      setIsLoading(true);

      const { error } = await signIn.email({
        email,
        password,
        callbackURL: "/",
      });

      if (error) {
        toast.error(error.message || "Sign in failed.", {
          id: "signin-error",
        });
        return;
      }

      toast.success("Successfully signed in!", {
        id: "signin-success",
      });

      const rawCallback =
        searchParams.get("callbackUrl") || searchParams.get("callbackURL");
      const safeCallback = getSafeReturnPath(rawCallback, "");
      if (safeCallback) {
        router.push(safeCallback);
      } else {
        try {
          const me = await getMe();
          router.push(dashboardHref(me.user));
        } catch {
          router.push("/");
        }
      }
      router.refresh();
    } catch (error) {
      console.error("Email Sign In Error:", error);

      toast.error("Unable to sign in. Please try again.", {
        id: "signin-error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (isGoogleLoading) return;

    try {
      setIsGoogleLoading(true);

      const origin = window.location.origin;
      const rawCallback =
        searchParams.get("callbackUrl") || searchParams.get("callbackURL");
      const returnPath = getSafeReturnPath(
        rawCallback,
        pathname || "/signin"
      );

      const { error } = await signIn.social({
        provider: "google",
        callbackURL: `${origin}${returnPath}`,
        errorCallbackURL: `${origin}${pathname || "/signin"}`,
      });

      if (error) {
        toast.error(error.message || "Google sign in failed.", {
          id: "google-signin-error",
        });

        setIsGoogleLoading(false);
      }
    } catch (error) {
      console.error("Google Sign In Error:", error);

      toast.error(
        "Unable to sign in with Google. Please try again.",
        { id: "google-signin-error" }
      );

      setIsGoogleLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFF7ED] px-4 py-6 text-[#302521] transition-colors dark:bg-[#211A17] dark:text-[#FFF7ED] sm:px-6 lg:px-8">
      {/* Main Split-Screen Container */}
      <section className="grid w-full max-w-[1100px] grid-cols-1 overflow-hidden bg-white shadow-[0_20px_60px_rgba(48,37,33,0.12)] dark:bg-[#302521] md:min-h-[620px] md:grid-cols-2 lg:min-h-[660px]">
        {/* Left: Login Form */}
        <div className="flex items-center justify-center px-6 py-10 sm:px-12 md:px-8 lg:px-14 lg:py-14">
          <div className="w-full max-w-[390px]">
            {/* Heading */}
            <div className="mb-7">
              <h1 className="text-3xl font-bold tracking-tight text-[#302521] dark:text-[#FFF7ED] sm:text-[34px]">
                Login
              </h1>

              <p className="mt-2 text-sm text-[#75645B] dark:text-[#D1BFB5]">
                Welcome back! Sign in to your account.
              </p>
            </div>

            {/* Form Card */}
            <div className="rounded-xl border border-[#F0ECE8] bg-white p-5 shadow-[0_2px_12px_rgba(48,37,33,0.04)] dark:border-[#51403A] dark:bg-[#302521] sm:p-7">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-xs font-semibold text-[#302521] dark:text-[#FFF7ED]"
                  >
                    Email
                  </label>

                  <div className="flex h-[46px] items-center rounded-lg border border-[#E8D5C4] bg-white px-3 transition focus-within:border-[#D96C4F] focus-within:ring-2 focus-within:ring-[#D96C4F]/15 dark:border-[#51403A] dark:bg-[#211A17]">
                    <Mail
                      size={17}
                      className="mr-2.5 shrink-0 text-[#9B8A7D]"
                    />

                    <input
                      id="email"
                      type="email"
                      name="email"
                      placeholder="Type your email"
                      autoComplete="email"
                      required
                      className="h-full w-full bg-transparent text-sm text-[#302521] outline-none placeholder:text-[#A99B91] dark:text-[#FFF7ED] dark:placeholder:text-[#9D8B81]"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-xs font-semibold text-[#302521] dark:text-[#FFF7ED]"
                  >
                    Password
                  </label>

                  <div className="flex h-[46px] items-center rounded-lg border border-[#E8D5C4] bg-white px-3 transition focus-within:border-[#D96C4F] focus-within:ring-2 focus-within:ring-[#D96C4F]/15 dark:border-[#51403A] dark:bg-[#211A17]">
                    <Lock
                      size={17}
                      className="mr-2.5 shrink-0 text-[#9B8A7D]"
                    />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Type your password"
                      autoComplete="current-password"
                      required
                      className="h-full w-full bg-transparent text-sm text-[#302521] outline-none placeholder:text-[#A99B91] dark:text-[#FFF7ED] dark:placeholder:text-[#9D8B81]"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((previous) => !previous)
                      }
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      className="ml-2 shrink-0 text-[#9B8A7D] transition hover:text-[#D96C4F]"
                    >
                      {showPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Remember Me and Forgot Password */}
                <div className="flex items-center justify-between gap-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-[#75645B] dark:text-[#D1BFB5]">
                    <input
                      type="checkbox"
                      name="rememberMe"
                      className="h-3.5 w-3.5 accent-[#D96C4F]"
                    />
                    Remember me
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-[#75645B] transition hover:text-[#B94D36] hover:underline dark:text-[#D1BFB5] dark:hover:text-[#F08A70]"
                  >
                    Forgot password?
                  </Link>
                </div>

                {/* Sign In Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#D96C4F] px-4 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-[#B94D36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96C4F] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#F08A70] dark:text-[#211A17] dark:hover:bg-[#FFAB91]"
                >
                  {isLoading ? "Signing in..." : "Log in"}

                  {!isLoading && <ArrowRight size={16} />}
                </button>
              </form>

              {/* Divider */}
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#EEE5DD] dark:bg-[#51403A]" />

                <span className="text-xs text-[#75645B] dark:text-[#D1BFB5]">
                  Or
                </span>

                <div className="h-px flex-1 bg-[#EEE5DD] dark:bg-[#51403A]" />
              </div>

              {/* Google Sign In */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isGoogleLoading}
                className="flex h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-[#E8D5C4] bg-[#F5EFE5] px-4 text-sm font-medium text-[#302521] transition hover:bg-[#EDE2D3] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#51403A] dark:bg-[#211A17] dark:text-[#FFF7ED] dark:hover:bg-[#3A2D27]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[18px] w-[18px] shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>

                {isGoogleLoading
                  ? "Connecting to Google..."
                  : "Sign in with Google"}
              </button>

              {/* Signup Link */}
              <p className="mt-6 text-center text-xs text-[#75645B] dark:text-[#D1BFB5]">
                Don&apos;t have an account?{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-[#B94D36] underline-offset-4 transition hover:underline dark:text-[#F08A70]"
                >
                  Sign up
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Right: Lifestyle Image */}
        <div className="relative hidden min-h-[620px] overflow-hidden md:block lg:min-h-[660px]">
          <Image
            src={signBackground}
            alt="Warm, minimalist home interior"
            fill
            priority
            sizes="(max-width: 768px) 0px, 50vw"
            className="object-cover object-center"
          />
        </div>
      </section>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FFF7ED] text-sm text-[#302521] dark:bg-[#211A17] dark:text-[#FFF7ED]">
          Loading...
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}
