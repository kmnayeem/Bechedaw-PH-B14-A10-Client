import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
export const metadata: Metadata = { title: "Help Center" };
export default function Page() {
  return <InfoPage title="Help Center" paragraphs={[
    "Getting started: create an account, browse approved listings, save items to your wishlist, and pay through Stripe Checkout.",
    "Selling: apply from Become a Seller, wait for admin approval, then create listings for moderation. Pending sellers cannot list items yet.",
    "Orders: sellers ship confirmed, paid orders. Buyers mark an order delivered after it ships, then can leave one review.",
    "Payments: if a payment result page shows an error, retry verification from your order page. Your login session stays intact during payment redirects, cancellations, and temporary network errors.",
  ]} />;
}
