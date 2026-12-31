"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  LockKeyhole,
  Mail,
  ShoppingBag,
  Store,
  UserRound,
  X,
} from "lucide-react";

import signBackground from "@/assets/for_sign_up_page.jpg";
import { getSafeReturnPath, signIn, signUp } from "@/lib/auth-client";

type AccountType = "user" | "seller";

function SignUpForm() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [accountType, setAccountType] = useState<AccountType>("user");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [password, setPassword] = useState("");

  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasMinLength = password.length >= 6;

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    ) {
      toast.error("Choose a JPG, PNG, or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isLoading) return;

    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();
    const confirmPassword = String(
      formData.get("confirmPassword") || ""
    );
    const businessName = String(
      formData.get("businessName") || ""
    ).trim();

    if (!name || !email) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (!hasUppercase || !hasLowercase || !hasMinLength) {
      toast.error(
        "Password needs 6+ characters with upper and lower case letters."
      );
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setIsLoading(true);

      const { error } = await signUp.email({
        name,
        email,
        password,
        callbackURL: "/signin",
        autoSignIn: false,
        role: accountType,
        ...(accountType === "seller" && businessName
          ? { businessName }
          : {}),
      } as Parameters<typeof signUp.email>[0]);

      if (error) {
        toast.error(error.message || "Registration failed.");
        return;
      }

      // Do not upload the profile photo here.
      // Auto sign-in is disabled, so an authenticated token
      // might not be available after registration.

      toast.success(
        accountType === "seller"
          ? "Seller account created! Please sign in to start selling."
          : "Account created successfully! Please sign in."
      );

      router.replace("/signin");
      router.refresh();
    } catch (error) {
      console.error("Signup error:", error);
      toast.error("Unable to create account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleGoogle() {
    if (isGoogleLoading) return;

    try {
      setIsGoogleLoading(true);

      const origin = window.location.origin;
      const rawCallback =
        searchParams.get("callbackUrl") || searchParams.get("callbackURL");
      const returnPath = getSafeReturnPath(
        rawCallback,
        pathname || "/signup"
      );

      const { error } = await signIn.social({
        provider: "google",
        callbackURL: `${origin}${returnPath}`,
        errorCallbackURL: `${origin}${pathname || "/signup"}`,
      });

      if (error) {
        toast.error(error.message || "Google sign up failed.");
        setIsGoogleLoading(false);
      }
    } catch (error) {
      console.error("Google signup error:", error);
      toast.error("Unable to connect to Google.");
      setIsGoogleLoading(false);
    }
  }

  const rules = [
    {
      valid: hasUppercase,
      label: "At least one uppercase letter (A-Z)",
    },
    {
      valid: hasLowercase,
      label: "At least one lowercase letter (a-z)",
    },
    {
      valid: hasMinLength,
      label: "Minimum 6 characters",
    },
  ];

  const field =
    "flex h-11 items-center rounded-lg border border-[#E8D5C4] bg-white px-3 focus-within:border-[#D96C4F] focus-within:ring-2 focus-within:ring-[#D96C4F]/15 dark:border-[#51403A] dark:bg-[#211A17]";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFF7ED] px-3 py-5 text-[#302521] transition-colors dark:bg-[#211A17] dark:text-[#FFF7ED] sm:px-6 sm:py-8 lg:px-8">
      <section className="grid w-full max-w-[1100px] grid-cols-1 overflow-hidden rounded-2xl bg-white shadow-[0_20px_60px_rgba(48,37,33,0.12)] dark:bg-[#302521] md:grid-cols-2">
        {/* Background section */}
        <div className="relative hidden min-h-[700px] overflow-hidden md:block lg:min-h-[760px]">
          <Image
            src={signBackground}
            alt="Pre-loved treasures ready for a second home"
            fill
            priority
            sizes="(max-width: 767px) 0px, 50vw"
            className="object-cover object-center"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/20" />

          <div className="absolute inset-x-0 bottom-0 p-8 text-white lg:p-12">
            <span className="mb-4 inline-block rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-medium backdrop-blur-sm">
              Welcome to Bechedaw.com
            </span>

            <h2 className="max-w-md text-3xl font-bold leading-tight lg:text-4xl">
              Good finds, better prices, less waste.
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-6 text-white/85">
              Buy pre-loved treasures from verified sellers, or list what
              you no longer need.
            </p>
          </div>
        </div>

        {/* Signup form section */}
        <div className="flex items-center justify-center px-5 py-8 sm:px-10 md:px-7 lg:px-12 lg:py-10">
          <div className="w-full max-w-[390px]">
            <div className="mb-6">
              <h1 className="text-3xl font-bold tracking-tight sm:text-[34px]">
                Create Account
              </h1>

              <p className="mt-2 text-sm text-[#75645B] dark:text-[#D1BFB5]">
                Join Bechedaw.com — buy, or sell with admin approval.
              </p>
            </div>

            <div className="rounded-xl border border-[#F0ECE8] bg-white p-5 shadow-[0_2px_12px_rgba(48,37,33,0.04)] dark:border-[#51403A] dark:bg-[#302521] sm:p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Full name */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Full Name
                  </label>

                  <div className={field}>
                    <UserRound
                      size={17}
                      className="mr-2.5 shrink-0 text-[#9B8A7D]"
                    />

                    <input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Your name"
                      autoComplete="name"
                      required
                      className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#A99B91]"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Email Address
                  </label>

                  <div className={field}>
                    <Mail
                      size={17}
                      className="mr-2.5 shrink-0 text-[#9B8A7D]"
                    />

                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="name@example.com"
                      autoComplete="email"
                      required
                      className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#A99B91]"
                    />
                  </div>
                </div>

                {/* Account type */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    I want to
                  </label>

                  <div
                    className="grid grid-cols-2 gap-2"
                    role="radiogroup"
                    aria-label="Account intent"
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={accountType === "user"}
                      onClick={() => setAccountType("user")}
                      className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                        accountType === "user"
                          ? "border-[#D96C4F] bg-[#FFF1E6] text-[#B94D36] dark:bg-stone-800"
                          : "border-[#E8D5C4] dark:border-[#51403A]"
                      }`}
                    >
                      <ShoppingBag size={16} />
                      Buy
                    </button>

                    <button
                      type="button"
                      role="radio"
                      aria-checked={accountType === "seller"}
                      onClick={() => setAccountType("seller")}
                      className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                        accountType === "seller"
                          ? "border-[#D96C4F] bg-[#FFF1E6] text-[#B94D36] dark:bg-stone-800"
                          : "border-[#E8D5C4] dark:border-[#51403A]"
                      }`}
                    >
                      <Store size={16} />
                      Sell
                    </button>
                  </div>

                  <p className="mt-1.5 text-[11px] text-[#75645B] dark:text-[#D1BFB5]">
                    {accountType === "seller"
                      ? "Seller accounts are active right away so you can list and sell products."
                      : "Buyer accounts are active right away."}
                  </p>
                </div>

                {/* Business name */}
                {accountType === "seller" && (
                  <div>
                    <label
                      htmlFor="businessName"
                      className="mb-1.5 block text-xs font-semibold"
                    >
                      Business / shop name{" "}
                      <span className="font-normal text-stone-400">
                        (optional)
                      </span>
                    </label>

                    <div className={field}>
                      <Store
                        size={17}
                        className="mr-2.5 shrink-0 text-[#9B8A7D]"
                      />

                      <input
                        id="businessName"
                        name="businessName"
                        type="text"
                        placeholder="e.g. Nayem's Electronics"
                        className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#A99B91]"
                      />
                    </div>
                  </div>
                )}

                {/* Profile photo */}
                <div>
                  <label
                    htmlFor="profilePhoto"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Profile Photo{" "}
                    <span className="font-normal text-stone-400">
                      (optional)
                    </span>
                  </label>

                  <label
                    htmlFor="profilePhoto"
                    className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-[#E8D5C4] bg-white px-3 py-2 hover:border-[#D96C4F] dark:border-[#51403A] dark:bg-[#211A17]"
                  >
                    {photoPreview ? (
                      <Image
                        src={photoPreview}
                        alt="Profile preview"
                        width={30}
                        height={30}
                        unoptimized
                        className="h-[30px] w-[30px] rounded-full object-cover"
                      />
                    ) : (
                      <ImagePlus
                        size={17}
                        className="shrink-0 text-[#9B8A7D]"
                      />
                    )}

                    <span className="min-w-0 truncate text-xs text-[#75645B] dark:text-[#D1BFB5]">
                      {photo?.name || "Choose profile photo"}
                    </span>

                    <input
                      id="profilePhoto"
                      name="profilePhoto"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhoto}
                      className="sr-only"
                    />
                  </label>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Password
                  </label>

                  <div className={field}>
                    <LockKeyhole
                      size={17}
                      className="mr-2.5 shrink-0 text-[#9B8A7D]"
                    />

                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#A99B91]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="ml-2 text-[#9B8A7D] hover:text-[#D96C4F]"
                    >
                      {showPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>

                  <div className="mt-2 space-y-1.5">
                    {rules.map((rule) => (
                      <p
                        key={rule.label}
                        className={`flex items-center gap-1.5 text-[11px] ${
                          rule.valid
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-[#75645B] dark:text-[#D1BFB5]"
                        }`}
                      >
                        {rule.valid ? (
                          <Check size={12} />
                        ) : (
                          <X size={12} />
                        )}
                        {rule.label}
                      </p>
                    ))}
                  </div>
                </div>

                {/* Confirm password */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Confirm Password
                  </label>

                  <div className={field}>
                    <LockKeyhole
                      size={17}
                      className="mr-2.5 shrink-0 text-[#9B8A7D]"
                    />

                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      required
                      className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#A99B91]"
                    />
                  </div>
                </div>

                {/* Register button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#D96C4F] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#B94D36] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? "Creating account..." : "Register"}

                  {!isLoading && <ArrowRight size={16} />}
                </button>
              </form>

              {/* Divider */}
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#EEE5DD] dark:bg-[#51403A]" />

                <span className="text-xs text-[#75645B] dark:text-[#D1BFB5]">
                  OR
                </span>

                <div className="h-px flex-1 bg-[#EEE5DD] dark:bg-[#51403A]" />
              </div>

              {/* Google signup */}
              <button
                type="button"
                onClick={handleGoogle}
                disabled={isGoogleLoading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E8D5C4] bg-[#F5EFE5] px-4 text-sm font-medium transition hover:bg-[#EDE2D3] disabled:opacity-60 dark:border-[#51403A] dark:bg-[#211A17] dark:text-[#FFF7ED]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[18px] w-[18px] shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c.98-.66 1.75-1.66 2.09-2.84z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V2.18H2.18C1.43 3.62 1 5.24 1 7s.43 3.38 1.18 4.82l3.66-2.84z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.57-3.57C17.48 1.47 14.97.5 12 .5c-4.3 0-8.01 2.47-9.82 6.06l3.66 2.84C6.71 7.55 9.14 5.38 12 5.38z"
                  />
                </svg>

                {isGoogleLoading
                  ? "Connecting to Google..."
                  : "Continue with Google"}
              </button>

              {/* Login link */}
              <p className="mt-6 text-center text-xs text-[#75645B] dark:text-[#D1BFB5]">
                Already have an account?{" "}
                <Link
                  href="/signin"
                  className="font-semibold text-[#B94D36] underline-offset-4 hover:underline dark:text-[#F08A70]"
                >
                  Login here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FFF7ED] text-sm text-[#302521] dark:bg-[#211A17] dark:text-[#FFF7ED]">
          Loading...
        </div>
      }
    >
      <SignUpForm />
    </Suspense>
  );
}
