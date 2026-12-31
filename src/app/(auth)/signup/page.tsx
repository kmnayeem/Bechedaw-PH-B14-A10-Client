
// "use client";

// import { useEffect, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import toast from "react-hot-toast";
// import {
//   ArrowRight,
//   Eye,
//   EyeOff,
//   UserRound,
//   Mail,
//   LockKeyhole,
//   ImagePlus,
//   Store,
//   ShoppingBag,
//   Check,
//   X,
// } from "lucide-react";

// import signBackground from "@/assets/for_sign_up_page.jpg";
// import { signIn, signUp } from "@/lib/auth-client";

// type AccountType = "user" | "vendor";

// export default function SignUpPage() {
//   const router = useRouter();

//   const [showPassword, setShowPassword] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isGoogleLoading, setIsGoogleLoading] = useState(false);

//   const [accountType, setAccountType] =
//     useState<AccountType>("user");

//   const [photo, setPhoto] = useState<File | null>(null);
//   const [photoPreview, setPhotoPreview] = useState("");
//   const [password, setPassword] = useState("");

//   const hasUppercase = /[A-Z]/.test(password);
//   const hasLowercase = /[a-z]/.test(password);
//   const hasMinLength = password.length >= 8;

//   useEffect(() => {
//     return () => {
//       if (photoPreview) {
//         URL.revokeObjectURL(photoPreview);
//       }
//     };
//   }, [photoPreview]);

//   const handlePhotoChange = (
//     event: React.ChangeEvent<HTMLInputElement>
//   ) => {
//     const file = event.target.files?.[0];

//     if (!file) return;

//     const allowedTypes = [
//       "image/jpeg",
//       "image/png",
//       "image/webp",
//     ];

//     if (!allowedTypes.includes(file.type)) {
//       toast.error("Choose a JPG, PNG, or WEBP image.");
//       event.target.value = "";
//       return;
//     }

//     if (file.size > 5 * 1024 * 1024) {
//       toast.error("Image must be smaller than 5 MB.");
//       event.target.value = "";
//       return;
//     }

//     setPhoto(file);
//     setPhotoPreview(URL.createObjectURL(file));
//   };

//   const handleSubmit = async (
//     event: React.FormEvent<HTMLFormElement>
//   ) => {
//     event.preventDefault();

//     if (isLoading) return;

//     const formData = new FormData(event.currentTarget);

//     const name = String(formData.get("name") || "").trim();
//     const email = String(formData.get("email") || "")
//       .trim()
//       .toLowerCase();

//     const confirmPassword = String(
//       formData.get("confirmPassword") || ""
//     );

//     if (!name || !email) {
//       toast.error("Please complete all required fields.");
//       return;
//     }

//     if (!hasUppercase || !hasLowercase || !hasMinLength) {
//       toast.error("Please meet all password requirements.");
//       return;
//     }

//     if (password !== confirmPassword) {
//       toast.error("Passwords do not match.");
//       return;
//     }

//     try {
//       setIsLoading(true);

//       // Better Auth email registration.
//       // The server must allow "role" as a custom user field.
//       const { error } = await signUp.email({
//         name,
//         email,
//         password,
//         callbackURL: "/",
//         role: accountType,
//       } as Parameters<typeof signUp.email>[0]);

//       if (error) {
//         console.error("Email signup error:", error);
//         toast.error(error.message || "Registration failed.");
//         return;
//       }

//       toast.success("Account created successfully!");

//       router.replace("/");
//       router.refresh();
//     } catch (error) {
//       console.error("Email signup error:", error);
//       toast.error("Unable to create account. Please try again.");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleGoogleSignUp = async () => {
//     if (isGoogleLoading) return;

//     try {
//       setIsGoogleLoading(true);

//       const { error } = await signIn.social({
//         provider: "google",
//         callbackURL: "/",
//         errorCallbackURL: "/signup",
//       });

//       if (error) {
//         console.error("Google signup error:", error);
//         toast.error(
//           error.message || "Google sign up failed."
//         );
//         setIsGoogleLoading(false);
//       }

//       // On successful OAuth initiation, Better Auth redirects
//       // the browser to Google. Do not reset loading prematurely.
//     } catch (error) {
//       console.error("Google signup error:", error);
//       toast.error(
//         "Unable to connect to Google. Please try again."
//       );
//       setIsGoogleLoading(false);
//     }
//   };

//   const passwordRules = [
//     {
//       valid: hasUppercase,
//       label: "At least one uppercase letter (A-Z)",
//     },
//     {
//       valid: hasLowercase,
//       label: "At least one lowercase letter (a-z)",
//     },
//     {
//       valid: hasMinLength,
//       label: "Minimum 8 characters",
//     },
//   ];

//   return (
//     <main className="flex min-h-screen items-center justify-center bg-[#FFF7ED] px-3 py-5 text-[#302521] transition-colors dark:bg-[#211A17] dark:text-[#FFF7ED] sm:px-6 sm:py-8 lg:px-8">
//       <section className="grid w-full max-w-[1100px] grid-cols-1 overflow-hidden bg-white shadow-[0_20px_60px_rgba(48,37,33,0.12)] dark:bg-[#302521] md:grid-cols-2">

//         {/* LEFT SIDE: IMAGE */}
//         <div className="relative hidden min-h-[700px] overflow-hidden md:block lg:min-h-[760px]">
//           <Image
//             src={signBackground}
//             alt="Delicious pizza at PizzaHub"
//             fill
//             priority
//             sizes="(max-width: 767px) 0px, 50vw"
//             className="object-cover object-center"
//           />

//           <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/20" />

//           <div className="absolute inset-x-0 bottom-0 p-8 text-white lg:p-12">
//             <span className="mb-4 inline-block rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-medium backdrop-blur-sm">
//               Welcome to PizzaHub
//             </span>

//             <h2 className="max-w-md text-3xl font-bold leading-tight lg:text-4xl">
//               Your next favorite pizza is waiting.
//             </h2>

//             <p className="mt-4 max-w-sm text-sm leading-6 text-white/85">
//               Discover delicious flavors, explore the menu, and
//               enjoy every bite with PizzaHub.
//             </p>
//           </div>
//         </div>

//         {/* RIGHT SIDE: SIGNUP FORM */}
//         <div className="flex items-center justify-center px-5 py-8 sm:px-10 md:px-7 lg:px-12 lg:py-10">
//           <div className="w-full max-w-[390px]">

//             <div className="mb-6">
//               <h1 className="text-3xl font-bold tracking-tight text-[#302521] dark:text-[#FFF7ED] sm:text-[34px]">
//                 Create Account
//               </h1>

//               <p className="mt-2 text-sm text-[#75645B] dark:text-[#D1BFB5]">
//                 Join PizzaHub and discover your favorite pizzas.
//               </p>
//             </div>

//             <div className="rounded-xl border border-[#F0ECE8] bg-white p-5 shadow-[0_2px_12px_rgba(48,37,33,0.04)] dark:border-[#51403A] dark:bg-[#302521] sm:p-6">

//               <form onSubmit={handleSubmit} className="space-y-4">

//                 {/* NAME */}
//                 <div>
//                   <label htmlFor="name" className="mb-1.5 block text-xs font-semibold">
//                     Full Name
//                   </label>

//                   <div className="flex h-11 items-center rounded-lg border border-[#E8D5C4] bg-white px-3 focus-within:border-[#D96C4F] focus-within:ring-2 focus-within:ring-[#D96C4F]/15 dark:border-[#51403A] dark:bg-[#211A17]">
//                     <UserRound size={17} className="mr-2.5 shrink-0 text-[#9B8A7D]" />

//                     <input
//                       id="name"
//                       name="name"
//                       type="text"
//                       placeholder="Your name"
//                       autoComplete="name"
//                       required
//                       className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#A99B91]"
//                     />
//                   </div>
//                 </div>

//                 {/* EMAIL */}
//                 <div>
//                   <label htmlFor="email" className="mb-1.5 block text-xs font-semibold">
//                     Email Address
//                   </label>

//                   <div className="flex h-11 items-center rounded-lg border border-[#E8D5C4] bg-white px-3 focus-within:border-[#D96C4F] focus-within:ring-2 focus-within:ring-[#D96C4F]/15 dark:border-[#51403A] dark:bg-[#211A17]">
//                     <Mail size={17} className="mr-2.5 shrink-0 text-[#9B8A7D]" />

//                     <input
//                       id="email"
//                       name="email"
//                       type="email"
//                       placeholder="name@example.com"
//                       autoComplete="email"
//                       required
//                       className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#A99B91]"
//                     />
//                   </div>
//                 </div>

//                 {/* PROFILE PHOTO */}
//                 <div>
//                   <label htmlFor="profilePhoto" className="mb-1.5 block text-xs font-semibold">
//                     Profile Photo
//                   </label>

//                   <label
//                     htmlFor="profilePhoto"
//                     className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-[#E8D5C4] bg-white px-3 py-2 hover:border-[#D96C4F] dark:border-[#51403A] dark:bg-[#211A17]"
//                   >
//                     {photoPreview ? (
//                       <Image
//                         src={photoPreview}
//                         alt="Profile preview"
//                         width={30}
//                         height={30}
//                         unoptimized
//                         className="h-[30px] w-[30px] rounded-full object-cover"
//                       />
//                     ) : (
//                       <ImagePlus size={17} className="shrink-0 text-[#9B8A7D]" />
//                     )}

//                     <span className="min-w-0 truncate text-xs text-[#75645B] dark:text-[#D1BFB5]">
//                       {photo?.name || "Choose profile photo"}
//                     </span>

//                     <input
//                       id="profilePhoto"
//                       name="profilePhoto"
//                       type="file"
//                       accept="image/jpeg,image/png,image/webp"
//                       onChange={handlePhotoChange}
//                       className="sr-only"
//                     />
//                   </label>

//                   <p className="mt-1.5 text-[10px] text-[#75645B] dark:text-[#D1BFB5]">
//                     Optional: JPG, PNG or WEBP (Maximum 5 MB)
//                   </p>
//                 </div>

//                 {/* ACCOUNT TYPE */}
//                 <div>
//                   <label htmlFor="accountType" className="mb-1.5 block text-xs font-semibold">
//                     Account Type
//                   </label>

//                   <div className="relative">
//                     <select
//                       id="accountType"
//                       name="accountType"
//                       value={accountType}
//                       onChange={(event) =>
//                         setAccountType(event.target.value as AccountType)
//                       }
//                       className="h-11 w-full appearance-none rounded-lg border border-[#E8D5C4] bg-white pl-10 pr-9 text-sm outline-none focus:border-[#D96C4F] focus:ring-2 focus:ring-[#D96C4F]/15 dark:border-[#51403A] dark:bg-[#211A17]"
//                     >
//                       <option value="user">Customer - Buy Pizza</option>
//                       <option value="vendor">Vendor - Sell Pizza</option>
//                     </select>

//                     <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
//                       {accountType === "user" ? (
//                         <ShoppingBag size={16} className="text-[#9B8A7D]" />
//                       ) : (
//                         <Store size={16} className="text-[#9B8A7D]" />
//                       )}
//                     </div>

//                     <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
//                       <svg
//                         viewBox="0 0 24 24"
//                         className="h-4 w-4"
//                         fill="none"
//                         stroke="currentColor"
//                         strokeWidth="2"
//                       >
//                         <path d="m6 9 6 6 6-6" />
//                       </svg>
//                     </span>
//                   </div>

//                   <p className="mt-1.5 text-[10px] text-[#75645B] dark:text-[#D1BFB5]">
//                     Choose whether you want to buy or sell pizza.
//                   </p>
//                 </div>

//                 {/* PASSWORD */}
//                 <div>
//                   <label htmlFor="password" className="mb-1.5 block text-xs font-semibold">
//                     Password
//                   </label>

//                   <div className="flex h-11 items-center rounded-lg border border-[#E8D5C4] bg-white px-3 focus-within:border-[#D96C4F] focus-within:ring-2 focus-within:ring-[#D96C4F]/15 dark:border-[#51403A] dark:bg-[#211A17]">
//                     <LockKeyhole size={17} className="mr-2.5 shrink-0 text-[#9B8A7D]" />

//                     <input
//                       id="password"
//                       name="password"
//                       type={showPassword ? "text" : "password"}
//                       placeholder="Enter your password"
//                       autoComplete="new-password"
//                       value={password}
//                       onChange={(event) => setPassword(event.target.value)}
//                       required
//                       className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#A99B91]"
//                     />

//                     <button
//                       type="button"
//                       onClick={() => setShowPassword((previous) => !previous)}
//                       aria-label={showPassword ? "Hide password" : "Show password"}
//                       className="ml-2 text-[#9B8A7D] hover:text-[#D96C4F]"
//                     >
//                       {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
//                     </button>
//                   </div>

//                   <div className="mt-2 space-y-1.5">
//                     {passwordRules.map((rule) => (
//                       <p
//                         key={rule.label}
//                         className={`flex items-center gap-1.5 text-[10px] ${
//                           rule.valid
//                             ? "text-emerald-600 dark:text-emerald-400"
//                             : "text-[#75645B] dark:text-[#D1BFB5]"
//                         }`}
//                       >
//                         {rule.valid ? <Check size={12} /> : <X size={12} />}
//                         {rule.label}
//                       </p>
//                     ))}
//                   </div>
//                 </div>

//                 {/* CONFIRM PASSWORD */}
//                 <div>
//                   <label htmlFor="confirmPassword" className="mb-1.5 block text-xs font-semibold">
//                     Confirm Password
//                   </label>

//                   <div className="flex h-11 items-center rounded-lg border border-[#E8D5C4] bg-white px-3 focus-within:border-[#D96C4F] focus-within:ring-2 focus-within:ring-[#D96C4F]/15 dark:border-[#51403A] dark:bg-[#211A17]">
//                     <LockKeyhole size={17} className="mr-2.5 shrink-0 text-[#9B8A7D]" />

//                     <input
//                       id="confirmPassword"
//                       name="confirmPassword"
//                       type="password"
//                       placeholder="Confirm your password"
//                       autoComplete="new-password"
//                       required
//                       minLength={8}
//                       className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#A99B91]"
//                     />
//                   </div>
//                 </div>

//                 {/* REGISTER */}
//                 <button
//                   type="submit"
//                   disabled={isLoading}
//                   className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#176B4D] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#12563E] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#83C69A] dark:text-[#211A17] dark:hover:bg-[#A0D9B2]"
//                 >
//                   {isLoading ? "Creating account..." : "Register"}
//                   {!isLoading && <ArrowRight size={16} />}
//                 </button>
//               </form>

//               {/* DIVIDER */}
//               <div className="my-5 flex items-center gap-3">
//                 <div className="h-px flex-1 bg-[#EEE5DD] dark:bg-[#51403A]" />
//                 <span className="text-xs text-[#75645B] dark:text-[#D1BFB5]">
//                   OR
//                 </span>
//                 <div className="h-px flex-1 bg-[#EEE5DD] dark:bg-[#51403A]" />
//               </div>

//               {/* GOOGLE SIGNUP */}
//               <button
//                 type="button"
//                 onClick={handleGoogleSignUp}
//                 disabled={isGoogleLoading}
//                 className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E8D5C4] bg-[#F5EFE5] px-4 text-sm font-medium text-[#302521] transition hover:bg-[#EDE2D3] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#51403A] dark:bg-[#211A17] dark:text-[#FFF7ED] dark:hover:bg-[#3A2D27]"
//               >
//                 <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
//                   <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
//                   <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
//                   <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
//                   <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
//                 </svg>

//                 {isGoogleLoading
//                   ? "Connecting to Google..."
//                   : "Continue with Google"}
//               </button>

//               {/* LOGIN LINK */}
//               <p className="mt-6 text-center text-xs text-[#75645B] dark:text-[#D1BFB5]">
//                 Already have an account?{" "}
//                 <Link
//                   href="/signin"
//                   className="font-semibold text-[#B94D36] underline-offset-4 hover:underline dark:text-[#F08A70]"
//                 >
//                   Login here
//                 </Link>
//               </p>
//             </div>
//           </div>
//         </div>
//       </section>
//     </main>
//   );
// }




"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowRight,
  Eye,
  EyeOff,
  UserRound,
  Mail,
  LockKeyhole,
  Check,
  X,
} from "lucide-react";

import signBackground from "@/assets/for_sign_up_page.jpg";
import { signIn, signUp } from "@/lib/auth-client";

export default function SignUpPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [password, setPassword] = useState("");

  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasMinLength = password.length >= 8;

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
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

    if (!name || !email) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (!hasUppercase || !hasLowercase || !hasMinLength) {
      toast.error("Please meet all password requirements.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setIsLoading(true);

      // Register without sending a role from the client.
      const { error } = await signUp.email({
        name,
        email,
        password,
        callbackURL: "/",
      } as Parameters<typeof signUp.email>[0]);

      if (error) {
        console.error("Email signup error:", error);
        toast.error(error.message || "Registration failed.");
        return;
      }

      toast.success("Account created successfully!");

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Email signup error:", error);
      toast.error("Unable to create account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    if (isGoogleLoading) return;

    try {
      setIsGoogleLoading(true);

      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/",
        errorCallbackURL: "/signup",
      });

      if (error) {
        console.error("Google signup error:", error);
        toast.error(
          error.message || "Google sign up failed."
        );
        setIsGoogleLoading(false);
      }

      // Better Auth redirects to Google when OAuth starts successfully.
    } catch (error) {
      console.error("Google signup error:", error);
      toast.error(
        "Unable to connect to Google. Please try again."
      );
      setIsGoogleLoading(false);
    }
  };

  const passwordRules = [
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
      label: "Minimum 8 characters",
    },
  ];

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFF7ED] px-3 py-5 text-[#302521] transition-colors dark:bg-[#211A17] dark:text-[#FFF7ED] sm:px-6 sm:py-8 lg:px-8">
      <section className="grid w-full max-w-[1100px] grid-cols-1 overflow-hidden bg-white shadow-[0_20px_60px_rgba(48,37,33,0.12)] dark:bg-[#302521] md:grid-cols-2">

        {/* LEFT SIDE: IMAGE */}
        <div className="relative hidden min-h-[700px] overflow-hidden md:block lg:min-h-[760px]">
          <Image
            src={signBackground}
            alt="Delicious pizza at PizzaHub"
            fill
            priority
            sizes="(max-width: 767px) 0px, 50vw"
            className="object-cover object-center"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/20" />

          <div className="absolute inset-x-0 bottom-0 p-8 text-white lg:p-12">
            <span className="mb-4 inline-block rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-medium backdrop-blur-sm">
              Welcome to PizzaHub
            </span>

            <h2 className="max-w-md text-3xl font-bold leading-tight lg:text-4xl">
              Your next favorite pizza is waiting.
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-6 text-white/85">
              Discover delicious flavors, explore the menu, and
              enjoy every bite with PizzaHub.
            </p>
          </div>
        </div>

        {/* RIGHT SIDE: SIGNUP FORM */}
        <div className="flex items-center justify-center px-5 py-8 sm:px-10 md:px-7 lg:px-12 lg:py-10">
          <div className="w-full max-w-[390px]">

            <div className="mb-6">
              <h1 className="text-3xl font-bold tracking-tight text-[#302521] dark:text-[#FFF7ED] sm:text-[34px]">
                Create Account
              </h1>

              <p className="mt-2 text-sm text-[#75645B] dark:text-[#D1BFB5]">
                Join PizzaHub and discover your favorite pizzas.
              </p>
            </div>

            <div className="rounded-xl border border-[#F0ECE8] bg-white p-5 shadow-[0_2px_12px_rgba(48,37,33,0.04)] dark:border-[#51403A] dark:bg-[#302521] sm:p-6">

              <form onSubmit={handleSubmit} className="space-y-4">

                {/* NAME */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Full Name
                  </label>

                  <div className="flex h-11 items-center rounded-lg border border-[#E8D5C4] bg-white px-3 focus-within:border-[#D96C4F] focus-within:ring-2 focus-within:ring-[#D96C4F]/15 dark:border-[#51403A] dark:bg-[#211A17]">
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

                {/* EMAIL */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Email Address
                  </label>

                  <div className="flex h-11 items-center rounded-lg border border-[#E8D5C4] bg-white px-3 focus-within:border-[#D96C4F] focus-within:ring-2 focus-within:ring-[#D96C4F]/15 dark:border-[#51403A] dark:bg-[#211A17]">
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

                {/* PASSWORD */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Password
                  </label>

                  <div className="flex h-11 items-center rounded-lg border border-[#E8D5C4] bg-white px-3 focus-within:border-[#D96C4F] focus-within:ring-2 focus-within:ring-[#D96C4F]/15 dark:border-[#51403A] dark:bg-[#211A17]">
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
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                      required
                      className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#A99B91]"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((previous) => !previous)
                      }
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
                    {passwordRules.map((rule) => (
                      <p
                        key={rule.label}
                        className={`flex items-center gap-1.5 text-[10px] ${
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

                {/* CONFIRM PASSWORD */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Confirm Password
                  </label>

                  <div className="flex h-11 items-center rounded-lg border border-[#E8D5C4] bg-white px-3 focus-within:border-[#D96C4F] focus-within:ring-2 focus-within:ring-[#D96C4F]/15 dark:border-[#51403A] dark:bg-[#211A17]">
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
                      minLength={8}
                      className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#A99B91]"
                    />
                  </div>
                </div>

                {/* REGISTER */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#176B4D] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#12563E] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#83C69A] dark:text-[#211A17] dark:hover:bg-[#A0D9B2]"
                >
                  {isLoading ? "Creating account..." : "Register"}
                  {!isLoading && <ArrowRight size={16} />}
                </button>
              </form>

              {/* DIVIDER */}
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#EEE5DD] dark:bg-[#51403A]" />
                <span className="text-xs text-[#75645B] dark:text-[#D1BFB5]">
                  OR
                </span>
                <div className="h-px flex-1 bg-[#EEE5DD] dark:bg-[#51403A]" />
              </div>

              {/* GOOGLE SIGNUP */}
              <button
                type="button"
                onClick={handleGoogleSignUp}
                disabled={isGoogleLoading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E8D5C4] bg-[#F5EFE5] px-4 text-sm font-medium text-[#302521] transition hover:bg-[#EDE2D3] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#51403A] dark:bg-[#211A17] dark:text-[#FFF7ED] dark:hover:bg-[#3A2D27]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[18px] w-[18px]"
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
                  : "Continue with Google"}
              </button>

              {/* LOGIN LINK */}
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
