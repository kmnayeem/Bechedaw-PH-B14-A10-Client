
import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import Script from "next/script";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import Chatbot from "@/components/chatbot/chatbot";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Bechedaw.com | Community Buy & Sell Marketplace",
    template: "%s | Bechedaw.com",
  },
  description:
    "Discover great deals on pre-owned goods, buy from verified sellers, and give your unused items a second life with Bechedaw.com.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col">
        {/* Apply the saved theme before first paint so there is no light flash on refresh. */}
        <Script id="bechedaw-theme-init" strategy="beforeInteractive">
          {`try{var t=localStorage.getItem("theme");var d=t==="dark";document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}`}
        </Script>
        <ThemeProvider>
          <Suspense fallback={<header className="h-[76px] border-b border-stone-200 bg-[#F8F6F1] dark:border-stone-800 dark:bg-stone-950" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1">
            {children}
          </main>
          <Footer />
          <Chatbot />
          <Toaster position="top-center" toastOptions={{ duration: 3500 }} />
        </ThemeProvider>
      </body>
    </html>
  );
}
